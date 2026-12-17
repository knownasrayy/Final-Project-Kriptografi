# Naskah Voice-Over & Storyboard Video Demo EllipGuard (3 Pembicara)

**Target Durasi Total:** `04:40 – 04:45` *(buffer aman 15–20 detik di bawah batas maksimal **05:00**)*  
**Tempo Bicara Referensi:** ~130 kata/menit *(bicara jelas, tenang, beri jeda 1–2 detik saat transisi tab atau klik tombol)*  
**Format Pengumpulan:** Video `.mp4` resolusi 1080p / 720p, audio jernih tanpa *background noise*, subjek **`KelompokX`** sebelum Jumat, 18 Desember 2026, pukul 13.00 WIB.

---

## Identitas Anggota Kelompok

| No | Nama Lengkap | NRP | Peran Pembicara |
| :-: | :--- | :---: | :--- |
| 1 | **Rayhan Agnan Kusuma** | `5027241102` | **Pembicara 1** (Opening, Teori ECC & Cross-Verification) |
| 2 | **Paundra Pujo Darmawan** | `5027241008` | **Pembicara 2** (Protokol E2EE, Chat, File Transfer & Tamper/Replay) |
| 3 | **Binar Najmuddin Mahya** | `5027241101` | **Pembicara 3** (Attack Lab, Benchmark ECC vs RSA-3072 & Penutup) |

## Ringkasan Pembagian Peran 3 Pembicara

| Pembicara | Segmen Waktu | Fokus Materi & Demo Layar | Jumlah Kata (VO) |
| :--- | :---: | :--- | :---: |
| **Rayhan (Pembicara 1)** *(Opening, Teori ECC & Cross-Verify)* | `0:00 – 1:30` (90 dtk) | Pembukaan ITS TI, masalah E2EE, matematika $E(\mathbb{F}_p)$, **Canvas $\mathbb{F}_{97}$ + `Trace Double-and-Add`**, bukti **14/14 `pytest` & Cross-Verification OpenSSL**. | 168 kata (~1:18 bicara + jeda) |
| **Paundra (Pembicara 2)** *(Protokol E2EE Live Demo)* | `1:30 – 3:10` (100 dtk) | Tab **`Workspace E2EE & Live Inspector`**: **`Start Authenticated ECDHE`**, chat E2EE Alice↔Bob, **Transfer File + SHA-256 + `Unduh File Terverifikasi`**, demo **`Bit-Flip Ciphertext`** & **`Replay Paket Terakhir`**. | 168 kata (~1:18 bicara + jeda) |
| **Binar (Pembicara 3)** *(Attack Lab, Benchmark & Penutup)* | `3:10 – 4:45` (95 dtk) | Tab **`Security & Attack Lab`** (**6 Simulasi** termasuk **ECDSA Nonce Reuse** & **BSGS ECDLP**, catatan *side-channel*), Tab **`Benchmark ECC vs RSA-3072`**, kesimpulan & penutup. | 178 kata (~1:22 bicara + jeda) |

---

## Checklist Persiapan Sebelum Rekam (5 Menit Sebelum Take)
- [ ] Jalankan server lokal di terminal: `py -m uvicorn app.server.main:app --reload`
- [ ] Buka **`http://127.0.0.1:8000`** di browser dengan zoom `100%` (resolusi 1920×1080 disarankan) dan tutup tab/notifikasi lain.
- [ ] Siapkan 1 file sampel kecil di Desktop/folder uji (misalnya `dokumen_rahasia.txt` atau `.pdf`) untuk demo **Transfer File Terenkripsi**.
- [ ] Buka jendela terminal kedua (siap Alt+Tab sebentar di `1:05`) yang sudah menampilkan hasil **`py -m pytest -v`** (`14 passed`).
- [ ] Pastikan opsi **Wajibkan Autentikasi ECDSA Handshake** dalam kondisi tercentang, sedangkan **`Mallory MITM`** dan **`Bit-Flip Ciphertext`** dalam kondisi mati di awal rekaman.
- [ ] Ganti `[Kelompok X]` dengan nomor kelompok kalian sebelum membaca naskah.

---

## Naskah Lengkap (Voice-Over + Action Cue)

### BAGIAN 1 — Rayhan Agnan Kusuma / Pembicara 1 (`0:00 – 1:30` | Opening, Matematika ECC & Cross-Verification)

#### `0:00 – 0:28` | Pembukaan & Latar Belakang
> **[CUE LAYAR]:** Tampilkan halaman awal `http://127.0.0.1:8000` (terlihat header putih dengan Logo Departemen Teknologi Informasi ITS, nama **EllipGuard**, dan layout 3 kolom).

**[VO-1]**  
Assalamualaikum warahmatullahi wabarakatuh. Kami dari **Kelompok `[X]`** Departemen Teknologi Informasi ITS: saya **Rayhan**, bersama **Paundra** dan **Binar**. Kami mempersembahkan **EllipGuard**: aplikasi pesan dan transfer file *End-to-End Encrypted* berbasis **Elliptic Curve Cryptography** atau ECC. Pada jaringan publik, server relay tidak selalu tepercaya sehingga enkripsi biasa tidak cukup. Dengan ECC **NIST P-256**, kita mendapat keamanan setara **128-bit** hanya dengan kunci **256-bit**, jauh lebih ringkas dibanding **RSA-3072**.

