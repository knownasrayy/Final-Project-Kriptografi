# Product Requirements Document (PRD): EllipGuard

**End-to-End Encrypted Chat & Secure File Transfer dengan Live ECC Inspector, Attack Simulation Lab, dan Benchmark ECC vs RSA**

---

## 1. Metadata Dokumen

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | **EllipGuard** |
| **Unit Akademik** | **Departemen Teknologi Informasi — FTEIC, Institut Teknologi Sepuluh Nopember (ITS)** |
| **Mata Kuliah** | Kriptografi (Final Project Semester 5) |
| **Topik Inti** | *Elliptic Curve Cryptography* (ECC): ECDHE, ECDSA, dan AEAD (AES-256-GCM) |
| **Pendekatan Implementasi** | *Hybrid* (*From-Scratch* aritmetika $\mathbb{F}_p$ + validasi/benchmark `cryptography` OpenSSL) |
| **Stack Teknologi** | Python 3.11+, FastAPI, Uvicorn, WebSockets, Tailwind CSS (CDN), Chart.js (CDN), Google Fonts (`Montserrat`, `JetBrains Mono`), `pytest` |
| **Panduan Identitas Visual** | **ITS Brand Guideline 2026** (`its_brand_guideline_2026.md` — Biru ITS `#233F7C` / `#127BBE`, FTEIC Gold `#FDBB16` / `#FFD700`, font website `Montserrat`, aset logo `app/static/assets/logo-ti-its.png`) |
| **Skala Proyek** | *Rapid High-Scoring MVP* (Tim 3–4 orang) |
| **Tenggat Pengumpulan** | Jumat, 18 Desember 2026, pukul 13.00 WIB |
| **Format Pengumpulan** | Subjek `KelompokX` (oleh ketua kelompok): Laporan, Link Repo / `.zip`, Video Demo (maks. 5 menit) |
| **Versi & Status PRD** | v1.0 — Siap Eksekusi (*Approved Blueprint*) |

---

## 2. Executive Summary & Latar Belakang Masalah

### 2.1 Latar Belakang
Komunikasi digital dan pertukaran berkas melalui jaringan publik (seperti internet atau kanal relay berbasis server) selalu menghadapi risiko penyadapan (*eavesdropping*), pemalsuan identitas pengirim (*impersonation / Man-in-the-Middle*), serta modifikasi data di tengah jalan (*tampering*). Mengandalkan enkripsi sisi server (*encryption-in-transit* saja) tidak menjamin kerahasiaan apabila server relay sendiri dapat disusupi atau bersikap tidak tepercaya (*untrusted server*).

Untuk mencapai **End-to-End Encryption (E2EE)** yang efisien sekaligus aman, protokol modern mengandalkan **Elliptic Curve Cryptography (ECC)**. Dibandingkan kriptografi kunci publik klasik seperti RSA, ECC menawarkan tingkat keamanan setara dengan ukuran kunci yang jauh lebih ringkas:

- **Keamanan setara 128-bit**: ECC hanya membutuhkan kunci **256-bit** (`secp256r1` / NIST P-256), sedangkan RSA membutuhkan kunci **3072-bit** (rasio ukuran kunci 1 : 12).
- **Efisiensi Komputasi & Bandwidth**: Kunci publik, tanda tangan digital, serta proses pembangkitan kunci ECC jauh lebih cepat dan hemat memori/bandwidth, sehingga sangat relevan untuk komunikasi real-time maupun perangkat dengan sumber daya terbatas.

### 2.2 Proposisi Nilai EllipGuard
**EllipGuard** bukan sekadar aplikasi chat atau transfer file biasa, melainkan platform demonstrasi kriptografi yang dirancang khusus untuk menjawab keempat komponen rubrik penilaian Final Project secara terukur:

1. **Penerapan Protokol Nyata**: Menggabungkan **ECDHE** (pertukaran kunci ephemeral untuk *Perfect Forward Secrecy*), **ECDSA** (otentikasi kunci & integritas anti-MITM), **HKDF-SHA256** (derivasi kunci), dan **AES-256-GCM** (enkripsi terotentikasi).
2. **Transparansi Matematis (*Hybrid Engine*)**: Inti aritmetika kurva eliptik pada medan prima $\mathbb{F}_p$ diimplementasikan *from-scratch* dalam Python murni dan diverifikasi silang (*cross-verified*) dengan pustaka standar industri (`cryptography` / OpenSSL).
3. **Observabilitas Kriptografi (*Live ECC Inspector*)**: Pengguna dan penilai dapat melihat koordinat titik kurva $(x, y)$, langkah perkalian skalar, serta perbandingan antara *plaintext* lokal dan paket *ciphertext* di jaringan secara langsung dalam satu layar (*split-screen*).
4. **Pembuktian Empiris (*Attack Lab & Benchmark Suite*)**: Menyediakan simulasi serangan nyata (MITM, bit-flip, replay, invalid curve point, hingga pemulihan kunci privat akibat *ECDSA nonce reuse*) serta grafik benchmark performa ECC P-256 vs RSA-3072 yang dapat diekspor untuk laporan.

---

## 3. Tujuan Proyek & Pemetaan Rubrik Penilaian (4 × 25%)

Setiap fitur dalam EllipGuard dipetakan langsung ke empat komponen penilaian resmi mata kuliah:

| Komponen Penilaian | Bobot | Target Capaian EllipGuard | Bukti & Artefak Terukur |
| :--- | :---: | :--- | :--- |
| **1. Ketepatan Penerapan ECC** | **25%** | Implementasi tepat kurva non-singular pada $\mathbb{F}_p$, aritmetika grup eliptik (penjumlahan, penggandaan, invers, perkalian skalar), validasi titik kurva, ECDHE dengan HKDF, dan ECDSA + RFC 6979. | Modul `ecc_core.py`, `protocol.py`, dan hasil *cross-verification* 100% cocok dengan OpenSSL (`test_interop.py`). |
| **2. Implementasi & Demo** | **25%** | Aplikasi web *All-in-One* berjalan stabil via 1 perintah, UI 3-kolom *split-screen* interaktif (Alice \| Jaringan/Inspector \| Bob), chat E2EE real-time, dan transfer file hingga 10 MB. | Source code rapi di repository/zip + demo live mulus di satu jendela browser tanpa pindah konteks. |
| **3. Analisis Keamanan & Pengujian** | **25%** | Pemodelan ancaman Dolev-Yao, pengujian unit matematis & keamanan (`pytest`), simulasi 6 skenario serangan di *Attack Lab*, analisis *side-channel*, serta benchmark ECC P-256 vs RSA-3072. | Suite `pytest` hijau seluruhnya, log hasil simulasi serangan, data CSV & grafik PNG benchmark. |
| **4. Laporan & Presentasi (Video)** | **25%** | Laporan terstruktur memuat latar belakang, matematika ECC, arsitektur, analisis keamanan, dan grafik pengujian; plus video demo padat & jelas $\le 5$ menit. | Dokumen Laporan PDF final + Video MP4 durasi $\le$ 5 menit dengan alokasi waktu terukur. |

