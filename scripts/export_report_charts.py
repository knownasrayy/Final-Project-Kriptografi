"""CLI utility to export 300-DPI benchmark charts and CSV data for the final report."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.crypto.benchmark import export_benchmark_csv, export_benchmark_png, run_benchmark  # noqa: E402


def main() -> None:
    out_dir = ROOT_DIR / "outputs"
    out_dir.mkdir(parents=True, exist_ok=True)

    print("Running EllipGuard benchmark (ECC NIST P-256 vs RSA-3072, 12 iterations)...")
    data = run_benchmark(iterations=12)

    csv_path = out_dir / "ellipguard_benchmark.csv"
    png_path = out_dir / "ellipguard_benchmark_its2026.png"

    csv_path.write_text(export_benchmark_csv(data), encoding="utf-8")
    png_path.write_bytes(export_benchmark_png(data))

    print(f"Saved CSV: {csv_path}")
    print(f"Saved PNG: {png_path}")
    print("Highlights:", data["highlights"])


if __name__ == "__main__":
    main()
