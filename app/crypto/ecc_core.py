"""From-scratch Elliptic Curve Cryptography (ECC) over prime finite fields GF(p).

Implements Weierstrass short-form elliptic curve arithmetic y^2 = x^3 + ax + b (mod p),
ECDH key agreement, ECDSA signing/verification with RFC 6979 deterministic nonces,
and ASN.1 DER signature serialization using pure Python arbitrary-precision integers.

Security Note:
    Pure Python big-integer arithmetic is NOT constant-time with respect to CPU
    cache/timing side channels. For production deployment, validate and execute
    secret-bearing operations using audited C/assembly backends such as OpenSSL
    via `app.crypto.ecc_stdlib`.
"""

from __future__ import annotations

import hashlib
import hmac
import secrets
from dataclasses import dataclass
from typing import Any


class InvalidCurveError(ValueError):
    """Raised when elliptic curve domain parameters are invalid or singular."""


class InvalidPointError(ValueError):
    """Raised when a point is not on the curve, out of field bounds, or invalid."""


class CryptoVerificationError(ValueError):
    """Raised when cryptographic signature or key validation fails."""


def mod_inv(a: int, p: int) -> int:
    """Compute multiplicative inverse of `a` modulo `p` via Extended Euclidean Algorithm."""
    a_mod = a % p
    if a_mod == 0:
        raise ZeroDivisionError("Modular inverse does not exist for 0 modulo p.")
    old_r, r = a_mod, p
    old_s, s = 1, 0
    while r != 0:
        q = old_r // r
        old_r, r = r, old_r - q * r
        old_s, s = s, old_s - q * s
    if old_r != 1:
        raise ValueError(f"Element {a_mod} is not invertible modulo {p} (gcd={old_r}).")
    return old_s % p


@dataclass(frozen=True)
class EllipticCurve:
    """Elliptic curve domain parameters over a prime finite field GF(p)."""

    name: str
    p: int
    a: int
    b: int
    gx: int
    gy: int
    n: int
    h: int = 1

    def __post_init__(self) -> None:
        if self.p <= 3:
            raise InvalidCurveError("Prime field modulus p must be greater than 3.")
        discriminant = (4 * pow(self.a, 3, self.p) + 27 * pow(self.b, 2, self.p)) % self.p
        if discriminant == 0:
            raise InvalidCurveError(
                f"Curve {self.name} is singular (4a^3 + 27b^2 == 0 mod p)."
            )
        if not self.contains(self.gx, self.gy):
            raise InvalidCurveError(f"Generator point G for {self.name} is not on the curve.")
        if self.n <= 1:
            raise InvalidCurveError("Subgroup order n must be > 1.")

    def contains(self, x: int, y: int) -> bool:
        """Return True iff affine coordinates (x, y) lie on y^2 = x^3 + ax + b (mod p)."""
        if not (0 <= x < self.p and 0 <= y < self.p):
            return False
        lhs = (y * y) % self.p
        rhs = (pow(x, 3, self.p) + self.a * x + self.b) % self.p
        return lhs == rhs

    @property
    def coord_byte_len(self) -> int:
        return (self.p.bit_length() + 7) // 8

    @property
    def scalar_byte_len(self) -> int:
        return (self.n.bit_length() + 7) // 8

    @property
    def G(self) -> Point:
        return Point(curve=self, x=self.gx, y=self.gy, is_infinity=False)

    @property
    def infinity(self) -> Point:
        return Point.infinity(self)

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "p": hex(self.p),
            "a": hex(self.a),
            "b": hex(self.b),
            "gx": hex(self.gx),
            "gy": hex(self.gy),
            "n": hex(self.n),
            "h": self.h,
            "bits": self.p.bit_length(),
        }