---

## 4. Spesifikasi Kriptografi & Landasan Matematis

### 4.1 Parameter Domain Kurva Utama (NIST P-256 / `secp256r1`)
Kurva utama yang digunakan untuk seluruh komunikasi produksi di EllipGuard adalah kurva Weierstrass pendek pada medan prima $\mathbb{F}_p$:

$$y^2 \equiv x^3 + ax + b \pmod{p}$$

Syarat kurva non-singular (diskriminan tidak nol):

$$4a^3 + 27b^2 \not\equiv 0 \pmod{p}$$

Parameter domain standar **NIST P-256 (`secp256r1`)**:
- **Modulus Prima ($p$)**: `0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff` ($2^{256} - 2^{224} + 2^{192} + 2^{96} - 1$)
- **Koefisien $a$**: `p - 3` (`0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc`)
- **Koefisien $b$**: `0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b`
- **Titik Generator ($G_x, G_y$)**:
  - $G_x$ = `0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296`
  - $G_y$ = `0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5`
- **Orde Subgrup ($n$)**: `0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551`
- **Kofaktor ($h$)**: `1`

> **Kurva Edukasi Skala Kecil (Mode Inspector & Demo ECDLP)**:
> Untuk keperluan visualisasi langkah *Double-and-Add* dan demonstrasi kompleksitas *Elliptic Curve Discrete Logarithm Problem* (ECDLP) menggunakan algoritma *Baby-Step Giant-Step*, aplikasi juga menyediakan kurva prima kecil, misalnya $E(\mathbb{F}_{97})$: $y^2 \equiv x^3 + 2x + 3 \pmod{97}$ atau $E(\mathbb{F}_{751})$: $y^2 \equiv x^3 - x + 188 \pmod{751}$. Kurva kecil ini **hanya dipakai di tab Edukasi/Inspector** dan dilarang keras dipakai untuk enkripsi pesan/file.

### 4.2 Operasi Grup Eliptik $\langle E(\mathbb{F}_p), + \rangle$
Engine *from-scratch* (`app/crypto/ecc_core.py`) merepresentasikan titik sebagai objek `Point(x, y, curve)` dan titik di tak hingga (*point at infinity*) $\mathcal{O}$ sebagai elemen identitas aditif (`Point.INFINITY`).

1. **Validasi Titik (`is_on_curve`)**: Memeriksa $\mathcal{O}$ valid, $0 \le x, y < p$, dan $(y^2 - (x^3 + ax + b)) \bmod p = 0$.
2. **Negasi Titik ($-P$)**: Jika $P = (x, y)$, maka $-P = (x, (-y) \bmod p)$; untuk $\mathcal{O}$, $-\mathcal{O} = \mathcal{O}$.
3. **Penjumlahan Titik ($P + Q = R$)**:
   - Jika $P = \mathcal{O}$, hasil $= Q$; jika $Q = \mathcal{O}$, hasil $= P$.
   - Jika $x_P = x_Q$ dan $(y_P + y_Q) \bmod p = 0$ (yaitu $Q = -P$), hasil $= \mathcal{O}$.
   - Jika $P = Q$, gunakan rumus **Point Doubling**; jika $y_P = 0$, hasil $= \mathcal{O}$:
     $$\lambda = (3x_P^2 + a) \cdot (2y_P)^{-1} \bmod p$$
   - Jika $P \neq Q$:
     $$\lambda = (y_Q - y_P) \cdot (x_Q - x_P)^{-1} \bmod p$$
   - Koordinat hasil $R = (x_R, y_R)$:
     $$x_R = (\lambda^2 - x_P - x_Q) \bmod p$$
     $$y_R = (\lambda(x_P - x_R) - y_P) \bmod p$$
4. **Perkalian Skalar ($kG$)**:
   - Implementasi utama menggunakan algoritma **Double-and-Add** biner dari MSB ke LSB dengan logging langkah (*trace*) opsional untuk *Live ECC Inspector*.
   - Invers modular dihitung via Extended Euclidean Algorithm / `pow(val, -1, p)`.

### 4.3 Protokol Authenticated ECDHE Handshake
Untuk mencegah serangan *Man-in-the-Middle* (MITM) yang dapat menukar kunci publik pada ECDH polos, EllipGuard menggunakan **Authenticated ECDHE**:

1. **Identitas Jangka Panjang**: Alice memiliki kunci identitas ECDSA $(d_{id,A}, Q_{id,A})$ dan Bob memiliki $(d_{id,B}, Q_{id,B})$. Keduanya dapat memverifikasi sidik jari (*SHA-256 fingerprint*) kunci identitas mitranya.
2. **Kunci Ephemeral Sesi**: Saat sesi baru dimulai, Alice membangkitkan pasangan kunci ECDH ephemeral $(e_A, E_A = e_A G)$ dan Bob membangkitkan $(e_B, E_B = e_B G)$, dengan $e_A, e_B \in [1, n-1]$.
3. **Penandatanganan Parameter Ephemeral**:
   - Alice menandatangani $E_A \parallel \text{session\_id} \parallel \text{timestamp}$ menggunakan $d_{id,A}$ untuk menghasilkan $\sigma_A$.
   - Bob menandatangani $E_B \parallel \text{session\_id} \parallel \text{timestamp}$ menggunakan $d_{id,B}$ untuk menghasilkan $\sigma_B$.
4. **Verifikasi Titik & Tanda Tangan**:
   - Masing-masing pihak memvalidasi bahwa titik ephemeral yang diterima berada di kurva NIST P-256, bukan $\mathcal{O}$, dan berorde $n$ (*Invalid Curve Attack mitigation*).
   - Masing-masing pihak memverifikasi $\sigma$ dengan kunci identitas ECDSA mitra. Jika gagal, handshake **langsung dibatalkan**.
5. **Komputasi Shared Secret**:
   - Alice menghitung titik $S = e_A \cdot E_B = (x_S, y_S)$.
   - Bob menghitung titik $S = e_B \cdot E_A = (x_S, y_S)$.

