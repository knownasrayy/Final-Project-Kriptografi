"""Interactive ECC Security & Attack Simulation Lab.

Implements six real cryptographic attack & defense demonstrations:
1. MITM Attack (Plain ECDH vs Authenticated ECDHE)
2. Ciphertext / AAD Bit-Flip Tampering (AES-256-GCM + ECDSA)
3. Replay Attack (Monotonic Sequence Number inside signed AAD)
4. Invalid Curve Point Injection (Explicit point validation)
5. ECDSA Nonce Reuse Key Recovery (Algebraic private-key recovery vs RFC 6979)
6. ECDLP Complexity Demo (Baby-Step Giant-Step solver over small prime curves)
"""

from __future__ import annotations

import hmac
import math
import secrets
import time
from typing import Any

from app.crypto.ecc_core import (
    BSGS_CURVES,
    NIST_P256,
    InvalidPointError,
    Point,
    ecdh_shared_secret,
    ecdsa_sign,
    ecdsa_verify,
    generate_keypair,
    mod_inv,
    validate_public_key,
)
from app.crypto.ecc_stdlib import aes_gcm_decrypt, aes_gcm_encrypt, derive_session_keys
from app.crypto.protocol import EllipGuardSessionManager, ReplayDetectedError, TamperDetectedError


def sim_mitm_attack() -> dict[str, Any]:
    """Compare vulnerable unauthenticated ECDH against EllipGuard Authenticated ECDHE."""
    # Vulnerable plain ECDH (no ECDSA signatures)
    ea_d, ea_q = generate_keypair(NIST_P256)
    eb_d, eb_q = generate_keypair(NIST_P256)
    em_d, em_q = generate_keypair(NIST_P256)

    # Mallory intercepts both sides and establishes separate keys
    _, s_am = ecdh_shared_secret(em_d, ea_q)
    _, s_mb = ecdh_shared_secret(em_d, eb_q)
    _, s_alice_plain = ecdh_shared_secret(ea_d, em_q)
    _, s_bob_plain = ecdh_shared_secret(eb_d, em_q)

    plain_hijacked = hmac.compare_digest(s_alice_plain, s_am) and hmac.compare_digest(
        s_bob_plain, s_mb
    )

    # Protected Authenticated ECDHE via EllipGuardSessionManager
    mgr = EllipGuardSessionManager()
    blocked_msg = ""
    protected_blocked = False
    try:
        mgr.run_handshake(engine="from_scratch", mallory_mitm=True, require_ecdsa_auth=True)
    except Exception as exc:
        protected_blocked = True
        blocked_msg = str(exc)

    return {
        "id": "mitm",
        "title": "Man-in-the-Middle (MITM) Attack",
        "status": "PROTECTED" if (plain_hijacked and protected_blocked) else "FAILED",
        "vulnerable_case": {
            "label": "ECDH Polos Tanpa Autentikasi ECDSA",
            "outcome": "VULNERABLE" if plain_hijacked else "SAFE",
            "mallory_intercepted": plain_hijacked,
            "detail": (
                "Mallory mengganti E_A dan E_B dengan E_M. Alice berbagi kunci dengan Mallory "
                "(shared_x=" + s_am.hex()[:16] + "...), Bob juga berbagi kunci berbeda dengan Mallory "
                "(shared_x=" + s_mb.hex()[:16] + "...). Mallory dapat mendekripsi & mengubah pesan."
            ),
        },
        "protected_case": {
            "label": "EllipGuard Authenticated ECDHE (ECDH + ECDSA)",
            "outcome": "PROTECTED" if protected_blocked else "VULNERABLE",
            "blocked": protected_blocked,
            "detail": blocked_msg,
        },
        "takeaway": "Tanda tangan ECDSA pada kunci ephemeral mengikat kunci sesi ke identitas pemilik yang sah.",
    }


