"""Cross-verification tests between from-scratch ecc_core and OpenSSL stdlib (SEC-02)."""

from __future__ import annotations

import hmac

from app.crypto.ecc_core import (
    NIST_P256,
    decode_der_signature,
    ecdh_shared_secret,
    ecdsa_sign,
    ecdsa_verify,
    encode_der_signature,
    generate_keypair,
)
from app.crypto.ecc_stdlib import (
    stdlib_ecdh,
    stdlib_ecdsa_sign,
    stdlib_ecdsa_verify,
    stdlib_generate_keypair,
)


def test_ecdh_cross_verification_scratch_vs_openssl() -> None:
    for _ in range(5):
        da, qa = generate_keypair(NIST_P256)
        db, qb = stdlib_generate_keypair()

        _, secret_scratch = ecdh_shared_secret(da, qb)
        secret_openssl = stdlib_ecdh(db, qa)
        assert hmac.compare_digest(secret_scratch, secret_openssl)


def test_ecdsa_scratch_signed_verified_by_openssl() -> None:
    msg = b"EllipGuard Interop Test Message - Scratch Sign -> OpenSSL Verify"
    for deterministic in (True, False):
        d, q = generate_keypair(NIST_P256)
        sig = ecdsa_sign(NIST_P256, d, msg, deterministic=deterministic)
        assert ecdsa_verify(NIST_P256, q, msg, sig) is True
        assert stdlib_ecdsa_verify(q, msg, sig) is True
        assert stdlib_ecdsa_verify(q, msg + b"!", sig) is False


def test_ecdsa_openssl_signed_verified_by_scratch() -> None:
    msg = b"EllipGuard Interop Test Message - OpenSSL Sign -> Scratch Verify"
    d, q = stdlib_generate_keypair()
    sig = stdlib_ecdsa_sign(d, msg)
    assert ecdsa_verify(NIST_P256, q, msg, sig) is True
    assert ecdsa_verify(NIST_P256, q, msg + b"tamper", sig) is False


def test_der_signature_roundtrip() -> None:
    d, _ = generate_keypair(NIST_P256)
    r, s = ecdsa_sign(NIST_P256, d, b"DER roundtrip", deterministic=True)
    der = encode_der_signature(r, s)
    r2, s2 = decode_der_signature(der)
    assert (r, s) == (r2, s2)