```mermaid
sequenceDiagram
    participant Alice as "Alice (Client A)"
    participant Relay as "Server Relay (Untrusted)"
    participant Bob as "Bob (Client B)"

    Note over Alice,Bob: "Pra-kondisi: Masing-masing memiliki Identity Keypair ECDSA (Q_idA, Q_idB)"
    Alice->>Alice: "Generate ephemeral (e_A, E_A = e_A * G) & Sign(E_A || session_id)"
    Alice->>Relay: "Handshake Init: {E_A, sigma_A, Q_idA, session_id}"
    Relay->>Bob: "Forward Handshake Init"
    Bob->>Bob: "Validasi titik E_A & Verify ECDSA(sigma_A, Q_idA)"
    Bob->>Bob: "Generate ephemeral (e_B, E_B = e_B * G) & Sign(E_B || session_id)"
    Bob->>Relay: "Handshake Ack: {E_B, sigma_B, Q_idB, session_id}"
    Relay->>Alice: "Forward Handshake Ack"
    Alice->>Alice: "Validasi titik E_B & Verify ECDSA(sigma_B, Q_idB)"
    Alice->>Alice: "S = e_A * E_B, K_sess = HKDF-SHA256(S.x)"
    Bob->>Bob: "S = e_B * E_A, K_sess = HKDF-SHA256(S.x)"
    Note over Alice,Bob: "Kanal E2EE Terbentuk (AES-256-GCM + PFS)"
```

### 4.4 Derivasi Kunci (HKDF-SHA256) & Format Amplop Paket
Koordinat $x_S$ (32 byte big-endian) dari titik rahasia $S$ **tidak pernah** digunakan langsung sebagai kunci AES. Kunci diturunkan melalui **HKDF-SHA256**:

- `IKM`: `x_S` (32 byte)
- `salt`: `SHA256(session_id || min(E_Ax, E_Bx) || max(E_Ax, E_Bx))`
- `info`: `b"EllipGuard-v1-SessionKeys"`
- **Keluaran (64 byte)**:
  - `K_enc` (32 byte pertama): Kunci enkripsi simetris **AES-256-GCM**.
  - `K_meta` (32 byte kedua): Kunci tambahan / konteks pengikatan sesi.

**Struktur JSON Paket Terenkripsi (Chat & Manifest File)**:
```json
{
  "version": "1.0",
  "type": "chat | file",
  "session_id": "uuid-v4",
  "sender_id": "alice",
  "receiver_id": "bob",
  "seq_no": 1,
  "timestamp": 1765940000,
  "nonce_b64": "<12-byte random 96-bit nonce>",
  "ciphertext_b64": "<AES-256-GCM ciphertext + 16-byte GCM auth tag>",
  "aad_b64": "<canonical JSON(version, type, session_id, sender_id, receiver_id, seq_no, timestamp)>",
  "ecdsa_sig": {
    "r": "<hex>",
    "s": "<hex>"
  }
}
```
Pada sisi pengirim, `ecdsa_sig` ditandatangani di atas `SHA256(aad || nonce || ciphertext)` menggunakan `d_id` pengirim (dengan nonce ECDSA deterministik **RFC 6979** agar bebas dari celah *nonce reuse*). Pada sisi penerima, verifikasi dilakukan berurutan: cek `seq_no` monoton (anti-replay) $\rightarrow$ verifikasi `ecdsa_sig` $\rightarrow$ dekripsi + verifikasi GCM tag dengan `AAD`.

### 4.5 Strategi Hybrid Engine
- **Mode `from_scratch` (`app/crypto/ecc_core.py`)**: Menjalankan seluruh perhitungan aritmetika $\mathbb{F}_p$, Double-and-Add, ECDH, dan ECDSA murni menggunakan `int` Python tanpa memanggil primitif ECC dari library eksternal.
- **Mode `stdlib` (`app/crypto/ecc_stdlib.py`)**: Menggunakan `cryptography.hazmat.primitives.asymmetric.ec` (OpenSSL C backend) untuk validasi silang hasil kunci & tanda tangan serta benchmark performa produksi.
- **Uji Interoperabilitas**: Titik kunci publik dan tanda tangan yang dibuat oleh `ecc_core.py` harus 100% dapat diverifikasi oleh `ecc_stdlib.py` (OpenSSL), dan sebaliknya.

---

## 5. Lingkup Produk (MVP Scope vs Out-of-Scope)

| Kategori | Fitur / Item | Alasan |
| :--- | :--- | :--- |
| **Must Have (Inti MVP)** | Implementasi *From-Scratch* ECC $\mathbb{F}_p$ (P-256) + Interoperabilitas OpenSSL | Inti rubrik *Ketepatan Penerapan ECC* (25%). |
| **Must Have (Inti MVP)** | Authenticated ECDHE Handshake + HKDF-SHA256 + AES-256-GCM | Memenuhi protokol keamanan E2EE lengkap & anti-MITM. |
| **Must Have (Inti MVP)** | UI Web 3-Kolom *Split-Screen* (Alice \| Jaringan & Inspector \| Bob) | Memudahkan perekaman video demo $\le 5$ menit yang sangat jelas. |
| **Must Have (Inti MVP)** | Real-time E2EE Chat & Secure File Transfer (maks. 10 MB) | Memenuhi dua contoh skema utama yang disebut di deskripsi FP. |
| **Must Have (Inti MVP)** | *Live ECC Inspector* (titik $G, Q_A, Q_B, S$, HKDF, & trace kurva kecil) | Membuktikan tim memahami cara kerja matematika ECC secara mendalam. |
| **Must Have (Inti MVP)** | *Attack Simulation Lab* (MITM, Tampering, Replay, Invalid Point, Nonce Reuse, BSGS ECDLP) | Inti rubrik *Analisis Keamanan & Pengujian* (25%). |
| **Must Have (Inti MVP)** | *Benchmark Dashboard* ECC P-256 vs RSA-3072 + ekspor CSV & PNG | Menyediakan data empiris langsung untuk Laporan & Video. |
| **Must Have (Inti MVP)** | Automated `pytest` suite (math, interop, security) | Verifikasi objektif dan reproduksibel. |
| **Should Have** | Toggle perbandingan ECDSA *CSPRNG Random Nonce* vs *RFC 6979 Deterministic Nonce* | Memperkaya demo *Nonce Reuse Attack* dan analisis keamanan. |
| **Won't Have (Out of Scope)** | Autentikasi akun dengan database permanen (PostgreSQL/OAuth) & multi-room > 2 user | Tidak menambah nilai rubrik ECC; membuang waktu sebelum deadline. |
| **Won't Have (Out of Scope)** | Implementasi kurva biner $GF(2^m)$ atau X25519/Ed25519 penuh | Slide kuliah berfokus pada $GF(p)$, sehingga P-256 di $\mathbb{F}_p$ paling selaras. |
| **Won't Have (Out of Scope)** | *Post-Quantum Hybrid* (ML-KEM) atau *Double Ratchet* penuh ala Signal | Terlalu kompleks untuk tenggat 24 jam; cukup dibahas sebagai *Future Work* di laporan. |

