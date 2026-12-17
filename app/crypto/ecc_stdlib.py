"""Standard-library cryptographic primitives wrapper (`cryptography` / OpenSSL).

Provides NIST P-256 (ECDH / ECDSA) interoperability with `app.crypto.ecc_core`,
HKDF-SHA256 key derivation, AES-256-GCM authenticated encryption, and RSA-3072
wrappers for comparative benchmarking at the 128-bit security level.
"""

from __future__ import annotations

import hashlib
import os
from typing import Any

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

from app.crypto.ecc_core import (
    NIST_P256,
    Point,
    decode_der_signature,
    encode_der_signature,
)


def stdlib_generate_keypair() -> tuple[int, Point]:
    """Generate NIST P-256 keypair via OpenSSL and return (d_int, Point)."""
    priv = ec.generate_private_key(ec.SECP256R1())
    d = priv.private_numbers().private_value
    pub_raw = priv.public_key().public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint,
    )
    return d, Point.from_uncompressed_bytes(NIST_P256, pub_raw)


def stdlib_private_from_int(d: int) -> ec.EllipticCurvePrivateKey:
    """Construct OpenSSL SECP256R1 private key object from integer scalar d."""
    return ec.derive_private_key(d, ec.SECP256R1())


def stdlib_public_from_point(point: Point) -> ec.EllipticCurvePublicKey:
    """Construct OpenSSL SECP256R1 public key object from `Point`."""
    return ec.EllipticCurvePublicKey.from_encoded_point(
        ec.SECP256R1(), point.to_uncompressed_bytes()
    )


def stdlib_ecdh(private_key_int: int, peer_public: Point) -> bytes:
    """Execute OpenSSL ECDH key agreement and return 32-byte x-coordinate."""
    priv = stdlib_private_from_int(private_key_int)
    peer_pub = stdlib_public_from_point(peer_public)
    return priv.exchange(ec.ECDH(), peer_pub)


def stdlib_ecdsa_sign(private_key_int: int, message: bytes) -> tuple[int, int]:
    """Sign message with OpenSSL ECDSA-SHA256 and return integer tuple (r, s)."""
    priv = stdlib_private_from_int(private_key_int)
    der_sig = priv.sign(message, ec.ECDSA(hashes.SHA256()))
    return decode_der_signature(der_sig)


def stdlib_ecdsa_verify(
    public_key: Point, message: bytes, signature: tuple[int, int]
) -> bool:
    """Verify ECDSA-SHA256 signature (r, s) using OpenSSL."""
    try:
        pub = stdlib_public_from_point(public_key)
        der_sig = encode_der_signature(signature[0], signature[1])
        pub.verify(der_sig, message, ec.ECDSA(hashes.SHA256()))
        return True
    except Exception:
        return False


def derive_session_keys(
    shared_x: bytes,
    session_id: str,
    ea_x: bytes,
    eb_x: bytes,
) -> dict[str, Any]:
    """Derive 256-bit AES-GCM and metadata keys from ECDH shared x via HKDF-SHA256."""
    lo, hi = (ea_x, eb_x) if ea_x <= eb_x else (eb_x, ea_x)
    salt = hashlib.sha256(session_id.encode("utf-8") + lo + hi).digest()
    info = b"EllipGuard-v1-SessionKeys"
    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=64,
        salt=salt,
        info=info,
    )
    okm = hkdf.derive(shared_x)
    return {
        "k_enc": okm[:32],
        "k_meta": okm[32:],
        "salt": salt,
        "info": info.decode("utf-8"),
    }


def aes_gcm_encrypt(key: bytes, plaintext: bytes, aad: bytes) -> tuple[bytes, bytes]:
    """Encrypt plaintext using AES-256-GCM with fresh 96-bit random nonce and AAD."""
    nonce = os.urandom(12)
    ciphertext = AESGCM(key).encrypt(nonce, plaintext, aad)
    return nonce, ciphertext


def aes_gcm_decrypt(
    key: bytes, nonce: bytes, ciphertext: bytes, aad: bytes
) -> bytes:
    """Decrypt and authenticate AES-256-GCM ciphertext with AAD."""
    return AESGCM(key).decrypt(nonce, ciphertext, aad)


# --- RSA-3072 Primitives for Equivalent 128-bit Security Benchmarking ---
def rsa_generate_keypair(key_size: int = 3072) -> rsa.RSAPrivateKey:
    return rsa.generate_private_key(public_exponent=65537, key_size=key_size)


def rsa_oaep_encrypt(pub_key: rsa.RSAPublicKey, data: bytes) -> bytes:
    return pub_key.encrypt(
        data,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )


def rsa_oaep_decrypt(priv_key: rsa.RSAPrivateKey, ciphertext: bytes) -> bytes:
    return priv_key.decrypt(
        ciphertext,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None,
        ),
    )


def rsa_pss_sign(priv_key: rsa.RSAPrivateKey, message: bytes) -> bytes:
    return priv_key.sign(
        message,
        padding.PSS(
            mgf=padding.MGF1(hashes.SHA256()),
            salt_length=padding.PSS.MAX_LENGTH,
        ),
        hashes.SHA256(),
    )


def rsa_pss_verify(pub_key: rsa.RSAPublicKey, message: bytes, signature: bytes) -> bool:
    try:
        pub_key.verify(
            signature,
            message,
            padding.PSS(
                mgf=padding.MGF1(hashes.SHA256()),
                salt_length=padding.PSS.MAX_LENGTH,
            ),
            hashes.SHA256(),
        )
        return True
    except Exception:
        return False


def rsa_key_sizes(priv_key: rsa.RSAPrivateKey) -> dict[str, int]:
    """Return DER-encoded private/public key sizes in bytes for RSA."""
    pub_der = priv_key.public_key().public_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    priv_der = priv_key.private_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )
    return {
        "public_bytes_der": len(pub_der),
        "private_bytes_der": len(priv_der),
        "modulus_bytes": priv_key.key_size // 8,
    }


def ecc_key_sizes(private_key_int: int) -> dict[str, int]:
    """Return DER-encoded and raw SEC1 key sizes in bytes for NIST P-256."""
    priv = stdlib_private_from_int(private_key_int)
    pub_der = priv.public_key().public_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    priv_der = priv.private_bytes(
        encoding=serialization.Encoding.DER,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )
    return {
        "public_bytes_raw_uncompressed": 65,
        "public_bytes_raw_compressed": 33,
        "public_bytes_der": len(pub_der),
        "private_bytes_raw": 32,
        "private_bytes_der": len(priv_der),
    }