#### `0:28 – 1:05` | Matematika ECC & Trace Double-and-Add
> **[CUE LAYAR]:** Arahkan kursor ke panel tengah bagian bawah (**Live ECC Inspector**). Geser slider **`k`** ke angka **`23`**, lalu klik tombol **`Trace Double-and-Add`** agar animasi titik dan langkah aljabar berjalan di Canvas $E(\mathbb{F}_{97})$.

**[VO-1]**  
ECC bekerja pada medan prima berhingga GF(p) dengan kurva $y^2 \equiv x^3 + ax + b \pmod p$. Di sini, kami membangun mesin ECC *from-scratch* menggunakan Python murni untuk penjumlahan, penggandaan titik, dan perkalian skalar $Q = kG$. Pada visualisasi kurva edukasi GF(97) ini, menghitung $kG$ lewat *Double-and-Add* berjalan sangat cepat, sedangkan mencari $k$ dari $G$ dan $Q$ adalah masalah ECDLP yang sulit secara komputasi.

#### `1:05 – 1:30` | Bukti Cross-Verification OpenSSL
> **[CUE LAYAR]:** Alt+Tab ke terminal yang menampilkan hasil `py -m pytest -v` (`14 passed`), sorot baris `test_interop.py PASSED`, lalu kembali ke browser.

**[VO-1]**  
Untuk membuktikan akurasi implementasi manual kami, seluruh operasi ECDH dan ECDSA diuji silang dengan pustaka standar **OpenSSL**. Hasil `pytest` menunjukkan empat belas pengujian—mulai dari hukum grup hingga validasi tanda tangan lintas-mesin—lulus seratus persen. Demo protokol berikutnya dilanjutkan oleh **Paundra**.

---

### BAGIAN 2 — Paundra Pujo Darmawan / Pembicara 2 (`1:30 – 3:10` | Authenticated ECDHE, Chat E2EE, File Transfer & Tamper/Replay)

#### `1:30 – 2:08` | Authenticated ECDHE & HKDF-SHA256
> **[CUE LAYAR]:** Di tab **`Workspace E2EE & Live Inspector`**, tunjuk pemilih **Engine ECC** (`From-Scratch GF(p)`), lalu klik tombol **`Start Authenticated ECDHE`**. Sorot status hijau `E2EE Aktif`, badge **`S_Alice == S_Bob (Verified)`**, serta nilai `E_A.x`, `E_B.x`, dan `K_enc` di panel **Live ECC Inspector**.

**[VO-2]**  
Terima kasih **Rayhan**. Saya **Paundra** akan mendemokan protokol utama EllipGuard pada layout tiga kolom: **Alice** di kiri, **Network Relay** di tengah, dan **Bob** di kanan. Pertama, saya klik **`Start Authenticated ECDHE`**. Alice dan Bob membuat kunci *ephemeral* baru untuk **Perfect Forward Secrecy**, lalu menandatanganinya dengan **ECDSA**. Pada **Live ECC Inspector**, terlihat `S_Alice` sama dengan `S_Bob`, lalu koordinat X-nya diturunkan via **HKDF-SHA256** menjadi kunci `K_enc` 256-bit.

#### `2:08 – 2:42` | Chat E2EE & Secure File Transfer
> **[CUE LAYAR]:** Di kolom **Alice**, klik **`Kirim`** pada pesan chat. Tunjuk blok terminal gelap di kolom tengah (hanya terlihat `nonce_b64`, `ciphertext_b64`, `aad_b64`, `ecdsa_sig`) lalu kotak masuk **Bob** (muncul pesan plaintext + label `ECDSA + AES-GCM Valid`). Selanjutnya pilih file sampel di **Transfer File Terenkripsi**, klik **`Kirim File`**, dan tunjukkan kartu file di panel Bob (`SHA-256 Cocok`) beserta tombol **`Unduh File Terverifikasi`**.

**[VO-2]**  
Sekarang Alice mengirim pesan ke Bob. Kolom tengah membuktikan server relay hanya melihat *nonce*, *ciphertext* **AES-256-GCM**, AAD, dan tanda tangan **ECDSA** tanpa teks asli. Di kanan, Bob memverifikasi tanda tangan dan tag GCM sebelum mendekripsi pesan. Hal yang sama berlaku untuk **Transfer File Terenkripsi**: file dienkripsi bersama hash **SHA-256**, dan Bob memverifikasi kecocokan hash sebelum mengunduh file utuh.

#### `2:42 – 3:10` | Demo Live Tampering & Replay Attack
> **[CUE LAYAR]:** Di panel tengah, centang **`Bit-Flip Ciphertext`**, lalu klik **`Kirim`** di panel Alice untuk memperlihatkan kotak merah `DITOLAK` dan banner **`Serangan Diblokir oleh EllipGuard`** di panel Bob. Matikan centang **`Bit-Flip Ciphertext`**, lalu klik **`Replay Paket Terakhir`** untuk memperlihatkan pesan error `Replay Attack terdeteksi`.

