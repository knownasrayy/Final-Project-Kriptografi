"""Performance and footprint benchmark: ECC NIST P-256 vs RSA-3072 (128-bit security).

Also provides CSV and 300-DPI Matplotlib PNG export styled per the
ITS Visual Identity Guideline 2026 (`its_brand_guideline_2026.md`).
"""

from __future__ import annotations

import csv
import io
import os
import statistics
import time
from typing import Any

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

from app.crypto.ecc_core import NIST_P256, ecdh_shared_secret, ecdsa_sign, ecdsa_verify, generate_keypair
from app.crypto.ecc_stdlib import (
    aes_gcm_decrypt,
    aes_gcm_encrypt,
    ecc_key_sizes,
    rsa_generate_keypair,
    rsa_key_sizes,
    rsa_oaep_decrypt,
    rsa_oaep_encrypt,
    rsa_pss_sign,
    rsa_pss_verify,
    stdlib_ecdh,
    stdlib_ecdsa_sign,
    stdlib_ecdsa_verify,
    stdlib_generate_keypair,
)

# Official ITS 2026 Color Tokens
ITS_BLUE_PRIMARY = "#233F7C"
ITS_BLUE_ACTION = "#127BBE"
ITS_SKY = "#75BDE0"
ITS_GOLD = "#FDBB16"
ITS_VERIFIED = "#12B0A2"
ITS_INK_DARK = "#192841"
ITS_INK_BODY = "#231F20"
ITS_GRID = "#E6EDF7"


def _time_op(fn, iterations: int) -> dict[str, float]:
    samples_ms: list[float] = []
    for _ in range(iterations):
        t0 = time.perf_counter()
        fn()
        samples_ms.append((time.perf_counter() - t0) * 1000.0)
    return {
        "mean_ms": round(statistics.mean(samples_ms), 3),
        "median_ms": round(statistics.median(samples_ms), 3),
        "min_ms": round(min(samples_ms), 3),
        "max_ms": round(max(samples_ms), 3),
        "iterations": iterations,
    }