---

## 6. Spesifikasi Kebutuhan Fungsional (Functional Requirements)

| ID | Fitur | Deskripsi & Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- |
| **FR-01** | **Manajemen Identitas & Keypair** | Pengguna dapat membangkitkan pasangan kunci identitas ECDSA (Alice & Bob) dan memilih mode engine (`From-Scratch Python` atau `OpenSSL Stdlib`). Kunci ditampilkan dalam format koordinat $(x, y)$ heksadesimal serta *SHA-256 Fingerprint*. |
| **FR-02** | **Authenticated ECDHE Handshake** | Klik tombol *Start Secure Handshake* memicu pertukaran $E_A, E_B$ bertanda tangan ECDSA. Panel status menampilkan verifikasi tanda tangan sukses/gagal, perubahan kunci sesi saat *Re-key*, dan indikator *Perfect Forward Secrecy*. |
| **FR-03** | **Real-Time E2EE Chat** | Alice dan Bob dapat saling berkirim pesan teks via WebSocket. Kolom masing-masing menampilkan *plaintext*, sedangkan kolom tengah (*Untrusted Network*) hanya menampilkan `nonce`, `ciphertext`, `GCM tag`, `AAD`, dan `ecdsa_sig`. |
| **FR-04** | **Secure File Transfer** | Pengirim dapat memilih file (hingga 10 MB, mis. PDF/PNG/TXT), menghitung hash SHA-256 asli, mengenkripsi file dengan AES-256-GCM + tanda tangan ECDSA atas manifest, mengirimkannya lewat server relay, lalu penerima dapat mendekripsi, memverifikasi integritas SHA-256, dan mengunduh ulang file utuh. |
| **FR-05** | **Live ECC Inspector** | Panel interaktif yang menampilkan: (a) parameter kurva aktif ($p, a, b, G, n$), (b) titik kunci $Q_A, Q_B$, dan titik rahasia $S$ (membuktikan $S_A == S_B$), (c) hasil derivasi `HKDF-SHA256`, serta (d) *step-by-step trace* operasi *Point Doubling* & *Point Addition* pada kurva edukasi kecil. |
| **FR-06** | **Security & Attack Lab** | Panel khusus berisi 6 simulasi interaktif yang dapat dijalankan satu klik dengan output status **TERLINDUNGI / TEREKSPLOITASI**:<br>1. **MITM Attack**: Mallory mencegat ECDH polos (berhasil menyadap) vs Authenticated ECDHE (terdeteksi & ditolak).<br>2. **Ciphertext / File Bit-Flip**: Mengubah 1 byte ciphertext/file (ditolak oleh ECDSA / AES-GCM tag mismatch).<br>3. **Replay Attack**: Mengirim ulang paket valid dengan `seq_no` lama (ditolak oleh *sequence validator*).<br>4. **Invalid Curve Point**: Mengirim titik $(x, y) \notin E(\mathbb{F}_p)$ saat handshake (ditolak validasi titik).<br>5. **ECDSA Nonce Reuse Key Recovery**: Menandatangani 2 pesan dengan $k$ sama $\rightarrow$ sistem mengekstrak $k$ dan menghitung kunci privat $d$ secara otomatis, lalu membuktikan $d_{\text{recovered}} == d_{\text{asli}}$.<br>6. **ECDLP Baby-Step Giant-Step**: Mengukur waktu pemecahan $Q = dG$ pada kurva prima kecil saat bit $p$ dinaikkan untuk membuktikan sifat *one-way* ECDLP. |
| **FR-07** | **ECC vs RSA Benchmark Dashboard** | Menjalankan benchmark otomatis $N$ iterasi (default 20–50 iterasi) membandingkan **ECC NIST P-256** (`from_scratch` & `stdlib`) vs **RSA-3072** (`stdlib`) pada metrik: waktu KeyGen, Key Exchange/Encapsulation, Sign, Verify, ukuran kunci publik/privat, ukuran signature/ciphertext overhead, serta throughput enkripsi file. Hasil divisualisasikan dengan grafik Chart.js dan tombol **Export CSV** / **Export PNG** (via endpoint backend `matplotlib`). |
| **FR-08** | **Automated Test & Cross-Verification** | Menjalankan `pytest` memverifikasi hukum grup abelian, uji vektor P-256, kesetaraan hasil `ecc_core` dengan `cryptography` OpenSSL, serta penolakan seluruh skenario serangan. |

---

## 7. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Performa & Responsivitas**:
   - Satu operasi perkalian skalar $kG$ pada P-256 dengan `ecc_core.py` (Python murni) harus selesai dalam waktu $< 15\text{ ms}$ pada CPU laptop standar sehingga chat E2EE terasa instan.
   - Operasi transfer & dekripsi file ukuran 5 MB selesai dalam $< 2\text{ detik}$.
2. **Keamanan Implementasi & Kejujuran Analisis**:
   - Pembangkitan kunci privat $d$ dan nonce AES-GCM wajib memakai CSPRNG (`secrets.randbelow` / `os.urandom`).
   - Penandatanganan ECDSA mode aman menggunakan **RFC 6979** (deterministik) agar bebas risiko kegagalan RNG.
   - **Catatan Analisis Side-Channel**: Di dalam laporan dan dokumentasi, tim secara eksplisit menjelaskan bahwa implementasi Python *arbitrary-precision `int`* (*Double-and-Add*) tidak bersifat *constant-time* terhadap *timing/power side-channel attack* (berbeda dengan OpenSSL C/assembly atau *Montgomery Ladder*), sehingga mode produksi nyata disarankan memakai pustaka teraudit seperti `cryptography` OpenSSL. Poin kejujuran rekayasa ini bernilai tinggi pada rubrik *Analisis Keamanan*.
3. **Kemudahan Instalasi & Demo (`1-Command Run`)**:
   - Tidak membutuhkan Node.js, Docker, atau database eksternal.
   - Cukup `pip install -r requirements.txt` lalu `uvicorn app.server.main:app --reload`, aplikasi langsung terbuka di `http://127.0.0.1:8000`.
4. **Kualitas Kode & Dokumentasi**:
   - Setiap fungsi pada `ecc_core.py` memiliki *docstring* yang menjelaskan rumus matematika dan kompleksitasnya.

---

## 8. Arsitektur Sistem & Struktur Direktori

### 8.1 Diagram Arsitektur Sistem

