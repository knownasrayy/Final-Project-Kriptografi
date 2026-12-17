# Naskah Video Bedah Kode (Code Walkthrough) EllipGuard — 3 Pembicara

**Kelompok 1 • Kelas Kriptografi A — Departemen Teknologi Informasi, FTEIC ITS**  
**Target Durasi Total:** `04:30 – 04:40` *(buffer aman 20–30 detik di bawah batas maksimal **05:00**)*  
**Total Naskah:** ~545 kata *(tempo ~125 kata/menit, artikulasi jelas + jeda 1 detik setiap pergantian pembicara)*  
**Syarat Wajib Video FP:** Penjelasan detail *source code* (≤ 5 menit), menampilkan **wajah**, **nama lengkap**, dan **NRP** masing-masing pembicara.

---

## Identitas Anggota & Pembagian Bedah Kode

| No | Nama Lengkap | NRP | Segmen Waktu | Fokus Bedah Kode (`File : Baris`) | Kata (VO) |
| :-: | :--- | :---: | :---: | :--- | :---: |
| 1 | **Rayhan Agnan Kusuma** | `5027241102` | `0:00 – 1:35` (95 dtk) | Pembukaan Kelompok 1, arsitektur proyek, `app/crypto/ecc_core.py` (`NIST_P256`, `mod_inv`, `EllipticCurve`, `Point.__add__`, `scalar_mul`, `rfc6979_generate_k`, `ecdsa_sign`), `tests/test_interop.py`. | ~185 kata |
| 2 | **Paundra Pujo Darmawan** | `5027241008` | `1:35 – 3:08` (93 dtk) | `app/crypto/protocol.py` (`run_handshake`, `_canonical_aad`, `_build_envelope`, `verify_and_decrypt_envelope`, `send_file`), `app/crypto/ecc_stdlib.py` (`derive_session_keys`), `app/server/main.py`. | ~180 kata |
| 3 | **Binar Najmuddin Mahya** | `5027241101` | `3:08 – 4:40` (92 dtk) | `app/crypto/attacks.py` (`sim_mitm_attack`, `sim_invalid_curve_attack`, `sim_ecdsa_nonce_reuse`, `_solve_bsgs`), `app/crypto/benchmark.py` (`run_benchmark`), catatan *side-channel* OpenSSL & penutup. | ~180 kata |

---

## Panduan Rekam Wajah di Zoom (Agar Bisa Diedit Otomatis & Tajam)

Pilih salah satu mode rekaman berikut (keduanya bisa langsung kami edit menjadi video final dengan **wajah pembicara aktif + badge Nama & NRP + highlight baris kode 1080p**):

### Opsi A (Paling Tajam — Direkomendasikan)
1. Buka Zoom ber-3 (atau rekam sendiri-sendiri di Zoom/kamera laptop) dengan **kamera wajah menyala** (`1080p` / `720p`, pencahayaan cukup di depan wajah, posisi kamera sejajar mata).
2. **Tidak perlu share screen VS Code** — cukup baca naskah di bawah secara bergantian dengan jeda **~1 detik** saat pergantian pembicara.
3. Kirim file rekaman `.mp4` Zoom tersebut ke workspace (bisa **1 file Zoom Speaker View** atau **3 file terpisah** per orang).
4. **Hasil editing otomatis:** Kami potong jeda kosong, sinkronkan *voice-over*, tampilkan *facecam* pembicara aktif lengkap dengan kartu **Nama + NRP** beridentitas ITS 2026, serta *render* tampilan kode asli (`1920×1080` *syntax-highlighted*) dengan sorotan baris (*line spotlight*) tepat di baris kode yang sedang kalian jelaskan.

### Opsi B (Rekam Zoom Gallery View +/atau Share Screen)
- Jika kalian merekam **1 layar Zoom Gallery View** (3 kotak wajah sekaligus), cukup kirimkan `.mp4`-nya: kami akan mendeteksi/memotong (*crop*) masing-masing kotak wajah, menyorot wajah pembicara yang sedang berbicara, menambahkan label **Nama & NRP**, dan menyandingkannya dengan tampilan kode *high-res* yang sinkron.

### Checklist Sebelum Klik Record di Zoom
- [ ] Pastikan wajah tidak terlalu gelap (*backlight*) dan posisi kepala berada di tengah *frame* kamera.
- [ ] Ucapkan istilah kode (`mod_inv`, `scalar_mul`, `RFC 6979`, `HKDF`, `AES-256-GCM`) dengan jelas dan tidak terburu-buru.
- [ ] Beri jeda diam **1 detik** sebelum Rayhan mulai, saat transisi ke Paundra, dan saat transisi ke Binar agar pemotongan video mulus.