@dataclass(frozen=True)
class Point:
    """A point on an elliptic curve over GF(p), including the point at infinity O."""

    curve: EllipticCurve
    x: int = 0
    y: int = 0
    is_infinity: bool = False

    def __post_init__(self) -> None:
        if self.is_infinity:
            object.__setattr__(self, "x", 0)
            object.__setattr__(self, "y", 0)
            return
        if not self.curve.contains(self.x, self.y):
            raise InvalidPointError(
                f"Point ({self.x}, {self.y}) is not on curve {self.curve.name}."
            )

    @classmethod
    def infinity(cls, curve: EllipticCurve) -> Point:
        return cls(curve=curve, x=0, y=0, is_infinity=True)

    def __neg__(self) -> Point:
        if self.is_infinity:
            return self
        return Point(curve=self.curve, x=self.x, y=(-self.y) % self.curve.p)

    def __add__(self, other: Point) -> Point:
        if not isinstance(other, Point):
            return NotImplemented
        if self.curve != other.curve:
            raise InvalidPointError("Cannot add points from different curves.")
        if self.is_infinity:
            return other
        if other.is_infinity:
            return self

        p = self.curve.p
        if self.x == other.x:
            if (self.y + other.y) % p == 0:
                return Point.infinity(self.curve)
            # Point doubling: P == Q and y != 0
            if self.y == 0:
                return Point.infinity(self.curve)
            numerator = (3 * self.x * self.x + self.curve.a) % p
            denominator = (2 * self.y) % p
            lam = (numerator * mod_inv(denominator, p)) % p
        else:
            # Point addition: P != Q
            numerator = (other.y - self.y) % p
            denominator = (other.x - self.x) % p
            lam = (numerator * mod_inv(denominator, p)) % p

        xr = (lam * lam - self.x - other.x) % p
        yr = (lam * (self.x - xr) - self.y) % p
        return Point(curve=self.curve, x=xr, y=yr)

    def __sub__(self, other: Point) -> Point:
        if not isinstance(other, Point):
            return NotImplemented
        return self + (-other)

    def __rmul__(self, k: int) -> Point:
        if not isinstance(k, int):
            return NotImplemented
        result, _ = scalar_mul(k, self, trace=False)
        return result

    def to_uncompressed_bytes(self) -> bytes:
        if self.is_infinity:
            raise InvalidPointError("Point at infinity cannot be serialized as uncompressed SEC1.")
        size = self.curve.coord_byte_len
        return b"\x04" + self.x.to_bytes(size, "big") + self.y.to_bytes(size, "big")

    @classmethod
    def from_uncompressed_bytes(cls, curve: EllipticCurve, raw: bytes) -> Point:
        size = curve.coord_byte_len
        expected_len = 1 + 2 * size
        if len(raw) != expected_len or raw[0] != 0x04:
            raise InvalidPointError(
                f"Invalid uncompressed point encoding (expected {expected_len} bytes starting with 0x04)."
            )
        x = int.from_bytes(raw[1 : 1 + size], "big")
        y = int.from_bytes(raw[1 + size :], "big")
        return cls(curve=curve, x=x, y=y)

    def fingerprint(self) -> str:
        """Return formatted SHA-256 fingerprint (first 16 hex bytes) of uncompressed point."""
        digest = hashlib.sha256(self.to_uncompressed_bytes()).hexdigest()[:16].upper()
        return ":".join(digest[i : i + 4] for i in range(0, len(digest), 4))

    def to_dict(self, use_hex: bool = True) -> dict[str, Any]:
        if self.is_infinity:
            return {"is_infinity": True, "x": None, "y": None, "label": "O (infinity)"}
        if use_hex:
            return {
                "is_infinity": False,
                "x": hex(self.x),
                "y": hex(self.y),
                "x_int": str(self.x),
                "y_int": str(self.y),
            }
        return {
            "is_infinity": False,
            "x": self.x,
            "y": self.y,
        }


def _point_repr(pt: Point) -> dict[str, Any]:
    if pt.is_infinity:
        return {"is_infinity": True, "x": None, "y": None, "text": "O"}
    return {"is_infinity": False, "x": pt.x, "y": pt.y, "text": f"({pt.x}, {pt.y})"}


def scalar_mul(
    k: int, point: Point, trace: bool = False
) -> tuple[Point, list[dict[str, Any]]]:
    """Compute k * point using binary Double-and-Add (MSB to LSB).

    When `trace=True`, records each Doubling and Addition step so the UI can
    visualize scalar multiplication on small educational curves.
    """
    if k < 0:
        point = -point
        k = -k
    if k == 0 or point.is_infinity:
        return Point.infinity(point.curve), []

    steps: list[dict[str, Any]] = []
    result = Point.infinity(point.curve)
    bits = bin(k)[2:]
    step_no = 0

    for idx, bit in enumerate(bits):
        before_dbl = result
        result = result + result
        if trace:
            step_no += 1
            steps.append(
                {
                    "step": step_no,
                    "bit_index": len(bits) - 1 - idx,
                    "bit": bit,
                    "operation": "DOUBLE",
                    "formula": f"2 * {_point_repr(before_dbl)['text']}",
                    "before": _point_repr(before_dbl),
                    "after": _point_repr(result),
                }
            )
        if bit == "1":
            before_add = result
            result = result + point
            if trace:
                step_no += 1
                steps.append(
                    {
                        "step": step_no,
                        "bit_index": len(bits) - 1 - idx,
                        "bit": bit,
                        "operation": "ADD",
                        "formula": f"{_point_repr(before_add)['text']} + {_point_repr(point)['text']}",
                        "before": _point_repr(before_add),
                        "after": _point_repr(result),
                    }
                )

    return result, steps