def run_benchmark(iterations: int = 12) -> dict[str, Any]:
    """Run fair warm-up + timed benchmark for ECC P-256 (stdlib & scratch) vs RSA-3072."""
    iterations = max(3, min(iterations, 50))
    rsa_keygen_iters = min(iterations, 5)
    scratch_iters = min(iterations, 10)

    sample_msg = b"EllipGuard Benchmark Payload - NIST P-256 vs RSA-3072 (128-bit security)"
    session_secret_32b = os.urandom(32)

    # Warm-up & prepare reusable keys
    da, qa = stdlib_generate_keypair()
    db, qb = stdlib_generate_keypair()
    rsa_priv = rsa_generate_keypair(3072)
    rsa_pub = rsa_priv.public_key()

    # Pre-compute signatures / ciphertexts for verify/decrypt timings
    sig_std = stdlib_ecdsa_sign(da, sample_msg)
    sig_scratch = ecdsa_sign(NIST_P256, da, sample_msg, deterministic=True)
    sig_rsa = rsa_pss_sign(rsa_priv, sample_msg)
    ct_rsa = rsa_oaep_encrypt(rsa_pub, session_secret_32b)

    # --- 1. ECC P-256 (stdlib / OpenSSL) ---
    ecc_std_timings = {
        "keygen": _time_op(stdlib_generate_keypair, iterations),
        "key_exchange": _time_op(lambda: stdlib_ecdh(da, qb), iterations),
        "sign": _time_op(lambda: stdlib_ecdsa_sign(da, sample_msg), iterations),
        "verify": _time_op(lambda: stdlib_ecdsa_verify(qa, sample_msg, sig_std), iterations),
    }

    # --- 2. ECC P-256 (from_scratch pure Python) ---
    ecc_scratch_timings = {
        "keygen": _time_op(lambda: generate_keypair(NIST_P256), scratch_iters),
        "key_exchange": _time_op(lambda: ecdh_shared_secret(da, qb), scratch_iters),
        "sign": _time_op(
            lambda: ecdsa_sign(NIST_P256, da, sample_msg, deterministic=True), scratch_iters
        ),
        "verify": _time_op(
            lambda: ecdsa_verify(NIST_P256, qa, sample_msg, sig_scratch), scratch_iters
        ),
    }

    # --- 3. RSA-3072 (stdlib / OpenSSL) ---
    rsa_timings = {
        "keygen": _time_op(lambda: rsa_generate_keypair(3072), rsa_keygen_iters),
        "key_exchange": _time_op(
            lambda: (
                rsa_oaep_encrypt(rsa_pub, session_secret_32b),
                rsa_oaep_decrypt(rsa_priv, ct_rsa),
            ),
            iterations,
        ),
        "sign": _time_op(lambda: rsa_pss_sign(rsa_priv, sample_msg), iterations),
        "verify": _time_op(lambda: rsa_pss_verify(rsa_pub, sample_msg, sig_rsa), iterations),
    }

    # --- 4. Key & Signature Size Comparison ---
    ecc_sz = ecc_key_sizes(da)
    rsa_sz = rsa_key_sizes(rsa_priv)
    sizes = {
        "ecc_p256": {
            "security_bits": 128,
            "key_bits": 256,
            "public_key_raw_bytes": ecc_sz["public_bytes_raw_uncompressed"],
            "public_key_der_bytes": ecc_sz["public_bytes_der"],
            "private_key_der_bytes": ecc_sz["private_bytes_der"],
            "signature_bytes": 64,  # raw (r, s)
            "signature_der_bytes": 72,  # worst-case P-256 DER
        },
        "rsa_3072": {
            "security_bits": 128,
            "key_bits": 3072,
            "public_key_raw_bytes": rsa_sz["modulus_bytes"],
            "public_key_der_bytes": rsa_sz["public_bytes_der"],
            "private_key_der_bytes": rsa_sz["private_bytes_der"],
            "signature_bytes": len(sig_rsa),
            "signature_der_bytes": len(sig_rsa),
        },
    }

    # --- 5. AES-256-GCM File Payload Throughput ---
    aes_key = os.urandom(32)
    aad = b"EllipGuard-Benchmark-AAD"
    throughput: list[dict[str, Any]] = []
    for label, size_bytes in [("100 KB", 100 * 1024), ("1 MB", 1024 * 1024), ("5 MB", 5 * 1024 * 1024)]:
        buf = os.urandom(size_bytes)
        t0 = time.perf_counter()
        nonce, ct = aes_gcm_encrypt(aes_key, buf, aad)
        enc_ms = (time.perf_counter() - t0) * 1000.0
        t1 = time.perf_counter()
        _ = aes_gcm_decrypt(aes_key, nonce, ct, aad)
        dec_ms = (time.perf_counter() - t1) * 1000.0
        mb = size_bytes / (1024 * 1024)
        throughput.append(
            {
                "payload": label,
                "size_bytes": size_bytes,
                "encrypt_ms": round(enc_ms, 2),
                "decrypt_ms": round(dec_ms, 2),
                "encrypt_mb_s": round(mb / (enc_ms / 1000.0), 1) if enc_ms > 0 else 0.0,
                "decrypt_mb_s": round(mb / (dec_ms / 1000.0), 1) if dec_ms > 0 else 0.0,
            }
        )

    keygen_speedup = round(
        rsa_timings["keygen"]["mean_ms"] / max(ecc_std_timings["keygen"]["mean_ms"], 1e-6), 1
    )
    sign_speedup = round(
        rsa_timings["sign"]["mean_ms"] / max(ecc_std_timings["sign"]["mean_ms"], 1e-6), 1
    )

    return {
        "iterations": iterations,
        "rsa_keygen_iterations": rsa_keygen_iters,
        "scratch_iterations": scratch_iters,
        "timings": {
            "ecc_stdlib": ecc_std_timings,
            "ecc_from_scratch": ecc_scratch_timings,
            "rsa_3072": rsa_timings,
        },
        "sizes": sizes,
        "throughput": throughput,
        "highlights": {
            "key_size_ratio": "1 : 12 (256-bit vs 3072-bit)",
            "signature_size_ratio": f"64 B vs {len(sig_rsa)} B ({round(len(sig_rsa)/64, 1)}x lebih kecil)",
            "keygen_speedup_ecc_vs_rsa": f"{keygen_speedup}x lebih cepat",
            "sign_speedup_ecc_vs_rsa": f"{sign_speedup}x lebih cepat",
        },
    }


