"""Two-pass builder for docs/Laporan_Final_Project_Kriptografi_Kelompok1_EllipGuard.pdf.

1. Pass 1: Render cover & body PDF via Playwright Chromium.
2. Scan body PDF with PyMuPDF to discover exact physical page numbers (offset +1 for cover)
   for every chapter, subsection, table, and figure.
3. Pass 2: Re-render body PDF with exact page numbers populated in DAFTAR ISI, DAFTAR TABEL,
   and DAFTAR GAMBAR.
4. Merge Cover + Body, stamp exact 'Halaman X dari Y' inside the ITS 2026 footer bar,
   embed clickable PDF bookmarks (outline TOC) & metadata, and export verification PNGs.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import fitz  # PyMuPDF

ROOT_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT_DIR / "docs" / "report_assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

COVER_PDF = ASSETS_DIR / "_cover.pdf"
BODY_PDF = ASSETS_DIR / "_body.pdf"
PAGE_MAP_JSON = ASSETS_DIR / "_page_map.json"
FINAL_PDF = ROOT_DIR / "docs" / "Laporan_Final_Project_Kriptografi_Kelompok1_EllipGuard.pdf"

# (toc_id, search_phrase, outline_level_or_None, outline_title_or_None, skip_toc_pages_before)
TARGETS: list[tuple[str, str, int | None, str | None, int]] = [
    ("sec_kontrol", "LEMBAR KONTROL DOKUMEN DAN PENGESAHAN", 1, "LEMBAR KONTROL DOKUMEN DAN PENGESAHAN", 0),
    ("sec_ringkasan", "RINGKASAN EKSEKUTIF", 1, "RINGKASAN EKSEKUTIF", 0),
    ("sec_daftar_isi", "DAFTAR ISI", 1, "DAFTAR ISI", 0),
    ("sec_daftar_tabel", "DAFTAR TABEL", 1, "DAFTAR TABEL DAN DAFTAR GAMBAR", 0),
    ("bab_1", "BAB 1: PENDAHULUAN DAN LANDASAN KRIPTOGRAFI", 1, "BAB 1: PENDAHULUAN DAN LANDASAN KRIPTOGRAFI", 4),
    ("sec_1_1", "1.1 Latar Belakang dan Urgensi", 2, "1.1 Latar Belakang dan Urgensi ECC", 4),
    ("sec_1_2", "1.2 Rumusan Masalah, Tujuan, dan Ruang Lingkup", 2, "1.2 Rumusan Masalah, Tujuan, dan Ruang Lingkup", 4),
    ("sec_1_3", "1.3 Standar Kriptografi dan Spesifikasi Acuan", 2, "1.3 Standar Kriptografi dan Spesifikasi Acuan", 4),
    ("sec_1_4", "1.4 Gambaran Umum Solusi dan Katalog Fitur", 2, "1.4 Gambaran Umum Solusi dan Katalog Fitur", 4),
    ("bab_2", "BAB 2: LANDASAN TEORI DAN SKEMA ECC YANG DIGUNAKAN", 1, "BAB 2: LANDASAN TEORI DAN SKEMA ECC YANG DIGUNAKAN", 4),
    ("sec_2_1", "2.1 Aritmetika Medan Prima", 2, "2.1 Aritmetika GF(p) dan Hukum Grup Weierstrass", 4),
    ("sec_2_2", "2.2 Parameter Domain Kurva NIST P-256", 2, "2.2 Parameter Domain NIST P-256 dan Edu-97", 4),
    ("sec_2_3", "2.3 Skema Authenticated ECDHE", 2, "2.3 Authenticated ECDHE dan HKDF-SHA256", 4),
    ("sec_2_4", "2.4 Skema Tanda Tangan Digital ECDSA", 2, "2.4 ECDSA Deterministik (RFC 6979)", 4),
    ("sec_2_5", "2.5 Enkripsi Terautentikasi AES-256-GCM", 2, "2.5 AES-256-GCM dan AAD Kanonikal", 4),
    ("bab_3", "BAB 3: DESAIN SISTEM DAN ARSITEKTUR IMPLEMENTASI", 1, "BAB 3: DESAIN SISTEM DAN ARSITEKTUR IMPLEMENTASI", 4),
    ("sec_3_1", "3.1 Arsitektur Modular EllipGuard", 2, "3.1 Arsitektur Modular (Dual-Engine Hybrid ECC)", 4),
    ("sec_3_2", "3.2 Alur Protokol Handshake, Envelope JSON", 2, "3.2 Alur Handshake & Verifikasi 4 Lapis", 4),
    ("sec_3_3", "3.3 Implementasi Inti From-Scratch", 2, "3.3 From-Scratch vs Backend OpenSSL", 4),
    ("sec_3_4", "3.4 Implementasi FastAPI, WebSocket Relay", 2, "3.4 FastAPI, WebSocket Relay & UI ITS 2026", 4),
    ("bab_4", "BAB 4: ANALISIS KEAMANAN, PEMODELAN ANCAMAN", 1, "BAB 4: ANALISIS KEAMANAN DAN SIMULASI SERANGAN", 4),
    ("sec_4_1", "4.1 Model Ancaman Dolev-Yao", 2, "4.1 Model Ancaman Dolev-Yao & Matriks STRIDE", 4),
    ("sec_4_2", "4.2 Hasil Empiris 6 Skenario", 2, "4.2 Hasil Empiris 6 Skenario Attack Lab", 4),
    ("sec_4_3", "4.3 Analisis Kekuatan Matematis ECDLP", 2, "4.3 Kekuatan Matematis ECDLP vs RSA", 4),
    ("sec_4_4", "4.4 Analisis Keterbatasan Implementasi", 2, "4.4 Keterbatasan & Risiko Timing Side-Channel", 4),
    ("bab_5", "BAB 5: HASIL PENGUJIAN OTOMATIS", 1, "BAB 5: HASIL PENGUJIAN DAN BENCHMARK KINERJA", 4),
    ("sec_5_1", "5.1 Metodologi dan Lingkungan Pengujian", 2, "5.1 Metodologi dan Lingkungan Pengujian", 4),
    ("sec_5_2", "5.2 Hasil Pengujian Otomatis Unit", 2, "5.2 Hasil 14/14 Kasus Uji pytest (PASS)", 4),
    ("sec_5_3", "5.3 Hasil Benchmark Kinerja: ECC NIST P-256", 2, "5.3 Benchmark ECC P-256 vs RSA-3072 & AES-GCM", 4),
    ("sec_5_4", "5.4 Ringkasan Artefak Video Demo", 2, "5.4 Ringkasan Artefak Video Demo & Bedah Kode", 4),
    ("bab_6", "BAB 6: PENUTUP", 1, "BAB 6: PENUTUP", 4),
    ("sec_6_1", "6.1 Kesimpulan", 2, "6.1 Kesimpulan", 4),
    ("sec_6_2", "6.2 Saran Pengembangan Lanjutan", 2, "6.2 Saran Pengembangan Lanjutan", 4),
    ("sec_pustaka", "DAFTAR PUSTAKA", 1, "DAFTAR PUSTAKA", 4),
    ("lamp_1", "LAMPIRAN 1: STRUKTUR REPOSITORY", 1, "LAMPIRAN 1: STRUKTUR REPOSITORY & API", 4),
    ("lamp_2", "LAMPIRAN 2: CUPLIKAN KODE INTI TERVERIFIKASI", 1, "LAMPIRAN 2: CUPLIKAN KODE INTI TERVERIFIKASI", 4),
    # Tables (search after Daftar Tabel page, except Tabel 1-3 which are on Lembar Kontrol page 0)
    ("tbl_1", "Tabel 1. Informasi dan Kontrol Dokumen", None, None, 0),
    ("tbl_2", "Tabel 2. Pembagian Peran dan Kontribusi", None, None, 0),
    ("tbl_3", "Tabel 3. Riwayat Perubahan dan Verifikasi", None, None, 0),
    ("tbl_4", "Tabel 4. Standar Kriptografi dan Spesifikasi", None, None, 4),
    ("tbl_5", "Tabel 5. Katalog Modul dan Fitur Utama", None, None, 4),
    ("tbl_6", "Tabel 6. Parameter Domain Kurva NIST P-256", None, None, 4),
    ("tbl_7", "Tabel 7. Pemetaan Struktur Modul Source Code", None, None, 4),
    ("tbl_8", "Tabel 8. Perbandingan Mesin ECC From-Scratch", None, None, 4),
    ("tbl_9", "Tabel 9. Matriks Pemodelan Ancaman STRIDE", None, None, 4),
    ("tbl_10", "Tabel 10. Hasil Uji Empiris 6 Skenario", None, None, 4),
    ("tbl_11", "Tabel 11. Hasil Uji Empiris Kompleksitas ECDLP", None, None, 4),
    ("tbl_12", "Tabel 12. Kesetaraan Kekuatan Kunci ECC vs RSA", None, None, 4),
    ("tbl_13", "Tabel 13. Rincian Hasil 14 Kasus Uji Otomatis", None, None, 4),
    ("tbl_14", "Tabel 14. Hasil Benchmark Empiris ECC NIST P-256", None, None, 4),
    ("tbl_15", "Tabel 15. Hasil Pengukuran Throughput Enkripsi", None, None, 4),
    ("tbl_16", "Tabel 16. Ringkasan Artefak Video Presentasi", None, None, 4),
    ("tbl_17", "Tabel 17. Katalog Endpoint REST API", None, None, 4),
    # Figures
    ("fig_1", "Gambar 1. Visualisasi Kurva Eliptik Diskrit", None, None, 4),
    ("fig_2", "Gambar 2. Arsitektur Sistem Modular EllipGuard", None, None, 4),
    ("fig_3", "Gambar 3. Diagram Sekuens Protokol Authenticated", None, None, 4),
    ("fig_4", "Gambar 4(a). Tangkapan Layar Aktual", None, None, 4),
    ("fig_5", "Gambar 5. Tangkapan Layar Aktual Interactive", None, None, 4),
    ("fig_6", "Gambar 6. (A) Pengukuran Langkah dan Waktu", None, None, 4),
    ("fig_7", "Gambar 7. Perbandingan Empiris Latensi Operasi", None, None, 4),
]


def run_node_render(page_map_path: Path | None = None) -> None:
    cmd = [
        "node",
        str(ROOT_DIR / "scripts" / "render_full_report_pdf.mjs"),
        "--cover-out",
        str(COVER_PDF),
        "--body-out",
        str(BODY_PDF),
    ]
    if page_map_path is not None:
        cmd.extend(["--page-map", str(page_map_path)])
    res = subprocess.run(cmd, cwd=str(ROOT_DIR), check=True)
    if res.returncode != 0:
        sys.exit(res.returncode)


def discover_pages(body_pdf: Path) -> tuple[dict[str, int], int]:
    doc = fitz.open(str(body_pdf))
    page_lines = [
        [l.strip() for l in doc[i].get_text("text").splitlines() if l.strip()]
        for i in range(len(doc))
    ]
    page_texts = [" ".join(lines) for lines in page_lines]

    # Locate structural boundaries first so TOC / Daftar Tabel never false-match body anchors
    daftar_isi_idx = 0
    daftar_tabel_idx = 0
    bab1_idx = 0
    for idx, lines in enumerate(page_lines):
        head_block = " ".join(lines[:6])
        if daftar_isi_idx == 0 and "DAFTAR ISI" in head_block and "LEMBAR KONTROL" in page_texts[idx]:
            daftar_isi_idx = idx
        elif daftar_isi_idx > 0 and daftar_tabel_idx == 0 and lines and "DAFTAR TABEL" in lines[0]:
            daftar_tabel_idx = idx
        elif daftar_tabel_idx > 0 and bab1_idx == 0 and "BAB 1: PENDAHULUAN" in head_block:
            bab1_idx = idx

    # Fallback if Daftar Tabel starts after header lines
    if daftar_tabel_idx == 0:
        for idx in range(daftar_isi_idx + 1, len(page_texts)):
            if "DAFTAR TABEL" in page_texts[idx] and "DAFTAR GAMBAR" in page_texts[idx] and "Tabel 1." in page_texts[idx]:
                daftar_tabel_idx = idx
                break
    if bab1_idx == 0:
        for idx in range(daftar_tabel_idx + 1, len(page_texts)):
            if "BAB 1: PENDAHULUAN" in page_texts[idx]:
                bab1_idx = idx
                break

    page_map: dict[str, int] = {}
    for toc_id, phrase, _, _, min_hint in TARGETS:
        if toc_id == "sec_daftar_isi":
            page_map[toc_id] = daftar_isi_idx + 2
            continue
        if toc_id == "sec_daftar_tabel":
            page_map[toc_id] = daftar_tabel_idx + 2
            continue

        start_idx = bab1_idx if min_hint >= 4 else 0
        found = None
        for idx in range(start_idx, len(page_texts)):
            if phrase in page_texts[idx]:
                found = idx + 2  # +1 for 1-based, +1 for cover page
                break
        if found is None:
            for idx in range(len(page_texts)):
                if phrase in page_texts[idx]:
                    found = idx + 2
                    break
        page_map[toc_id] = found if found is not None else 2

    total_pages = len(doc) + 1
    doc.close()
    return page_map, total_pages


def merge_and_finalize(page_map: dict[str, int]) -> int:
    cover = fitz.open(str(COVER_PDF))
    body = fitz.open(str(BODY_PDF))
    out = fitz.open()
    out.insert_pdf(cover)
    out.insert_pdf(body)
    total_pages = len(out)

    # Stamp exact 'Halaman X dari Y' cleanly inside the right side of the #233F7C footer bar on pages 2..N
    for pno in range(1, total_pages):
        page = out[pno]
        rect = page.rect  # A4: 595.28 x 841.89 pt
        # Chromium footer sits ~8..13mm from bottom, padded 16mm (~45.35pt) from right edge
        # Locate the navy footer rect dynamically if possible, else place accurately
        label = f"Halaman {pno + 1} dari {total_pages}"
        # Find right edge of footer text to align vertically on exact same baseline
        hits = [
            h for h in page.search_for("Departemen Teknologi Informasi FTEIC ITS")
            if h.y0 > rect.height - 60
        ]
        if hits:
            y_mid = (hits[-1].y0 + hits[-1].y1) / 2.0
            box = fitz.Rect(rect.width - 155, y_mid - 7, rect.width - 54, y_mid + 7)
        else:
            box = fitz.Rect(rect.width - 155, rect.height - 32, rect.width - 54, rect.height - 16)
        page.insert_textbox(
            box,
            label,
            fontsize=7.6,
            fontname="hebo",
            color=(0.992, 0.733, 0.086),  # ITS Gold #FDBB16
            align=fitz.TEXT_ALIGN_RIGHT,
        )

    # Set PDF metadata
    out.set_metadata(
        {
            "title": "Laporan Final Project Kriptografi — EllipGuard (Kelompok 1 TI FTEIC ITS)",
            "author": "Rayhan Agnan Kusuma (5027241102), Paundra Pujo Darmawan (5027241008), Binar Najmuddin Mahya (5027241101)",
            "subject": "Elliptic Curve Cryptography (NIST P-256), Authenticated ECDHE, ECDSA RFC 6979, Attack Lab, Benchmark vs RSA-3072",
            "keywords": "ECC, NIST P-256, ECDHE, ECDSA, RFC 6979, HKDF, AES-256-GCM, ITS, Kriptografi, EllipGuard",
            "creator": "EllipGuard Report Pipeline (Playwright Chromium + PyMuPDF)",
        }
    )

    # Attach clickable PDF Outline Bookmarks (TOC)
    outline: list[list] = [[1, "HALAMAN SAMPUL", 1]]
    for toc_id, _, lvl, title, _ in TARGETS:
        if lvl is not None and title is not None:
            outline.append([lvl, title, page_map[toc_id]])
    out.set_toc(outline)

    out.save(str(FINAL_PDF), deflate=True, garbage=4)
    out.close()
    cover.close()
    body.close()

    # Clean up temp intermediate files
    for tmp in (COVER_PDF, BODY_PDF, PAGE_MAP_JSON):
        if tmp.exists():
            tmp.unlink()

    return total_pages


def main() -> None:
    print("[1/3] Pass 1 render (discovering exact page numbers)...")
    run_node_render(None)
    page_map, total_1 = discover_pages(BODY_PDF)
    PAGE_MAP_JSON.write_text(json.dumps(page_map, indent=2), encoding="utf-8")
    print(f"      Discovered {len(page_map)} anchors across {total_1} pages.")

    print("[2/3] Pass 2 render (injecting exact TOC / Daftar Tabel / Daftar Gambar numbers)...")
    run_node_render(PAGE_MAP_JSON)
    # Re-verify page map after Pass 2 (should be identical, ensures 100% consistency)
    page_map_2, total_2 = discover_pages(BODY_PDF)
    if page_map_2 != page_map:
        print("      Page numbers shifted slightly; running Pass 3 stabilization...")
        PAGE_MAP_JSON.write_text(json.dumps(page_map_2, indent=2), encoding="utf-8")
        run_node_render(PAGE_MAP_JSON)
        page_map = page_map_2

    print("[3/3] Merging Cover + Body, stamping exact footers & clickable PDF bookmarks...")
    final_pages = merge_and_finalize(page_map)
    size_mb = FINAL_PDF.stat().st_size / (1024 * 1024)
    print(f"SUCCESS: {FINAL_PDF} ({final_pages} pages, {size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