def validate_public_key(curve: EllipticCurve, point: Point) -> Point:
    """Validate that a received public key is non-infinity, on the curve, and of order n."""
    if point.curve != curve:
        raise InvalidPointError("Public key belongs to a mismatched curve.")
    if point.is_infinity:
        raise InvalidPointError("Public key cannot be the point at infinity O.")
    if not curve.contains(point.x, point.y):
        raise InvalidPointError("Public key coordinates do not satisfy the curve equation.")
    if curve.h != 1:
        check, _ = scalar_mul(curve.n, point, trace=False)
        if not check.is_infinity:
            raise InvalidPointError("Public key does not lie in the prime-order subgroup.")
    return point


def generate_keypair(curve: EllipticCurve) -> tuple[int, Point]:
    """Generate a private scalar d in [1, n-1] using CSPRNG and public point Q = d*G."""
    d = secrets.randbelow(curve.n - 1) + 1
    q, _ = scalar_mul(d, curve.G, trace=False)
    return d, q


def ecdh_shared_secret(private_key: int, peer_public_key: Point) -> tuple[Point, bytes]:
    """Compute ECDH shared point S = d * Q_peer and return (S, big-endian x_S bytes)."""
    curve = peer_public_key.curve
    if not (1 <= private_key < curve.n):
        raise ValueError("Private key scalar out of valid range [1, n-1].")
    validated = validate_public_key(curve, peer_public_key)
    shared_point, _ = scalar_mul(private_key, validated, trace=False)
    if shared_point.is_infinity:
        raise InvalidPointError("ECDH derived the point at infinity; aborting.")
    x_bytes = shared_point.x.to_bytes(curve.coord_byte_len, "big")
    return shared_point, x_bytes


def _bits2int(data: bytes, qlen: int) -> int:
    val = int.from_bytes(data, "big")
    blen = len(data) * 8
    if blen > qlen:
        val >>= blen - qlen
    return val


def _int2octets(val: int, rlen: int) -> bytes:
    return val.to_bytes(rlen, "big")


def _bits2octets(data: bytes, curve: EllipticCurve) -> bytes:
    qlen = curve.n.bit_length()
    rlen = curve.scalar_byte_len
    z1 = _bits2int(data, qlen)
    z2 = z1 - curve.n if z1 >= curve.n else z1
    return _int2octets(z2, rlen)


def rfc6979_generate_k(curve: EllipticCurve, private_key: int, msg_hash: bytes) -> int:
    """Generate deterministic ECDSA nonce k per RFC 6979 Section 3.2 using HMAC-SHA256."""
    q = curve.n
    qlen = q.bit_length()
    rlen = curve.scalar_byte_len
    x_octets = _int2octets(private_key, rlen)
    h1_octets = _bits2octets(msg_hash, curve)

    v = b"\x01" * 32
    k = b"\x00" * 32

    k = hmac.new(k, v + b"\x00" + x_octets + h1_octets, hashlib.sha256).digest()
    v = hmac.new(k, v, hashlib.sha256).digest()
    k = hmac.new(k, v + b"\x01" + x_octets + h1_octets, hashlib.sha256).digest()
    v = hmac.new(k, v, hashlib.sha256).digest()

    while True:
        t = b""
        while len(t) < rlen:
            v = hmac.new(k, v, hashlib.sha256).digest()
            t += v
        candidate = _bits2int(t, qlen)
        if 1 <= candidate < q:
            return candidate
        k = hmac.new(k, v + b"\x00", hashlib.sha256).digest()
        v = hmac.new(k, v, hashlib.sha256).digest()


def _hash_message_int(curve: EllipticCurve, message: bytes) -> tuple[bytes, int]:
    digest = hashlib.sha256(message).digest()
    z = _bits2int(digest, curve.n.bit_length()) % curve.n
    return digest, z


def ecdsa_sign(
    curve: EllipticCurve,
    private_key: int,
    message: bytes,
    deterministic: bool = True,
    fixed_k: int | None = None,
) -> tuple[int, int]:
    """Sign `message` using ECDSA over SHA-256.

    When `fixed_k` is None, normalizes `s` to low-S (s <= n // 2) to prevent
    signature malleability. `fixed_k` is supported strictly for the educational
    ECDSA Nonce Reuse Attack simulation.
    """
    if not (1 <= private_key < curve.n):
        raise ValueError("Private key out of range [1, n-1].")
    digest, z = _hash_message_int(curve, message)
    n = curve.n

    while True:
        if fixed_k is not None:
            k = fixed_k
        elif deterministic:
            k = rfc6979_generate_k(curve, private_key, digest)
        else:
            k = secrets.randbelow(n - 1) + 1

        r_point, _ = scalar_mul(k, curve.G, trace=False)
        r = r_point.x % n
        if r == 0:
            if fixed_k is not None:
                raise ValueError("Provided fixed_k yields r == 0.")
            continue

        s = (mod_inv(k, n) * (z + r * private_key)) % n
        if s == 0:
            if fixed_k is not None:
                raise ValueError("Provided fixed_k yields s == 0.")
            continue

        if fixed_k is None and s > n // 2:
            s = n - s
        return r, s