```mermaid
flowchart TD
    UI["Browser UI (Split-Screen: Alice | Network & Inspector | Bob)"]
    API["FastAPI REST & WebSocket Server (Untrusted Relay)"]
    Proto["Protocol Layer (Authenticated ECDHE, HKDF-SHA256, AES-256-GCM)"]
    Core["ECC Core Engine (From-Scratch GF(p) Math)"]
    Std["ECC Stdlib Wrapper (cryptography / OpenSSL)"]
    Lab["Attack Simulation Lab & BSGS ECDLP"]
    Bench["Benchmark Suite (ECC P-256 vs RSA-3072)"]

    UI <-->|"HTTP/REST & WebSocket JSON"| API
    API --> Proto
    API --> Lab
    API --> Bench
    Proto -->|"Mode: From-Scratch"| Core
    Proto -->|"Mode: Stdlib & Cross-Verify"| Std
    Lab --> Core
    Bench --> Core
    Bench --> Std
```

### 8.2 Struktur Direktori Repository

```text
FINAL PROJECT KRIPTOGRAFI/
├── PRD.md                       # Dokumen PRD ini
├── README.md                    # Panduan instalasi, arsitektur, dan cara menjalankan demo & test
├── requirements.txt             # fastapi, uvicorn, websockets, cryptography, pytest, matplotlib
├── app/
│   ├── __init__.py
│   ├── crypto/
│   │   ├── __init__.py
│   │   ├── ecc_core.py          # From-scratch: Curve GF(p), Point, Add, Double, ScalarMul, ECDH, ECDSA + RFC6979
│   │   ├── ecc_stdlib.py        # Wrapper cryptography (OpenSSL) untuk P-256, RSA-3072, AES-GCM, HKDF
│   │   ├── protocol.py          # Authenticated ECDHE Handshake, Envelope Chat/File, Anti-Replay Seq Validator
│   │   ├── attacks.py           # 6 Simulasi Serangan (MITM, Bit-Flip, Replay, Invalid Point, Nonce Reuse, BSGS)
│   │   └── benchmark.py         # Benchmark ECC (scratch & stdlib) vs RSA-3072 + ekspor CSV/PNG
│   ├── server/
│   │   ├── __init__.py
│   │   ├── main.py              # Entrypoint FastAPI, endpoint REST, static UI serving
│   │   └── ws_manager.py        # Relay WebSocket Alice <-> Untrusted Network/Mallory <-> Bob
│   └── static/
│       ├── assets/
│       │   └── logo-ti-its.png # Salinan resmi Logo Teknologi Informasi ITS 2.png (1699x771 PNG transparan)
│       ├── index.html           # UI Split-Screen 3-Kolom + Tab Attack Lab + Tab Benchmark (tema ITS 2026)
│       └── app.js               # Logika klien, state demo, update Inspector, Chart.js
├── tests/
│   ├── test_ecc_math.py         # Uji grup abelian, kasus batas O/P=-P/y=0, dan kurva non-singular
│   ├── test_interop.py          # Cross-verification From-Scratch vs OpenSSL (ECDH & ECDSA)
│   └── test_security.py         # Uji otomatis seluruh skenario serangan & validasi anti-tampering/replay
├── scripts/
│   └── export_report_charts.py  # Skrip CLI menghasilkan grafik resolusi tinggi (PNG) untuk laporan PDF
└── docs/
    ├── laporan_draft.md         # Draf konten Laporan Akhir (siap ekspor ke PDF)
    └── video_script.md          # Naskah narasi & cues layar untuk Video Demo <= 5 menit
```

### 8.3 Kontrak API & WebSocket Utama

| Endpoint / Channel | Metode | Fungsi |
| :--- | :--- | :--- |
| `/` | `GET` | Menyajikan antarmuka web EllipGuard |
| `/api/identity/generate` | `POST` | Membangkitkan keypair identitas ECDSA & memilih mode engine (`from_scratch` / `stdlib`) |
| `/api/handshake/run` | `POST` | Menjalankan siklus Authenticated ECDHE penuh antara Alice & Bob, mengembalikan data *Live ECC Inspector* |
| `/api/chat/send` | `POST` | Mengenkripsi & menandatangani pesan chat dari pengirim, menyiarkan paket mentah ke kanal jaringan |
| `/api/file/send` | `POST` | Mengenkripsi file (upload multipart hingga 10 MB), menyiarkan manifest + payload terenkripsi, mengembalikan hasil verifikasi & link unduh sisi penerima |
| `/api/inspector/trace` | `POST` | Menghasilkan trace langkah *Double-and-Add* pada kurva edukasi kecil untuk nilai $k$ tertentu |
| `/api/attacks/run` | `POST` | Menjalankan salah satu dari 6 skenario serangan (`mitm`, `tamper`, `replay`, `invalid_point`, `nonce_reuse`, `bsgs_ecdlp`) |
| `/api/benchmark/run` | `POST` | Menjalankan benchmark ECC P-256 vs RSA-3072 dan mengembalikan data JSON + link ekspor CSV/PNG |
| `/ws/network` | `WS` | Aliran event real-time paket jaringan terenkripsi & log inspeksi untuk panel tengah |

---

## 9. Desain UI/UX, Identitas Visual & Alur Pengguna

### 9.1 Sistem Identitas Visual (Mengacu `its_brand_guideline_2026.md`)
Seluruh antarmuka website **EllipGuard**, grafik `Chart.js` / `matplotlib`, diagram `archify`, laporan PDF, dan video demo menerapkan **Panduan Identitas Visual ITS (2026)** dengan pendekatan *Clean Institutional Security Lab* (latar terang presisi, bebas *AI-slop* seperti gradasi ungu atau efek *neon glow*):

- **Palet Warna Resmi ITS & Peran Semantik**:

