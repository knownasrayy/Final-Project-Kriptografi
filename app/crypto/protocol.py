"""Authenticated ECDHE, HKDF-SHA256, and AES-256-GCM E2EE protocol manager.

Manages long-term ECDSA identities for Alice and Bob, ephemeral ECDH session
establishment (Perfect Forward Secrecy), canonical AAD binding, monotonic
sequence-number replay protection, and encrypted chat/file envelopes.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import uuid
from dataclasses import dataclass, field
from typing import Any, Literal

from app.crypto.ecc_core import (
    NIST_P256,
    InvalidPointError,
    Point,
    ecdh_shared_secret,
    ecdsa_sign,
    ecdsa_verify,
    generate_keypair,
    validate_public_key,
)
from app.crypto.ecc_stdlib import (
    aes_gcm_decrypt,
    aes_gcm_encrypt,
    derive_session_keys,
    stdlib_ecdh,
    stdlib_ecdsa_sign,
    stdlib_ecdsa_verify,
    stdlib_generate_keypair,
)

EngineMode = Literal["from_scratch", "stdlib"]
MAX_FILE_BYTES = 10 * 1024 * 1024  # 10 MB limit per PRD FR-04


class HandshakeError(RuntimeError):
    """Raised when Authenticated ECDHE handshake verification fails."""


class ReplayDetectedError(RuntimeError):
    """Raised when a replayed or out-of-order sequence number is detected."""


class TamperDetectedError(RuntimeError):
    """Raised when ECDSA signature or AES-GCM authentication tag fails."""


class SessionNotEstablishedError(RuntimeError):
    """Raised when chat or file transfer is attempted without an active session."""


def _b64e(data: bytes) -> str:
    return base64.b64encode(data).decode("ascii")


def _b64d(text: str) -> bytes:
    return base64.b64decode(text.encode("ascii"))


def _canonical_aad(
    version: str,
    msg_type: str,
    session_id: str,
    sender_id: str,
    receiver_id: str,
    seq_no: int,
    timestamp: int,
) -> bytes:
    payload = {
        "version": version,
        "type": msg_type,
        "session_id": session_id,
        "sender_id": sender_id,
        "receiver_id": receiver_id,
        "seq_no": seq_no,
        "timestamp": timestamp,
    }
    return json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")


def _sig_digest(aad: bytes, nonce: bytes, ciphertext: bytes) -> bytes:
    return hashlib.sha256(aad + b"|" + nonce + b"|" + ciphertext).digest()


@dataclass
class PeerIdentity:
    name: str
    priv_d: int
    pub_q: Point

    def to_summary(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "fingerprint": self.pub_q.fingerprint(),
            "public_key": self.pub_q.to_dict(use_hex=True),
            "private_key_bits": self.priv_d.bit_length(),
        }


@dataclass
class ActiveSession:
    session_id: str
    engine: EngineMode
    alice_eph_d: int
    alice_eph_q: Point
    bob_eph_d: int
    bob_eph_q: Point
    shared_point_alice: Point
    shared_point_bob: Point
    k_enc: bytes
    k_meta: bytes
    hkdf_salt: bytes
    last_seq_by_sender: dict[str, int] = field(default_factory=lambda: {"alice": 0, "bob": 0})
    next_seq_by_sender: dict[str, int] = field(default_factory=lambda: {"alice": 1, "bob": 1})


class EllipGuardSessionManager:
    """In-memory protocol coordinator for the interactive Alice <-> Bob demo."""

    def __init__(self) -> None:
        self.engine: EngineMode = "from_scratch"
        self.identities: dict[str, PeerIdentity] = {}
        self.session: ActiveSession | None = None
        self.last_inspector: dict[str, Any] | None = None
        self.last_wire_packet: dict[str, Any] | None = None
        self.last_decrypted_cache: list[dict[str, Any]] = []
        self.stored_files: dict[str, dict[str, Any]] = {}
        self.generate_identities(engine="from_scratch")

    def _gen_keypair(self, engine: EngineMode) -> tuple[int, Point]:
        if engine == "from_scratch":
            return generate_keypair(NIST_P256)
        return stdlib_generate_keypair()

    def _sign(self, engine: EngineMode, priv_d: int, msg: bytes) -> tuple[int, int]:
        if engine == "from_scratch":
            return ecdsa_sign(NIST_P256, priv_d, msg, deterministic=True)
        return stdlib_ecdsa_sign(priv_d, msg)

    def _verify(
        self, engine: EngineMode, pub_q: Point, msg: bytes, sig: tuple[int, int]
    ) -> bool:
        if engine == "from_scratch":
            return ecdsa_verify(NIST_P256, pub_q, msg, sig)
        return stdlib_ecdsa_verify(pub_q, msg, sig)

    def _ecdh_point(self, engine: EngineMode, priv_d: int, peer_q: Point) -> tuple[Point, bytes]:
        validate_public_key(NIST_P256, peer_q)
        if engine == "from_scratch":
            return ecdh_shared_secret(priv_d, peer_q)
        x_bytes = stdlib_ecdh(priv_d, peer_q)
        # Recompute affine point via scalar_mul only for inspector display parity
        pt, _ = ecdh_shared_secret(priv_d, peer_q)
        if not hmac.compare_digest(x_bytes, pt.x.to_bytes(32, "big")):
            raise HandshakeError("Stdlib/From-Scratch ECDH parity mismatch.")
        return pt, x_bytes

    def generate_identities(self, engine: EngineMode | None = None) -> dict[str, Any]:
        if engine is not None:
            self.engine = engine
        da, qa = self._gen_keypair(self.engine)
        db, qb = self._gen_keypair(self.engine)
        self.identities = {
            "alice": PeerIdentity(name="alice", priv_d=da, pub_q=qa),
            "bob": PeerIdentity(name="bob", priv_d=db, pub_q=qb),
        }
        self.session = None
        self.last_inspector = None
        self.last_wire_packet = None
        return self.get_state()

    def run_handshake(
        self,
        engine: EngineMode | None = None,
        mallory_mitm: bool = False,
        require_ecdsa_auth: bool = True,
    ) -> dict[str, Any]:
        if engine is not None:
            self.engine = engine
        if "alice" not in self.identities or "bob" not in self.identities:
            self.generate_identities(self.engine)

        t0 = time.perf_counter()
        alice_id = self.identities["alice"]
        bob_id = self.identities["bob"]
        session_id = str(uuid.uuid4())
        ts = int(time.time())

        # Ephemeral ECDH keys (Perfect Forward Secrecy)
        ea_d, ea_q = self._gen_keypair(self.engine)
        eb_d, eb_q = self._gen_keypair(self.engine)

        msg_a = (
            ea_q.to_uncompressed_bytes()
            + session_id.encode("utf-8")
            + ts.to_bytes(8, "big")
        )
        sig_a = self._sign(self.engine, alice_id.priv_d, msg_a)

        msg_b = (
            eb_q.to_uncompressed_bytes()
            + session_id.encode("utf-8")
            + ts.to_bytes(8, "big")
        )
        sig_b = self._sign(self.engine, bob_id.priv_d, msg_b)

        # Simulate Mallory substituting Alice's ephemeral point in transit
        received_ea_at_bob = ea_q
        mallory_key_note = None
        if mallory_mitm:
            em_d, em_q = self._gen_keypair(self.engine)
            received_ea_at_bob = em_q
            mallory_key_note = {
                "mallory_eph_pub": em_q.to_dict(use_hex=True),
                "mallory_eph_priv_bits": em_d.bit_length(),
            }

        # Bob verifies Alice's ephemeral point + ECDSA signature
        validate_public_key(NIST_P256, received_ea_at_bob)
        msg_a_at_bob = (
            received_ea_at_bob.to_uncompressed_bytes()
            + session_id.encode("utf-8")
            + ts.to_bytes(8, "big")
        )
        sig_a_ok = self._verify(self.engine, alice_id.pub_q, msg_a_at_bob, sig_a)

        if require_ecdsa_auth and not sig_a_ok:
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            raise HandshakeError(
                "MITM Terdeteksi! Verifikasi ECDSA atas kunci ephemeral Alice gagal. Handshake dibatalkan."
            )

        # Alice verifies Bob's ephemeral point + ECDSA signature
        validate_public_key(NIST_P256, eb_q)
        sig_b_ok = self._verify(self.engine, bob_id.pub_q, msg_b, sig_b)
        if require_ecdsa_auth and not sig_b_ok:
            raise HandshakeError(
                "Verifikasi ECDSA atas kunci ephemeral Bob gagal. Handshake dibatalkan."
            )

        # Compute shared secret points
        s_alice, x_alice = self._ecdh_point(self.engine, ea_d, eb_q)
        s_bob, x_bob = self._ecdh_point(self.engine, eb_d, received_ea_at_bob)
        secrets_match = hmac.compare_digest(x_alice, x_bob)

        derived = derive_session_keys(
            shared_x=x_alice,
            session_id=session_id,
            ea_x=ea_q.x.to_bytes(32, "big"),
            eb_x=eb_q.x.to_bytes(32, "big"),
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        self.session = ActiveSession(
            session_id=session_id,
            engine=self.engine,
            alice_eph_d=ea_d,
            alice_eph_q=ea_q,
            bob_eph_d=eb_d,
            bob_eph_q=eb_q,
            shared_point_alice=s_alice,
            shared_point_bob=s_bob,
            k_enc=derived["k_enc"],
            k_meta=derived["k_meta"],
            hkdf_salt=derived["salt"],
        )

        self.last_inspector = {
            "session_id": session_id,
            "engine": self.engine,
            "curve": NIST_P256.to_dict(),
            "alice_ephemeral_pub": ea_q.to_dict(use_hex=True),
            "bob_ephemeral_pub": eb_q.to_dict(use_hex=True),
            "shared_secret_alice": s_alice.to_dict(use_hex=True),
            "shared_secret_bob": s_bob.to_dict(use_hex=True),
            "secrets_match": secrets_match,
            "ecdsa_auth_verified": sig_a_ok and sig_b_ok,
            "mallory_mitm_attempted": mallory_mitm,
            "mallory_details": mallory_key_note,
            "hkdf": {
                "algorithm": "HKDF-SHA256",
                "info": derived["info"],
                "salt_hex": derived["salt"].hex(),
                "k_enc_hex": derived["k_enc"].hex(),
                "k_meta_hex": derived["k_meta"].hex(),
            },
            "handshake_ms": elapsed_ms,
        }
        return {
            "status": "established" if secrets_match else "compromised_unauthenticated",
            "inspector": self.last_inspector,
            "state": self.get_state(),
        }

    def _build_envelope(
        self,
        sender_id: str,
        msg_type: Literal["chat", "file"],
        plaintext: bytes,
    ) -> dict[str, Any]:
        if self.session is None:
            raise SessionNotEstablishedError(
                "Sesi ECDHE belum dibuat. Jalankan handshake terlebih dahulu."
            )
        if sender_id not in ("alice", "bob"):
            raise ValueError("sender_id harus 'alice' atau 'bob'.")
        receiver_id = "bob" if sender_id == "alice" else "alice"

        seq_no = self.session.next_seq_by_sender[sender_id]
        self.session.next_seq_by_sender[sender_id] += 1
        timestamp = int(time.time())

        aad = _canonical_aad(
            version="1.0",
            msg_type=msg_type,
            session_id=self.session.session_id,
            sender_id=sender_id,
            receiver_id=receiver_id,
            seq_no=seq_no,
            timestamp=timestamp,
        )
        nonce, ciphertext = aes_gcm_encrypt(self.session.k_enc, plaintext, aad)
        digest = _sig_digest(aad, nonce, ciphertext)
        r, s = self._sign(self.session.engine, self.identities[sender_id].priv_d, digest)

        return {
            "version": "1.0",
            "type": msg_type,
            "session_id": self.session.session_id,
            "sender_id": sender_id,
            "receiver_id": receiver_id,
            "seq_no": seq_no,
            "timestamp": timestamp,
            "nonce_b64": _b64e(nonce),
            "ciphertext_b64": _b64e(ciphertext),
            "aad_b64": _b64e(aad),
            "ecdsa_sig": {"r": hex(r), "s": hex(s)},
        }

    def verify_and_decrypt_envelope(self, envelope: dict[str, Any]) -> dict[str, Any]:
        if self.session is None:
            raise SessionNotEstablishedError("Tidak ada sesi ECDHE aktif.")

        sender_id = envelope["sender_id"]
        if envelope["session_id"] != self.session.session_id:
            raise TamperDetectedError("Session ID paket tidak cocok dengan sesi aktif.")

        seq_no = int(envelope["seq_no"])
        last_seen = self.session.last_seq_by_sender.get(sender_id, 0)
        if seq_no <= last_seen:
            raise ReplayDetectedError(
                f"Replay Attack terdeteksi! seq_no={seq_no} sudah pernah diproses (terakhir={last_seen})."
            )

        aad = _b64d(envelope["aad_b64"])
        nonce = _b64d(envelope["nonce_b64"])
        ciphertext = _b64d(envelope["ciphertext_b64"])
        r = int(envelope["ecdsa_sig"]["r"], 16)
        s = int(envelope["ecdsa_sig"]["s"], 16)

        # Validate AAD fields match envelope metadata
        expected_aad = _canonical_aad(
            version=envelope["version"],
            msg_type=envelope["type"],
            session_id=envelope["session_id"],
            sender_id=sender_id,
            receiver_id=envelope["receiver_id"],
            seq_no=seq_no,
            timestamp=int(envelope["timestamp"]),
        )
        if not hmac.compare_digest(aad, expected_aad):
            raise TamperDetectedError("AAD mismatch: metadata paket telah dimodifikasi.")

        digest = _sig_digest(aad, nonce, ciphertext)
        sender_pub = self.identities[sender_id].pub_q
        if not self._verify(self.session.engine, sender_pub, digest, (r, s)):
            raise TamperDetectedError(
                "Tanda tangan ECDSA tidak valid! Paket kemungkinan telah diubah di jaringan."
            )

        try:
            plaintext = aes_gcm_decrypt(self.session.k_enc, nonce, ciphertext, aad)
        except Exception as exc:
            raise TamperDetectedError(
                "Dekripsi AES-256-GCM gagal (Invalid Authentication Tag)."
            ) from exc

        self.session.last_seq_by_sender[sender_id] = seq_no
        return {
            "verified": True,
            "ecdsa_valid": True,
            "aes_gcm_valid": True,
            "seq_no": seq_no,
            "sender_id": sender_id,
            "receiver_id": envelope["receiver_id"],
            "plaintext_bytes": plaintext,
        }

    def send_chat(
        self,
        sender_id: str,
        message: str,
        tamper_ciphertext: bool = False,
        replay_previous: bool = False,
    ) -> dict[str, Any]:
        if self.session is None:
            raise SessionNotEstablishedError(
                "Sesi ECDHE belum terbentuk. Klik 'Start Authenticated ECDHE' terlebih dahulu."
            )

        if replay_previous:
            if self.last_wire_packet is None:
                raise ValueError("Belum ada paket sebelumnya untuk di-replay.")
            wire_packet = json.loads(json.dumps(self.last_wire_packet))
            action_note = "REPLAY_PACKET"
        else:
            wire_packet = self._build_envelope(
                sender_id=sender_id,
                msg_type="chat",
                plaintext=message.encode("utf-8"),
            )
            self.last_wire_packet = json.loads(json.dumps(wire_packet))
            action_note = "NORMAL_SEND"

        if tamper_ciphertext:
            raw_ct = bytearray(_b64d(wire_packet["ciphertext_b64"]))
            if len(raw_ct) > 0:
                raw_ct[0] ^= 0x01  # Bit-flip 1 bit on the wire
            wire_packet["ciphertext_b64"] = _b64e(bytes(raw_ct))
            action_note = "MALLORY_BITFLIP"

        try:
            decrypted = self.verify_and_decrypt_envelope(wire_packet)
            plaintext_out = decrypted["plaintext_bytes"].decode("utf-8")
            delivery = {
                "delivered": True,
                "status": "VERIFIED_AND_DECRYPTED",
                "action": action_note,
                "sender_id": wire_packet["sender_id"],
                "receiver_id": wire_packet["receiver_id"],
                "seq_no": decrypted["seq_no"],
                "plaintext": plaintext_out,
                "error": None,
            }
        except (ReplayDetectedError, TamperDetectedError) as exc:
            delivery = {
                "delivered": False,
                "status": "BLOCKED",
                "action": action_note,
                "sender_id": wire_packet["sender_id"],
                "receiver_id": wire_packet["receiver_id"],
                "seq_no": wire_packet["seq_no"],
                "plaintext": None,
                "error": str(exc),
            }

        return {
            "wire_packet": wire_packet,
            "delivery": delivery,
        }

    def send_file(
        self,
        sender_id: str,
        filename: str,
        content_bytes: bytes,
        content_type: str = "application/octet-stream",
        tamper_ciphertext: bool = False,
    ) -> dict[str, Any]:
        if self.session is None:
            raise SessionNotEstablishedError(
                "Sesi ECDHE belum terbentuk. Klik 'Start Authenticated ECDHE' terlebih dahulu."
            )
        if len(content_bytes) == 0:
            raise ValueError("File kosong tidak dapat dikirim.")
        if len(content_bytes) > MAX_FILE_BYTES:
            raise ValueError("Ukuran file melebihi batas maksimal 10 MB.")

        safe_name = os.path.basename(filename) or "attachment.bin"
        sha256_orig = hashlib.sha256(content_bytes).hexdigest()

        manifest_payload = json.dumps(
            {
                "filename": safe_name,
                "content_type": content_type,
                "size_bytes": len(content_bytes),
                "sha256": sha256_orig,
                "data_b64": _b64e(content_bytes),
            },
            separators=(",", ":"),
        ).encode("utf-8")

        wire_packet = self._build_envelope(
            sender_id=sender_id,
            msg_type="file",
            plaintext=manifest_payload,
        )
        # Keep truncated ciphertext preview for wire UI so large files don't freeze browser
        wire_preview = dict(wire_packet)
        if len(wire_preview["ciphertext_b64"]) > 240:
            wire_preview["ciphertext_b64_preview"] = (
                wire_preview["ciphertext_b64"][:180]
                + f"... ({len(content_bytes)} bytes terenkripsi)"
            )
            wire_preview["ciphertext_length_chars"] = len(wire_preview["ciphertext_b64"])
            wire_preview["ciphertext_b64"] = wire_preview["ciphertext_b64_preview"]

        if tamper_ciphertext:
            raw_ct = bytearray(_b64d(wire_packet["ciphertext_b64"]))
            raw_ct[len(raw_ct) // 2] ^= 0x80
            wire_packet["ciphertext_b64"] = _b64e(bytes(raw_ct))

        try:
            decrypted = self.verify_and_decrypt_envelope(wire_packet)
            parsed = json.loads(decrypted["plaintext_bytes"].decode("utf-8"))
            recovered_bytes = _b64d(parsed["data_b64"])
            sha256_recv = hashlib.sha256(recovered_bytes).hexdigest()
            hash_match = hmac.compare_digest(sha256_orig, sha256_recv)
            if not hash_match:
                raise TamperDetectedError("SHA-256 manifest file tidak cocok!")

            file_id = str(uuid.uuid4())
            self.stored_files[file_id] = {
                "filename": safe_name,
                "content_type": content_type,
                "data": recovered_bytes,
                "sha256": sha256_recv,
            }
            delivery = {
                "delivered": True,
                "status": "VERIFIED_AND_DECRYPTED",
                "file_id": file_id,
                "filename": safe_name,
                "size_bytes": len(recovered_bytes),
                "sha256_sender": sha256_orig,
                "sha256_receiver": sha256_recv,
                "hash_match": True,
                "seq_no": decrypted["seq_no"],
                "sender_id": wire_packet["sender_id"],
                "receiver_id": wire_packet["receiver_id"],
                "download_url": f"/api/file/download/{file_id}",
                "error": None,
            }
        except TamperDetectedError as exc:
            delivery = {
                "delivered": False,
                "status": "BLOCKED",
                "filename": safe_name,
                "size_bytes": len(content_bytes),
                "sha256_sender": sha256_orig,
                "sha256_receiver": None,
                "hash_match": False,
                "seq_no": wire_packet["seq_no"],
                "sender_id": wire_packet["sender_id"],
                "receiver_id": wire_packet["receiver_id"],
                "download_url": None,
                "error": str(exc),
            }

        return {
            "wire_packet": wire_preview,
            "delivery": delivery,
        }

    def get_state(self) -> dict[str, Any]:
        return {
            "engine": self.engine,
            "curve": NIST_P256.to_dict(),
            "identities": {k: v.to_summary() for k, v in self.identities.items()},
            "session_active": self.session is not None,
            "session_id": self.session.session_id if self.session else None,
            "inspector": self.last_inspector,
        }