def sim_ciphertext_tampering() -> dict[str, Any]:
    """Demonstrate detection of 1-bit tampering in ciphertext and AAD."""
    mgr = EllipGuardSessionManager()
    mgr.run_handshake(engine="from_scratch")
    res = mgr.send_chat(
        sender_id="alice",
        message="Transfer Rp 10.000.000 ke Rekening 123456",
        tamper_ciphertext=True,
    )
    blocked = not res["delivery"]["delivered"]
    return {
        "id": "tamper",
        "title": "Ciphertext & AAD Bit-Flip Tampering",
        "status": "PROTECTED" if blocked else "VULNERABLE",
        "vulnerable_case": {
            "label": "Enkripsi Tanpa Integritas (mis. AES-CBC polos / tanpa MAC)",
            "outcome": "VULNERABLE",
            "detail": "Bit-flip pada ciphertext menghasilkan perubahan plaintext tak terdeteksi atau padding oracle.",
        },
        "protected_case": {
            "label": "EllipGuard (ECDSA Signature + AES-256-GCM Tag + AAD)",
            "outcome": "PROTECTED" if blocked else "VULNERABLE",
            "blocked": blocked,
            "wire_seq_no": res["wire_packet"]["seq_no"],
            "detail": res["delivery"]["error"],
        },
        "takeaway": "Setiap perubahan 1 bit pada ciphertext, nonce, atau AAD langsung ditolak oleh ECDSA & GCM tag.",
    }


def sim_replay_attack() -> dict[str, Any]:
    """Demonstrate monotonic sequence-number replay protection inside signed AAD."""
    mgr = EllipGuardSessionManager()
    mgr.run_handshake(engine="from_scratch")
    first = mgr.send_chat(sender_id="alice", message="Otorisasi transaksi #1")
    replayed = mgr.send_chat(sender_id="alice", message="", replay_previous=True)
    blocked = first["delivery"]["delivered"] and not replayed["delivery"]["delivered"]
    return {
        "id": "replay",
        "title": "Packet Replay Attack",
        "status": "PROTECTED" if blocked else "VULNERABLE",
        "vulnerable_case": {
            "label": "Protokol Tanpa Sequence Number / Nonce Sesi",
            "outcome": "VULNERABLE",
            "detail": "Penyerang dapat mengirim ulang paket ciphertext+signature asli dan penerima mengeksekusinya dua kali.",
        },
        "protected_case": {
            "label": "EllipGuard Monotonic seq_no dalam Signed AAD",
            "outcome": "PROTECTED" if blocked else "VULNERABLE",
            "first_delivery": first["delivery"]["status"],
            "replay_delivery": replayed["delivery"]["status"],
            "detail": replayed["delivery"]["error"],
        },
        "takeaway": "Nomor urut (seq_no) diikat secara kriptografis oleh AAD dan ECDSA sehingga paket lama ditolak.",
    }


def sim_invalid_curve_attack() -> dict[str, Any]:
    """Demonstrate rejection of off-curve coordinates and point at infinity."""
    d_bob, _ = generate_keypair(NIST_P256)
    g = NIST_P256.G
    off_curve_rejected = False
    off_curve_err = ""
    infinity_rejected = False
    infinity_err = ""

    # Attempt 1: Construct tampered coordinates (g.x, (g.y + 1) % p) off the curve
    try:
        bad_pt = Point(curve=NIST_P256, x=g.x, y=(g.y + 1) % NIST_P256.p)
        ecdh_shared_secret(d_bob, bad_pt)
    except InvalidPointError as exc:
        off_curve_rejected = True
        off_curve_err = str(exc)

    # Attempt 2: Inject point at infinity O
    try:
        validate_public_key(NIST_P256, Point.infinity(NIST_P256))
    except InvalidPointError as exc:
        infinity_rejected = True
        infinity_err = str(exc)

    protected = off_curve_rejected and infinity_rejected
    return {
        "id": "invalid_point",
        "title": "Invalid Curve Point & Infinity Injection",
        "status": "PROTECTED" if protected else "VULNERABLE",
        "vulnerable_case": {
            "label": "ECDH Tanpa Validasi Titik Kurva",
            "outcome": "VULNERABLE",
            "detail": "Tanpa pengecekan y^2 == x^3 + ax + b (mod p), penyerang dapat memaksa titik pada kurva lemah dan membocorkan bit kunci privat.",
        },
        "protected_case": {
            "label": "EllipGuard Point Validation + Reject O",
            "outcome": "PROTECTED" if protected else "VULNERABLE",
            "off_curve_error": off_curve_err,
            "infinity_error": infinity_err,
            "detail": f"Titik luar kurva ditolak ({off_curve_err}); titik O ditolak ({infinity_err}).",
        },
        "takeaway": "Seluruh titik peer wajib diverifikasi keanggotaan kurva & non-infinity sebelum perkalian skalar.",
    }


