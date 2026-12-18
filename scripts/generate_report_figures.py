"""Generate publication-grade 300 DPI ITS 2026 figures for the EllipGuard Final Project Report."""

from __future__ import annotations

import math
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import matplotlib.pyplot as plt
import numpy as np

from app.crypto.ecc_core import EDU_CURVE_97, Point, scalar_mul

OUT_DIR = ROOT_DIR / "docs" / "report_assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# ITS Visual Identity Guideline 2026 Palette
ITS_BLUE_PRIMARY = "#233F7C"
ITS_BLUE_ACTION = "#127BBE"
ITS_SKY = "#75BDE0"
ITS_GOLD = "#FDBB16"
ITS_VERIFIED = "#12B0A2"
ITS_DANGER = "#B31E23"
ITS_INK_DARK = "#192841"
ITS_INK_BODY = "#231F20"
ITS_GRID = "#E6EDF7"
ITS_BORDER = "#CBD7E8"


def _apply_its_style() -> None:
    plt.rcParams.update(
        {
            "font.family": "sans-serif",
            "font.sans-serif": ["Work Sans", "Segoe UI", "DejaVu Sans"],
            "axes.edgecolor": ITS_BORDER,
            "axes.linewidth": 0.9,
            "axes.labelcolor": ITS_INK_DARK,
            "xtick.color": ITS_INK_BODY,
            "ytick.color": ITS_INK_BODY,
            "text.color": ITS_INK_BODY,
            "figure.facecolor": "#FFFFFF",
            "axes.facecolor": "#FFFFFF",
            "savefig.facecolor": "#FFFFFF",
        }
    )


def generate_edu97_figure() -> Path:
    """Plot all discrete points of Edu-97 over GF(97) + Double-and-Add trace for k=11."""
    _apply_its_style()
    p, a, b = EDU_CURVE_97.p, EDU_CURVE_97.a, EDU_CURVE_97.b
    G = Point(curve=EDU_CURVE_97, x=EDU_CURVE_97.gx, y=EDU_CURVE_97.gy)
    xs, ys = [], []
    for x in range(p):
        rhs = (x * x * x + a * x + b) % p
        for y in range(p):
            if (y * y) % p == rhs:
                xs.append(x)
                ys.append(y)

    # Exact multiples along Binary Double-and-Add for k=11 (1011_2): 1G -> 2G -> 4G -> 5G -> 10G -> 11G
    p1 = G
    p2, _ = scalar_mul(2, G)
    p4, _ = scalar_mul(4, G)
    p5, _ = scalar_mul(5, G)
    p10, _ = scalar_mul(10, G)
    p11, _ = scalar_mul(11, G)
    chain = [
        (1, p1, f"G = ({p1.x},{p1.y})"),
        (2, p2, f"2G ({p2.x},{p2.y})"),
        (5, p5, f"5G ({p5.x},{p5.y})"),
        (10, p10, f"10G ({p10.x},{p10.y})"),
        (11, p11, f"11G = ({p11.x},{p11.y})"),
    ]

    fig, ax = plt.subplots(figsize=(8.6, 4.4), dpi=300)
    ax.grid(True, color=ITS_GRID, linestyle="-", linewidth=0.8, zorder=0)
    ax.axhline(p / 2, color=ITS_SKY, linestyle="--", linewidth=1.0, alpha=0.75, label="Sumbu Simetri y = p/2 (48.5)")
    ax.scatter(xs, ys, s=26, color=ITS_SKY, alpha=0.85, edgecolors=ITS_BLUE_ACTION, linewidths=0.45, zorder=2, label=f"Titik Kurva Valid Edu-97 ({len(xs)} titik + O, n={EDU_CURVE_97.n})")

    cx = [pt.x for _, pt, _ in chain]
    cy = [pt.y for _, pt, _ in chain]
    ax.plot(cx, cy, color=ITS_BLUE_PRIMARY, linewidth=1.8, linestyle="-", alpha=0.85, zorder=3, label="Jejak Binary Double-and-Add (k = 11 = 1011₂)")
    for idx in range(len(chain) - 1):
        ax.annotate(
            "",
            xy=(cx[idx + 1], cy[idx + 1]),
            xytext=(cx[idx], cy[idx]),
            arrowprops=dict(arrowstyle="->", color=ITS_BLUE_PRIMARY, lw=1.4, shrinkA=6, shrinkB=7),
            zorder=4,
        )

    ax.scatter([cx[0]], [cy[0]], s=110, color=ITS_VERIFIED, edgecolors=ITS_INK_DARK, linewidths=1.2, zorder=5, label=f"Generator G = ({p1.x}, {p1.y})")
    ax.scatter([cx[-1]], [cy[-1]], s=130, marker="D", color=ITS_GOLD, edgecolors=ITS_INK_DARK, linewidths=1.2, zorder=6, label=f"Hasil Q = 11·G = ({p11.x}, {p11.y})")
    ax.scatter(cx[1:-1], cy[1:-1], s=70, color=ITS_BLUE_ACTION, edgecolors="#FFFFFF", linewidths=1.0, zorder=5)

    for idx, (_, pt, lbl) in enumerate(chain):
        dx = 10 if pt.x < 72 else -78
        dy = 10 if pt.y < 82 else -18
        ax.annotate(
            lbl,
            xy=(pt.x, pt.y),
            xytext=(dx, dy),
            textcoords="offset points",
            fontsize=8.0,
            fontweight="bold",
            color=ITS_INK_DARK,
            bbox=dict(boxstyle="round,pad=0.22", facecolor="#FFFFFF", edgecolor=ITS_BORDER, alpha=0.93),
            zorder=7,
        )

    ax.set_xlim(-3, 100)
    ax.set_ylim(-5, 112)
    ax.set_xlabel("Koordinat x  (mod 97)", fontsize=9.5, fontweight="semibold")
    ax.set_ylabel("Koordinat y  (mod 97)", fontsize=9.5, fontweight="semibold")
    ax.set_title(
        r"Visualisasi Kurva Eliptik Diskrit Edu-97: $y^2 \equiv x^3 + 2x + 14$ (mod 97) & Jejak Double-and-Add ($11\cdot G$)",
        fontsize=10.0,
        fontweight="bold",
        color=ITS_BLUE_PRIMARY,
        pad=10,
    )
    ax.legend(loc="upper center", fontsize=7.4, frameon=True, facecolor="#FFFFFF", edgecolor=ITS_BORDER, ncol=2)
    fig.tight_layout()
    out = OUT_DIR / "fig_edu97_curve.png"
    fig.savefig(out, dpi=300)
    plt.close(fig)
    print(f"Edu-97 points={len(xs)} (+O={len(xs)+1}) | 11*G=({p11.x},{p11.y})")
    return out