---

## Naskah Lengkap Bedah Kode (3 Pembicara)

### BAGIAN 1 — Rayhan Agnan Kusuma (`NRP 5027241102`) | `0:00 – 1:35`

#### `0:00 – 0:22` | Pembukaan Kelompok 1, Arsitektur & Domain `NIST_P256`
> **[LABEL WAJAH]:** `Rayhan Agnan Kusuma • NRP 5027241102` (bersama tampilan *intro* Kelompok 1 & struktur folder proyek)  
> **[CUE KODE & LAYAR]:** Tampilkan struktur folder `app/crypto/`, `app/server/`, `tests/`, lalu buka `app/crypto/ecc_core.py` baris **L505–L514** (`NIST_P256`).

**[VO-1]**  
Assalamualaikum warahmatullahi wabarakatuh. Kami dari **Kelompok 1** Kelas Kriptografi A, Departemen Teknologi Informasi ITS: saya **Rayhan Agnan Kusuma** NRP `5027241102`, bersama **Paundra Pujo Darmawan** NRP `5027241008`, dan **Binar Najmuddin Mahya** NRP `5027241101`. Dalam video ini kami membedah detail kode **EllipGuard**. Proyek ini dibagi menjadi mesin ECC *from-scratch* di `ecc_core.py`, *wrapper* OpenSSL di `ecc_stdlib.py`, koordinator protokol di `protocol.py`, serta server FastAPI di `main.py`. Parameter kurva standar **NIST P-256** (`p`, `a`, `b`, generator `G`, dan orde `n`) kami definisikan pada `ecc_core.py` baris **505 sampai 514**.

#### `0:22 – 1:05` | Matematika `GF(p)`, Penjumlahan Titik & *Double-and-Add*
> **[LABEL WAJAH]:** `Rayhan Agnan Kusuma • NRP 5027241102`  
> **[CUE KODE & LAYAR]:** Sorot `app/crypto/ecc_core.py` secara berurutan: `mod_inv()` (**L35–L48**) → `EllipticCurve.__post_init__()` & `contains()` (**L64–L83**) → `Point.__add__()` (**L143–L171**) → `scalar_mul()` (**L231–L283**).

**[VO-1]**  
Di `ecc_core.py` baris **35 sampai 48**, fungsi `mod_inv` menghitung invers modular lewat *Extended Euclidean Algorithm*. Kemudian di kelas `EllipticCurve` baris **64 sampai 83**, `__post_init__` menolak kurva singular bila diskriminan `4a^3 + 27b^2 mod p` bernilai nol, dan `contains` memverifikasi persamaan `y^2 == x^3 + ax + b (mod p)`. Untuk hukum grup kurva eliptik, metode `Point.__add__` di baris **143 sampai 171** menangani titik tak hingga `O`, invers titik, *point doubling* dengan gradien `(3x^2 + a) / 2y`, serta *point addition* dengan gradien `(y2 - y1) / (x2 - x1)`. Operasi perkalian skalar `k * G` dijalankan fungsi `scalar_mul` di baris **231 sampai 283** menggunakan metode biner *Double-and-Add* dari MSB ke LSB, sekaligus merekam langkah `trace` untuk visualisasi kurva edukasi `Edu-97`.

#### `1:05 – 1:35` | ECDSA Deterministik RFC 6979 & Uji Silang OpenSSL
> **[LABEL WAJAH]:** `Rayhan Agnan Kusuma • NRP 5027241102`  
> **[CUE KODE & LAYAR]:** Sorot `app/crypto/ecc_core.py` fungsi `rfc6979_generate_k()` (**L341–L366**) & `ecdsa_sign()` (**L375–L416**), lalu beralih ke `tests/test_interop.py` (**L24–L50**).

**[VO-1]**  
Untuk tanda tangan digital, `rfc6979_generate_k` pada baris **341 sampai 366** menurunkan *nonce* `k` secara deterministik via HMAC-SHA256 sesuai standar RFC 6979. Lalu `ecdsa_sign` di baris **375 sampai 416** menghitung `(r, s)` dan menormalisasi `s <= n // 2` agar terhindar dari *signature malleability*. Akurasi seluruh matematika manual ini kami buktikan di `tests/test_interop.py` baris **24 sampai 50**: kunci dan tanda tangan dari kode manual kami diuji silang dua arah dengan **OpenSSL** dan seluruh 14 pengujian `pytest` lulus seratus persen. Pembahasan protokol berikutnya dilanjutkan oleh **Paundra**.

---

### BAGIAN 2 — Paundra Pujo Darmawan (`NRP 5027241008`) | `1:35 – 3:08`