def sim_ecdsa_nonce_reuse() -> dict[str, Any]:
    """Demonstrate full ECDSA private-key recovery when nonce k is reused vs RFC 6979."""
    d_orig, q_pub = generate_keypair(NIST_P256)
    n = NIST_P256.n
    reused_k = secrets.randbelow(n - 1) + 1

    msg1 = b"EllipGuard Message #1: Transfer Approved"
    msg2 = b"EllipGuard Message #2: Key Rotation"

    r1, s1 = ecdsa_sign(NIST_P256, d_orig, msg1, deterministic=False, fixed_k=reused_k)
    r2, s2 = ecdsa_sign(NIST_P256, d_orig, msg2, deterministic=False, fixed_k=reused_k)

    import hashlib

    z1 = int.from_bytes(hashlib.sha256(msg1).digest(), "big") % n
    z2 = int.from_bytes(hashlib.sha256(msg2).digest(), "big") % n

    # Algebraic recovery: k = (z1 - z2) * (s1 - s2)^-1 mod n; d = r^-1 * (s1 * k - z1) mod n
    k_recovered = ((z1 - z2) * mod_inv((s1 - s2) % n, n)) % n
    d_recovered = (mod_inv(r1, n) * ((s1 * k_recovered - z1) % n)) % n
    key_compromised = d_recovered == d_orig

    # Safe mode: RFC 6979 deterministic nonce produces distinct k per message
    r_safe1, s_safe1 = ecdsa_sign(NIST_P256, d_orig, msg1, deterministic=True)
    r_safe2, s_safe2 = ecdsa_sign(NIST_P256, d_orig, msg2, deterministic=True)
    safe_distinct_r = r_safe1 != r_safe2

    return {
        "id": "nonce_reuse",
        "title": "ECDSA Nonce Reuse Key-Recovery Attack",
        "status": "PROTECTED" if (key_compromised and safe_distinct_r) else "FAILED",
        "vulnerable_case": {
            "label": "ECDSA Nonce k Dipakai Ulang (Cacat RNG)",
            "outcome": "VULNERABLE (KEY_COMPROMISED)" if key_compromised else "SAFE",
            "r1_hex": hex(r1),
            "r2_hex": hex(r2),
            "r_identical": r1 == r2,
            "k_recovered_matches": k_recovered == reused_k,
            "d_original_hex": hex(d_orig),
            "d_recovered_hex": hex(d_recovered),
            "d_recovered_matches": key_compromised,
            "detail": (
                "Karena r1 == r2, penyerang menghitung k = (z1 - z2)(s1 - s2)^-1 mod n "
                "lalu d = r^-1(s1*k - z1) mod n. Kunci privat pulih 100% identik!"
            ),
        },
        "protected_case": {
            "label": "EllipGuard Mode Aman (RFC 6979 Deterministic Nonce)",
            "outcome": "PROTECTED" if safe_distinct_r else "VULNERABLE",
            "r_safe1_hex": hex(r_safe1),
            "r_safe2_hex": hex(r_safe2),
            "distinct_r": safe_distinct_r,
            "detail": (
                "RFC 6979 menurunkan k via HMAC-SHA256(d, H(m)), sehingga pesan berbeda "
                "selalu menghasilkan nilai k dan r yang unik tanpa bergantung kualitas RNG."
            ),
        },
        "takeaway": "Kegagalan RNG pada ECDSA berakibat fatal; RFC 6979 mengeliminasi risiko nonce reuse.",
    }


