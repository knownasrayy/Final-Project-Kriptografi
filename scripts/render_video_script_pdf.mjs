/**
 * Render EllipGuard 3-speaker voice-over script (docs/video_script.md)
 * into a print-ready A4 PDF styled with ITS Visual Identity Guideline 2026.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("C:/Users/rayha/.gemini/config/skills/video-demo/node_modules/playwright");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const LOGO_PATH = path.join(ROOT_DIR, "app", "static", "assets", "logo-ti-its.png");
const OUT_PDF = path.join(ROOT_DIR, "docs", "video_script.pdf");

const logoBase64 = fs.readFileSync(LOGO_PATH).toString("base64");
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Naskah Voice-Over &amp; Storyboard Video Demo EllipGuard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Work+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4;
      margin: 14mm 14mm 16mm 14mm;
    }

    :root {
      --its-blue-primary: #233F7C;
      --its-blue-cover: #243F81;
      --its-blue-action: #127BBE;
      --its-sky: #75BDE0;
      --its-gold: #FDBB16;
      --its-verified: #12B0A2;
      --its-danger: #B31E23;
      --its-ink-dark: #192841;
      --its-ink-body: #231F20;
      --surface-app: #F4F7FB;
      --border-strong: #CBD7E8;
      --border-subtle: #E6EDF7;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      font-family: "Work Sans", "Segoe UI", Arial, sans-serif;
      color: var(--its-ink-body);
      font-size: 10.2pt;
      line-height: 1.5;
      background: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .mono {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }

    code {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 8.8pt;
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      color: #192841;
      padding: 0.8px 4px;
      border-radius: 4px;
    }

    /* Official ITS Header Banner */
    .doc-header {
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 14px;
      background: #FFFFFF;
    }

    .its-strip {
      height: 5px;
      background: linear-gradient(90deg, #233F7C 0%, #233F7C 82%, #FDBB16 82%, #FDBB16 100%);
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 16px;
      background: #FFFFFF;
      border-bottom: 1px solid var(--border-subtle);
    }

    .logo-wrap {
      padding: 4px 6px;
      background: #FFFFFF;
      flex-shrink: 0;
    }

    .logo-wrap img {
      height: 44px;
      width: auto;
      object-fit: contain;
      display: block;
    }

    .title-block {
      text-align: right;
    }

    .title-block .kicker {
      font-size: 8.5pt;
      font-weight: 600;
      color: var(--its-blue-action);
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .title-block h1 {
      margin: 2px 0 3px 0;
      font-size: 15pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      line-height: 1.2;
    }

    .title-block .meta {
      font-size: 8.5pt;
      color: #475569;
    }

    .meta-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 16px;
      background: var(--surface-app);
      font-size: 8.6pt;
      color: var(--its-ink-dark);
    }

    h2 {
      font-size: 11.5pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      margin: 14px 0 7px 0;
      padding-bottom: 4px;
      border-bottom: 1.5px solid var(--border-subtle);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 9pt;
    }

    th {
      background: var(--its-blue-primary);
      color: #FFFFFF;
      text-align: left;
      font-weight: 600;
      padding: 6px 8px;
      border: 1px solid var(--its-blue-primary);
    }

    td {
      padding: 6px 8px;
      border: 1px solid var(--border-strong);
      vertical-align: top;
    }

    tr:nth-child(even) td {
      background: #F9FBFE;
    }

    .checklist {
      background: var(--surface-app);
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 12px;
      break-inside: avoid;
    }

    .checklist ul {
      margin: 4px 0 0 0;
      padding-left: 18px;
      font-size: 9pt;
    }

    .checklist li {
      margin-bottom: 3px;
    }

    /* Speaker Sections */
    .speaker-section {
      margin-top: 12px;
    }

    .speaker-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 8px;
      color: #FFFFFF;
      margin-bottom: 8px;
      break-after: avoid;
    }

    .speaker-1 { background: #127BBE; }
    .speaker-2 { background: #233F7C; }
    .speaker-3 { background: #12B0A2; }

    .speaker-banner .sp-title {
      font-size: 10pt;
      font-weight: 700;
    }

    .speaker-banner .sp-time {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.4pt;
      white-space: nowrap;
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.18);
      padding: 2px 8px;
      border-radius: 4px;
    }

    .beat-card {
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      margin-bottom: 9px;
      overflow: hidden;
      break-inside: avoid;
    }

    .beat-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 11px;
      background: var(--surface-app);
      border-bottom: 1px solid var(--border-subtle);
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--its-ink-dark);
    }

    .beat-time {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.5pt;
      color: var(--its-blue-action);
    }

    .cue-box {
      padding: 6px 11px;
      background: #FFFBEB;
      border-bottom: 1px dashed #E5D48B;
      font-size: 8.8pt;
      color: #574100;
    }

    .cue-tag {
      font-family: "JetBrains Mono", monospace;
      font-weight: 600;
      color: #8A5A00;
    }

    .vo-box {
      padding: 8px 11px;
      background: #FFFFFF;
      font-size: 10pt;
      line-height: 1.56;
    }

    .vo-tag {
      display: inline-block;
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      margin-right: 6px;
      color: #FFFFFF;
      vertical-align: 1px;
    }

    .vo-tag-1 { background: #127BBE; }
    .vo-tag-2 { background: #233F7C; }
    .vo-tag-3 { background: #12B0A2; }

    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 10px;
      break-inside: avoid;
    }

    .info-card {
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 9px 12px;
      background: var(--surface-app);
      font-size: 8.8pt;
    }

    .info-card h3 {
      margin: 0 0 5px 0;
      font-size: 9.8pt;
      font-weight: 700;
      color: var(--its-blue-primary);
    }

    .info-card ul, .info-card ol {
      margin: 0;
      padding-left: 16px;
    }

    .info-card li {
      margin-bottom: 3px;
    }

    .page-break {
      break-before: page;
    }
  </style>
</head>
<body>

  <header class="doc-header">
    <div class="its-strip"></div>
    <div class="header-inner">
      <div class="logo-wrap">
        <img src="${logoDataUri}" alt="Logo Departemen Teknologi Informasi FTEIC ITS" />
      </div>
      <div class="title-block">
        <div class="kicker">Final Project Kriptografi • Video Demo Script</div>
        <h1>Naskah Voice-Over &amp; Storyboard EllipGuard</h1>
        <div class="meta">Durasi Target: <strong>04:40 – 04:45</strong> (Maks. 05:00) &bull; Total: <strong>514 Kata</strong> (~130 kata/menit)</div>
      </div>
    </div>
    <div class="meta-bar">
      <span><strong>Topik:</strong> ECC (Authenticated ECDHE + ECDSA RFC 6979 + AES-256-GCM)</span>
      <span><strong>Batas Pengumpulan:</strong> Jumat, 18 Des 2026, 13.00 WIB (Subject: <code>KelompokX</code>)</span>
    </div>
  </header>

  <h2>1. Identitas Anggota &amp; Pembagian Segmen</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 6%;">No</th>
        <th style="width: 24%;">Nama &amp; NRP</th>
        <th style="width: 17%;">Waktu &amp; Kuota</th>
        <th>Fokus Materi &amp; Aksi Demo di Layar</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="mono" style="text-align:center;">1</td>
        <td><strong>Rayhan Agnan Kusuma</strong><br/><span class="mono">NRP 5027241102</span></td>
        <td class="mono"><strong>0:00 – 1:30</strong> (90 dtk)<br/>168 kata (~1:18 VO)</td>
        <td>Opening ITS TI, masalah server relay, ECC P-256 vs RSA-3072, matematika E(𝔽<sub>p</sub>), <strong>Canvas 𝔽<sub>97</sub> + <code>Trace Double-and-Add</code></strong>, dan bukti <code>14/14 pytest</code> Cross-Verification OpenSSL.</td>
      </tr>
      <tr>
        <td class="mono" style="text-align:center;">2</td>
        <td><strong>Paundra Pujo Darmawan</strong><br/><span class="mono">NRP 5027241008</span></td>
        <td class="mono"><strong>1:30 – 3:10</strong> (100 dtk)<br/>168 kata (~1:18 VO)</td>
        <td>Tab <code>Workspace E2EE &amp; Live Inspector</code>: klik <code>Start Authenticated ECDHE</code>, sorot <code>S_Alice == S_Bob</code> &amp; HKDF, chat E2EE, Transfer File + SHA-256 + <code>Unduh File Terverifikasi</code>, demo <code>Bit-Flip Ciphertext</code> &amp; <code>Replay Paket Terakhir</code>.</td>
      </tr>
      <tr>
        <td class="mono" style="text-align:center;">3</td>
        <td><strong>Binar Najmuddin Mahya</strong><br/><span class="mono">NRP 5027241101</span></td>
        <td class="mono"><strong>3:10 – 4:45</strong> (95 dtk)<br/>178 kata (~1:22 VO)</td>
        <td>Tab <code>Security &amp; Attack Lab</code> (6 simulasi: MITM, <strong>ECDSA Nonce Reuse</strong> vs RFC 6979, <strong>BSGS ECDLP</strong>, catatan <em>side-channel</em>), Tab <code>Benchmark ECC vs RSA-3072</code>, kesimpulan &amp; penutup.</td>
      </tr>
    </tbody>
  </table>

  <div class="checklist">
    <strong style="font-size: 9.5pt; color: #233F7C;">Checklist Persiapan Sebelum Rekam (5 Menit Sebelum Take)</strong>
    <ul>
      <li>Jalankan server lokal: <code>py -m uvicorn app.server.main:app --reload</code> lalu buka <code>http://127.0.0.1:8000</code> (zoom browser 100%, 1920&times;1080).</li>
      <li>Siapkan 1 file sampel kecil (misal <code>dokumen_rahasia.txt</code> / <code>.pdf</code>) untuk demo <strong>Transfer File Terenkripsi</strong>.</li>
      <li>Siapkan jendela terminal kedua (Alt+Tab di <code>1:05</code>) yang menampilkan output <code>py -m pytest -v</code> (<code>14 passed</code>).</li>
      <li>Pastikan <strong>Wajibkan Autentikasi ECDSA Handshake</strong> tercentang, sedangkan <code>Mallory MITM</code> dan <code>Bit-Flip Ciphertext</code> dalam posisi mati di awal.</li>
      <li>Ganti <code>[X]</code> pada pembukaan Rayhan dengan nomor kelompok resmi kalian.</li>
    </ul>
  </div>

  <!-- BAGIAN 1: RAYHAN -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-1">
      <span class="sp-title">BAGIAN 1 &mdash; Rayhan Agnan Kusuma (NRP 5027241102) &bull; Pembicara 1</span>
      <span class="sp-time">0:00 – 1:30 | 168 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.1 Pembukaan &amp; Latar Belakang</span>
        <span class="beat-time">0:00 – 0:28</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Tampilkan halaman awal <code>http://127.0.0.1:8000</code> (header putih Logo TI ITS, judul <strong>EllipGuard</strong>, layout 3 kolom).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        Assalamualaikum warahmatullahi wabarakatuh. Kami dari <strong>Kelompok [X]</strong> Departemen Teknologi Informasi ITS: saya <strong>Rayhan</strong>, bersama <strong>Paundra</strong> dan <strong>Binar</strong>. Kami mempersembahkan <strong>EllipGuard</strong>: aplikasi pesan dan transfer file <em>End-to-End Encrypted</em> berbasis <strong>Elliptic Curve Cryptography</strong> atau ECC. Pada jaringan publik, server relay tidak selalu tepercaya sehingga enkripsi biasa tidak cukup. Dengan ECC <strong>NIST P-256</strong>, kita mendapat keamanan setara <strong>128-bit</strong> hanya dengan kunci <strong>256-bit</strong>, jauh lebih ringkas dibanding <strong>RSA-3072</strong>.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.2 Matematika ECC &amp; Trace Double-and-Add</span>
        <span class="beat-time">0:28 – 1:05</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Arahkan kursor ke panel tengah bawah (<strong>Live ECC Inspector</strong>). Geser slider <code>k</code> ke <code>23</code>, lalu klik <code>Trace Double-and-Add</code> agar animasi titik dan langkah aljabar berjalan di Canvas E(𝔽<sub>97</sub>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        ECC bekerja pada medan prima berhingga GF(p) dengan kurva <em>y<sup>2</sup> &equiv; x<sup>3</sup> + ax + b (mod p)</em>. Di sini, kami membangun mesin ECC <em>from-scratch</em> menggunakan Python murni untuk penjumlahan, penggandaan titik, dan perkalian skalar <em>Q = kG</em>. Pada visualisasi kurva edukasi GF(97) ini, menghitung <em>kG</em> lewat <em>Double-and-Add</em> berjalan sangat cepat, sedangkan mencari <em>k</em> dari <em>G</em> dan <em>Q</em> adalah masalah ECDLP yang sulit secara komputasi.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.3 Bukti Cross-Verification OpenSSL</span>
        <span class="beat-time">1:05 – 1:30</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Alt+Tab ke terminal hasil <code>py -m pytest -v</code> (<code>14 passed</code>), sorot baris <code>test_interop.py PASSED</code>, lalu kembali ke browser.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        Untuk membuktikan akurasi implementasi manual kami, seluruh operasi ECDH dan ECDSA diuji silang dengan pustaka standar <strong>OpenSSL</strong>. Hasil <code>pytest</code> menunjukkan empat belas pengujian&mdash;mulai dari hukum grup hingga validasi tanda tangan lintas-mesin&mdash;lulus seratus persen. Demo protokol berikutnya dilanjutkan oleh <strong>Paundra</strong>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 2: PAUNDRA -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-2">
      <span class="sp-title">BAGIAN 2 &mdash; Paundra Pujo Darmawan (NRP 5027241008) &bull; Pembicara 2</span>
      <span class="sp-time">1:30 – 3:10 | 168 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.1 Authenticated ECDHE &amp; HKDF-SHA256</span>
        <span class="beat-time">1:30 – 2:08</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Di tab <code>Workspace E2EE &amp; Live Inspector</code>, tunjuk pemilih Engine ECC (<code>From-Scratch GF(p)</code>), klik <code>Start Authenticated ECDHE</code>. Sorot status <code>E2EE Aktif</code>, badge <code>S_Alice == S_Bob (Verified)</code>, serta <code>E_A.x</code>, <code>E_B.x</code>, dan <code>K_enc</code>.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Terima kasih <strong>Rayhan</strong>. Saya <strong>Paundra</strong> akan mendemokan protokol utama EllipGuard pada layout tiga kolom: <strong>Alice</strong> di kiri, <strong>Network Relay</strong> di tengah, dan <strong>Bob</strong> di kanan. Pertama, saya klik <code>Start Authenticated ECDHE</code>. Alice dan Bob membuat kunci <em>ephemeral</em> baru untuk <strong>Perfect Forward Secrecy</strong>, lalu menandatanganinya dengan <strong>ECDSA</strong>. Pada <strong>Live ECC Inspector</strong>, terlihat <code>S_Alice</code> sama dengan <code>S_Bob</code>, lalu koordinat X-nya diturunkan via <strong>HKDF-SHA256</strong> menjadi kunci <code>K_enc</code> 256-bit.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.2 Chat E2EE &amp; Secure File Transfer</span>
        <span class="beat-time">2:08 – 2:42</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Di kolom <strong>Alice</strong>, klik <code>Kirim</code> pesan chat. Tunjuk blok terminal tengah (<code>nonce_b64</code>, <code>ciphertext_b64</code>, <code>aad_b64</code>, <code>ecdsa_sig</code>) lalu kotak masuk <strong>Bob</strong> (<code>ECDSA + AES-GCM Valid</code>). Pilih file sampel, klik <code>Kirim File</code>, tunjukkan kartu <code>SHA-256 Cocok</code> dan tombol <code>Unduh File Terverifikasi</code>.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Sekarang Alice mengirim pesan ke Bob. Kolom tengah membuktikan server relay hanya melihat <em>nonce</em>, <em>ciphertext</em> <strong>AES-256-GCM</strong>, AAD, dan tanda tangan <strong>ECDSA</strong> tanpa teks asli. Di kanan, Bob memverifikasi tanda tangan dan tag GCM sebelum mendekripsi pesan. Hal yang sama berlaku untuk <strong>Transfer File Terenkripsi</strong>: file dienkripsi bersama hash <strong>SHA-256</strong>, dan Bob memverifikasi kecocokan hash sebelum mengunduh file utuh.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.3 Demo Live Tampering &amp; Replay Attack</span>
        <span class="beat-time">2:42 – 3:10</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Centang <code>Bit-Flip Ciphertext</code> di tengah lalu klik <code>Kirim</code> di panel Alice (muncul <code>DITOLAK</code> &amp; <code>Serangan Diblokir oleh EllipGuard</code> di Bob). Matikan centang <code>Bit-Flip Ciphertext</code>, klik <code>Replay Paket Terakhir</code> (muncul <code>Replay Attack terdeteksi</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Jika penyadap <strong>Mallory</strong> mengaktifkan <code>Bit-Flip Ciphertext</code> untuk mengubah satu bit saja di jaringan, Bob langsung menolak paket karena ECDSA dan tag GCM gagal. Begitu pula saat <code>Replay Paket Terakhir</code> ditekan, validator <code>seq_no</code> di dalam AAD langsung memblokirnya. Simulasi lanjutan dan benchmark akan dijelaskan oleh <strong>Binar</strong>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 3: BINAR -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-3">
      <span class="sp-title">BAGIAN 3 &mdash; Binar Najmuddin Mahya (NRP 5027241101) &bull; Pembicara 3</span>
      <span class="sp-time">3:10 – 4:45 | 178 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.1 Security &amp; Attack Lab (6 Simulasi)</span>
        <span class="beat-time">3:10 – 3:58</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Klik tab <code>Security &amp; Attack Lab</code>, klik <code>Jalankan Semua 6 Simulasi</code>. Sorot kartu <strong>1 (MITM)</strong>, kartu <strong>5 (ECDSA Nonce Reuse)</strong>, dan kartu <strong>6 (BSGS ECDLP)</strong>.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Terima kasih <strong>Paundra</strong>. Saya <strong>Binar</strong> akan memaparkan <strong>Security &amp; Attack Lab</strong>. Pada <strong>MITM Attack</strong>, ECDH polos berhasil disadap Mallory, sedangkan <strong>Authenticated ECDHE</strong> langsung memutus koneksi. Pada <strong>ECDSA Nonce Reuse</strong>, kami buktikan secara aljabar bahwa pemakaian ulang <em>nonce</em> <em>k</em> membocorkan kunci privat <code>d</code> seratus persen; karena itu mode aman kami memakai <strong>RFC 6979</strong> deterministik. Simulasi <strong>Baby-Step Giant-Step</strong> juga menunjukkan kurva 10 hingga 20 bit terpecahkan dalam milidetik, berbeda jauh dari P-256 sebesar 2<sup>128</sup> operasi. Catatan penting: implementasi Python murni belum <em>constant-time</em> terhadap <em>side-channel</em>, sehingga produksi nyata wajib memakai OpenSSL.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.2 Benchmark ECC P-256 vs RSA-3072</span>
        <span class="beat-time">3:58 – 4:32</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Klik tab <code>Benchmark ECC vs RSA-3072</code>, klik <code>Jalankan Benchmark</code>, arahkan kursor ke 3 kartu ringkasan atas dan 2 grafik batang Chart.js.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Terakhir, pada <strong>Benchmark ECC vs RSA-3072</strong> untuk keamanan setara 128-bit, pembangkitan kunci ECC hanya sekitar <strong>0,06 milidetik</strong>, ribuan kali lebih cepat dari RSA-3072 yang mencapai <strong>166,5 milidetik</strong>, sementara operasi <em>sign</em> sekitar <strong>16 kali lebih cepat</strong>. Ukuran kunci publik DER ECC juga hanya <strong>91 byte</strong> berbanding <strong>422 byte</strong>, dan tanda tangannya <strong>64 byte</strong>&mdash;enam kali lebih kecil dibanding <strong>384 byte</strong> pada RSA.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.3 Kesimpulan &amp; Penutup</span>
        <span class="beat-time">4:32 – 4:45</span>
      </div>
      <div class="cue-box"><span class="cue-tag">[CUE LAYAR]:</span> Kembali ke tab <code>Workspace E2EE &amp; Live Inspector</code> atau tampilkan grafik benchmark secara penuh sebagai penutup.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Dengan demikian, <strong>EllipGuard</strong> berhasil membuktikan penerapan ECC yang tepat untuk menjamin kerahasiaan, integritas, autentikasi anti-MITM, <em>Perfect Forward Secrecy</em>, serta efisiensi komputasi dan bandwidth. Terima kasih atas perhatiannya, wassalamualaikum warahmatullahi wabarakatuh.
      </div>
    </div>
  </section>

  <div class="two-col">
    <div class="info-card">
      <h3>Panduan Pelafalan Singkat</h3>
      <ul>
        <li><strong>ECC / ECDHE / ECDSA</strong>: baca huruf demi huruf konsisten (<em>"I-Si-Di-Ej-I"</em>, <em>"I-Si-Di-Es-Ei"</em>).</li>
        <li><strong>GF(p)</strong>: <em>"Galois Field p"</em> atau <em>"medan prima GF(p)"</em>.</li>
        <li><strong>HKDF</strong>: <em>"Ej-Kei-Di-Ef SHA-256"</em>.</li>
        <li><strong>AES-256-GCM</strong>: <em>"AES dua lima enam GCM"</em>.</li>
        <li><strong>Nonce</strong>: dibaca <em>"nons"</em> (bukan <em>"non-ce"</em>).</li>
      </ul>
    </div>
    <div class="info-card">
      <h3>Tips Produksi Video (&le; 5 Menit)</h3>
      <ol>
        <li>Rekam layar pakai <strong>OBS Studio</strong> (1920&times;1080) sambil 3 pembicara merekam audio jernih bergantian, lalu pangkas jeda kosong agar total durasi <code>&le; 04:50</code>.</li>
        <li>Saat <strong>Binar</strong> membaca angka benchmark di layar, sesuaikan bila rata-rata di laptop perekam sedikit berbeda.</li>
      </ol>
    </div>
  </div>

</body>
</html>`;

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    await page.pdf({
      path: OUT_PDF,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<div></div>",
      footerTemplate: `
        <div style="width:100%; font-family: 'Work Sans', Arial, sans-serif; font-size: 8px; color: #64748B; padding: 0 14mm; display: flex; justify-content: space-between; align-items: center;">
          <span>Departemen Teknologi Informasi &bull; FTEIC ITS &mdash; EllipGuard Video Script</span>
          <span>Halaman <span class="pageNumber"></span> / <span class="totalPages"></span></span>
        </div>`,
      margin: {
        top: "12mm",
        right: "14mm",
        bottom: "15mm",
        left: "14mm",
      },
    });
    console.log("PDF_GENERATED=" + OUT_PDF);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