#### `1:35 – 2:10` | *Authenticated ECDHE Handshake* & *HKDF-SHA256*
> **[LABEL WAJAH]:** `Paundra Pujo Darmawan • NRP 5027241008`  
> **[CUE KODE & LAYAR]:** Buka `app/crypto/protocol.py` fungsi `run_handshake()` (**L181–L260**), lalu sorot `app/crypto/ecc_stdlib.py` fungsi `derive_session_keys()` (**L77–L99**).

**[VO-2]**  
Terima kasih Rayhan. Saya **Paundra Pujo Darmawan** NRP `5027241008` akan membedah lapisan protokol E2EE pada `app/crypto/protocol.py` dan `ecc_stdlib.py`. Di fungsi `run_handshake` baris **181 sampai 260**, setiap sesi baru membangkitkan pasangan kunci *ephemeral* `ea` dan `eb` demi *Perfect Forward Secrecy*. Masing-masing pihak menandatangani titik publik *ephemeral*, `session_id`, dan *timestamp* dengan ECDSA identitasnya. Sebelum menghitung kunci bersama, `validate_public_key` memastikan titik bukan titik tak hingga dan berada di kurva; jika tanda tangan gagal akibat MITM, sistem langsung melempar `HandshakeError`. Setelah `x_alice` dan `x_bob` cocok lewat `hmac.compare_digest`, fungsi `derive_session_keys` di `ecc_stdlib.py` baris **77 sampai 99** memakai **HKDF-SHA256** dengan `salt` deterministik untuk menurunkan kunci enkripsi `k_enc` 256-bit.

#### `2:10 – 2:42` | Konstruksi *Envelope*, AAD Kanonikal & Verifikasi 4 Lapis
> **[LABEL WAJAH]:** `Paundra Pujo Darmawan • NRP 5027241008`  
> **[CUE KODE & LAYAR]:** Sorot `app/crypto/protocol.py`: `_canonical_aad()` & `_sig_digest()` (**L69–L92**), `_build_envelope()` (**L304–L347**), dan `verify_and_decrypt_envelope()` (**L349–L406**).

**[VO-2]**  
Saat mengirim pesan, fungsi `_build_envelope` di `protocol.py` baris **304 sampai 347** menaikkan `seq_no` secara monotonik, membungkus metadata ke JSON kanonikal lewat `_canonical_aad` di baris **69 sampai 87**, lalu mengenkripsi *plaintext* dengan **AES-256-GCM** memakai *nonce* acak 96-bit dari `os.urandom(12)` serta menandatangani `sha256(aad | nonce | ciphertext)`. Di sisi penerima, `verify_and_decrypt_envelope` pada baris **349 sampai 406** menjalankan empat lapis validasi berurutan: mencocokkan `session_id`, menolak *replay* bila `seq_no <= last_seen`, memverifikasi AAD serta tanda tangan ECDSA pengirim, dan terakhir mendekripsi tag autentikasi AES-GCM.

#### `2:42 – 3:08` | Transfer File Terenkripsi & Endpoint FastAPI
> **[LABEL WAJAH]:** `Paundra Pujo Darmawan • NRP 5027241008`  
> **[CUE KODE & LAYAR]:** Sorot `app/crypto/protocol.py` fungsi `send_file()` (**L471–L552**), lalu `app/server/main.py` (**L94–L161** & **L234–L241**).

**[VO-2]**  
Alur yang sama diterapkan pada `send_file` di baris **471 sampai 552**. File dibatasi maksimal 10 megabyte, dihitung *checksum* `sha256_orig`, dibungkus bersama metadata ke *envelope* terenkripsi, lalu penerima membandingkan `sha256_orig` dan `sha256_recv` dengan perbandingan waktu-konstan `hmac.compare_digest` sebelum file boleh diunduh. Seluruh layanan ini diekspos oleh `app/server/main.py` baris **94 sampai 161** lewat endpoint REST `/api/handshake/run`, `/api/chat/send`, `/api/file/send`, serta *broadcast* status jaringan *real-time* melalui WebSocket `/ws/network`. Bagian *attack lab* dan *benchmark* dilanjutkan oleh **Binar**.

---

### BAGIAN 3 — Binar Najmuddin Mahya (`NRP 5027241101`) | `3:08 – 4:40`

#### `3:08 – 3:48` | Lab Serangan: MITM, *Invalid Curve* & *ECDSA Nonce Reuse*
> **[LABEL WAJAH]:** `Binar Najmuddin Mahya • NRP 5027241101`  
> **[CUE KODE & LAYAR]:** Buka `app/crypto/attacks.py` dan sorot `sim_mitm_attack()` (**L36–L62**), `sim_invalid_curve_attack()` (**L144–L168**), lalu fokus ke `sim_ecdsa_nonce_reuse()` (**L189–L215**, terutama baris **L207–L208**).