def _solve_bsgs(curve_idx: int, target_d: int | None = None) -> dict[str, Any]:
    curve = BSGS_CURVES[curve_idx]
    if target_d is None:
        target_d = secrets.randbelow(curve.n - 2) + 2
    q_point = target_d * curve.G

    t0 = time.perf_counter()
    m = math.isqrt(curve.n) + 1

    # Baby steps: j*G -> j for j in [0, m)
    baby: dict[tuple[int, int] | None, int] = {}
    cur = curve.infinity
    for j in range(m):
        key = None if cur.is_infinity else (cur.x, cur.y)
        if key not in baby:
            baby[key] = j
        cur = cur + curve.G

    # Giant steps: Q - i*(m*G)
    m_g = m * curve.G
    gamma = q_point
    found_d: int | None = None
    giant_steps = 0
    for i in range(m + 1):
        giant_steps += 1
        g_key = None if gamma.is_infinity else (gamma.x, gamma.y)
        if g_key in baby:
            found_d = (i * m + baby[g_key]) % curve.n
            break
        gamma = gamma - m_g

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 3)
    return {
        "curve": curve.name,
        "bits": curve.p.bit_length(),
        "p": curve.p,
        "order_n": curve.n,
        "target_d": target_d,
        "recovered_d": found_d,
        "solved": found_d == target_d,
        "steps_taken": m + giant_steps,
        "elapsed_ms": elapsed_ms,
    }


def sim_bsgs_ecdlp() -> dict[str, Any]:
    """Measure Baby-Step Giant-Step ECDLP runtime growth across 10-20 bit curves."""
    runs = [_solve_bsgs(i) for i in range(len(BSGS_CURVES))]
    all_solved = all(r["solved"] for r in runs)
    return {
        "id": "bsgs_ecdlp",
        "title": "ECDLP Complexity Scaling (Baby-Step Giant-Step)",
        "status": "VERIFIED" if all_solved else "FAILED",
        "runs": runs,
        "p256_comparison": {
            "bits": 256,
            "expected_ops_approx": "2^128 (~3.4 x 10^38 operasi grup)",
            "memory_required": "~3.4 x 10^38 titik kurva (mustahil secara komputasi)",
        },
        "takeaway": (
            "Kompleksitas pemecahan ECDLP tumbuh eksponensial O(sqrt(n)) ~ O(2^(b/2)). "
            "Kurva kecil (<20 bit) terpecahkan dalam milidetik, sedangkan NIST P-256 butuh ~2^128 langkah."
        ),
    }


ATTACK_HANDLERS = {
    "mitm": sim_mitm_attack,
    "tamper": sim_ciphertext_tampering,
    "replay": sim_replay_attack,
    "invalid_point": sim_invalid_curve_attack,
    "nonce_reuse": sim_ecdsa_nonce_reuse,
    "bsgs_ecdlp": sim_bsgs_ecdlp,
}


def run_attack(attack_id: str) -> dict[str, Any]:
    """Dispatch a single attack simulation or all six simulations."""
    if attack_id == "all":
        results = [fn() for fn in ATTACK_HANDLERS.values()]
        return {"attack_id": "all", "results": results}
    if attack_id not in ATTACK_HANDLERS:
        raise ValueError(
            f"Unknown attack_id '{attack_id}'. Valid options: {list(ATTACK_HANDLERS.keys()) + ['all']}"
        )
    return {"attack_id": attack_id, "result": ATTACK_HANDLERS[attack_id]()}