**[VO-2]**  
Jika penyadap **Mallory** mengaktifkan **`Bit-Flip Ciphertext`** untuk mengubah satu bit saja di jaringan, Bob langsung menolak paket karena ECDSA dan tag GCM gagal. Begitu pula saat **`Replay Paket Terakhir`** ditekan, validator `seq_no` di dalam AAD langsung memblokirnya. Simulasi lanjutan dan benchmark akan dijelaskan oleh **Binar**.

---

### BAGIAN 3 — Binar Najmuddin Mahya / Pembicara 3 (`3:10 – 4:45` | Security & Attack Lab, Benchmark & Penutup)

#### `3:10 – 3:58` | Security & Attack Lab (6 Simulasi)
> **[CUE LAYAR]:** Klik tab **`Security & Attack Lab`**, lalu klik tombol **`Jalankan Semua 6 Simulasi`**. Tunggu hasil muncul, lalu arahkan kursor sebentar ke kartu **1 (MITM)**, kartu **5 (ECDSA Nonce Reuse)**, dan kartu **6 (BSGS ECDLP)**.

**[VO-3]**  
Terima kasih **Paundra**. Saya **Binar** akan memaparkan **Security & Attack Lab**. Pada **MITM Attack**, ECDH polos berhasil disadap Mallory, sedangkan **Authenticated ECDHE** langsung memutus koneksi. Pada **ECDSA Nonce Reuse**, kami buktikan secara aljabar bahwa pemakaian ulang *nonce* $k$ membocorkan kunci privat `d` seratus persen; karena itu mode aman kami memakai **RFC 6979** deterministik. Simulasi **Baby-Step Giant-Step** juga menunjukkan kurva 10 hingga 20 bit terpecahkan dalam milidetik, berbeda jauh dari P-256 sebesar $2^{128}$ operasi. Catatan penting: implementasi Python murni belum *constant-time* terhadap *side-channel*, sehingga produksi nyata wajib memakai OpenSSL.

#### `3:58 – 4:32` | Benchmark ECC P-256 vs RSA-3072
> **[CUE LAYAR]:** Klik tab **`Benchmark ECC vs RSA-3072`**, klik **`Jalankan Benchmark`**, tunggu grafik **Chart.js** dan tabel throughput muncul, lalu arahkan kursor ke tiga kartu ringkasan atas dan dua grafik batang.

**[VO-3]**  
Terakhir, pada **Benchmark ECC vs RSA-3072** untuk keamanan setara 128-bit, pembangkitan kunci ECC hanya sekitar **0,06 milidetik**, ribuan kali lebih cepat dari RSA-3072 yang mencapai **166,5 milidetik**, sementara operasi *sign* sekitar **16 kali lebih cepat**. Ukuran kunci publik DER ECC juga hanya **91 byte** berbanding **422 byte**, dan tanda tangannya **64 byte**—enam kali lebih kecil dibanding **384 byte** pada RSA.

#### `4:32 – 4:45` | Kesimpulan & Penutup
> **[CUE LAYAR]:** Kembali ke tab **`Workspace E2EE & Live Inspector`** atau tampilkan grafik benchmark secara penuh sebagai penutup.

**[VO-3]**  
Dengan demikian, **EllipGuard** berhasil membuktikan penerapan ECC yang tepat untuk menjamin kerahasiaan, integritas, autentikasi anti-MITM, *Perfect Forward Secrecy*, serta efisiensi komputasi dan bandwidth. Terima kasih atas perhatiannya, wassalamualaikum warahmatullahi wabarakatuh.

---

## Panduan Pelafalan Singkat (Agar Kompak Antar-Pembicara)
- **ECC / ECDHE / ECDSA**: baca huruf demi huruf dalam bahasa Inggris atau Indonesia konsisten (*"I-Si-Di-Ej-I"*, *"I-Si-Di-Es-Ei"*).
- **GF(p)**: *"Galois Field p"* atau *"medan prima GF(p)"*.
- **HKDF**: *"Ej-Kei-Di-Ef SHA-256"*.
- **AEAD / AES-256-GCM**: *"AES dua lima enam GCM"*.
- **Nonce**: dibaca *"nons"* (bukan *"non-ce"*).

---

## Tips Produksi Video (Lokal / OBS / `video-demo`)
1. **Metode Cepat & Natural (Disarankan untuk 3 Orang)**: Rekam layar menggunakan **OBS Studio** (`1920×1080`, `60 fps` atau `30 fps`), sambil masing-masing anggota merekam audio terpisah (atau bergantian via mikrofon jelas), lalu potong jeda kosong menggunakan **FFmpeg** / editor agar total durasi tepat `<= 04:50`.
2. **Catatan Angka Benchmark**: Saat **Binar** membaca angka benchmark di layar (`0,06 ms`, `166,5 ms`, dll.), sesuaikan bila angka rata-rata di laptop perekam sedikit berbeda—atau cukup sebut angka yang tampil di layar pada saat itu.