**[VO-3]**  
Terima kasih Paundra. Saya **Binar Najmuddin Mahya** NRP `5027241101` akan membedah simulasi serangan di `app/crypto/attacks.py` dan modul *benchmark*. Pertama, `sim_mitm_attack` di baris **36 sampai 62** memperlihatkan bahwa ECDH tanpa ECDSA bisa disadap Mallory dengan dua kunci terpisah, sedangkan mode *Authenticated ECDHE* langsung menggagalkan *handshake*. Kedua, `sim_invalid_curve_attack` di baris **144 sampai 168** membuktikan titik di luar kurva dan titik tak hingga `O` ditolak sebelum perkalian skalar. Ketiga, pada `sim_ecdsa_nonce_reuse` di baris **189 sampai 215**, jika *nonce* `k` dipakai ulang pada dua pesan berbeda, baris **207 dan 208** memulihkan `k = (z1 - z2) * (s1 - s2)^-1 mod n` lalu membongkar kunci privat `d` seratus persen identik—sehingga mode aman wajib memakai `deterministic=True` RFC 6979.

#### `3:48 – 4:22` | Kompleksitas ECDLP (BSGS) & *Benchmark* vs RSA-3072
> **[LABEL WAJAH]:** `Binar Najmuddin Mahya • NRP 5027241101`  
> **[CUE KODE & LAYAR]:** Sorot `app/crypto/attacks.py` `_solve_bsgs()` (**L250–L292**), lalu buka `app/crypto/benchmark.py` `run_benchmark()` (**L64–L120**).

**[VO-3]**  
Selanjutnya fungsi `_solve_bsgs` pada `attacks.py` baris **250 sampai 292** mengimplementasikan algoritma *Baby-Step Giant-Step* ber-kompleksitas `O(sqrt(n))`. Kurva kecil 10 sampai 20 bit pada `BSGS_CURVES` terpecahkan dalam milidetik, sementara memecahkan **NIST P-256** membutuhkan sekitar `2^128` operasi grup yang mustahil secara komputasi. Di `app/crypto/benchmark.py` baris **64 sampai 120**, `run_benchmark` memakai `time.perf_counter` untuk membandingkan latensi *KeyGen*, *Key Exchange*, *Sign*, *Verify*, serta ukuran kunci DER dan tanda tangan antara ECC P-256 (`stdlib` maupun `from_scratch`) melawan **RSA-3072** pada tingkat keamanan setara 128-bit.

#### `4:22 – 4:40` | Batasan *Side-Channel* OpenSSL & Penutup Kelompok 1
> **[LABEL WAJAH]:** `Binar Najmuddin Mahya • NRP 5027241101` (lanjut ke kartu penutup 3 anggota Kelompok 1)  
> **[CUE KODE & LAYAR]:** Sorot catatan keamanan `app/crypto/ecc_core.py` (**L7–L11**) dan implementasi *backend* OpenSSL di `app/crypto/ecc_stdlib.py` (**L27–L75**).

**[VO-3]**  
Sebagai evaluasi keamanan penting seperti tertulis pada *docstring* `ecc_core.py` baris **7 sampai 11**, aritmetika *big-integer* Python murni belum *constant-time* terhadap serangan *timing side-channel*. Karena itu, EllipGuard menyediakan `ecc_stdlib.py` baris **27 sampai 75** berbasis **OpenSSL** untuk kebutuhan produksi nyata. Sekian penjelasan kode proyek EllipGuard dari Kelompok 1, terima kasih, wassalamualaikum warahmatullahi wabarakatuh.

---

## Ringkasan Peta Kode yang Harus Terlihat (Untuk Referensi Rekaman & Editing)

1. `app/crypto/ecc_core.py` — `L7–L11`, `L35–L48`, `L64–L83`, `L143–L171`, `L231–L283`, `L341–L366`, `L375–L416`, `L505–L514`
2. `tests/test_interop.py` — `L24–L50`
3. `app/crypto/protocol.py` — `L69–L92`, `L181–L260`, `L304–L347`, `L349–L406`, `L471–L552`
4. `app/crypto/ecc_stdlib.py` — `L27–L75`, `L77–L99`
5. `app/server/main.py` — `L94–L161`, `L234–L241`
6. `app/crypto/attacks.py` — `L36–L62`, `L144–L168`, `L189–L215`, `L250–L292`
7. `app/crypto/benchmark.py` — `L64–L120`
