# EllipGuard — Aplikasi E2EE & Laboratorium Keamanan ECC

**Final Project Mata Kuliah Kriptografi — Departemen Teknologi Informasi, FTEIC ITS**

### Anggota Kelompok
- **Rayhan Agnan Kusuma** (`5027241102`)
- **Paundra Pujo Darmawan** (`5027241008`)
- **Binar Najmuddin Mahya** (`5027241101`)

**EllipGuard** adalah aplikasi web interaktif *End-to-End Encrypted (E2EE) Chat & Secure File Transfer* berbasis **Elliptic Curve Cryptography (ECC)** yang dilengkapi **Live ECC Inspector**, **Security & Attack Simulation Lab**, dan **Benchmark Dashboard ECC NIST P-256 vs RSA-3072**.

---

## Fitur Utama
1. **Hybrid ECC Engine (`app/crypto/ecc_core.py` & `ecc_stdlib.py`)**:
   - Implementasi *from-scratch* aritmetika kurva eliptik pada medan prima $\mathbb{F}_p$ (Extended Euclidean `mod_inv`, Point Addition, Point Doubling, Double-and-Add, validasi titik, ECDH, ECDSA + RFC 6979) yang diverifikasi silang (*cross-verified*) dengan `cryptography` (OpenSSL).
2. **Protokol E2EE Lengkap (`app/crypto/protocol.py`)**:
   - **Authenticated ECDHE** (Perfect Forward Secrecy + anti-MITM) $\rightarrow$ **HKDF-SHA256** $\rightarrow$ **AES-256-GCM** dengan `AAD` terikat sesi & nomor urut `seq_no` monoton.
   - Chat E2EE real-time dan transfer file aman hingga **10 MB** dengan verifikasi hash SHA-256.
3. **UI Split-Screen 3 Kolom + Live ECC Inspector**:
   - Kolom **Alice** | **Untrusted Network Relay & Mallory + Live Inspector ($\mathbb{F}_{97}$ Canvas)** | **Bob** bertema identitas visual ITS 2026.
4. **Interactive Attack Lab (6 Skenario)** & **Benchmark Suite (ECC vs RSA-3072)** dengan ekspor CSV & grafik PNG 300 DPI.

---

## Cara Menjalankan (1 Perintah)

Pastikan Python 3.11+ sudah terpasang (`py --version` atau `python --version`):

```powershell
py -m pip install -r requirements.txt
py -m uvicorn app.server.main:app --reload
```

Buka browser dan kunjungi: **`http://127.0.0.1:8000`**

---

## Menjalankan Uji Otomatis (`pytest`) & Ekspor Grafik Laporan

```powershell
# Jalankan seluruh test suite (Matematika Grup, Interop OpenSSL, Security & API)
py -m pytest -v

# Ekspor data CSV dan grafik PNG 300 DPI untuk Laporan PDF ke folder outputs/
py scripts/export_report_charts.py
```

---

## Catatan Analisis Keamanan (*Side-Channel Limitation*)
Implementasi *from-scratch* (`app/crypto/ecc_core.py`) memakai aritmetika `int` presisi arbitrer Python dan *Double-and-Add* untuk transparansi matematis serta visualisasi edukasi. Karena integer Python dan operasi modulo tidak berjalan dalam *constant-time*, implementasi ini tidak kebal terhadap serangan *timing side-channel* tingkat CPU. Untuk kebutuhan produksi nyata, EllipGuard menyediakan mode **OpenSSL (`cryptography`)** yang berjalan di atas rutinitas C/assembly teraudit.

---

## Catatan Pengumpulan Tugas (`KelompokX`)
Saat membuat arsip `.zip` untuk pengumpulan sebelum **Jumat, 18 Desember 2026 pukul 13.00 WIB**, kecualikan folder lokal pengembangan seperti `.agents/`, `.venv/`, `__pycache__/`, `.pytest_cache/`, dan `outputs/`.
