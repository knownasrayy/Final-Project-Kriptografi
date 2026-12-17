"""Unit tests for from-scratch elliptic curve arithmetic over GF(p) (SEC-01)."""

from __future__ import annotations

import pytest

from app.crypto.ecc_core import (
    EDU_CURVE_97,
    NIST_P256,
    EllipticCurve,
    InvalidCurveError,
    InvalidPointError,
    Point,
    enumerate_curve_points,
    generate_keypair,
    mod_inv,
    scalar_mul,
)


def test_singular_curve_rejected() -> None:
    # y^2 = x^3 (mod 7) has a=0, b=0 -> 4a^3 + 27b^2 = 0
    with pytest.raises(InvalidCurveError):
        EllipticCurve(name="Singular", p=7, a=0, b=0, gx=1, gy=1, n=7)


def test_off_curve_point_rejected() -> None:
    g = NIST_P256.G
    with pytest.raises(InvalidPointError):
        Point(curve=NIST_P256, x=g.x, y=(g.y + 1) % NIST_P256.p)


def test_abelian_group_axioms_edu_97() -> None:
    pts = enumerate_curve_points(EDU_CURVE_97)
    assert len(pts) + 1 == EDU_CURVE_97.n  # 100 affine points + O = 101

    p = Point(EDU_CURVE_97, pts[1]["x"], pts[1]["y"])
    q = Point(EDU_CURVE_97, pts[7]["x"], pts[7]["y"])
    r = Point(EDU_CURVE_97, pts[15]["x"], pts[15]["y"])
    inf = EDU_CURVE_97.infinity

    # Identity & Inverse
    assert p + inf == p
    assert inf + p == p
    assert p + (-p) == inf

    # Commutativity & Associativity
    assert p + q == q + p
    assert (p + q) + r == p + (q + r)

    # Doubling & Order
    assert p + p == 2 * p
    assert EDU_CURVE_97.n * EDU_CURVE_97.G == inf


def test_point_doubling_y_zero_returns_infinity() -> None:
    # Curve y^2 = x^3 + x mod 5 has point (0, 0) where y == 0
    c5 = EllipticCurve(name="Small-5", p=5, a=1, b=0, gx=0, gy=0, n=4)
    p0 = Point(c5, 0, 0)
    assert p0 + p0 == c5.infinity


def test_p256_order_and_scalar_mul_trace() -> None:
    assert NIST_P256.n * NIST_P256.G == NIST_P256.infinity
    d, q = generate_keypair(NIST_P256)
    assert 1 <= d < NIST_P256.n
    assert not q.is_infinity

    pt, steps = scalar_mul(23, EDU_CURVE_97.G, trace=True)
    assert pt == 23 * EDU_CURVE_97.G
    assert len(steps) > 0
    assert steps[-1]["after"]["x"] == pt.x
    assert steps[-1]["after"]["y"] == pt.y


def test_mod_inv_zero_raises() -> None:
    with pytest.raises(ZeroDivisionError):
        mod_inv(0, 97)
