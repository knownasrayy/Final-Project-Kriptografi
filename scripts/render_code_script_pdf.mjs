/**
 * Render EllipGuard 3-speaker Code-Walkthrough script (docs/video_code_script.md)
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
const OUT_PDF = path.join(ROOT_DIR, "docs", "video_code_script.pdf");

const logoBase64 = fs.readFileSync(LOGO_PATH).toString("base64");
const logoDataUri = `data:image/png;base64,${logoBase64}`;

const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Naskah Video Bedah Kode EllipGuard — Kelompok 1 TI ITS</title>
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

    * { box-sizing: border-box; }

    body {
      margin: 0;
      padding: 0;
      font-family: "Work Sans", "Segoe UI", Arial, sans-serif;
      color: var(--its-ink-body);
      font-size: 9.8pt;
      line-height: 1.48;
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
      font-size: 8.4pt;
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      color: #192841;
      padding: 0.6px 4px;
      border-radius: 4px;
    }

    .doc-header {
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 12px;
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
      padding: 11px 16px;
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

    .title-block { text-align: right; }

    .title-block .kicker {
      font-size: 8.3pt;
      font-weight: 600;
      color: var(--its-blue-action);
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .title-block h1 {
      margin: 2px 0 3px 0;
      font-size: 14.5pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      line-height: 1.2;
    }

    .title-block .meta {
      font-size: 8.4pt;
      color: #475569;
    }

    .meta-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 16px;
      background: var(--surface-app);
      font-size: 8.4pt;
      color: var(--its-ink-dark);
    }

    h2 {
      font-size: 11pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      margin: 12px 0 6px 0;
      padding-bottom: 3px;
      border-bottom: 1.5px solid var(--border-subtle);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 8.6pt;
    }

    th {
      background: var(--its-blue-primary);
      color: #FFFFFF;
      text-align: left;
      font-weight: 600;
      padding: 5px 8px;
      border: 1px solid var(--its-blue-primary);
    }

    td {
      padding: 5px 8px;
      border: 1px solid var(--border-strong);
      vertical-align: top;
    }

    tr:nth-child(even) td { background: #F9FBFE; }

    .zoom-guide {
      background: var(--surface-app);
      border: 1px solid var(--border-strong);
      border-left: 5px solid #127BBE;
      border-radius: 8px;
      padding: 9px 13px;
      margin-bottom: 11px;
      break-inside: avoid;
      font-size: 8.7pt;
    }

    .zoom-guide strong.zg-head {
      color: var(--its-blue-primary);
      font-size: 9.3pt;
      display: block;
      margin-bottom: 4px;
    }

    .zoom-guide ul {
      margin: 3px 0 0 0;
      padding-left: 16px;
    }

    .zoom-guide li { margin-bottom: 3px; }

    .speaker-section { margin-top: 10px; }

    .speaker-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 12px;
      border-radius: 8px;
      color: #FFFFFF;
      margin-bottom: 7px;
      break-after: avoid;
    }

    .speaker-1 { background: #127BBE; }
    .speaker-2 { background: #233F7C; }
    .speaker-3 { background: #12B0A2; }

    .speaker-banner .sp-title {
      font-size: 9.6pt;
      font-weight: 700;
    }

    .speaker-banner .sp-time {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.2pt;
      white-space: nowrap;
      flex-shrink: 0;
      background: rgba(255, 255, 255, 0.18);
      padding: 2px 8px;
      border-radius: 4px;
    }

    .beat-card {
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      margin-bottom: 8px;
      overflow: hidden;
      break-inside: avoid;
    }

    .beat-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 10px;
      background: var(--surface-app);
      border-bottom: 1px solid var(--border-subtle);
      font-size: 9pt;
      font-weight: 600;
      color: var(--its-ink-dark);
    }

    .beat-time {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.2pt;
      color: var(--its-blue-action);
    }

    .cue-box {
      padding: 5px 10px;
      background: #FFFBEB;
      border-bottom: 1px dashed #E5D48B;
      font-size: 8.4pt;
      color: #574100;
    }

    .cue-tag {
      font-family: "JetBrains Mono", monospace;
      font-weight: 600;
      color: #8A5A00;
    }

    .face-tag {
      display: inline-block;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.8pt;
      font-weight: 600;
      background: #FFFFFF;
      border: 1px solid #CBD7E8;
      color: #192841;
      padding: 0.5px 5px;
      border-radius: 4px;
      margin-right: 4px;
    }

    .vo-box {
      padding: 7px 10px;
      background: #FFFFFF;
      font-size: 9.5pt;
      line-height: 1.52;
    }

    .vo-tag {
      display: inline-block;
      font-family: "JetBrains Mono", monospace;
      font-size: 7.8pt;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      margin-right: 5px;
      color: #FFFFFF;
      vertical-align: 1px;
    }

    .vo-tag-1 { background: #127BBE; }
    .vo-tag-2 { background: #233F7C; }
    .vo-tag-3 { background: #12B0A2; }

    .code-map {
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      padding: 8px 12px;
      background: #192841;
      color: #E2ECF7;
      font-family: "JetBrains Mono", monospace;
      font-size: 8pt;
      line-height: 1.55;
      margin-top: 8px;
      break-inside: avoid;
    }

    .code-map .cm-title {
      color: #FDBB16;
      font-weight: 600;
      margin-bottom: 4px;
      font-family: "Work Sans", sans-serif;
      font-size: 9pt;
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
        <div class="kicker">Final Project Kriptografi &bull; Kelas A &bull; Video Bedah Kode</div>
        <h1>Naskah Video Detail Kode EllipGuard (Dengan Facecam)</h1>
        <div class="meta">Durasi Target: <strong>04:30 &ndash; 04:40</strong> (Maks. 05:00) &bull; Total: <strong>~545 Kata</strong> (~125 kata/menit)</div>
      </div>
    </div>
    <div class="meta-bar">
      <span><strong>Kelompok:</strong> Kelompok 1 &bull; Departemen Teknologi Informasi FTEIC ITS</span>
      <span><strong>Syarat Video:</strong> Detail Kode + Wajah + Nama &amp; NRP &le; 5 Menit</span>
    </div>
  </header>

  <h2>1. Pembagian 3 Pembicara &amp; Peta Kode</h2>
  <table>
    <thead>
      <tr>
        <th style="width: 5%;">No</th>
        <th style="width: 24%;">Nama &amp; NRP</th>
        <th style="width: 17%;">Segmen Waktu</th>
        <th>File &amp; Fungsi yang Dijelaskan</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="mono" style="text-align:center;">1</td>
        <td><strong>Rayhan Agnan Kusuma</strong><br/><span class="mono">NRP 5027241102</span></td>
        <td class="mono"><strong>0:00 &ndash; 1:35</strong><br/>(95 dtk &bull; ~185 kata)</td>
        <td>Opening Kelompok 1, arsitektur proyek, <code>app/crypto/ecc_core.py</code> (<code>NIST_P256</code>, <code>mod_inv</code>, <code>EllipticCurve</code>, <code>Point.__add__</code>, <code>scalar_mul</code>, <code>rfc6979_generate_k</code>, <code>ecdsa_sign</code>), &amp; <code>tests/test_interop.py</code>.</td>
      </tr>
      <tr>
        <td class="mono" style="text-align:center;">2</td>
        <td><strong>Paundra Pujo Darmawan</strong><br/><span class="mono">NRP 5027241008</span></td>
        <td class="mono"><strong>1:35 &ndash; 3:08</strong><br/>(93 dtk &bull; ~180 kata)</td>
        <td><code>app/crypto/protocol.py</code> (<code>run_handshake</code>, <code>_canonical_aad</code>, <code>_build_envelope</code>, <code>verify_and_decrypt_envelope</code>, <code>send_file</code>), <code>ecc_stdlib.py</code> (<code>derive_session_keys</code>), &amp; <code>app/server/main.py</code>.</td>
      </tr>
      <tr>
        <td class="mono" style="text-align:center;">3</td>
        <td><strong>Binar Najmuddin Mahya</strong><br/><span class="mono">NRP 5027241101</span></td>
        <td class="mono"><strong>3:08 &ndash; 4:40</strong><br/>(92 dtk &bull; ~180 kata)</td>
        <td><code>app/crypto/attacks.py</code> (<code>sim_mitm_attack</code>, <code>sim_invalid_curve_attack</code>, <code>sim_ecdsa_nonce_reuse</code>, <code>_solve_bsgs</code>), <code>benchmark.py</code> (<code>run_benchmark</code>), catatan <em>side-channel</em> OpenSSL &amp; penutup.</td>
      </tr>
    </tbody>
  </table>

  <div class="zoom-guide">
    <strong class="zg-head">Panduan Rekam Wajah di Zoom (Untuk Editing Otomatis Tajam 1080p)</strong>
    <ul>
      <li><strong>Mode Disarankan:</strong> Rekam kamera wajah + suara saja di Zoom (<em>Speaker View</em> bergantian atau 3 rekaman terpisah, atau <em>Gallery View</em> 3 kotak wajah). <strong>Tidak wajib share screen VS Code</strong> karena kami akan me-<em>render</em> tampilan kode 1080p ber-<em>highlight</em> langsung dari <em>source code</em> asli agar huruf kode super tajam!</li>
      <li><strong>Jeda &amp; Framing:</strong> Beri jeda diam <strong>~1 detik</strong> sebelum Rayhan mulai dan di setiap pergantian pembicara. Posisikan wajah terang &amp; sejajar kamera agar badge <strong>Nama + NRP</strong> pas di bawah frame wajah.</li>
    </ul>
  </div>

  <!-- BAGIAN 1: RAYHAN -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-1">
      <span class="sp-title">BAGIAN 1 &mdash; Rayhan Agnan Kusuma (NRP 5027241102) &bull; Pembicara 1</span>
      <span class="sp-time">0:00 &ndash; 1:35 | ~185 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.1 Pembukaan Kelompok 1, Arsitektur &amp; Parameter NIST_P256</span>
        <span class="beat-time">0:00 &ndash; 0:22</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Rayhan • 5027241102</span> <span class="cue-tag">[CUE KODE]:</span> Struktur folder <code>app/crypto/</code>, <code>app/server/</code>, <code>tests/</code> &rarr; <code>app/crypto/ecc_core.py:L505-L514</code> (<code>NIST_P256</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        Assalamualaikum warahmatullahi wabarakatuh. Kami dari <strong>Kelompok 1</strong> Kelas Kriptografi A, Departemen Teknologi Informasi ITS: saya <strong>Rayhan Agnan Kusuma</strong> NRP <code>5027241102</code>, bersama <strong>Paundra Pujo Darmawan</strong> NRP <code>5027241008</code>, dan <strong>Binar Najmuddin Mahya</strong> NRP <code>5027241101</code>. Dalam video ini kami membedah detail kode <strong>EllipGuard</strong>. Proyek ini dibagi menjadi mesin ECC <em>from-scratch</em> di <code>ecc_core.py</code>, <em>wrapper</em> OpenSSL di <code>ecc_stdlib.py</code>, koordinator protokol di <code>protocol.py</code>, serta server FastAPI di <code>main.py</code>. Parameter kurva standar <strong>NIST P-256</strong> (<code>p</code>, <code>a</code>, <code>b</code>, generator <code>G</code>, dan orde <code>n</code>) kami definisikan pada <code>ecc_core.py</code> baris <strong>505 sampai 514</strong>.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.2 Matematika GF(p), Hukum Grup Point.__add__ &amp; Double-and-Add</span>
        <span class="beat-time">0:22 &ndash; 1:05</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Rayhan • 5027241102</span> <span class="cue-tag">[CUE KODE]:</span> <code>ecc_core.py</code>: <code>mod_inv</code> (<code>L35-L48</code>) &rarr; <code>EllipticCurve.__post_init__</code>/<code>contains</code> (<code>L64-L83</code>) &rarr; <code>Point.__add__</code> (<code>L143-L171</code>) &rarr; <code>scalar_mul</code> (<code>L231-L283</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        Di <code>ecc_core.py</code> baris <strong>35 sampai 48</strong>, fungsi <code>mod_inv</code> menghitung invers modular lewat <em>Extended Euclidean Algorithm</em>. Kemudian di kelas <code>EllipticCurve</code> baris <strong>64 sampai 83</strong>, <code>__post_init__</code> menolak kurva singular bila diskriminan <code>4a<sup>3</sup> + 27b<sup>2</sup> mod p</code> bernilai nol, dan <code>contains</code> memverifikasi persamaan <code>y<sup>2</sup> = x<sup>3</sup> + ax + b (mod p)</code>. Untuk hukum grup kurva eliptik, metode <code>Point.__add__</code> di baris <strong>143 sampai 171</strong> menangani titik tak hingga <code>O</code>, invers titik, <em>point doubling</em> dengan gradien <code>(3x<sup>2</sup> + a) / 2y</code>, serta <em>point addition</em> dengan gradien <code>(y2 - y1) / (x2 - x1)</code>. Operasi perkalian skalar <code>k * G</code> dijalankan fungsi <code>scalar_mul</code> di baris <strong>231 sampai 283</strong> menggunakan metode biner <em>Double-and-Add</em> dari MSB ke LSB, sekaligus merekam langkah <code>trace</code> untuk visualisasi kurva edukasi <code>Edu-97</code>.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>1.3 ECDSA Deterministik RFC 6979 &amp; Cross-Verification OpenSSL</span>
        <span class="beat-time">1:05 &ndash; 1:35</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Rayhan • 5027241102</span> <span class="cue-tag">[CUE KODE]:</span> <code>ecc_core.py:L341-L366</code> (<code>rfc6979_generate_k</code>) &amp; <code>L375-L416</code> (<code>ecdsa_sign</code>) &rarr; <code>tests/test_interop.py:L24-L50</code>.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-1">VO-1</span>
        Untuk tanda tangan digital, <code>rfc6979_generate_k</code> pada baris <strong>341 sampai 366</strong> menurunkan <em>nonce</em> <code>k</code> secara deterministik via HMAC-SHA256 sesuai standar RFC 6979. Lalu <code>ecdsa_sign</code> di baris <strong>375 sampai 416</strong> menghitung <code>(r, s)</code> dan menormalisasi <code>s &le; n // 2</code> agar terhindar dari <em>signature malleability</em>. Akurasi seluruh matematika manual ini kami buktikan di <code>tests/test_interop.py</code> baris <strong>24 sampai 50</strong>: kunci dan tanda tangan dari kode manual kami diuji silang dua arah dengan <strong>OpenSSL</strong> dan seluruh 14 pengujian <code>pytest</code> lulus seratus persen. Pembahasan protokol berikutnya dilanjutkan oleh <strong>Paundra</strong>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 2: PAUNDRA -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-2">
      <span class="sp-title">BAGIAN 2 &mdash; Paundra Pujo Darmawan (NRP 5027241008) &bull; Pembicara 2</span>
      <span class="sp-time">1:35 &ndash; 3:08 | ~180 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.1 Authenticated ECDHE Handshake &amp; HKDF-SHA256</span>
        <span class="beat-time">1:35 &ndash; 2:10</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Paundra • 5027241008</span> <span class="cue-tag">[CUE KODE]:</span> <code>app/crypto/protocol.py:L181-L260</code> (<code>run_handshake</code>) &rarr; <code>app/crypto/ecc_stdlib.py:L77-L99</code> (<code>derive_session_keys</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Terima kasih Rayhan. Saya <strong>Paundra Pujo Darmawan</strong> NRP <code>5027241008</code> akan membedah lapisan protokol E2EE pada <code>app/crypto/protocol.py</code> dan <code>ecc_stdlib.py</code>. Di fungsi <code>run_handshake</code> baris <strong>181 sampai 260</strong>, setiap sesi baru membangkitkan pasangan kunci <em>ephemeral</em> <code>ea</code> dan <code>eb</code> demi <em>Perfect Forward Secrecy</em>. Masing-masing pihak menandatangani titik publik <em>ephemeral</em>, <code>session_id</code>, dan <em>timestamp</em> dengan ECDSA identitasnya. Sebelum menghitung kunci bersama, <code>validate_public_key</code> memastikan titik bukan titik tak hingga dan berada di kurva; jika tanda tangan gagal akibat MITM, sistem langsung melempar <code>HandshakeError</code>. Setelah <code>x_alice</code> dan <code>x_bob</code> cocok lewat <code>hmac.compare_digest</code>, fungsi <code>derive_session_keys</code> di <code>ecc_stdlib.py</code> baris <strong>77 sampai 99</strong> memakai <strong>HKDF-SHA256</strong> dengan <code>salt</code> deterministik untuk menurunkan kunci enkripsi <code>k_enc</code> 256-bit.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.2 Konstruksi Envelope, AAD Kanonikal &amp; Verifikasi 4 Lapis</span>
        <span class="beat-time">2:10 &ndash; 2:42</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Paundra • 5027241008</span> <span class="cue-tag">[CUE KODE]:</span> <code>protocol.py</code>: <code>_canonical_aad</code>/<code>_sig_digest</code> (<code>L69-L92</code>) &rarr; <code>_build_envelope</code> (<code>L304-L347</code>) &rarr; <code>verify_and_decrypt_envelope</code> (<code>L349-L406</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Saat mengirim pesan, fungsi <code>_build_envelope</code> di <code>protocol.py</code> baris <strong>304 sampai 347</strong> menaikkan <code>seq_no</code> secara monotonik, membungkus metadata ke JSON kanonikal lewat <code>_canonical_aad</code> di baris <strong>69 sampai 87</strong>, lalu mengenkripsi <em>plaintext</em> dengan <strong>AES-256-GCM</strong> memakai <em>nonce</em> acak 96-bit dari <code>os.urandom(12)</code> serta menandatangani <code>sha256(aad | nonce | ciphertext)</code>. Di sisi penerima, <code>verify_and_decrypt_envelope</code> pada baris <strong>349 sampai 406</strong> menjalankan empat lapis validasi berurutan: mencocokkan <code>session_id</code>, menolak <em>replay</em> bila <code>seq_no &le; last_seen</code>, memverifikasi AAD serta tanda tangan ECDSA pengirim, dan terakhir mendekripsi tag autentikasi AES-GCM.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>2.3 Transfer File SHA-256 &amp; Endpoint FastAPI</span>
        <span class="beat-time">2:42 &ndash; 3:08</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Paundra • 5027241008</span> <span class="cue-tag">[CUE KODE]:</span> <code>protocol.py:L471-L552</code> (<code>send_file</code>) &rarr; <code>app/server/main.py:L94-L161</code> &amp; <code>L234-L241</code> (<code>/ws/network</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-2">VO-2</span>
        Alur yang sama diterapkan pada <code>send_file</code> di baris <strong>471 sampai 552</strong>. File dibatasi maksimal 10 megabyte, dihitung <em>checksum</em> <code>sha256_orig</code>, dibungkus bersama metadata ke <em>envelope</em> terenkripsi, lalu penerima membandingkan <code>sha256_orig</code> dan <code>sha256_recv</code> dengan perbandingan waktu-konstan <code>hmac.compare_digest</code> sebelum file boleh diunduh. Seluruh layanan ini diekspos oleh <code>app/server/main.py</code> baris <strong>94 sampai 161</strong> lewat endpoint REST <code>/api/handshake/run</code>, <code>/api/chat/send</code>, <code>/api/file/send</code>, serta <em>broadcast</em> status jaringan <em>real-time</em> melalui WebSocket <code>/ws/network</code>. Bagian <em>attack lab</em> dan <em>benchmark</em> dilanjutkan oleh <strong>Binar</strong>.
      </div>
    </div>
  </section>

  <!-- BAGIAN 3: BINAR -->
  <section class="speaker-section">
    <div class="speaker-banner speaker-3">
      <span class="sp-title">BAGIAN 3 &mdash; Binar Najmuddin Mahya (NRP 5027241101) &bull; Pembicara 3</span>
      <span class="sp-time">3:08 &ndash; 4:40 | ~180 Kata</span>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.1 Lab Serangan: MITM, Invalid Curve &amp; ECDSA Nonce Reuse</span>
        <span class="beat-time">3:08 &ndash; 3:48</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Binar • 5027241101</span> <span class="cue-tag">[CUE KODE]:</span> <code>app/crypto/attacks.py</code>: <code>sim_mitm_attack</code> (<code>L36-L62</code>) &rarr; <code>sim_invalid_curve_attack</code> (<code>L144-L168</code>) &rarr; <code>sim_ecdsa_nonce_reuse</code> (<code>L189-L215</code>, rumus <code>L207-L208</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Terima kasih Paundra. Saya <strong>Binar Najmuddin Mahya</strong> NRP <code>5027241101</code> akan membedah simulasi serangan di <code>app/crypto/attacks.py</code> dan modul <em>benchmark</em>. Pertama, <code>sim_mitm_attack</code> di baris <strong>36 sampai 62</strong> memperlihatkan bahwa ECDH tanpa ECDSA bisa disadap Mallory dengan dua kunci terpisah, sedangkan mode <em>Authenticated ECDHE</em> langsung menggagalkan <em>handshake</em>. Kedua, <code>sim_invalid_curve_attack</code> di baris <strong>144 sampai 168</strong> membuktikan titik di luar kurva dan titik tak hingga <code>O</code> ditolak sebelum perkalian skalar. Ketiga, pada <code>sim_ecdsa_nonce_reuse</code> di baris <strong>189 sampai 215</strong>, jika <em>nonce</em> <code>k</code> dipakai ulang pada dua pesan berbeda, baris <strong>207 dan 208</strong> memulihkan <code>k = (z1 - z2) * (s1 - s2)^-1 mod n</code> lalu membongkar kunci privat <code>d</code> seratus persen identik&mdash;sehingga mode aman wajib memakai <code>deterministic=True</code> RFC 6979.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.2 Kompleksitas ECDLP (BSGS) &amp; Benchmark vs RSA-3072</span>
        <span class="beat-time">3:48 &ndash; 4:22</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Binar • 5027241101</span> <span class="cue-tag">[CUE KODE]:</span> <code>app/crypto/attacks.py:L250-L292</code> (<code>_solve_bsgs</code>) &rarr; <code>app/crypto/benchmark.py:L64-L120</code> (<code>run_benchmark</code>).</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Selanjutnya fungsi <code>_solve_bsgs</code> pada <code>attacks.py</code> baris <strong>250 sampai 292</strong> mengimplementasikan algoritma <em>Baby-Step Giant-Step</em> ber-kompleksitas <code>O(&radic;n)</code>. Kurva kecil 10 sampai 20 bit pada <code>BSGS_CURVES</code> terpecahkan dalam milidetik, sementara memecahkan <strong>NIST P-256</strong> membutuhkan sekitar <code>2<sup>128</sup></code> operasi grup yang mustahil secara komputasi. Di <code>app/crypto/benchmark.py</code> baris <strong>64 sampai 120</strong>, <code>run_benchmark</code> memakai <code>time.perf_counter</code> untuk membandingkan latensi <em>KeyGen</em>, <em>Key Exchange</em>, <em>Sign</em>, <em>Verify</em>, serta ukuran kunci DER dan tanda tangan antara ECC P-256 (<code>stdlib</code> maupun <code>from_scratch</code>) melawan <strong>RSA-3072</strong> pada tingkat keamanan setara 128-bit.
      </div>
    </div>

    <div class="beat-card">
      <div class="beat-head">
        <span>3.3 Batasan Side-Channel OpenSSL &amp; Penutup Kelompok 1</span>
        <span class="beat-time">4:22 &ndash; 4:40</span>
      </div>
      <div class="cue-box"><span class="face-tag">FACECAM: Binar • 5027241101</span> <span class="cue-tag">[CUE KODE]:</span> <code>ecc_core.py:L7-L11</code> (Security Note) &rarr; <code>ecc_stdlib.py:L27-L75</code> (OpenSSL constant-time) &rarr; Kartu Penutup Kelompok 1.</div>
      <div class="vo-box">
        <span class="vo-tag vo-tag-3">VO-3</span>
        Sebagai evaluasi keamanan penting seperti tertulis pada <em>docstring</em> <code>ecc_core.py</code> baris <strong>7 sampai 11</strong>, aritmetika <em>big-integer</em> Python murni belum <em>constant-time</em> terhadap serangan <em>timing side-channel</em>. Karena itu, EllipGuard menyediakan <code>ecc_stdlib.py</code> baris <strong>27 sampai 75</strong> berbasis <strong>OpenSSL</strong> untuk kebutuhan produksi nyata. Sekian penjelasan kode proyek EllipGuard dari Kelompok 1, terima kasih, wassalamualaikum warahmatullahi wabarakatuh.
      </div>
    </div>
  </section>

  <div class="code-map">
    <div class="cm-title">Ringkasan Baris Kode untuk Sorotan Video (Line Spotlight Reference)</div>
    1. app/crypto/ecc_core.py   : L7-L11 | L35-L48 | L64-L83 | L143-L171 | L231-L283 | L341-L366 | L375-L416 | L505-L514<br/>
    2. tests/test_interop.py    : L24-L50 (Cross-Verification ECDH &amp; ECDSA Scratch &harr; OpenSSL)<br/>
    3. app/crypto/protocol.py   : L69-L92 | L181-L260 | L304-L347 | L349-L406 | L471-L552<br/>
    4. app/crypto/ecc_stdlib.py : L27-L75 (OpenSSL backend) | L77-L99 (HKDF-SHA256)<br/>
    5. app/server/main.py       : L94-L161 (REST E2EE endpoints) | L234-L241 (WebSocket /ws/network)<br/>
    6. app/crypto/attacks.py    : L36-L62 | L144-L168 | L189-L215 (L207-L208) | L250-L292 (_solve_bsgs)<br/>
    7. app/crypto/benchmark.py  : L64-L120 (ECC stdlib vs from_scratch vs RSA-3072)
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
          <span>Departemen Teknologi Informasi &bull; FTEIC ITS &mdash; EllipGuard Code Walkthrough Script (Kelompok 1)</span>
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