def generate_bsgs_figure() -> Path:
    """Plot empirical BSGS ECDLP complexity scaling (10..20 bit) & exponential extrapolation to P-256."""
    _apply_its_style()

    # Exact empirical runs from attacks.sim_bsgs_ecdlp()
    bits = np.array([10, 14, 17, 20])
    steps = np.array([27, 231, 475, 1566])
    elapsed_ms = np.array([0.282, 1.752, 3.565, 12.116])
    order_n = np.array([263, 16567, 65677, 1049603])
    sqrt_n = np.sqrt(order_n)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.0, 3.9), dpi=300)

    # Panel A: Empirical BSGS steps vs elapsed_ms on Toy curves
    ax1.grid(True, color=ITS_GRID, linestyle="-", linewidth=0.8, zorder=0)
    x_idx = np.arange(len(bits))
    bars = ax1.bar(x_idx - 0.17, steps, width=0.34, color=ITS_BLUE_ACTION, label="Langkah BSGS Aktual", zorder=3)
    ax1.bar(x_idx + 0.17, sqrt_n, width=0.34, color=ITS_SKY, label="Batas Teoretis √n", zorder=3)
    ax1.set_xticks(x_idx)
    ax1.set_xticklabels([f"{b}-bit\n(n={n:,})" for b, n in zip(bits, order_n)], fontsize=7.8)
    ax1.set_ylabel("Jumlah Operasi Grup (Langkah)", fontsize=8.8, fontweight="semibold", color=ITS_BLUE_PRIMARY)
    ax1.set_title("A. Uji Empiris BSGS pada Kurva Kecil (10–20 bit)", fontsize=9.5, fontweight="bold", color=ITS_BLUE_PRIMARY, pad=8)

    ax1_r = ax1.twinx()
    ax1_r.plot(x_idx, elapsed_ms, color=ITS_DANGER, marker="o", linewidth=2.0, markersize=5.5, label="Waktu Eksekusi (ms)", zorder=5)
    ax1_r.set_ylabel("Waktu Eksekusi (ms)", fontsize=8.6, fontweight="semibold", color=ITS_DANGER)
    ax1_r.tick_params(axis="y", colors=ITS_DANGER)
    ax1_r.spines["right"].set_color(ITS_DANGER)

    ax1.set_ylim(0, 1880)
    ax1_r.set_ylim(0, 14.6)

    for i, (st, ms) in enumerate(zip(steps, elapsed_ms)):
        ax1.text(i - 0.17, st + 35, f"{st}", ha="center", va="bottom", fontsize=7.5, fontweight="bold", color=ITS_BLUE_PRIMARY)
        if i == 3:
            ax1_r.text(i + 0.22, ms + 0.35, f"{ms:.2f} ms", ha="center", va="bottom", fontsize=7.3, fontweight="bold", color=ITS_DANGER, bbox=dict(boxstyle="round,pad=0.14", facecolor="#FFFFFF", edgecolor="none", alpha=0.88))
        else:
            ax1_r.text(i + 0.15, ms + 0.65, f"{ms:.2f} ms", ha="left", va="bottom", fontsize=7.3, fontweight="bold", color=ITS_DANGER, bbox=dict(boxstyle="round,pad=0.12", facecolor="#FFFFFF", edgecolor="none", alpha=0.86))

    lines1, labels1 = ax1.get_legend_handles_labels()
    lines2, labels2 = ax1_r.get_legend_handles_labels()
    ax1.legend(lines1 + lines2, labels1 + labels2, loc="upper left", fontsize=7.2, frameon=True, facecolor="#FFFFFF", edgecolor=ITS_BORDER)

    # Panel B: Log10 complexity O(2^(b/2)) vs bit length up to NIST P-256
    ax2.grid(True, color=ITS_GRID, linestyle="-", linewidth=0.8, zorder=0)
    b_range = np.array([10, 14, 17, 20, 64, 128, 192, 256])
    log10_ops = (b_range / 2.0) * math.log10(2.0)

    ax2.plot(b_range, log10_ops, color=ITS_BLUE_PRIMARY, linewidth=2.2, zorder=3, label="Kompleksitas ECDLP: log₁₀(2^(b/2))")
    ax2.scatter(bits, np.log10(steps), color=ITS_VERIFIED, s=55, zorder=5, edgecolors=ITS_INK_DARK, linewidths=0.8, label="Data Empiris Attack Lab (10–20 bit)")
    ax2.scatter([256], [128 * math.log10(2.0)], color=ITS_GOLD, marker="*", s=180, zorder=6, edgecolors=ITS_INK_DARK, linewidths=0.9, label="NIST P-256: 2¹²⁸ ≈ 3.4 × 10³⁸ ops")

    ax2.axhline(24, color=ITS_DANGER, linestyle="--", linewidth=1.1, alpha=0.85, label="Batas Praktis Komputasi Global (~10²⁴ ops)")
    ax2.annotate(
        "NIST P-256 (EllipGuard)\n2¹²⁸ ≈ 3.4 × 10³⁸ ops\n(Mustahil dipecahkan)",
        xy=(256, 38.53),
        xytext=(158, 31.5),
        fontsize=7.6,
        fontweight="bold",
        color=ITS_INK_DARK,
        arrowprops=dict(arrowstyle="->", color=ITS_BLUE_PRIMARY, lw=1.3),
        bbox=dict(boxstyle="round,pad=0.3", facecolor="#FFF9E6", edgecolor=ITS_GOLD, lw=1.0),
        zorder=7,
    )

    ax2.set_xlabel("Panjang Kunci / Ukuran Medan Prima b (bit)", fontsize=8.8, fontweight="semibold")
    ax2.set_ylabel("Kompleksitas Operasi — Skala log₁₀(Ops)", fontsize=8.8, fontweight="semibold")
    ax2.set_title("B. Pertumbuhan Eksponensial ECDLP hingga NIST P-256", fontsize=9.5, fontweight="bold", color=ITS_BLUE_PRIMARY, pad=8)
    ax2.set_xlim(0, 275)
    ax2.set_ylim(0, 44)
    ax2.legend(loc="lower right", fontsize=7.0, frameon=True, facecolor="#FFFFFF", edgecolor=ITS_BORDER)

    fig.tight_layout(w_pad=1.8)
    out = OUT_DIR / "fig_bsgs_scaling.png"
    fig.savefig(out, dpi=300)
    plt.close(fig)
    return out


def main() -> None:
    f1 = generate_edu97_figure()
    f2 = generate_bsgs_figure()
    print(f"Generated: {f1}")
    print(f"Generated: {f2}")


if __name__ == "__main__":
    main()