| Token CSS | Nama Resmi ITS | HEX | Peran pada EllipGuard |
| :--- | :--- | :--- | :--- |
| `--its-blue-primary` | Biru Tua (Logo ITS) | `#233F7C` | Header utama, navbar, judul utama, elemen jangkar, seri RSA-3072 |
| `--its-blue-cover` | Biru Cover (Lambang ITS) | `#243F81` | Cover laporan PDF, hero banner, pembuka slide/video |
| `--its-blue-action` | Biru Tua Lambang | `#127BBE` | Tombol primer, tab aktif, aksen panel **Alice**, seri utama **ECC P-256 (`stdlib`)** |
| `--its-sky` | Biru Muda Lambang | `#75BDE0` | Aksen sekunder, highlight koordinat titik $(x, y)$, aksen panel **Bob**, seri `from_scratch` |
| `--its-gold` | Kuning Tua (Logo ITS) | `#FDBB16` | Badge sorotan penting, status *warning*, aksen garis FTEIC |
| `--its-fteic-gold` | FTEIC Gold (Sekunder) | `#FFD700` | Aksen identitas fakultas FTEIC |
| `--its-verified` | Medical Tosca (Sekunder) | `#12B0A2` | Status terverifikasi, *Protected*, `S_Alice == S_Bob`, seluruh tes lulus |
| `--its-danger` | Fire Bricks (Sekunder) | `#B31E23` | Status serangan aktif, *Tampered / MITM Blocked*, *Vulnerable* |
| `--its-ink-dark` | Biru Navy (SIMT) | `#192841` | Subjudul sekunder & latar panel terminal/code block *Live ECC Inspector* |
| `--its-ink-body` | Nero Black (FTSPK) | `#231F20` | Teks isi utama ber-kontras tinggi di atas latar `#FFFFFF` / `#F4F7FB` |

- **Tipografi Resmi**:
  - **Website & Grafik UI (`Chart.js`)**: **`Montserrat`** (bobot 400–700 via Google Fonts CDN, sesuai permintaan proyek), sementara **`Work Sans`** digunakan pada laporan PDF.
  - **Data Kriptografi** (koordinat, hex kunci, ciphertext, hash SHA-256, JSON): **`JetBrains Mono`** (fallback `Consolas, monospace`).
  - **`Friz Quadrata Std`**: Hanya untuk *wordmark* resmi Lambang/Logo ITS (tidak dipakai untuk teks UI umum).
- **Kepatuhan Logo & *Key Graphic* (Bagian 2, 3, 4, 9, 12)**:
  - Menggunakan aset resmi **`app/static/assets/logo-ti-its.png`** (salinan dari `Logo Teknologi Informasi ITS 2.png`, `1699×771` PNG transparan, 1 warna Biru `#127BBE` — *Signature Logo Departemen Teknologi Informasi ITS*).
  - Karena logo berwarna Biru ITS (`#127BBE`) transparan, navbar website wajib berlatar **putih bersih (`#FFFFFF`)** dengan aksen garis atas tipis Biru Tua ITS `#233F7C` + FTEIC Gold `#FDBB16` serta batas bawah `#CBD7E8`, menjaga rasio aspek asli (`object-fit: contain`) dan zona aman proporsional (`1Y`).
  - Dilarang menggambar ulang, memotong, meregangkan, atau memodifikasi bentuk/proporsi/warna Logo ITS (*"Techno-Shield"*).
  - Gunakan ornamen geometris minimalis yang terinspirasi pilar *Key Graphic ITS* (*Sains*: gerigi/grid presisi, *Teknologi*: simpul terhubung / *connecting nodes*, *Seni*: pola terstruktur) sebagai aksen ringan pada banner/latar.

### 9.2 Struktur Navigasi & Layout Split-Screen (Dioptimalkan untuk Video Demo 5 Menit)
Agar perekaman video demo tidak perlu berpindah-pindah jendela browser maupun terminal secara membingungkan, UI dirancang dalam satu tampilan terpadu dengan 3 navigasi atas:

1. **Tab 1 — `E2EE Workspace & Live Inspector` (Tampilan Utama Split-Screen 3 Kolom)**:
   - **Kolom Kiri (Alice)**: Status kunci identitas, tombol *Generate Keys*, kotak kirim pesan chat, upload file aman, dan daftar pesan terdekripsi milik Alice.
   - **Kolom Tengah (Untrusted Network / Mallory & Live ECC Inspector)**:
     - *Bagian Atas (Network Sniffer)*: Menampilkan JSON paket mentah yang lewat di server (`nonce`, `ciphertext`, `GCM tag`, `signature`) plus saklar **"Mallory Tamper / MITM Interceptor"** untuk menguji perubahan byte langsung saat demo.
     - *Bagian Bawah (Live ECC Inspector)*: Menampilkan titik $G$, $Q_A$, $Q_B$, shared point $S$ (dengan badge `S_Alice == S_Bob`), kunci `HKDF-SHA256`, serta tombol *Trace Double-and-Add* di kurva kecil.
   - **Kolom Kanan (Bob)**: Status verifikasi ECDSA & AES-GCM, pesan masuk terdekripsi, tombol unduh file terverifikasi beserta hash SHA-256 yang cocok.
2. **Tab 2 — `Security & Attack Lab`**:
   - Kartu interaktif untuk 6 modul serangan. Setiap kartu memiliki tombol **"Jalankan Simulasi"**, perbandingan skenario *Tanpa Proteksi (Vulnerable)* vs *Dengan EllipGuard (Protected)*, serta output matematis (misalnya rumus dan nilai $d$ yang berhasil dipulihkan pada *Nonce Reuse Attack*).
3. **Tab 3 — `Benchmark ECC vs RSA`**:
   - Panel konfigurasi jumlah iterasi, 4 grafik batang/garis *Chart.js* (Latensi Operasi, Ukuran Kunci & Signature, Throughput File, dan Kurva Skalabilitas ECDLP), tabel ringkasan angka, serta tombol **Download CSV** dan **Download Grafik Laporan (PNG)**.

---

## 10. Rencana Analisis Keamanan & Matriks Pengujian

### 10.1 Threat Model (Model Ancaman)
Sistem dievaluasi menggunakan model penyerang **Dolev-Yao** pada kanal jaringan dan server relay yang tidak tepercaya:
- Penyerang (**Mallory / Eve**) dapat menyadap seluruh lalu lintas jaringan, menyisipkan paket baru, memodifikasi bit pada ciphertext/kunci publik, memutar ulang paket lama (*replay*), dan bertindak sebagai proxy aktif saat pertukaran kunci.
- Penyerang diasumsikan tidak memiliki akses fisik ke memori privat perangkat ujung (Alice/Bob), kecuali pada simulasi skenario khusus *ECDSA Nonce Reuse* untuk menunjukkan dampak cacat implementasi RNG.

### 10.2 Matriks Pengujian Keamanan & Fungsional