def ecdsa_verify(
    curve: EllipticCurve,
    public_key: Point,
    message: bytes,
    signature: tuple[int, int],
) -> bool:
    """Verify ECDSA (r, s) signature against `public_key` and `message`."""
    try:
        validated_q = validate_public_key(curve, public_key)
    except InvalidPointError:
        return False

    r, s = signature
    n = curve.n
    if not (1 <= r < n and 1 <= s < n):
        return False

    _, z = _hash_message_int(curve, message)
    w = mod_inv(s, n)
    u1 = (z * w) % n
    u2 = (r * w) % n

    p1, _ = scalar_mul(u1, curve.G, trace=False)
    p2, _ = scalar_mul(u2, validated_q, trace=False)
    x_point = p1 + p2
    if x_point.is_infinity:
        return False

    size = curve.scalar_byte_len
    return hmac.compare_digest(
        (x_point.x % n).to_bytes(size, "big"),
        r.to_bytes(size, "big"),
    )


def _encode_der_int(val: int) -> bytes:
    raw = val.to_bytes((val.bit_length() + 7) // 8 or 1, "big")
    if raw[0] & 0x80:
        raw = b"\x00" + raw
    return b"\x02" + bytes([len(raw)]) + raw


def encode_der_signature(r: int, s: int) -> bytes:
    """Encode (r, s) ECDSA signature into ASN.1 DER format compatible with OpenSSL."""
    body = _encode_der_int(r) + _encode_der_int(s)
    if len(body) >= 128:
        raise ValueError("DER signature length exceeds short-form encoding.")
    return b"\x30" + bytes([len(body)]) + body


def decode_der_signature(der: bytes) -> tuple[int, int]:
    """Decode ASN.1 DER ECDSA signature into integer pair (r, s)."""
    if len(der) < 8 or der[0] != 0x30:
        raise CryptoVerificationError("Invalid DER signature header.")
    total_len = der[1]
    if total_len + 2 != len(der):
        raise CryptoVerificationError("Malformed DER signature length.")
    idx = 2
    if der[idx] != 0x02:
        raise CryptoVerificationError("Expected INTEGER tag for r.")
    r_len = der[idx + 1]
    r = int.from_bytes(der[idx + 2 : idx + 2 + r_len], "big")
    idx += 2 + r_len
    if idx >= len(der) or der[idx] != 0x02:
        raise CryptoVerificationError("Expected INTEGER tag for s.")
    s_len = der[idx + 1]
    s = int.from_bytes(der[idx + 2 : idx + 2 + s_len], "big")
    if idx + 2 + s_len != len(der):
        raise CryptoVerificationError("Trailing bytes in DER signature.")
    return r, s


def enumerate_curve_points(curve: EllipticCurve) -> list[dict[str, int]]:
    """Enumerate all affine points on a small prime curve (p <= 500) for visualization."""
    if curve.p > 500:
        raise ValueError("Point enumeration is restricted to small educational curves (p <= 500).")
    points: list[dict[str, int]] = []
    for x in range(curve.p):
        rhs = (pow(x, 3, curve.p) + curve.a * x + curve.b) % curve.p
        for y in range(curve.p):
            if (y * y) % curve.p == rhs:
                points.append({"x": x, "y": y})
    return points


# --- Standard NIST P-256 (secp256r1) Domain Parameters ---
NIST_P256 = EllipticCurve(
    name="NIST P-256 (secp256r1)",
    p=0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF,
    a=0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFC,
    b=0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B,
    gx=0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296,
    gy=0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5,
    n=0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551,
    h=1,
)

# --- Small Prime-Order Non-Anomalous Curve for Live ECC Inspector ---
EDU_CURVE_97 = EllipticCurve(
    name="Edu-97 (y^2 = x^3 + 2x + 14 mod 97)",
    p=97,
    a=2,
    b=14,
    gx=4,
    gy=38,
    n=101,
    h=1,
)

# --- Small Curves for Baby-Step Giant-Step (BSGS) ECDLP Complexity Demo ---
BSGS_CURVES: list[EllipticCurve] = [
    EllipticCurve(name="Toy-10bit (p=1009)", p=1009, a=2, b=18, gx=1, gy=358, n=263, h=1),
    EllipticCurve(name="Toy-14bit (p=16381)", p=16381, a=2, b=16, gx=2, gy=2202, n=16567, h=1),
    EllipticCurve(name="Toy-17bit (p=131071)", p=131071, a=2, b=8, gx=1, gy=13633, n=65677, h=1),
    EllipticCurve(name="Toy-20bit (p=1048573)", p=1048573, a=2, b=9, gx=1, gy=2048, n=1049603, h=1),
]