def export_benchmark_csv(data: dict[str, Any]) -> str:
    """Serialize benchmark timings, sizes, and AES throughput into CSV text."""
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Section", "Metric", "ECC_P256_Stdlib", "ECC_P256_FromScratch", "RSA_3072_Stdlib", "Unit"])

    t = data["timings"]
    for op in ["keygen", "key_exchange", "sign", "verify"]:
        writer.writerow(
            [
                "Latency (Mean)",
                op,
                t["ecc_stdlib"][op]["mean_ms"],
                t["ecc_from_scratch"][op]["mean_ms"],
                t["rsa_3072"][op]["mean_ms"],
                "ms",
            ]
        )

    sz = data["sizes"]
    writer.writerow(["Size", "Security Level", 128, 128, 128, "bits"])
    writer.writerow(
        [
            "Size",
            "Public Key (DER)",
            sz["ecc_p256"]["public_key_der_bytes"],
            sz["ecc_p256"]["public_key_der_bytes"],
            sz["rsa_3072"]["public_key_der_bytes"],
            "bytes",
        ]
    )
    writer.writerow(
        [
            "Size",
            "Private Key (DER)",
            sz["ecc_p256"]["private_key_der_bytes"],
            sz["ecc_p256"]["private_key_der_bytes"],
            sz["rsa_3072"]["private_key_der_bytes"],
            "bytes",
        ]
    )
    writer.writerow(
        [
            "Size",
            "Signature Size",
            sz["ecc_p256"]["signature_bytes"],
            sz["ecc_p256"]["signature_bytes"],
            sz["rsa_3072"]["signature_bytes"],
            "bytes",
        ]
    )

    writer.writerow([])
    writer.writerow(["AES-256-GCM Throughput", "Payload", "Encrypt (ms)", "Decrypt (ms)", "Encrypt (MB/s)", "Decrypt (MB/s)"])
    for row in data["throughput"]:
        writer.writerow(
            [
                "AES-256-GCM",
                row["payload"],
                row["encrypt_ms"],
                row["decrypt_ms"],
                row["encrypt_mb_s"],
                row["decrypt_mb_s"],
            ]
        )
    return buf.getvalue()