| Test ID | Kategori | Skenario Uji | Mekanisme Pertahanan | Ekspektasi Hasil | Verifikasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Matematika Grup | Uji *closure*, asosiatif, identitas $\mathcal{O}$, invers $-P$, kasus $y_P = 0$, dan syarat $4a^3+27b^2 \neq 0$. | Implementasi `ecc_core.py` | Seluruh aksioma grup terpenuhi; kurva singular ditolak (`ValueError`). | `pytest tests/test_ecc_math.py` |
| **SEC-02** | Interoperabilitas | Kunci & tanda tangan dari `ecc_core.py` diverifikasi oleh OpenSSL (`cryptography`) dan sebaliknya. | Kesesuaian parameter NIST P-256 & DER/raw format | Shared secret ECDH identik bit-per-bit; verifikasi ECDSA bernilai `True` dua arah. | `pytest tests/test_interop.py` |
| **SEC-03** | MITM Attack | Mallory mengganti $E_A$ dengan $E_M$ di tengah handshake. | ECDSA signature atas parameter ephemeral ECDH | Di ECDH polos: Mallory berhasil menyadap. Di Authenticated ECDHE: verifikasi $\sigma$ **gagal**, koneksi diputus. | Attack Lab UI & `test_security.py` |
| **SEC-04** | Integritas (Tampering) | Mengubah 1 bit pada `ciphertext_b64`, `aad`, atau byte file terenkripsi. | ECDSA Signature + AES-256-GCM Authentication Tag | Dekripsi & verifikasi **gagal** (`InvalidTag` / `InvalidSignature`), file rusak tidak disimpan. | Attack Lab UI & `test_security.py` |
| **SEC-05** | Replay Attack | Mengirim ulang paket valid dengan `seq_no` yang sudah pernah diproses. | Pelacakan `seq_no` monoton dalam `AAD` terikat sesi | Paket **ditolak** dengan pesan error `ReplayDetectedError`. | Attack Lab UI & `test_security.py` |
| **SEC-06** | Invalid Curve Attack | Penyerang mengirim titik $(x, y)$ yang tidak memenuhi persamaan P-256 atau merupakan $\mathcal{O}$. | Validasi titik eksplisit sebelum perkalian skalar | Titik **ditolak** sebelum $e \cdot P$ dihitung (`InvalidPointError`). | Attack Lab UI & `test_security.py` |
| **SEC-07** | ECDSA Nonce Reuse | Dua pesan ditandatangani dengan nilai nonce $k$ yang identik. | Mitigasi: RFC 6979 deterministik pada mode aman | Pada mode rentan: kunci privat $d$ **berhasil dipulihkan** lewat $(z_1 s_2 - z_2 s_1)(r(s_1 - s_2))^{-1} \bmod n$. Pada mode RFC 6979: $k$ selalu berbeda. | Attack Lab UI & `test_security.py` |
| **SEC-08** | Forward Secrecy | Kunci privat identitas jangka panjang $d_{id}$ dibocorkan setelah sesi selesai. | Kunci sesi diturunkan dari kunci ephemeral $e_A, e_B$ yang dibuang | Transkrip sesi lampau **tetap tidak dapat didekripsi** meski $d_{id}$ diketahui. | `test_security.py` |

### 10.3 Rancangan Eksperimen Benchmark (ECC P-256 vs RSA-3072)
Benchmark dilakukan pada mesin yang sama dengan iterasi pemanasan (*warm-up*) terlebih dahulu:
- **Metrik Kecepatan (ms/operasi)**: Key Generation, Key Exchange (ECDH vs RSA-OAEP Key Encapsulation), Sign (ECDSA vs RSA-PSS), Verify.
- **Metrik Ukuran (Bytes)**: Panjang Kunci Publik, Panjang Kunci Privat, Ukuran Signature / Overhead Handshake.
- **Hipotesis Teoritis**: ECC P-256 (`stdlib`) diperkirakan jauh lebih unggul pada kecepatan **KeyGen** (orde puluhan kali lebih cepat), **Sign**, serta menghasilkan **ukuran kunci & signature ~8–12x lebih kecil** daripada RSA-3072 pada tingkat keamanan setara 128-bit. Hasil aktual dari perangkat tim akan dicatat dan dianalisis (termasuk perbandingan kecepatan `ecc_core.py` Python murni vs `ecc_stdlib.py` C/OpenSSL).

---

## 11. Blueprint Deliverables Tugas

### 11.1 Outline Laporan Akhir (`KelompokX_Laporan_ECC.pdf`)
*(Format visual laporan mengikuti `its_brand_guideline_2026.md`: sampul Biru Cover `#243F81` / Biru Tua `#233F7C` dengan pita header putih `#FFFFFF` untuk menempatkan `Logo Teknologi Informasi ITS 2.png` secara kontras tanpa mengubah warna logo asli, disertai tagline **"Advancing Humanity"**, tipografi isi `Work Sans`, grafik `matplotlib` berpalet ITS `#127BBE` / `#75BDE0` / `#233F7C` / `#FDBB16`, serta kepatuhan Bagian 12 tanpa *Signature Lambang Signage*).*

1. **Bab 1 — Pendahuluan**: Latar belakang kebutuhan E2EE, rumusan masalah, tujuan proyek, dan alasan pemilihan ECC.
2. **Bab 2 — Landasan Teori ECC**: Ringkasan struktur grup $\mathbb{F}_p$, persamaan kurva eliptik, penjumlahan & penggandaan titik, perkalian skalar, ECDLP, serta spesifikasi ECDHE, ECDSA, RFC 6979, HKDF, dan AES-GCM.
3. **Bab 3 — Desain & Arsitektur Sistem**: Alur protokol Authenticated ECDHE (diagram sekuens), arsitektur *Hybrid Engine* (`ecc_core` vs `ecc_stdlib`), struktur paket data, dan antarmuka pengguna.
4. **Bab 4 — Implementasi**: Penjelasan fungsi inti `ecc_core.py`, mekanisme *cross-verification*, serta cuplikan alur enkripsi chat & transfer file.
5. **Bab 5 — Pengujian & Analisis Keamanan**:
   - Hasil uji otomatis `pytest` (tangkapan layar semua test lulus).
   - Analisis 6 skenario serangan (*Threat Model*, MITM, Tampering, Replay, Invalid Curve, Nonce Reuse, dan diskusi jujur keterbatasan *side-channel* Python).
   - Grafik & tabel hasil benchmark ECC P-256 vs RSA-3072 (diekspor langsung dari aplikasi).
6. **Bab 6 — Kesimpulan & Saran**: Ringkasan pencapaian rubrik dan rekomendasi pengembangan (*Post-Quantum Hybrid*, X25519/Ed25519, *constant-time C extension*).

### 11.2 Storyboard Video Demo (Maksimal 5 Menit / 300 Detik)