def export_benchmark_png(data: dict[str, Any]) -> bytes:
    """Render a 300-DPI comparative PNG figure using the ITS 2026 visual palette."""
    plt.rcParams.update(
        {
            "font.family": "sans-serif",
            "font.sans-serif": ["Work Sans", "DejaVu Sans", "Arial"],
            "axes.edgecolor": "#CBD7E8",
            "axes.linewidth": 0.9,
            "text.color": ITS_INK_BODY,
            "axes.labelcolor": ITS_INK_DARK,
            "xtick.color": ITS_INK_BODY,
            "ytick.color": ITS_INK_BODY,
        }
    )

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5.2), dpi=300)
    fig.patch.set_facecolor("#FFFFFF")

    # Panel 1: Operation Latency (ms, log scale for readability)
    ops = ["keygen", "key_exchange", "sign", "verify"]
    op_labels = ["KeyGen", "Key Exchange", "Sign", "Verify"]
    x = list(range(len(ops)))
    width = 0.25

    t = data["timings"]
    y_std = [max(t["ecc_stdlib"][o]["mean_ms"], 0.005) for o in ops]
    y_scr = [max(t["ecc_from_scratch"][o]["mean_ms"], 0.005) for o in ops]
    y_rsa = [max(t["rsa_3072"][o]["mean_ms"], 0.005) for o in ops]

    ax1.set_facecolor("#FFFFFF")
    ax1.grid(axis="y", color=ITS_GRID, linestyle="-", linewidth=0.8, zorder=0)
    b1 = ax1.bar([i - width for i in x], y_std, width, label="ECC P-256 (Stdlib)", color=ITS_BLUE_ACTION, zorder=3)
    b2 = ax1.bar(x, y_scr, width, label="ECC P-256 (From-Scratch)", color=ITS_SKY, zorder=3)
    b3 = ax1.bar([i + width for i in x], y_rsa, width, label="RSA-3072 (Stdlib)", color=ITS_BLUE_PRIMARY, zorder=3)

    ax1.set_yscale("log")
    ax1.set_xticks(x)
    ax1.set_xticklabels(op_labels, fontsize=10, fontweight="bold")
    ax1.set_ylabel("Latensi Rata-rata (ms, skala log)", fontsize=10)
    ax1.set_title("Perbandingan Waktu Operasi (ms)", fontsize=12, fontweight="bold", color=ITS_BLUE_PRIMARY, pad=12)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)
    ax1.legend(frameon=False, fontsize=8.5, loc="upper right")

    for bars in (b1, b2, b3):
        for bar in bars:
            h = bar.get_height()
            ax1.annotate(
                f"{h:.2f}" if h < 10 else f"{h:.1f}",
                xy=(bar.get_x() + bar.get_width() / 2, h),
                xytext=(0, 3),
                textcoords="offset points",
                ha="center",
                va="bottom",
                fontsize=7.2,
                color=ITS_INK_DARK,
            )

    # Panel 2: Key & Signature Footprint (Bytes)
    sz = data["sizes"]
    sz_labels = ["Public Key (DER)", "Private Key (DER)", "Signature"]
    ecc_bytes = [
        sz["ecc_p256"]["public_key_der_bytes"],
        sz["ecc_p256"]["private_key_der_bytes"],
        sz["ecc_p256"]["signature_bytes"],
    ]
    rsa_bytes = [
        sz["rsa_3072"]["public_key_der_bytes"],
        sz["rsa_3072"]["private_key_der_bytes"],
        sz["rsa_3072"]["signature_bytes"],
    ]

    x2 = list(range(len(sz_labels)))
    w2 = 0.34
    ax2.set_facecolor("#FFFFFF")
    ax2.grid(axis="y", color=ITS_GRID, linestyle="-", linewidth=0.8, zorder=0)
    sb1 = ax2.bar([i - w2 / 2 for i in x2], ecc_bytes, w2, label="ECC P-256 (128-bit sec)", color=ITS_BLUE_ACTION, zorder=3)
    sb2 = ax2.bar([i + w2 / 2 for i in x2], rsa_bytes, w2, label="RSA-3072 (128-bit sec)", color=ITS_GOLD, zorder=3)

    ax2.set_xticks(x2)
    ax2.set_xticklabels(sz_labels, fontsize=10, fontweight="bold")
    ax2.set_ylabel("Ukuran (Bytes)", fontsize=10)
    ax2.set_title("Perbandingan Ukuran Kunci & Tanda Tangan (Bytes)", fontsize=12, fontweight="bold", color=ITS_BLUE_PRIMARY, pad=12)
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)
    ax2.legend(frameon=False, fontsize=8.5, loc="upper left")

    for bars in (sb1, sb2):
        for bar in bars:
            h = bar.get_height()
            ax2.annotate(
                f"{int(h)} B",
                xy=(bar.get_x() + bar.get_width() / 2, h),
                xytext=(0, 3),
                textcoords="offset points",
                ha="center",
                va="bottom",
                fontsize=8,
                fontweight="bold",
                color=ITS_INK_DARK,
            )

    fig.suptitle(
        "EllipGuard Benchmark: ECC NIST P-256 vs RSA-3072 (Keamanan Setara 128-bit)",
        fontsize=13.5,
        fontweight="bold",
        color=ITS_INK_DARK,
        y=0.98,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.93])

    out = io.BytesIO()
    fig.savefig(out, format="png", dpi=300, facecolor="#FFFFFF")
    plt.close(fig)
    return out.getvalue()