| Segmen | Durasi | Visual di Layar | Poin Narasi Utama |
| :--- | :---: | :--- | :--- |
| **1. Intro & Masalah** | `0:00 – 0:40` (40 dtk) | Slide pembuka beridentitas visual ITS 2026 (`#243F81`, `Work Sans`, tagline *"Advancing Humanity"*) + tampilan arsitektur EllipGuard | Perkenalan kelompok, masalah penyadapan di server relay, dan mengapa memilih ECC P-256 (ECDH + ECDSA + AES-256-GCM). |
| **2. Cara Kerja ECC & Cross-Verify** | `0:40 – 1:30` (50 dtk) | Panel *Live ECC Inspector* + hasil `pytest test_interop.py` | Penjelasan singkat operasi titik $(P+Q, 2P, kG)$ pada kurva edukasi, lalu membuktikan engine *from-scratch* menghasilkan kunci & signature identik dengan OpenSSL. |
| **3. Demo E2EE Chat & File Transfer** | `1:30 – 2:30` (60 dtk) | UI Split-Screen 3 Kolom (Alice \| Network \| Bob) | Jalankan Authenticated ECDHE, tunjukkan $S_A = S_B$ dan kunci HKDF. Kirim pesan chat & file PDF; tunjukkan di kolom tengah jaringan hanya terlihat ciphertext & signature, sementara Bob berhasil mendekripsi & memverifikasi SHA-256 file. |
| **4. Demo Attack Lab** | `2:30 – 3:50` (80 dtk) | Panel Network Sniffer (Mallory) & Tab *Security & Attack Lab* | Demo 3 serangan paling berdampak secara visual: (a) MITM gagal karena ECDSA, (b) Bit-flip ciphertext ditolak GCM/ECDSA, (c) **ECDSA Nonce Reuse** memulihkan kunci privat $d$ secara langsung + bandingkan dengan RFC 6979. |
| **5. Benchmark ECC vs RSA** | `3:50 – 4:40` (50 dtk) | Tab *Benchmark Dashboard* + grafik Chart.js | Jalankan benchmark langsung atau tampilkan hasil ECC P-256 vs RSA-3072: soroti keunggulan ukuran kunci (256-bit vs 3072-bit) dan kecepatan KeyGen/Sign. |
| **6. Penutup** | `4:40 – 5:00` (20 dtk) | Ringkasan kesimpulan & link repo | Ringkasan ketercapaian keamanan (*Confidentiality, Integrity, Authentication, PFS*) dan salam penutup. |

### 11.3 Checklist Final Sebelum Pengumpulan (Jumat, 18 Des 2026, 13.00 WIB)
- [ ] Seluruh test (`pytest -v`) lulus 100% tanpa *skipped test*.
- [ ] Video demo berdurasi **$\le$ 5 menit 00 detik**, audio jelas, resolusi minimal 720p/1080p.
- [ ] Laporan memuat seluruh grafik benchmark dan tangkapan layar hasil uji keamanan.
- [ ] Repository GitHub bersifat publik (atau file `.zip` bersih tanpa folder `venv`/`__pycache__` yang membengkak) dan `README.md` berisi instruksi jalankan dalam 1 langkah.
- [ ] Pengumpulan dilakukan oleh **ketua kelompok saja** dengan subject **`KelompokX`** sebelum **13.00 WIB** (target selesai internal: **12.30 WIB**).

---

## 12. Pembagian Kerja Tim & Jadwal Eksekusi (24 Jam Menuju Deadline)

### 12.1 Pembagian Peran Tim (3–4 Orang)
*(Jika tim berjumlah 3 orang, Role D didistribusikan: Anggota 1 menulis Bab 2 & 4, Anggota 2 menulis Bab 3 & 5, Anggota 3 merakit laporan PDF & mengedit video).*

| Peran | Tanggung Jawab Utama | Output Kunci |
| :--- | :--- | :--- |
| **Role A — Crypto Core Engineer** | Membangun `ecc_core.py`, `ecc_stdlib.py`, `test_ecc_math.py`, `test_interop.py`. | Engine ECC *from-scratch* tervalidasi penuh terhadap OpenSSL. |
| **Role B — Protocol & Security Engineer** | Membangun `protocol.py`, `attacks.py`, `benchmark.py`, `main.py`, `ws_manager.py`, `test_security.py`. | Backend FastAPI, protokol ECDHE/AES-GCM, 6 simulasi serangan, dan benchmark runner. |
| **Role C — Frontend & Inspector Lead** | Membangun `index.html` & `app.js` (Split-screen 3 kolom, Live ECC Inspector, Attack Lab UI, Chart.js). | Antarmuka demo satu layar yang interaktif dan siap rekam. |
| **Role D — QA, Report & Video Lead** | Menyusun `laporan_draft.md` $\rightarrow$ PDF, menjalankan skrip ekspor grafik, menyiapkan `video_script.md`, merekam & mengedit video $\le 5$ menit. | Laporan PDF final, Video MP4 $\le 5$ menit, dan verifikasi paket pengumpulan `KelompokX`. |

### 12.2 Jadwal Eksekusi Terukur (17–18 Desember 2026)

| Blok Waktu (WIB) | Fokus Pekerjaan | Target Selesai (*Milestone*) |
| :--- | :--- | :--- |
| **Kam 17 Des, 09.30 – 13.00** | Setup repo & environment; Role A selesai `ecc_core.py` + `ecc_stdlib.py`; Role B mulai `protocol.py`; Role C buat kerangka UI 3-kolom. | `pytest test_ecc_math.py` & `test_interop.py` hijau. |
| **Kam 17 Des, 13.00 – 17.30** | Integrasi FastAPI + WebSocket; chat E2EE & file transfer berjalan *end-to-end*; modul `attacks.py` dan `benchmark.py` selesai. | Fitur chat, transfer file, dan seluruh API *Attack Lab* & *Benchmark* berfungsi. |
| **Kam 17 Des, 19.00 – 22.30** | Penyelesaian UI *Live ECC Inspector*, *Attack Lab*, & *Chart.js*; integrasi penuh Frontend ↔ Backend; jalankan seluruh `pytest`. | Aplikasi MVP **Feature Complete** dan seluruh test lulus. |
| **Jum 18 Des, 07.00 – 10.00** | Ekspor grafik benchmark PNG & screenshot pengujian; finalisasi Laporan PDF; latihan (*dry run*) demo sesuai storyboard. | Laporan PDF final siap dikumpulkan. |
| **Jum 18 Des, 10.00 – 12.00** | Rekam & edit video demo (cek ketat durasi $\le 5$ menit dan kejelasan suara); rapikan `README.md` & repo/`.zip`. | Video MP4 $\le 5$ menit + arsip source code bersih. |
| **Jum 18 Des, 12.00 – 12.30** | Final QA & upload pengumpulan oleh ketua kelompok dengan subject `KelompokX` (**buffer 30 menit** sebelum 13.00 WIB). | **Submitted sebelum 13.00 WIB.** |
