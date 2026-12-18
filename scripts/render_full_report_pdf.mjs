/**
 * Render the complete EllipGuard Final Project Report (Kelompok 1, TI FTEIC ITS)
 * styled strictly with ITS Visual Identity Guideline 2026 and structured after
 * formal ITS institutional technical reports (Cover, Lembar Kontrol, Ringkasan Eksekutif,
 * Daftar Isi/Tabel/Gambar with exact 2-pass page numbers, BAB 1-6, Daftar Pustaka, Lampiran).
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

const args = process.argv.slice(2);
function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : fallback;
}

const PAGE_MAP_PATH = getArg("--page-map");
const COVER_OUT = getArg("--cover-out", path.join(ROOT_DIR, "docs", "report_assets", "_cover.pdf"));
const BODY_OUT = getArg("--body-out", path.join(ROOT_DIR, "docs", "report_assets", "_body.pdf"));
const TOTAL_PAGES_HINT = Number(getArg("--total-pages", "0"));

let pageMap = {};
if (PAGE_MAP_PATH && fs.existsSync(PAGE_MAP_PATH)) {
  pageMap = JSON.parse(fs.readFileSync(PAGE_MAP_PATH, "utf-8"));
}

function pnum(id) {
  return pageMap[id] ? String(pageMap[id]) : "••";
}

function toDataUri(absPath, mime = "image/png") {
  const b64 = fs.readFileSync(absPath).toString("base64");
  return `data:${mime};base64,${b64}`;
}

const LOGO_URI = toDataUri(path.join(ROOT_DIR, "app", "static", "assets", "logo-ti-its.png"));
const FIG_EDU97_URI = toDataUri(path.join(ROOT_DIR, "docs", "report_assets", "fig_edu97_curve.png"));
const FIG_BSGS_URI = toDataUri(path.join(ROOT_DIR, "docs", "report_assets", "fig_bsgs_scaling.png"));
const FIG_BENCH_URI = toDataUri(path.join(ROOT_DIR, "outputs", "ellipguard_benchmark_its2026.png"));
const IMG_ECDHE_URI = toDataUri(path.join(ROOT_DIR, "video-demo-project", "assets", "captures", "04_ecdhe_complete.png"));
const IMG_TAMPER_URI = toDataUri(path.join(ROOT_DIR, "video-demo-project", "assets", "captures", "08_tamper_blocked.png"));
const IMG_ATTACKS_URI = toDataUri(path.join(ROOT_DIR, "video-demo-project", "assets", "captures", "11_attacks_all_full.png"));

// ─────────────────────────────────────────────────────────────────────────────
// 1. COVER PAGE HTML (Full-bleed A4, ITS 2026 Cover Blue #243F81 + Gold #FDBB16)
// ─────────────────────────────────────────────────────────────────────────────
const coverHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Cover — Laporan Final Project Kriptografi EllipGuard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Work+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      height: 297mm;
      font-family: "Work Sans", "Segoe UI", Arial, sans-serif;
      background: #243F81;
      color: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      overflow: hidden;
    }
    .cover {
      position: relative;
      width: 210mm;
      height: 297mm;
      background: linear-gradient(160deg, #243F81 0%, #233F7C 54%, #192841 100%);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 16mm 18mm 14mm 18mm;
      overflow: hidden;
    }
    .bg-geo {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }
    .top-anchor {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 5mm;
      background: linear-gradient(90deg, #127BBE 0%, #75BDE0 55%, #FDBB16 55%, #FDBB16 100%);
      z-index: 2;
    }
    .header-row {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 2mm;
    }
    .logo-pill {
      background: #FFFFFF;
      padding: 7px 14px;
      border-radius: 10px;
      border: 1.5px solid #CBD7E8;
      display: inline-flex;
      align-items: center;
      box-shadow: 0 6px 18px rgba(10, 20, 42, 0.25);
    }
    .logo-pill img {
      height: 36px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .doc-tag {
      text-align: right;
    }
    .doc-tag .kicker {
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.9px;
      color: #FDBB16;
      text-transform: uppercase;
    }
    .doc-tag .sub {
      font-size: 8.2pt;
      color: #CBD7E8;
      margin-top: 2px;
      font-family: "JetBrains Mono", monospace;
    }

    .center-block {
      position: relative;
      z-index: 2;
      text-align: center;
      margin: 6mm 0 2mm 0;
    }
    .badge-pill {
      display: inline-block;
      background: rgba(18, 123, 190, 0.28);
      border: 1px solid #75BDE0;
      color: #E6F4FC;
      font-size: 8.6pt;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      padding: 5px 14px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    .main-title {
      font-size: 21.5pt;
      font-weight: 800;
      line-height: 1.24;
      color: #FFFFFF;
      letter-spacing: -0.2px;
      margin-bottom: 12px;
    }
    .main-title .accent {
      color: #FDBB16;
    }
    .gold-rule {
      width: 66mm;
      height: 3px;
      background: #FDBB16;
      margin: 0 auto 14px auto;
      border-radius: 2px;
    }
    .subtitle {
      font-size: 11.2pt;
      font-weight: 500;
      line-height: 1.5;
      color: #DCE9F9;
      max-width: 162mm;
      margin: 0 auto 16px auto;
    }
    .meta-card {
      background: rgba(16, 29, 56, 0.62);
      border: 1px solid rgba(117, 189, 224, 0.42);
      border-left: 4px solid #FDBB16;
      border-radius: 10px;
      padding: 12px 16px;
      max-width: 164mm;
      margin: 0 auto 16px auto;
      text-align: left;
      font-size: 8.8pt;
      line-height: 1.62;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 42mm 1fr;
      row-gap: 3px;
      column-gap: 8px;
    }
    .meta-k {
      color: #75BDE0;
      font-weight: 600;
    }
    .meta-v {
      color: #FFFFFF;
      font-weight: 500;
    }
    .meta-v.mono {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.1pt;
    }

    .course-note {
      font-size: 9.5pt;
      color: #DCE9F9;
      line-height: 1.55;
      margin-bottom: 14px;
    }
    .course-note strong {
      color: #FFFFFF;
    }

    .team-box {
      position: relative;
      z-index: 2;
      background: rgba(13, 24, 46, 0.78);
      border: 1px solid rgba(117, 189, 224, 0.48);
      border-top: 3.5px solid #127BBE;
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 6mm;
    }
    .team-heading {
      text-align: center;
      font-size: 8.8pt;
      font-weight: 700;
      letter-spacing: 1px;
      color: #FDBB16;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .team-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .member {
      background: rgba(35, 63, 124, 0.48);
      border: 1px solid rgba(117, 189, 224, 0.35);
      border-radius: 8px;
      padding: 10px 10px;
      text-align: center;
    }
    .member .m-name {
      font-size: 9.6pt;
      font-weight: 700;
      color: #FFFFFF;
    }
    .member .m-nrp {
      font-family: "JetBrains Mono", monospace;
      font-size: 8.6pt;
      font-weight: 600;
      color: #FDBB16;
      margin-top: 3px;
    }
    .member .m-role {
      font-size: 7.7pt;
      color: #CBD7E8;
      margin-top: 4px;
      line-height: 1.35;
    }

    .footer-inst {
      position: relative;
      z-index: 2;
      text-align: center;
      border-top: 1px solid rgba(117, 189, 224, 0.35);
      padding-top: 10px;
    }
    .footer-inst .dept {
      font-size: 10pt;
      font-weight: 700;
      letter-spacing: 0.7px;
      color: #FFFFFF;
      line-height: 1.45;
    }
    .footer-inst .tagline {
      margin-top: 5px;
      font-size: 8.6pt;
      font-weight: 700;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      color: #FDBB16;
    }
  </style>
</head>
<body>
  <div class="cover">
    <div class="top-anchor"></div>
    <!-- Subtle ITS Key Graphic Geometry (Precision Grid + Connecting Elliptic Curve Nodes) -->
    <svg class="bg-geo" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <defs>
        <pattern id="itsGrid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(117,189,224,0.08)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="794" height="1123" fill="url(#itsGrid)"/>
      <!-- Elliptic Curve Geometric Motif -->
      <path d="M -30 890 C 140 760, 260 660, 420 715 C 570 765, 650 610, 824 495" fill="none" stroke="rgba(117,189,224,0.16)" stroke-width="2.2"/>
      <path d="M -30 935 C 165 815, 310 735, 470 780 C 615 820, 690 675, 824 570" fill="none" stroke="rgba(253,187,22,0.12)" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle cx="145" cy="775" r="5" fill="rgba(117,189,224,0.35)"/>
      <circle cx="420" cy="715" r="6.5" fill="rgba(253,187,22,0.45)"/>
      <circle cx="672" cy="592" r="5" fill="rgba(18,176,162,0.42)"/>
      <line x1="145" y1="775" x2="420" y2="715" stroke="rgba(117,189,224,0.22)" stroke-width="1.2"/>
      <line x1="420" y1="715" x2="672" y2="592" stroke="rgba(117,189,224,0.22)" stroke-width="1.2"/>
      <!-- Corner precision arcs -->
      <circle cx="760" cy="120" r="155" fill="none" stroke="rgba(117,189,224,0.09)" stroke-width="1.5"/>
      <circle cx="760" cy="120" r="115" fill="none" stroke="rgba(253,187,22,0.08)" stroke-width="1"/>
    </svg>

    <div class="header-row">
      <div class="logo-pill">
        <img src="${LOGO_URI}" alt="Logo Departemen Teknologi Informasi ITS" />
      </div>
      <div class="doc-tag">
        <div class="kicker">Laporan Final Project Kriptografi</div>
        <div class="sub">ITS-FTEIC/DTI/KRIPTO/2026/K01-001</div>
      </div>
    </div>

    <div class="center-block">
      <div class="badge-pill">Elliptic Curve Cryptography &bull; NIST P-256 &bull; E2EE Security Lab</div>
      <h1 class="main-title">
        <span class="accent">ELLIPGUARD:</span> PERANCANGAN, IMPLEMENTASI, DAN ANALISIS KEAMANAN APLIKASI E2EE CHAT &amp; SECURE FILE TRANSFER BERBASIS ELLIPTIC CURVE CRYPTOGRAPHY
      </h1>
      <div class="gold-rule"></div>
      <p class="subtitle">
        Implementasi Hybrid ECC (<em>From-Scratch</em> Medan Prima GF(p) &amp; OpenSSL), Authenticated ECDHE,
        ECDSA Deterministik (RFC 6979), HKDF-SHA256, AES-256-GCM, Simulasi 6 Serangan Kriptografi,
        serta Benchmark Kinerja Empiris ECC NIST P-256 vs RSA-3072
      </p>

      <div class="meta-card">
        <div class="meta-grid">
          <div class="meta-k">Nomor Dokumen</div>
          <div class="meta-v mono">ITS-FTEIC/DTI/KRIPTO/2026/K01-001</div>
          <div class="meta-k">Versi &amp; Status</div>
          <div class="meta-v">Versi 1.0 — Final Submission (Kelompok 1)</div>
          <div class="meta-k">Tanggal Penyusunan</div>
          <div class="meta-v">18 Desember 2026</div>
          <div class="meta-k">Mata Kuliah / Kelas</div>
          <div class="meta-v">Kriptografi — Semester 5 (Kelas A)</div>
          <div class="meta-k">Repository Source Code</div>
          <div class="meta-v mono">https://github.com/knownasrayy/Final-Project-Kriptografi</div>
        </div>
      </div>

      <p class="course-note">
        Disusun untuk Memenuhi Evaluasi <strong>Final Project (FP) Mata Kuliah Kriptografi</strong><br/>
        Topik Wajib: <strong>Elliptic Curve Cryptography (ECC)</strong> &bull; Evaluasi Berbasis Implementasi, Keamanan, Pengujian, dan Video Demo
      </p>
    </div>

    <div>
      <div class="team-box">
        <div class="team-heading">Disusun Oleh — Kelompok 1 (Kelas Kriptografi A)</div>
        <div class="team-grid">
          <div class="member">
            <div class="m-name">Rayhan Agnan Kusuma</div>
            <div class="m-nrp">NRP 5027241102</div>
            <div class="m-role">Ketua Kelompok &bull; ECC Core GF(p), RFC 6979 &amp; Interop OpenSSL</div>
          </div>
          <div class="member">
            <div class="m-name">Paundra Pujo Darmawan</div>
            <div class="m-nrp">NRP 5027241008</div>
            <div class="m-role">Protokol E2EE, Authenticated ECDHE, HKDF-SHA256 &amp; AEAD</div>
          </div>
          <div class="member">
            <div class="m-name">Binar Najmuddin Mahya</div>
            <div class="m-nrp">NRP 5027241101</div>
            <div class="m-role">Attack Simulation Lab, BSGS ECDLP, Benchmark &amp; Side-Channel</div>
          </div>
        </div>
      </div>

      <div class="footer-inst">
        <div class="dept">
          DEPARTEMEN TEKNOLOGI INFORMASI<br/>
          FAKULTAS TEKNOLOGI ELEKTRO DAN INFORMATIKA CERDAS (FTEIC)<br/>
          INSTITUT TEKNOLOGI SEPULUH NOPEMBER (ITS) &mdash; SURABAYA &mdash; 2026
        </div>
        <div class="tagline">Advancing Humanity</div>
      </div>
    </div>
  </div>
</body>
</html>`;

// ─────────────────────────────────────────────────────────────────────────────
// 2. INLINE VECTOR SVG DIAGRAMS (Architecture & Sequence Diagram)
// ─────────────────────────────────────────────────────────────────────────────
const svgArchitecture = `
<svg viewBox="0 0 760 320" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'Work Sans',sans-serif;">
  <defs>
    <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#127BBE"/>
    </marker>
    <marker id="arrDark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#233F7C"/>
    </marker>
    <marker id="arrRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#B31E23"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="760" height="320" rx="10" fill="#F4F7FB" stroke="#CBD7E8" stroke-width="1.2"/>

  <!-- Layer 1: Presentation Layer (3-Column Split UI) -->
  <rect x="16" y="14" width="728" height="72" rx="8" fill="#FFFFFF" stroke="#127BBE" stroke-width="1.3"/>
  <rect x="16" y="14" width="728" height="20" rx="8" fill="#233F7C"/>
  <text x="28" y="28" fill="#FFFFFF" font-size="9.5" font-weight="700">LAPISAN ANTARMUKA WEB — ITS 2026 CLEAN SECURITY LAB (app/static/index.html, app.js, styles.css)</text>

  <rect x="28" y="42" width="170" height="36" rx="5" fill="#EBF5FC" stroke="#127BBE"/>
  <text x="113" y="57" text-anchor="middle" fill="#192841" font-size="9" font-weight="700">Panel Alice (Pengirim)</text>
  <text x="113" y="70" text-anchor="middle" fill="#233F7C" font-size="7.6">Keypair, Chat E2EE &amp; File ≤10MB</text>

  <rect x="212" y="42" width="336" height="36" rx="5" fill="#FFF9E6" stroke="#FDBB16"/>
  <text x="380" y="57" text-anchor="middle" fill="#192841" font-size="9" font-weight="700">Network Relay &amp; Mallory Hook + Live ECC Inspector (Edu-97)</text>
  <text x="380" y="70" text-anchor="middle" fill="#7A5600" font-size="7.6">Tab Chat &amp; File • Tab Attack Lab (6 Skenario) • Tab Benchmark ECC vs RSA</text>

  <rect x="562" y="42" width="170" height="36" rx="5" fill="#EBF5FC" stroke="#75BDE0"/>
  <text x="647" y="57" text-anchor="middle" fill="#192841" font-size="9" font-weight="700">Panel Bob (Penerima)</text>
  <text x="647" y="70" text-anchor="middle" fill="#233F7C" font-size="7.6">Verifikasi 4 Lapis &amp; Dekripsi</text>

  <!-- Arrow L1 -> L2 -->
  <line x1="380" y1="86" x2="380" y2="108" stroke="#127BBE" stroke-width="1.6" marker-end="url(#arrBlue)" marker-start="url(#arrBlue)"/>
  <text x="390" y="101" fill="#127BBE" font-size="7.6" font-weight="700">REST JSON (/api/*) &amp; WebSocket Real-Time (/ws/network)</text>

  <!-- Layer 2: API & Relay Server -->
  <rect x="16" y="110" width="728" height="54" rx="8" fill="#FFFFFF" stroke="#233F7C" stroke-width="1.2"/>
  <text x="28" y="126" fill="#233F7C" font-size="9" font-weight="700">LAPISAN SERVER APLIKASI &amp; RELAY TIDAK TEPERCAYA (app/server/main.py &amp; ws_manager.py)</text>
  <rect x="28" y="133" width="170" height="23" rx="4" fill="#F4F7FB" stroke="#CBD7E8"/>
  <text x="113" y="148" text-anchor="middle" fill="#192841" font-size="8" font-weight="600">FastAPI Async Endpoints</text>
  <rect x="210" y="133" width="175" height="23" rx="4" fill="#F4F7FB" stroke="#CBD7E8"/>
  <text x="297" y="148" text-anchor="middle" fill="#192841" font-size="8" font-weight="600">WebSocket ConnectionManager</text>
  <rect x="397" y="133" width="170" height="23" rx="4" fill="#FDECEC" stroke="#B31E23"/>
  <text x="482" y="148" text-anchor="middle" fill="#B31E23" font-size="8" font-weight="700">Mallory Tamper &amp; Replay Hook</text>
  <rect x="579" y="133" width="153" height="23" rx="4" fill="#E8F7F5" stroke="#12B0A2"/>
  <text x="655" y="148" text-anchor="middle" fill="#0B746A" font-size="8" font-weight="700">Zero Plaintext Exposure</text>

  <!-- Arrows L2 -> L3 -->
  <line x1="200" y1="164" x2="200" y2="184" stroke="#233F7C" stroke-width="1.5" marker-end="url(#arrDark)"/>
  <line x1="482" y1="164" x2="482" y2="184" stroke="#B31E23" stroke-width="1.5" marker-end="url(#arrRed)"/>
  <line x1="655" y1="164" x2="655" y2="184" stroke="#233F7C" stroke-width="1.5" marker-end="url(#arrDark)"/>

  <!-- Layer 3: Protocol, Attack Lab, Benchmark -->
  <rect x="16" y="186" width="356" height="52" rx="7" fill="#FFFFFF" stroke="#127BBE" stroke-width="1.3"/>
  <text x="26" y="201" fill="#127BBE" font-size="8.6" font-weight="700">PROTOKOL E2EE (app/crypto/protocol.py)</text>
  <text x="26" y="215" fill="#231F20" font-size="7.8">Authenticated ECDHE (PFS) → HKDF-SHA256 → AES-256-GCM</text>
  <text x="26" y="228" fill="#231F20" font-size="7.8">Canonical AAD + ECDSA-SHA256 + Monotonic seq_no Anti-Replay</text>

  <rect x="384" y="186" width="180" height="52" rx="7" fill="#FFFFFF" stroke="#B31E23" stroke-width="1.2"/>
  <text x="394" y="201" fill="#B31E23" font-size="8.6" font-weight="700">ATTACK LAB (attacks.py)</text>
  <text x="394" y="215" fill="#231F20" font-size="7.7">MITM • Tamper • Replay • O-Point</text>
  <text x="394" y="228" fill="#231F20" font-size="7.7">ECDSA Nonce Reuse • BSGS ECDLP</text>

  <rect x="576" y="186" width="168" height="52" rx="7" fill="#FFFFFF" stroke="#FDBB16" stroke-width="1.3"/>
  <text x="586" y="201" fill="#192841" font-size="8.6" font-weight="700">BENCHMARK (benchmark.py)</text>
  <text x="586" y="215" fill="#231F20" font-size="7.7">ECC P-256 vs RSA-3072 (128-bit)</text>
  <text x="586" y="228" fill="#231F20" font-size="7.7">AES-GCM Throughput &amp; CSV/PNG</text>

  <!-- Arrows L3 -> L4 -->
  <line x1="194" y1="238" x2="194" y2="256" stroke="#233F7C" stroke-width="1.5" marker-end="url(#arrDark)"/>
  <line x1="560" y1="238" x2="560" y2="256" stroke="#233F7C" stroke-width="1.5" marker-end="url(#arrDark)"/>

  <!-- Layer 4: Dual Hybrid ECC Core -->
  <rect x="16" y="258" width="356" height="48" rx="7" fill="#192841" stroke="#75BDE0" stroke-width="1.3"/>
  <text x="28" y="274" fill="#75BDE0" font-size="8.7" font-weight="700">ENGINE 1: FROM-SCRATCH PYTHON GF(p) (ecc_core.py)</text>
  <text x="28" y="288" fill="#E6EDF7" font-size="7.6">mod_inv (EEA) • Point.__add__ • scalar_mul (Double-and-Add)</text>
  <text x="28" y="299" fill="#FDBB16" font-size="7.5">RFC 6979 Deterministic ECDSA • ASN.1 DER • Edu-97 Trace</text>

  <rect x="388" y="258" width="356" height="48" rx="7" fill="#233F7C" stroke="#12B0A2" stroke-width="1.3"/>
  <text x="400" y="274" fill="#FDBB16" font-size="8.7" font-weight="700">ENGINE 2: PRODUCTION OPENSSL BACKEND (ecc_stdlib.py)</text>
  <text x="400" y="288" fill="#FFFFFF" font-size="7.6">cryptography 48.0 / OpenSSL 4.0 SECP256R1 (C/Assembly Constant-Time)</text>
  <text x="400" y="299" fill="#9BF0E7" font-size="7.5">HKDF-SHA256 • AES-256-GCM • Cross-Verified 14/14 pytest</text>
</svg>`;

const svgSequence = `
<svg viewBox="0 0 760 345" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;font-family:'Work Sans',sans-serif;">
  <defs>
    <marker id="sArrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#127BBE"/>
    </marker>
    <marker id="sArrD" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#233F7C"/>
    </marker>
    <marker id="sArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#12B0A2"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="760" height="345" rx="10" fill="#FFFFFF" stroke="#CBD7E8" stroke-width="1.2"/>

  <!-- Actors -->
  <rect x="30" y="14" width="160" height="32" rx="6" fill="#127BBE"/>
  <text x="110" y="34" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700">ALICE (Pengirim)</text>

  <rect x="295" y="14" width="170" height="32" rx="6" fill="#B31E23"/>
  <text x="380" y="34" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700">RELAY / MALLORY (Untrusted)</text>

  <rect x="570" y="14" width="160" height="32" rx="6" fill="#233F7C"/>
  <text x="650" y="34" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700">BOB (Penerima)</text>

  <!-- Lifelines -->
  <line x1="110" y1="46" x2="110" y2="332" stroke="#127BBE" stroke-width="1.3" stroke-dasharray="4 4"/>
  <line x1="380" y1="46" x2="380" y2="332" stroke="#B31E23" stroke-width="1.3" stroke-dasharray="4 4"/>
  <line x1="650" y1="46" x2="650" y2="332" stroke="#233F7C" stroke-width="1.3" stroke-dasharray="4 4"/>

  <!-- Phase 1 banner -->
  <rect x="18" y="54" width="724" height="17" rx="3" fill="#EBF5FC"/>
  <text x="26" y="66" fill="#233F7C" font-size="8.2" font-weight="700">FASE 1 — AUTHENTICATED ECDHE HANDSHAKE (Perfect Forward Secrecy &amp; Anti-MITM)</text>

  <!-- Step 1 -->
  <rect x="26" y="76" width="168" height="24" rx="4" fill="#F4F7FB" stroke="#127BBE"/>
  <text x="110" y="91" text-anchor="middle" fill="#192841" font-size="7.6" font-weight="600">Gen Ephemeral (eA, E_A) + Sig_A</text>

  <line x1="194" y1="88" x2="644" y2="88" stroke="#127BBE" stroke-width="1.5" marker-end="url(#sArrB)"/>
  <rect x="268" y="76" width="224" height="14" rx="2" fill="#FFFFFF"/>
  <text x="380" y="86" text-anchor="middle" fill="#127BBE" font-size="7.5" font-weight="700">1. { E_A, session_id, ts, ECDSA_Sign(d_A, E_A||sid||ts) }</text>

  <!-- Step 2 -->
  <rect x="566" y="106" width="168" height="24" rx="4" fill="#F4F7FB" stroke="#233F7C"/>
  <text x="650" y="121" text-anchor="middle" fill="#192841" font-size="7.6" font-weight="600">Gen Ephemeral (eB, E_B) + Sig_B</text>

  <line x1="566" y1="118" x2="116" y2="118" stroke="#233F7C" stroke-width="1.5" marker-end="url(#sArrD)"/>
  <rect x="268" y="106" width="224" height="14" rx="2" fill="#FFFFFF"/>
  <text x="380" y="116" text-anchor="middle" fill="#233F7C" font-size="7.5" font-weight="700">2. { E_B, session_id, ts, ECDSA_Sign(d_B, E_B||sid||ts) }</text>

  <!-- Step 3: Mutual Verification + HKDF -->
  <rect x="26" y="138" width="240" height="36" rx="5" fill="#E8F7F5" stroke="#12B0A2"/>
  <text x="146" y="152" text-anchor="middle" fill="#0B746A" font-size="7.7" font-weight="700">validate_public_key(E_B) &amp; Verify(Sig_B)</text>
  <text x="146" y="165" text-anchor="middle" fill="#192841" font-size="7.5">S_A = x(eA·E_B) → K_enc = HKDF(S_A, sid)</text>

  <rect x="494" y="138" width="240" height="36" rx="5" fill="#E8F7F5" stroke="#12B0A2"/>
  <text x="614" y="152" text-anchor="middle" fill="#0B746A" font-size="7.7" font-weight="700">validate_public_key(E_A) &amp; Verify(Sig_A)</text>
  <text x="614" y="165" text-anchor="middle" fill="#192841" font-size="7.5">S_B = x(eB·E_A) → K_enc = HKDF(S_B, sid)</text>

  <rect x="284" y="146" width="192" height="20" rx="4" fill="#FFF9E6" stroke="#FDBB16"/>
  <text x="380" y="159" text-anchor="middle" fill="#7A5600" font-size="7.7" font-weight="700">S_Alice == S_Bob (256-bit Identik)</text>

  <!-- Phase 2 banner -->
  <rect x="18" y="184" width="724" height="17" rx="3" fill="#EBF5FC"/>
  <text x="26" y="196" fill="#233F7C" font-size="8.2" font-weight="700">FASE 2 — PENGIRIMAN ENVELOPE TERENKRIPSI (AES-256-GCM + AAD + ECDSA) &amp; VERIFIKASI 4 LAPIS</text>

  <!-- Step 4 -->
  <rect x="24" y="207" width="206" height="38" rx="5" fill="#F4F7FB" stroke="#127BBE"/>
  <text x="127" y="220" text-anchor="middle" fill="#192841" font-size="7.6" font-weight="700">seq_no++ ; nonce = os.urandom(12)</text>
  <text x="127" y="232" text-anchor="middle" fill="#231F20" font-size="7.4">CT||Tag = AES-GCM(K_enc, nonce, PT, AAD)</text>
  <text x="127" y="242" text-anchor="middle" fill="#127BBE" font-size="7.3">Sig = ECDSA_RFC6979(d_A, AAD||nonce||CT)</text>

  <!-- Wire with Mallory observation -->
  <line x1="230" y1="226" x2="365" y2="226" stroke="#127BBE" stroke-width="1.5" marker-end="url(#sArrB)"/>
  <rect x="315" y="244" width="130" height="24" rx="4" fill="#FDECEC" stroke="#B31E23"/>
  <text x="380" y="259" text-anchor="middle" fill="#B31E23" font-size="7.4" font-weight="700">Mallory: Hanya Lihat CT</text>
  <line x1="395" y1="226" x2="478" y2="226" stroke="#127BBE" stroke-width="1.5" marker-end="url(#sArrB)"/>

  <!-- 4-Layer Receiver Verification -->
  <rect x="484" y="207" width="256" height="118" rx="6" fill="#192841" stroke="#12B0A2" stroke-width="1.3"/>
  <text x="612" y="222" text-anchor="middle" fill="#FDBB16" font-size="8.2" font-weight="700">VERIFIKASI PENERIMA 4 LAPIS (protocol.py)</text>
  <text x="494" y="238" fill="#FFFFFF" font-size="7.6">1. Cek session_id == active_session_id</text>
  <text x="494" y="253" fill="#FFFFFF" font-size="7.6">2. Anti-Replay: seq_no &gt; last_seq_by_sender</text>
  <text x="494" y="268" fill="#FFFFFF" font-size="7.6">3. Rekonstruksi AAD Kanonikal &amp; Verify ECDSA</text>
  <text x="494" y="283" fill="#FFFFFF" font-size="7.6">4. AES-256-GCM Decrypt &amp; Cek 128-bit GMAC Tag</text>
  <rect x="494" y="294" width="236" height="22" rx="4" fill="#12B0A2"/>
  <text x="612" y="308" text-anchor="middle" fill="#FFFFFF" font-size="7.8" font-weight="700">LULUS → Plaintext / File + SHA-256 Terverifikasi</text>
</svg>`;

// ─────────────────────────────────────────────────────────────────────────────
// 3. MAIN BODY HTML (Pages 2..N)
// ─────────────────────────────────────────────────────────────────────────────
const bodyHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Final Project Kriptografi — EllipGuard (Kelompok 1 TI ITS)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Work+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4;
      margin: 22mm 16mm 18mm 16mm;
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
      font-size: 9.6pt;
      line-height: 1.54;
      background: #FFFFFF;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .page-break { page-break-before: always; break-before: page; }

    h1.chapter-title {
      font-size: 14pt;
      font-weight: 800;
      color: var(--its-blue-primary);
      text-transform: uppercase;
      letter-spacing: 0.2px;
      border-bottom: 2.4px solid var(--its-blue-primary);
      padding-bottom: 5px;
      margin: 0 0 11px 0;
      break-after: avoid;
      page-break-after: avoid;
      position: relative;
    }
    h1.chapter-title::after {
      content: "";
      position: absolute;
      left: 0;
      bottom: -2.4px;
      width: 34mm;
      height: 2.4px;
      background: var(--its-gold);
    }

    h2.section-title {
      font-size: 11.2pt;
      font-weight: 700;
      color: var(--its-blue-action);
      margin: 14px 0 6px 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    h3.sub-title {
      font-size: 10pt;
      font-weight: 700;
      color: var(--its-ink-dark);
      margin: 10px 0 4px 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    p {
      margin: 0 0 7.5px 0;
      text-align: justify;
    }

    ul, ol {
      margin: 0 0 8px 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 3.5px;
      text-align: justify;
    }

    .mono {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }

    code {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 8.1pt;
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      color: #192841;
      padding: 0.5px 4px;
      border-radius: 3px;
    }

    pre.code-block {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 7.5pt;
      line-height: 1.42;
      background: #192841;
      color: #E6EDF7;
      border: 1px solid #233F7C;
      border-left: 4px solid #FDBB16;
      border-radius: 6px;
      padding: 9px 11px;
      margin: 7px 0 10px 0;
      overflow-x: hidden;
      white-space: pre-wrap;
      word-break: break-word;
      break-inside: avoid;
    }

    .formula-box {
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      border-left: 4px solid #127BBE;
      border-radius: 6px;
      padding: 8px 12px;
      margin: 7px 0 10px 0;
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 8.6pt;
      color: #192841;
      line-height: 1.55;
      break-inside: avoid;
    }

    .callout {
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      border-left: 4px solid #233F7C;
      border-radius: 6px;
      padding: 9px 12px;
      margin: 8px 0 11px 0;
      break-inside: avoid;
    }
    .callout.warn {
      background: #FFF9E6;
      border-color: #F4D272;
      border-left-color: #FDBB16;
    }
    .callout.danger {
      background: #FDF2F2;
      border-color: #E8B4B6;
      border-left-color: #B31E23;
    }
    .callout.ok {
      background: #ECF9F7;
      border-color: #A6DFD9;
      border-left-color: #12B0A2;
    }
    .callout-title {
      font-size: 8.8pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      margin-bottom: 3px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }
    .callout.warn .callout-title { color: #7A5600; }
    .callout.danger .callout-title { color: #B31E23; }
    .callout.ok .callout-title { color: #0B746A; }

    /* KPI Strip */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin: 10px 0 12px 0;
      break-inside: avoid;
    }
    .kpi-card {
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      border-top: 3px solid #127BBE;
      border-radius: 7px;
      padding: 8px 9px;
      text-align: center;
    }
    .kpi-card.ok { border-top-color: #12B0A2; }
    .kpi-card.gold { border-top-color: #FDBB16; }
    .kpi-card.primary { border-top-color: #233F7C; }
    .kpi-val {
      font-size: 13.5pt;
      font-weight: 800;
      color: var(--its-blue-primary);
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .kpi-card.ok .kpi-val { color: #0B746A; }
    .kpi-lbl {
      font-size: 7.4pt;
      font-weight: 600;
      color: #475569;
      margin-top: 3px;
      line-height: 1.3;
    }

    /* Tables (mirroring reference PDF's dark-blue header tables) */
    .table-caption {
      font-size: 9pt;
      font-weight: 700;
      color: var(--its-blue-primary);
      margin: 10px 0 4px 0;
      break-after: avoid;
      page-break-after: avoid;
    }

    table.its-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0 0 11px 0;
      font-size: 8.5pt;
      line-height: 1.4;
    }
    table.its-table thead {
      display: table-header-group;
    }
    table.its-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    table.its-table th {
      background: #233F7C;
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #192841;
      font-size: 8.3pt;
    }
    table.its-table td {
      padding: 5.5px 8px;
      border: 1px solid #CBD7E8;
      vertical-align: top;
      color: #231F20;
    }
    table.its-table tbody tr:nth-child(even) td {
      background: #F8FAFD;
    }
    table.its-table td.num, table.its-table th.num {
      text-align: right;
      font-family: "JetBrains Mono", monospace;
      font-variant-numeric: tabular-nums;
    }
    table.its-table td.center, table.its-table th.center {
      text-align: center;
    }

    table.its-table.compact {
      font-size: 7.9pt;
      line-height: 1.32;
      margin-bottom: 8px;
    }
    table.its-table.compact th {
      padding: 4.5px 7px;
      font-size: 7.9pt;
    }
    table.its-table.compact td {
      padding: 3.8px 7px;
    }
    table.its-table.compact code {
      font-size: 7.4pt;
      padding: 0 3px;
    }

    /* Status Badges */
    .badge {
      display: inline-block;
      padding: 1.5px 6px;
      border-radius: 4px;
      font-size: 7.3pt;
      font-weight: 700;
      letter-spacing: 0.3px;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .badge.pass { background: #E4F7F4; color: #0B746A; border: 1px solid #12B0A2; }
    .badge.fail { background: #FDECEC; color: #B31E23; border: 1px solid #B31E23; }
    .badge.info { background: #EBF5FC; color: #127BBE; border: 1px solid #75BDE0; }
    .badge.warn { background: #FFF7DC; color: #7A5600; border: 1px solid #FDBB16; }

    /* Figures */
    figure.report-fig {
      margin: 9px 0 12px 0;
      padding: 8px;
      border: 1px solid #CBD7E8;
      border-radius: 8px;
      background: #FFFFFF;
      text-align: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    figure.report-fig img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 0 auto;
      border-radius: 4px;
    }
    figure.report-fig.screenshot img {
      border: 1px solid #CBD7E8;
      max-height: 92mm;
      object-fit: contain;
    }
    figcaption {
      margin-top: 6px;
      font-size: 8.3pt;
      font-weight: 600;
      color: var(--its-blue-primary);
      text-align: center;
      line-height: 1.35;
    }

    /* TOC / Lists with dotted leaders */
    .toc-list {
      margin: 4px 0 10px 0;
    }
    .toc-row {
      display: flex;
      align-items: baseline;
      margin-bottom: 4px;
      font-size: 9pt;
      line-height: 1.38;
    }
    .toc-row.lvl1 {
      font-weight: 700;
      color: var(--its-blue-primary);
      margin-top: 6px;
      font-size: 9.2pt;
    }
    .toc-row.lvl2 {
      padding-left: 16px;
      color: var(--its-blue-action);
      font-weight: 500;
    }
    .toc-row .toc-title {
      flex: 0 1 auto;
      padding-right: 6px;
    }
    .toc-row .toc-dots {
      flex: 1 1 auto;
      border-bottom: 1px dotted #94A3B8;
      margin: 0 4px 3px 2px;
      min-width: 14px;
    }
    .toc-row .toc-pg {
      flex: 0 0 auto;
      font-family: "JetBrains Mono", monospace;
      font-weight: 700;
      font-size: 8.6pt;
      color: var(--its-ink-dark);
      min-width: 18px;
      text-align: right;
    }

    /* References */
    .ref-item {
      padding-left: 22px;
      text-indent: -22px;
      margin-bottom: 6px;
      font-size: 8.9pt;
      line-height: 1.48;
      text-align: justify;
    }

    /* Two-column screenshot grid */
    .img-pair {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin: 8px 0 11px 0;
      break-inside: avoid;
    }
    .img-pair figure.report-fig {
      margin: 0;
    }
  </style>
</head>
<body>

  <!-- ======================================================================
       FRONT MATTER 1: LEMBAR KONTROL DOKUMEN DAN PENGESAHAN
       ====================================================================== -->
  <section data-toc-id="sec_kontrol">
    <h1 class="chapter-title">LEMBAR KONTROL DOKUMEN DAN PENGESAHAN</h1>

    <div class="table-caption" data-toc-id="tbl_1">Tabel 1. Informasi dan Kontrol Dokumen</div>
    <table class="its-table compact">
      <thead>
        <tr>
          <th style="width: 31%;">Atribut Dokumen</th>
          <th>Keterangan</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Kode Dokumen</strong></td><td class="mono">ITS-FTEIC/DTI/KRIPTO/2026/K01-001</td></tr>
        <tr><td><strong>Judul Dokumen</strong></td><td>Laporan Final Project Kriptografi: <strong>EllipGuard</strong> — Aplikasi <em>End-to-End Encrypted Chat &amp; Secure File Transfer</em> Berbasis <em>Elliptic Curve Cryptography</em> (NIST P-256)</td></tr>
        <tr><td><strong>Versi dan Status</strong></td><td>Versi 1.0 — Final Submission (Kelompok 1, Kelas Kriptografi A)</td></tr>
        <tr><td><strong>Tanggal Penyusunan</strong></td><td>18 Desember 2026</td></tr>
        <tr><td><strong>Unit Akademik</strong></td><td>Departemen Teknologi Informasi, Fakultas Teknologi Elektro dan Informatika Cerdas (FTEIC), Institut Teknologi Sepuluh Nopember (ITS)</td></tr>
        <tr><td><strong>Repository Source Code</strong></td><td class="mono">https://github.com/knownasrayy/Final-Project-Kriptografi</td></tr>
        <tr><td><strong>Artefak Video Pendamping</strong></td><td>(1) <code>EllipGuard_Demo_Video.mp4</code> (04:51.50 — Demo Aplikasi 3 Pembicara); (2) <code>EllipGuard_Code_Walkthrough_Video.mp4</code> (04:52.63 — Bedah Kode + Kamera Pembicara Aktif)</td></tr>
        <tr><td><strong>Standar Kriptografi Acuan</strong></td><td>NIST FIPS 186-5 (ECDSA), SEC 1 v2.0 &amp; SEC 2 v2.0 (<code>secp256r1</code>), IETF RFC 6979 (Deterministic ECDSA), IETF RFC 5869 (HKDF-SHA256), NIST SP 800-38D (AES-256-GCM), NIST SP 800-57 Rev. 1 Part 1</td></tr>
      </tbody>
    </table>

    <div class="table-caption" data-toc-id="tbl_2">Tabel 2. Pembagian Peran dan Kontribusi Anggota Kelompok 1</div>
    <table class="its-table compact">
      <thead>
        <tr>
          <th style="width: 5%;" class="center">No</th>
          <th style="width: 24%;">Nama &amp; NRP</th>
          <th style="width: 22%;">Peran &amp; Modul Kode</th>
          <th>Kontribusi Teknis, Pengujian, dan Video Presentasi</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center">1</td>
          <td><strong>Rayhan Agnan Kusuma</strong><br/><span class="mono">NRP 5027241102</span></td>
          <td>Ketua Kelompok<br/><code>ecc_core.py</code>, <code>test_ecc_math.py</code>, <code>test_interop.py</code></td>
          <td>Implementasi aritmetika kurva eliptik <em>from-scratch</em> GF(p), ECDSA RFC 6979, <em>cross-verification</em> OpenSSL, desain UI ITS 2026, serta Pembicara 1 pada Video Demo &amp; Bedah Kode.</td>
        </tr>
        <tr>
          <td class="center">2</td>
          <td><strong>Paundra Pujo Darmawan</strong><br/><span class="mono">NRP 5027241008</span></td>
          <td>Protokol E2EE &amp; API<br/><code>protocol.py</code>, <code>ecc_stdlib.py</code>, <code>main.py</code>, <code>ws_manager.py</code></td>
          <td>Perancangan Authenticated ECDHE (PFS), HKDF-SHA256, konstruksi <em>envelope</em> AES-256-GCM + AAD kanonikal, verifikasi penerima 4 lapis, server FastAPI/WebSocket, serta Pembicara 2.</td>
        </tr>
        <tr>
          <td class="center">3</td>
          <td><strong>Binar Najmuddin Mahya</strong><br/><span class="mono">NRP 5027241101</span></td>
          <td>Security Lab &amp; Benchmark<br/><code>attacks.py</code>, <code>benchmark.py</code>, <code>test_security.py</code></td>
          <td>Pengembangan 6 skenario simulasi serangan (MITM, Tamper, Replay, Invalid Curve, ECDSA Nonce Reuse, BSGS ECDLP), suite benchmark ECC vs RSA-3072, evaluasi <em>side-channel</em>, serta Pembicara 3.</td>
        </tr>
      </tbody>
    </table>

    <div class="table-caption" data-toc-id="tbl_3">Tabel 3. Riwayat Perubahan dan Verifikasi Dokumen</div>
    <table class="its-table compact">
      <thead>
        <tr>
          <th style="width: 10%;" class="center">Versi</th>
          <th style="width: 17%;">Tanggal</th>
          <th>Ringkasan Perubahan &amp; Artefak Terverifikasi</th>
          <th style="width: 18%;">Penyusun</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center mono">0.1</td>
          <td>3 Des 2026</td>
          <td>Penyusunan <em>Product Requirements Document</em> (<code>PRD.md</code>), pemilihan kurva NIST P-256 &amp; Edu-97, serta perancangan arsitektur hybrid ECC.</td>
          <td>Kelompok 1</td>
        </tr>
        <tr>
          <td class="center mono">0.5</td>
          <td>12 Des 2026</td>
          <td>Implementasi penuh <code>ecc_core.py</code>, <code>ecc_stdlib.py</code>, <code>protocol.py</code>, <code>attacks.py</code>, <code>benchmark.py</code>, UI 3-kolom ITS 2026, serta verifikasi 14/14 <code>pytest</code> lulus.</td>
          <td>Kelompok 1</td>
        </tr>
        <tr>
          <td class="center mono">0.9</td>
          <td>17 Des 2026</td>
          <td>Produksi &amp; verifikasi Video Demo Aplikasi (04:51.50), Video Bedah Kode dengan kamera pembicara aktif (04:52.63), serta publikasi repository GitHub.</td>
          <td>Kelompok 1</td>
        </tr>
        <tr>
          <td class="center mono">1.0</td>
          <td>18 Des 2026</td>
          <td>Finalisasi Laporan Lengkap Final Project Kriptografi berbasis hasil uji empiris aktual, grafik 300 DPI, diagram vektor arsitektur &amp; sekuens, serta Lampiran teknis.</td>
          <td>Kelompok 1</td>
        </tr>
      </tbody>
    </table>
  </section>

  <!-- ======================================================================
       FRONT MATTER 2: RINGKASAN EKSEKUTIF
       ====================================================================== -->
  <section class="page-break" data-toc-id="sec_ringkasan">
    <h1 class="chapter-title">RINGKASAN EKSEKUTIF</h1>

    <p>
      Kebutuhan komunikasi digital yang aman, hemat lebar pita (<em>bandwidth</em>), dan memiliki jaminan integritas tinggi menuntut pemilihan primitif kriptografi kunci publik yang efisien tanpa mengorbankan margin keamanan matematis. Skema klasik RSA-3072 membutuhkan kunci publik 422 byte dan komputasi eksponensiasi modular berat untuk mencapai tingkat keamanan 128-bit, sedangkan <strong>Elliptic Curve Cryptography (ECC)</strong> pada kurva standar <strong>NIST P-256 (<code>secp256r1</code>)</strong> menghadirkan kekuatan keamanan setara 128-bit dengan ukuran kunci jauh lebih ringkas dan latensi generasi kunci ribuan kali lebih cepat.
    </p>
    <p>
      Laporan ini mendokumentasikan perancangan, implementasi, analisis keamanan, dan pengujian empiris <strong>EllipGuard</strong> — sebuah aplikasi web interaktif <em>End-to-End Encrypted (E2EE) Chat &amp; Secure File Transfer</em> serta laboratorium keamanan ECC yang dibangun oleh Kelompok 1 Departemen Teknologi Informasi FTEIC ITS. EllipGuard mengintegrasikan tiga skema utama ECC secara terpadu: <strong>Authenticated ECDHE</strong> untuk pertukaran kunci sesi berproperti <em>Perfect Forward Secrecy</em> (PFS), <strong>ECDSA-SHA256 Deterministik (RFC 6979)</strong> untuk autentikasi identitas anti-MITM dan anti-<em>nonce reuse</em>, serta derivasi kunci <strong>HKDF-SHA256</strong> yang memasok enkripsi terautentikasi <strong>AES-256-GCM</strong> dengan <em>Additional Authenticated Data</em> (AAD) kanonikal dan nomor urut monoton (<code>seq_no</code>).
    </p>

    <div class="kpi-grid">
      <div class="kpi-card ok">
        <div class="kpi-val">14 / 14</div>
        <div class="kpi-lbl">Automated pytest PASS<br/>(Math, Interop &amp; Security)</div>
      </div>
      <div class="kpi-card primary">
        <div class="kpi-val">2.730&times;</div>
        <div class="kpi-lbl">KeyGen ECC Stdlib Lebih Cepat<br/>(0,061 ms vs 166,51 ms RSA)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val">6 / 6</div>
        <div class="kpi-lbl">Skenario Attack Lab Teruji<br/>(Dolev-Yao &amp; BSGS ECDLP)</div>
      </div>
      <div class="kpi-card gold">
        <div class="kpi-val">4,6&times; / 6,0&times;</div>
        <div class="kpi-lbl">PubKey &amp; Signature Lebih Ringkas<br/>(91 B vs 422 B • 64 B vs 384 B)</div>
      </div>
    </div>

    <p>
      Keunggulan arsitektur EllipGuard terletak pada pendekatan <strong>Dual-Engine Hybrid ECC</strong>. Mesin pertama (<code>app/crypto/ecc_core.py</code>) mengimplementasikan seluruh aritmetika medan prima GF(<em>p</em>), hukum grup kurva Weierstrass, perkalian skalar biner <em>Double-and-Add</em>, validasi keanggotaan titik, ECDH, dan ECDSA RFC 6979 secara murni dari nol (<em>from-scratch</em>) di Python 3.12 agar seluruh mekanisme matematis transparan dan dapat ditelusuri melalui <em>Live ECC Inspector</em> pada kurva edukasi Edu-97. Mesin kedua (<code>app/crypto/ecc_stdlib.py</code>) menggunakan pustaka teraudit <code>cryptography 48.0.0</code> / <code>OpenSSL 4.0.0</code> berkinerja <em>constant-time</em> di level C/assembly. Pengujian interoperabilitas silang membuktikan bahwa <em>shared secret</em> ECDH dan tanda tangan ECDSA antar kedua mesin cocok 100% secara bit-demi-bit.
    </p>
    <p>
      Melalui <em>Interactive Security &amp; Attack Simulation Lab</em> (<code>app/crypto/attacks.py</code>), enam vektor serangan kritis — <em>Man-in-the-Middle</em> (MITM), <em>Ciphertext/AAD Bit-Flip Tampering</em>, <em>Replay Attack</em>, <em>Invalid-Curve &amp; Infinity Point Injection</em>, <em>ECDSA Nonce Reuse Key Recovery</em>, serta pemecahan ECDLP via <em>Baby-Step Giant-Step</em> (BSGS) — dibuktikan baik pada mode rentan maupun mode terlindungi. Laporan ini juga menyajikan evaluasi kritis terhadap keterbatasan <em>timing side-channel</em> pada aritmetika <em>big-integer</em> Python sebagai dasar pemisahan tegas antara mesin edukasi dan mesin produksi OpenSSL.
    </p>

    <div class="callout ok">
      <div class="callout-title">Kesesuaian Terhadap Seluruh Komponen Penilaian Final Project (100%)</div>
      Seluruh empat komponen evaluasi tercakup lengkap dan terverifikasi: <strong>(1) Ketepatan Penerapan ECC (25%)</strong> pada Bab 2 &amp; uji silang OpenSSL; <strong>(2) Implementasi &amp; Demo (25%)</strong> pada Bab 3, repository GitHub, dan 2 video demo/bedah kode; <strong>(3) Analisis Keamanan &amp; Pengujian (25%)</strong> pada Bab 4–5 (STRIDE, 6 Attack Lab, 14/14 <code>pytest</code>, benchmark ECC vs RSA); serta <strong>(4) Laporan &amp; Presentasi (25%)</strong> dalam dokumen terstandar Identitas Visual ITS 2026 ini.
    </div>
  </section>

  <!-- ======================================================================
       FRONT MATTER 3: DAFTAR ISI, DAFTAR TABEL, DAFTAR GAMBAR (EXACT 2-PASS)
       ====================================================================== -->
  <section class="page-break" data-toc-id="sec_daftar_isi">
    <h1 class="chapter-title">DAFTAR ISI</h1>
    <div class="toc-list">
      <div class="toc-row lvl1"><span class="toc-title">LEMBAR KONTROL DOKUMEN DAN PENGESAHAN</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_kontrol")}</span></div>
      <div class="toc-row lvl1"><span class="toc-title">RINGKASAN EKSEKUTIF</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_ringkasan")}</span></div>
      <div class="toc-row lvl1"><span class="toc-title">DAFTAR ISI</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_daftar_isi")}</span></div>
      <div class="toc-row lvl1"><span class="toc-title">DAFTAR TABEL DAN DAFTAR GAMBAR</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_daftar_tabel")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 1: PENDAHULUAN DAN LANDASAN KRIPTOGRAFI</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">1.1 Latar Belakang dan Urgensi Elliptic Curve Cryptography (ECC)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_1_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">1.2 Rumusan Masalah, Tujuan, dan Ruang Lingkup Sistem EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_1_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">1.3 Standar Kriptografi dan Spesifikasi Acuan Internasional</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_1_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">1.4 Gambaran Umum Solusi dan Katalog Fitur Utama EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_1_4")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 2: LANDASAN TEORI DAN SKEMA ECC YANG DIGUNAKAN</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">2.1 Aritmetika Medan Prima GF(p) dan Hukum Grup Kurva Eliptik Weierstrass</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_2_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">2.2 Parameter Domain Kurva NIST P-256 (secp256r1) dan Kurva Edukasi Edu-97</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_2_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">2.3 Skema Authenticated ECDHE dan Derivasi Kunci Sesi HKDF-SHA256</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_2_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">2.4 Skema Tanda Tangan Digital ECDSA Deterministik (RFC 6979)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_2_4")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">2.5 Enkripsi Terautentikasi AES-256-GCM dan Pengikatan AAD Kanonikal</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_2_5")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 3: DESAIN SISTEM DAN ARSITEKTUR IMPLEMENTASI</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">3.1 Arsitektur Modular EllipGuard (Dual-Engine Hybrid ECC)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_3_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">3.2 Alur Protokol Handshake, Envelope JSON, dan Verifikasi Penerima 4 Lapis</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_3_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">3.3 Implementasi Inti From-Scratch vs Backend Produksi OpenSSL</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_3_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">3.4 Implementasi FastAPI, WebSocket Relay, dan Antarmuka 3-Kolom ITS 2026</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_3_4")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 4: ANALISIS KEAMANAN, PEMODELAN ANCAMAN, DAN SIMULASI SERANGAN</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_4")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">4.1 Model Ancaman Dolev-Yao dan Matriks Mitigasi STRIDE</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_4_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">4.2 Hasil Empiris 6 Skenario Interactive Attack Simulation Lab</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_4_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">4.3 Analisis Kekuatan Matematis ECDLP vs Integer Factorization (RSA)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_4_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">4.4 Analisis Keterbatasan Implementasi dan Risiko Timing Side-Channel</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_4_4")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 5: HASIL PENGUJIAN OTOMATIS, INTEROPERABILITAS, DAN BENCHMARK KINERJA</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_5")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">5.1 Metodologi dan Lingkungan Pengujian Empiris</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_5_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">5.2 Hasil Pengujian Otomatis Unit, Interoperabilitas OpenSSL, dan Keamanan (14/14 PASS)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_5_2")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">5.3 Hasil Benchmark Kinerja: ECC NIST P-256 vs RSA-3072 &amp; AES-256-GCM</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_5_3")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">5.4 Ringkasan Artefak Video Demo, Bedah Kode, dan Verifikasi End-to-End</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_5_4")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">BAB 6: PENUTUP</span><span class="toc-dots"></span><span class="toc-pg">${pnum("bab_6")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">6.1 Kesimpulan</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_6_1")}</span></div>
      <div class="toc-row lvl2"><span class="toc-title">6.2 Saran Pengembangan Lanjutan</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_6_2")}</span></div>

      <div class="toc-row lvl1"><span class="toc-title">DAFTAR PUSTAKA</span><span class="toc-dots"></span><span class="toc-pg">${pnum("sec_pustaka")}</span></div>
      <div class="toc-row lvl1"><span class="toc-title">LAMPIRAN 1: STRUKTUR REPOSITORY &amp; KATALOG ENDPOINT API ELLIPGUARD</span><span class="toc-dots"></span><span class="toc-pg">${pnum("lamp_1")}</span></div>
      <div class="toc-row lvl1"><span class="toc-title">LAMPIRAN 2: CUPLIKAN KODE INTI TERVERIFIKASI</span><span class="toc-dots"></span><span class="toc-pg">${pnum("lamp_2")}</span></div>
    </div>
  </section>

  <section class="page-break" data-toc-id="sec_daftar_tabel">
    <h1 class="chapter-title">DAFTAR TABEL</h1>
    <div class="toc-list">
      <div class="toc-row"><span class="toc-title">Tabel 1. Informasi dan Kontrol Dokumen</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_1")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 2. Pembagian Peran dan Kontribusi Anggota Kelompok 1</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_2")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 3. Riwayat Perubahan dan Verifikasi Dokumen</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_3")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 4. Standar Kriptografi dan Spesifikasi Acuan EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_4")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 5. Katalog Modul dan Fitur Utama Aplikasi EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_5")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 6. Parameter Domain Kurva NIST P-256 (secp256r1) dan Edu-97</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_6")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 7. Pemetaan Struktur Modul Source Code EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_7")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 8. Perbandingan Mesin ECC From-Scratch vs Backend OpenSSL</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_8")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 9. Matriks Pemodelan Ancaman STRIDE &amp; Mitigasi EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_9")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 10. Hasil Uji Empiris 6 Skenario Interactive Attack Simulation Lab</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_10")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 11. Hasil Uji Empiris Baby-Step Giant-Step (BSGS) vs NIST P-256</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_11")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 12. Kesetaraan Kekuatan Kunci ECC vs RSA menurut NIST SP 800-57</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_12")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 13. Rincian Hasil 14 Kasus Uji Otomatis pytest (100% PASS)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_13")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 14. Benchmark Latensi &amp; Ukuran Kunci ECC P-256 vs RSA-3072</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_14")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 15. Throughput Enkripsi &amp; Dekripsi AES-256-GCM pada Payload Biner</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_15")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 16. Ringkasan Artefak Video Presentasi dan Verifikasi Teknis</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_16")}</span></div>
      <div class="toc-row"><span class="toc-title">Tabel 17. Katalog Endpoint REST API dan WebSocket FastAPI EllipGuard</span><span class="toc-dots"></span><span class="toc-pg">${pnum("tbl_17")}</span></div>
    </div>

    <h1 class="chapter-title" style="margin-top: 18px;">DAFTAR GAMBAR</h1>
    <div class="toc-list">
      <div class="toc-row"><span class="toc-title">Gambar 1. Visualisasi Kurva Eliptik Diskrit Edu-97 &amp; Jejak Binary Double-and-Add (11&middot;G)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_1")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 2. Arsitektur Sistem Modular EllipGuard (Dual-Engine Hybrid ECC)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_2")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 3. Diagram Sekuens Authenticated ECDHE &amp; Verifikasi Penerima 4 Lapis</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_3")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 4. Antarmuka 3-Kolom EllipGuard (Authenticated ECDHE &amp; Blokir Tampering)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_4")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 5. Tampilan Interactive Security &amp; Attack Simulation Lab (6 Skenario Teruji)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_5")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 6. Uji Empiris Kompleksitas BSGS (10–20 bit) &amp; Ekstrapolasi ke NIST P-256</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_6")}</span></div>
      <div class="toc-row"><span class="toc-title">Gambar 7. Grafik Benchmark Kinerja &amp; Ukuran Kunci ECC NIST P-256 vs RSA-3072 (300 DPI)</span><span class="toc-dots"></span><span class="toc-pg">${pnum("fig_7")}</span></div>
    </div>
  </section>

  <!-- ======================================================================
       BAB 1: PENDAHULUAN DAN LANDASAN KRIPTOGRAFI
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_1">
    <h1 class="chapter-title">BAB 1: PENDAHULUAN DAN LANDASAN KRIPTOGRAFI</h1>

    <h2 class="section-title" data-toc-id="sec_1_1">1.1 Latar Belakang dan Urgensi Elliptic Curve Cryptography (ECC)</h2>
    <p>
      Pertukaran pesan instan dan transfer berkas digital melalui jaringan publik (<em>untrusted network</em>) menghadapi ancaman serius berupa penyadapan pasif (<em>eavesdropping</em>), manipulasi paket aktif (<em>Man-in-the-Middle</em> dan <em>bit-flip tampering</em>), pengiriman ulang paket sah (<em>replay attack</em>), hingga pemalsuan identitas pengirim. Arsitektur klien-server tradisional yang hanya mengandalkan enkripsi pada lapisan transport (TLS) tetap menyisakan risiko paparan <em>plaintext</em> di sisi server perantara apabila server mengalami kompromi atau penyalahgunaan akses. Oleh karena itu, paradigma <strong>End-to-End Encryption (E2EE)</strong> menjadi kebutuhan fundamental agar hanya pihak pengirim (Alice) dan penerima sah (Bob) yang memegang kunci dekripsi.
    </p>
    <p>
      Dalam penerapan kriptografi kunci publik modern, <strong>Elliptic Curve Cryptography (ECC)</strong> yang diperkenalkan oleh Neal Koblitz dan Victor Miller (1985) telah menggantikan dominasi RSA pada protokol generasi baru seperti TLS 1.3, Signal Protocol, WhatsApp E2EE, SSH, dan infrastruktur blockchain. Keunggulan mendasar ECC berasal dari kekerasan matematis <em>Elliptic Curve Discrete Logarithm Problem</em> (ECDLP): hingga saat ini tidak dikenal algoritma sub-eksponensial untuk memecahkan ECDLP pada kurva prima standar, berbeda dengan algoritma <em>General Number Field Sieve</em> (GNFS) yang melemahkan faktorisasi bilangan bulat pada RSA. Akibatnya, kunci ECC 256-bit (NIST P-256) memberikan tingkat keamanan 128-bit yang setara dengan kunci RSA 3072-bit — menghemat ukuran kunci, memori, daya komputasi, serta latensi <em>handshake</em> secara drastis.
    </p>
    <p>
      Meskipun demikian, implementasi ECC di dunia nyata rentan terhadap kesalahan konfigurasi yang fatal: pertukaran kunci ECDH tanpa autentikasi rentan terhadap serangan MITM, pengabaian validasi keanggotaan titik membuka celah <em>Invalid-Curve Attack</em>, sedangkan penggunaan ulang bilangan acak <em>nonce</em> (<em>k</em>) pada ECDSA memungkinkan penyerang memulihkan kunci privat secara aljabar hanya dari dua tanda tangan (sebagaimana insiden terkenal pada Sony PlayStation 3 dan dompet kripto dengan RNG cacat). Atas dasar tersebut, kami membangun <strong>EllipGuard</strong> sebagai aplikasi E2EE terpadu sekaligus laboratorium kriptografi transparan yang mendemonstrasikan baik sisi konstruksi matematis maupun sisi mitigasi serangan secara empiris.
    </p>

    <h2 class="section-title" data-toc-id="sec_1_2">1.2 Rumusan Masalah, Tujuan, dan Ruang Lingkup Sistem EllipGuard</h2>
    <p>Berdasarkan latar belakang di atas, rumusan masalah yang dijawab dalam proyek ini meliputi:</p>
    <ol>
      <li>Bagaimana mengimplementasikan aritmetika kurva eliptik NIST P-256 secara murni dari nol (<em>from-scratch</em>) pada medan prima GF(<em>p</em>) yang 100% interoperabel dengan pustaka standar industri OpenSSL?</li>
      <li>Bagaimana merancang protokol E2EE berbasis <strong>Authenticated ECDHE + ECDSA (RFC 6979) + HKDF-SHA256 + AES-256-GCM</strong> yang menjamin kerahasiaan, integritas, autentikasi, <em>Perfect Forward Secrecy</em>, serta ketahanan terhadap serangan MITM, <em>tampering</em>, <em>replay</em>, dan <em>invalid-curve point</em>?</li>
      <li>Bagaimana membuktikan secara kuantitatif keunggulan kinerja komputasi dan efisiensi ukuran kunci/tanda tangan ECC NIST P-256 dibandingkan RSA-3072 pada tingkat keamanan setara 128-bit, sekaligus mengevaluasi risiko <em>timing side-channel</em> secara kritis?</li>
    </ol>
    <p>
      Ruang lingkup sistem mencakup aplikasi web <em>single-host</em> berbasis <strong>FastAPI + WebSocket</strong> dengan arsitektur klien Alice–Relay/Mallory–Bob, dukungan transfer berkas biner hingga 10 MB dengan verifikasi SHA-256, <em>Live ECC Inspector</em> pada kurva Edu-97, <em>Attack Simulation Lab</em> berisi 6 skenario serangan aktif, <em>Benchmark Dashboard</em> ECC vs RSA-3072, serta 14 skenario uji otomatis <code>pytest</code>.
    </p>

    <h2 class="section-title" data-toc-id="sec_1_3">1.3 Standar Kriptografi dan Spesifikasi Acuan Internasional</h2>
    <p>
      Seluruh primitif kriptografi dan parameter protokol dalam EllipGuard tidak dirancang secara <em>ad-hoc</em>, melainkan mengacu penuh pada standar kriptografi internasional yang dirangkum pada Tabel 4.
    </p>

    <div class="table-caption" data-toc-id="tbl_4">Tabel 4. Standar Kriptografi dan Spesifikasi Acuan EllipGuard</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 22%;">Standar / RFC</th>
          <th style="width: 24%;">Komponen Protokol</th>
          <th>Penerapan Konkret di EllipGuard</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="mono">SEC 1 v2.0 / SEC 2 v2.0</td>
          <td>Parameter Domain <code>secp256r1</code></td>
          <td>Definisi parameter prima <em>p</em>, koefisien <em>a, b</em>, generator <em>G</em>, orde prima <em>n</em>, kofaktor <em>h</em>=1, serta format serialisasi titik uncompressed <code>0x04 || x || y</code> (65 byte).</td>
        </tr>
        <tr>
          <td class="mono">NIST FIPS 186-5</td>
          <td>ECDSA-SHA256 &amp; Validasi Kunci</td>
          <td>Penandatanganan &amp; verifikasi kunci ephemeral dan paket pesan, normalisasi low-<em>S</em> (<code>s &le; n/2</code>), serta validasi keanggotaan titik kunci publik sebelum ECDH.</td>
        </tr>
        <tr>
          <td class="mono">IETF RFC 6979</td>
          <td>Deterministic Nonce ECDSA</td>
          <td>Pembangkitan <em>nonce</em> <em>k</em> deterministik via HMAC-SHA256(<em>d</em>, <em>H(m)</em>) pada <code>rfc6979_generate_k()</code> untuk mengeliminasi 100% risiko <em>nonce reuse</em> akibat RNG lemah.</td>
        </tr>
        <tr>
          <td class="mono">IETF RFC 5869</td>
          <td>HKDF-SHA256 Key Derivation</td>
          <td>Ekstraksi &amp; ekspansi 32-byte koordinat <em>x</em> rahasia bersama ECDHE menjadi kunci sesi AES 256-bit (<code>K_enc</code>) yang terikat pada <code>session_id</code> dan <em>context label</em>.</td>
        </tr>
        <tr>
          <td class="mono">NIST SP 800-38D</td>
          <td>AES-256-GCM (AEAD)</td>
          <td>Enkripsi pesan &amp; berkas biner dengan <em>nonce</em> acak 96-bit unik per paket, <em>authentication tag</em> GMAC 128-bit, serta pengikatan metadata via AAD kanonikal.</td>
        </tr>
        <tr>
          <td class="mono">NIST SP 800-57 Part 1</td>
          <td>Kesetaraan Kekuatan Kunci</td>
          <td>Dasar komparasi adil (<em>apples-to-apples</em>) antara ECC NIST P-256 (256-bit) dan RSA-3072 (3072-bit) pada tingkat keamanan simetris setara 128-bit.</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_1_4">1.4 Gambaran Umum Solusi dan Katalog Fitur Utama EllipGuard</h2>
    <p>
      EllipGuard menggabungkan aplikasi E2EE operasional dengan instrumen pembelajaran dan pengujian kriptografi dalam satu antarmuka terpadu yang mengikuti <strong>Panduan Identitas Visual ITS 2026</strong>. Katalog fitur utamanya tercantum pada Tabel 5.
    </p>

    <div class="table-caption" data-toc-id="tbl_5">Tabel 5. Katalog Modul dan Fitur Utama Aplikasi EllipGuard</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 10%;" class="center">Kode</th>
          <th style="width: 26%;">Nama Modul / Fitur</th>
          <th>Kapabilitas Fungsional &amp; Nilai Kriptografi</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center mono">MOD-01</td>
          <td><strong>Dual-Engine Hybrid ECC</strong></td>
          <td>Pengguna dapat mengganti mesin secara langsung antara <code>from_scratch</code> (Python GF(<em>p</em>) murni) dan <code>stdlib</code> (OpenSSL C/assembly) dengan keluaran interoperabel 100%.</td>
        </tr>
        <tr>
          <td class="center mono">MOD-02</td>
          <td><strong>E2EE Chat &amp; File Transfer</strong></td>
          <td>Komunikasi <em>real-time</em> Alice–Bob dengan Authenticated ECDHE (PFS), enkripsi teks &amp; berkas biner hingga 10 MB, verifikasi integritas SHA-256, serta inspeksi JSON <em>envelope</em>.</td>
        </tr>
        <tr>
          <td class="center mono">MOD-03</td>
          <td><strong>Live ECC Inspector (Edu-97)</strong></td>
          <td>Visualisasi interaktif titik diskrit kurva Edu-97 di HTML5 Canvas beserta pelacakan langkah demi langkah algoritma <em>Binary Double-and-Add</em> (<code>scalar_mul(..., trace=True)</code>).</td>
        </tr>
        <tr>
          <td class="center mono">MOD-04</td>
          <td><strong>Interactive Attack Lab (6x)</strong></td>
          <td>Eksekusi nyata 6 skenario serangan (MITM, Tampering, Replay, Invalid Curve, ECDSA Nonce Reuse Key Recovery, BSGS ECDLP) dengan perbandingan mode rentan vs terlindungi.</td>
        </tr>
        <tr>
          <td class="center mono">MOD-05</td>
          <td><strong>Benchmark Suite &amp; Ekspor</strong></td>
          <td>Pengukuran latensi mikrodetik (KeyGen, ECDH, Sign, Verify), ukuran kunci/signature (byte), dan <em>throughput</em> AES-256-GCM dengan ekspor otomatis CSV dan grafik PNG 300 DPI.</td>
        </tr>
      </tbody>
    </table>
  </section>

  <!-- ======================================================================
       BAB 2: LANDASAN TEORI DAN SKEMA ECC YANG DIGUNAKAN
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_2">
    <h1 class="chapter-title">BAB 2: LANDASAN TEORI DAN SKEMA ECC YANG DIGUNAKAN</h1>

    <h2 class="section-title" data-toc-id="sec_2_1">2.1 Aritmetika Medan Prima GF(p) dan Hukum Grup Kurva Eliptik Weierstrass</h2>
    <p>
      Kurva eliptik bentuk pendek Weierstrass (<em>short Weierstrass form</em>) di atas medan hingga prima GF(<em>p</em>) dengan karakteristik <em>p</em> &gt; 3 didefinisikan sebagai himpunan seluruh pasangan koordinat (<em>x, y</em>) &isin; GF(<em>p</em>) &times; GF(<em>p</em>) yang memenuhi persamaan kongruensi berikut, ditambah satu elemen identitas khusus bernama <strong>titik tak hingga</strong> (<em>point at infinity</em>, dilambangkan <strong>O</strong>):
    </p>
    <div class="formula-box">
      E(GF(p)) = { (x, y) &isin; GF(p)&sup2; | y&sup2; &equiv; x&sup3; + a&middot;x + b (mod p) } &cup; { O }<br/>
      Syarat Non-Singular (Diskriminan): &Delta; = &minus;16&middot;(4a&sup3; + 27b&sup2;) &not;&equiv; 0 (mod p)
    </div>
    <p>
      Syarat non-singular &Delta; &not;&equiv; 0 (mod <em>p</em>) diverifikasi secara eksplisit pada konstruktor <code>EllipticCurve.__post_init__()</code> di <code>app/crypto/ecc_core.py</code> agar kurva tidak memiliki titik singular (<em>cusp</em> atau <em>self-intersection</em>) yang melemahkan struktur grup siklik. Bersama operasi penjumlahan titik (+), himpunan E(GF(<em>p</em>)) membentuk sebuah <strong>grup Abelian</strong> (tertutup, asosiatif, komutatif, memiliki identitas <strong>O</strong>, dan setiap titik <em>P = (x, y)</em> memiliki invers <em>&minus;P = (x, &minus;y mod p)</em>).
    </p>
    <p>
      Operasi penjumlahan dua titik valid <em>P = (x<sub>1</sub>, y<sub>1</sub>)</em> dan <em>Q = (x<sub>2</sub>, y<sub>2</sub>)</em> menghasilkan <em>R = P + Q = (x<sub>3</sub>, y<sub>3</sub>)</em> dengan aturan percabangan aljabar sebagai berikut:
    </p>
    <div class="formula-box">
      1. Identitas:      P + O = P  dan  O + Q = Q<br/>
      2. Invers:         Jika x<sub>1</sub> = x<sub>2</sub> dan (y<sub>1</sub> + y<sub>2</sub>) &equiv; 0 (mod p), maka P + Q = O<br/>
      3. Point Doubling: Jika P = Q dan y<sub>1</sub> &ne; 0, maka &lambda; = (3x<sub>1</sub>&sup2; + a) &middot; (2y<sub>1</sub>)<sup>&minus;1</sup> mod p<br/>
      4. Point Addition: Jika P &ne; Q (x<sub>1</sub> &ne; x<sub>2</sub>), maka &lambda; = (y<sub>2</sub> &minus; y<sub>1</sub>) &middot; (x<sub>2</sub> &minus; x<sub>1</sub>)<sup>&minus;1</sup> mod p<br/>
      5. Koordinat Hasil: x<sub>3</sub> = (&lambda;&sup2; &minus; x<sub>1</sub> &minus; x<sub>2</sub>) mod p ;  y<sub>3</sub> = (&lambda;(x<sub>1</sub> &minus; x<sub>3</sub>) &minus; y<sub>1</sub>) mod p
    </div>
    <p>
      Invers modular <em>a<sup>&minus;1</sup> mod p</em> dihitung dengan <strong>Extended Euclidean Algorithm (EEA)</strong> pada fungsi <code>mod_inv(a, m)</code> yang berjalan dalam kompleksitas logaritmik <em>O</em>(log <em>p</em>). Operasi inti ECC, yakni <strong>perkalian skalar</strong> <em>Q = k &middot; P</em> (penjumlahan <em>P</em> terhadap dirinya sendiri sebanyak <em>k</em> kali), dieksekusi dengan algoritma <strong>Binary Double-and-Add</strong> (pemindaian bit <em>MSB &rarr; LSB</em>) yang mereduksi kompleksitas dari eksponensial <em>O</em>(<em>k</em>) menjadi polinomial <strong><em>O</em>(log<sub>2</sub> <em>k</em>)</strong> &mdash; hanya ~256 operasi <em>doubling</em> dan rata-rata ~128 <em>addition</em> untuk skalar 256-bit. Sebaliknya, menemukan skalar rahasia <em>k</em> dari pasangan publik (<em>P, Q = kP</em>) adalah masalah <strong>ECDLP</strong> yang tetap membutuhkan kompleksitas eksponensial <em>O</em>(&radic;<em>n</em>).
    </p>

    <h2 class="section-title" data-toc-id="sec_2_2">2.2 Parameter Domain Kurva NIST P-256 (secp256r1) dan Kurva Edukasi Edu-97</h2>
    <p>
      EllipGuard memanfaatkan dua kurva eliptik dengan fungsi komplementer: (1) <strong>NIST P-256 (<code>secp256r1</code>)</strong> untuk seluruh protokol kriptografi E2EE, penandatanganan digital, uji silang OpenSSL, dan benchmark; serta (2) <strong>Edu-97</strong> (<em>p</em>=97, orde prima <em>n</em>=101, non-anomalous karena <em>n</em> &ne; <em>p</em>) khusus untuk visualisasi titik diskrit dan pelacakan langkah <em>Double-and-Add</em> di <em>Live ECC Inspector</em>. Parameter lengkap kedua kurva disajikan pada Tabel 6, diikuti visualisasi grafis Edu-97 pada Gambar 1.
    </p>

    <div class="table-caption" data-toc-id="tbl_6">Tabel 6. Parameter Domain Kurva NIST P-256 (secp256r1) dan Edu-97</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 14%;">Parameter</th>
          <th style="width: 58%;">NIST P-256 / secp256r1 (Produksi &amp; Protokol E2EE)</th>
          <th style="width: 28%;">Edu-97 (Live Inspector)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Prima <em>p</em></strong></td><td class="mono" style="font-size:7.6pt;">0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF</td><td class="mono">97</td></tr>
        <tr><td><strong>Koefisien <em>a</em></strong></td><td class="mono" style="font-size:7.6pt;">0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFC (&minus;3 mod p)</td><td class="mono">2</td></tr>
        <tr><td><strong>Koefisien <em>b</em></strong></td><td class="mono" style="font-size:7.6pt;">0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B</td><td class="mono">14</td></tr>
        <tr><td><strong>Generator <em>G<sub>x</sub></em></strong></td><td class="mono" style="font-size:7.6pt;">0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296</td><td class="mono">4</td></tr>
        <tr><td><strong>Generator <em>G<sub>y</sub></em></strong></td><td class="mono" style="font-size:7.6pt;">0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5</td><td class="mono">38</td></tr>
        <tr><td><strong>Orde <em>n</em></strong></td><td class="mono" style="font-size:7.6pt;">0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551</td><td class="mono">101 (100 titik + O)</td></tr>
        <tr><td><strong>Kofaktor <em>h</em></strong></td><td class="mono">1 (Grup berorde prima — bebas subgrup kecil)</td><td class="mono">1 (Non-anomalous, n &ne; p)</td></tr>
      </tbody>
    </table>

    <figure class="report-fig" data-toc-id="fig_1">
      <img src="${FIG_EDU97_URI}" alt="Plot Kurva Eliptik Diskrit Edu-97 dan Jejak Double-and-Add 11G" />
      <figcaption>Gambar 1. Visualisasi Kurva Eliptik Diskrit Edu-97 (y&sup2; &equiv; x&sup3; + 2x + 14 mod 97) beserta Jejak Binary Double-and-Add untuk Q = 11&middot;G = (22, 6) yang dihasilkan langsung dari <code>app/crypto/ecc_core.py</code>.</figcaption>
    </figure>

    <h2 class="section-title" data-toc-id="sec_2_3">2.3 Skema Authenticated ECDHE dan Derivasi Kunci Sesi HKDF-SHA256</h2>
    <p>
      Pertukaran kunci Diffie-Hellman statis tidak memberikan perlindungan terhadap kebocoran kunci jangka panjang di masa depan, sementara ECDH polos tanpa autentikasi rentan dibajak oleh Mallory (MITM). EllipGuard menerapkan <strong>Authenticated Elliptic Curve Diffie-Hellman Ephemeral (Authenticated ECDHE)</strong> dengan dua lapis kunci:
    </p>
    <ul>
      <li><strong>Pasangan Kunci Identitas Jangka Panjang</strong> (<code>d_A, Q_A</code> untuk Alice; <code>d_B, Q_B</code> untuk Bob): khusus dipakai untuk penandatanganan &amp; verifikasi identitas ECDSA.</li>
      <li><strong>Pasangan Kunci Ephemeral Per-Sesi</strong> (<code>e_A, E_A = e_A&middot;G</code>; <code>e_B, E_B = e_B&middot;G</code>): dibangkitkan baru pada setiap <code>run_handshake()</code> dan dimusnahkan setelah kunci sesi diturunkan untuk menjamin <strong>Perfect Forward Secrecy (PFS)</strong>.</li>
    </ul>
    <p>
      Agar Mallory tidak dapat menyisipkan kunci ephemeral palsu <em>E<sub>M</sub></em>, Alice dan Bob menandatangani transkrip kunci ephemeral yang diikat langsung ke pengenal sesi (<code>session_id</code>) dan cap waktu (<code>ts</code>):
    </p>
    <div class="formula-box">
      Sig<sub>A</sub> = ECDSA_Sign(d<sub>A</sub>, E<sub>A</sub> || session_id || ts<sub>8B</sub>) ;  Sig<sub>B</sub> = ECDSA_Sign(d<sub>B</sub>, E<sub>B</sub> || session_id || ts<sub>8B</sub>)<br/>
      Shared Secret: S<sub>Alice</sub> = x(e<sub>A</sub> &middot; E<sub>B</sub>) = x(e<sub>A</sub>&middot;e<sub>B</sub>&middot;G) = x(e<sub>B</sub> &middot; E<sub>A</sub>) = S<sub>Bob</sub>  (32 byte)<br/>
      Key Derivation: K<sub>enc</sub> (32B) = HKDF-SHA256(IKM=S, salt=session_id, info="EllipGuard-v1-E2EE-SessionKey")
    </div>
    <p>
      Koordinat-<em>x</em> hasil ECDH tidak pernah dipakai mentah sebagai kunci simetris karena distribusinya tidak seragam secara kriptografis di atas himpunan bit 256-bit. Oleh karena itu, EllipGuard melewatkan <code>S</code> melalui <strong>HKDF-SHA256 (RFC 5869)</strong> fase <em>Extract</em> dan <em>Expand</em> dengan <em>salt</em> unik <code>session_id</code> agar menghasilkan kunci AES-256 (<code>K_enc</code>) dengan entropi penuh dan pemisahan domain sesi yang ketat.
    </p>

    <h2 class="section-title" data-toc-id="sec_2_4">2.4 Skema Tanda Tangan Digital ECDSA Deterministik (RFC 6979)</h2>
    <p>
      Pada ECDSA standar, setiap penandatanganan pesan <em>m</em> dengan hash <em>z = SHA-256(m) mod n</em> memerlukan bilangan rahasia sementara <em>k &isin; [1, n&minus;1]</em> untuk menghitung <em>R = k&middot;G = (x<sub>R</sub>, y<sub>R</sub>)</em>, <em>r = x<sub>R</sub> mod n</em>, dan <em>s = k<sup>&minus;1</sup>(z + r&middot;d) mod n</em>. Apabila <em>k</em> terpakai ulang pada dua pesan berbeda <em>m<sub>1</sub>, m<sub>2</sub></em> (sehingga <em>r<sub>1</sub> = r<sub>2</sub></em>), penyerang dapat membongkar kunci privat <em>d</em> secara instan hanya lewat aljabar modular:
    </p>
    <div class="formula-box">
      k = (z<sub>1</sub> &minus; z<sub>2</sub>) &middot; (s<sub>1</sub> &minus; s<sub>2</sub>)<sup>&minus;1</sup> mod n   &rArr;   d = r<sup>&minus;1</sup> &middot; (s<sub>1</sub>&middot;k &minus; z<sub>1</sub>) mod n
    </div>
    <p>
      Untuk memitigasi risiko fatal ini secara struktural, <code>app/crypto/ecc_core.py</code> mengimplementasikan <strong>RFC 6979 Deterministic Nonce Generation</strong> pada <code>rfc6979_generate_k(n, priv_d, hash_bytes)</code> menggunakan konstruksi HMAC-SHA256 DRBG yang deterministik terhadap pasangan (<em>d</em>, <em>H(m)</em>). Selain itu, setiap tanda tangan dinormalisasi ke bentuk <strong>low-<em>S</em></strong> (jika <em>s &gt; n/2</em>, maka <em>s &larr; n &minus; s</em>) untuk mencegah <em>ECDSA signature malleability</em>, dan mendukung serialisasi standar <strong>ASN.1 DER</strong> agar dapat diverifikasi langsung oleh OpenSSL.
    </p>

    <h2 class="section-title" data-toc-id="sec_2_5">2.5 Enkripsi Terautentikasi AES-256-GCM dan Pengikatan AAD Kanonikal</h2>
    <p>
      Karena enkripsi asimetris ECC tidak dirancang untuk mengenkripsi payload teks/berkas berukuran besar secara langsung, EllipGuard menerapkan pola <em>Hybrid Cryptosystem</em>. Setiap pesan chat maupun berkas biner (hingga 10 MB) dienkripsi menggunakan <strong>AES-256-GCM</strong> dengan kunci sesi <code>K_enc</code> dan <em>nonce</em> acak 96-bit (<code>os.urandom(12)</code>) yang unik per paket. Seluruh metadata protokol &mdash; <code>version</code>, <code>type</code>, <code>session_id</code>, <code>sender_id</code>, <code>receiver_id</code>, <code>seq_no</code>, <code>timestamp</code>, dan metadata berkas (<code>filename</code>, <code>sha256</code>) &mdash; diserialisasi secara deterministik (<code>sort_keys=True</code>) menjadi <strong>Canonical AAD</strong> yang sekaligus diproteksi oleh <em>128-bit GMAC Authentication Tag</em> dan tanda tangan digital <strong>ECDSA-SHA256(AAD || nonce || ciphertext)</strong>.
    </p>
  </section>

  <!-- ======================================================================
       BAB 3: DESAIN SISTEM DAN ARSITEKTUR IMPLEMENTASI
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_3">
    <h1 class="chapter-title">BAB 3: DESAIN SISTEM DAN ARSITEKTUR IMPLEMENTASI</h1>

    <h2 class="section-title" data-toc-id="sec_3_1">3.1 Arsitektur Modular EllipGuard (Dual-Engine Hybrid ECC)</h2>
    <p>
      EllipGuard dirancang dengan arsitektur empat lapis yang memisahkan secara tegas antarmuka presentasi, lapisan relay jaringan yang dianggap tidak tepercaya (<em>untrusted relay</em>), lapisan protokol E2EE &amp; laboratorium pengujian, serta dua mesin kriptografi ECC di lapisan inti. Pemisahan ini memastikan server perantara hanya melihat amplop tersandi (<em>zero plaintext exposure</em>) sekaligus memudahkan pengujian silang antar-mesin. Diagram arsitektur lengkap disajikan pada Gambar 2 dan pemetaan modul kode pada Tabel 7.
    </p>

    <figure class="report-fig" data-toc-id="fig_2">
      ${svgArchitecture}
      <figcaption>Gambar 2. Arsitektur Sistem Modular EllipGuard Empat Lapis dengan Dual-Engine Hybrid ECC (From-Scratch GF(p) &amp; OpenSSL).</figcaption>
    </figure>

    <div class="table-caption" data-toc-id="tbl_7">Tabel 7. Pemetaan Struktur Modul Source Code EllipGuard</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 28%;">File / Modul</th>
          <th style="width: 14%;" class="center">Lapisan</th>
          <th>Tanggung Jawab &amp; Fungsi Kunci</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="mono">app/crypto/ecc_core.py</td><td class="center">Core ECC</td><td>Aritmetika GF(<em>p</em>) murni: <code>mod_inv</code>, <code>EllipticCurve</code>, <code>Point</code>, <code>scalar_mul</code>, <code>validate_public_key</code>, <code>ecdh_shared_secret</code>, <code>rfc6979_generate_k</code>, <code>ecdsa_sign/verify</code>, ASN.1 DER, <code>NIST_P256</code>, <code>EDU_CURVE_97</code>.</td></tr>
        <tr><td class="mono">app/crypto/ecc_stdlib.py</td><td class="center">Core ECC</td><td>Wrapper backend produksi OpenSSL (<code>cryptography 48.0</code>): <code>stdlib_generate_keypair</code>, <code>stdlib_ecdh</code>, <code>stdlib_ecdsa_sign/verify</code>, <code>derive_session_keys</code> (HKDF-SHA256), <code>aes_gcm_encrypt/decrypt</code>.</td></tr>
        <tr><td class="mono">app/crypto/protocol.py</td><td class="center">Protokol E2EE</td><td><code>EllipGuardSessionManager</code>: <code>run_handshake</code> (Authenticated ECDHE + PFS), <code>_canonical_aad</code>, <code>encrypt_and_sign_envelope</code>, <code>verify_and_decrypt_envelope</code> (verifikasi 4 lapis), manajemen <code>seq_no</code>.</td></tr>
        <tr><td class="mono">app/crypto/attacks.py</td><td class="center">Security Lab</td><td>6 simulasi serangan empiris: <code>sim_mitm_attack</code>, <code>sim_ciphertext_tampering</code>, <code>sim_replay_attack</code>, <code>sim_invalid_curve_attack</code>, <code>sim_ecdsa_nonce_reuse</code>, dan <code>sim_bsgs_ecdlp</code>.</td></tr>
        <tr><td class="mono">app/crypto/benchmark.py</td><td class="center">Benchmark</td><td>Pengukuran latensi mikrodetik &amp; ukuran artefak ECC P-256 (stdlib &amp; scratch) vs RSA-3072 serta throughput AES-256-GCM (100 KB, 1 MB, 5 MB).</td></tr>
        <tr><td class="mono">app/server/main.py &amp; ws_manager.py</td><td class="center">API &amp; Relay</td><td>Server FastAPI asinkron, 13 endpoint REST <code>/api/*</code>, WebSocket broadcast <code>/ws/network</code>, serta hook simulasi Mallory (<em>tamper</em> &amp; <em>replay</em>).</td></tr>
        <tr><td class="mono">app/static/{index.html,app.js,styles.css}</td><td class="center">Frontend UI</td><td>Antarmuka web 3-kolom ITS 2026 (Alice | Relay/Mallory + Live Inspector Canvas | Bob), tab Attack Lab, dan Benchmark Dashboard Chart.js.</td></tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_3_2">3.2 Alur Protokol Handshake, Envelope JSON, dan Verifikasi Penerima 4 Lapis</h2>
    <p>
      Setiap sesi komunikasi dimulai dengan pertukaran kunci Authenticated ECDHE dan diikuti pengiriman amplop JSON terenkripsi yang wajib melewati <strong>empat lapis pemeriksaan berurutan</strong> sebelum plaintext atau berkas dipulihkan. Alur interaksi lengkap divisualisasikan pada Gambar 3.
    </p>

    <figure class="report-fig" data-toc-id="fig_3">
      ${svgSequence}
      <figcaption>Gambar 3. Diagram Sekuens Protokol Authenticated ECDHE (PFS) dan Verifikasi Penerima 4 Lapis pada <code>app/crypto/protocol.py</code>.</figcaption>
    </figure>

    <p>
      Pada sisi penerima (<code>verify_and_decrypt_envelope()</code> di <code>app/crypto/protocol.py</code> baris 349–406), kegagalan pada lapisan mana pun langsung membatalkan proses dekripsi dan membangkitkan pengecualian terstruktur:
    </p>
    <ol>
      <li><strong>Lapis 1 — Validasi <code>session_id</code> (L354–L355):</strong> Menolak paket yang berasal dari sesi lama atau sesi silang (<code>TamperDetectedError</code>).</li>
      <li><strong>Lapis 2 — Proteksi <em>Anti-Replay</em> Monoton (L357–L362):</strong> Memeriksa <code>seq_no &gt; last_seq_by_sender[sender_id]</code>. Paket duplikat atau berurutan mundur langsung ditolak dengan <code>ReplayDetectedError</code>.</li>
      <li><strong>Lapis 3 — Rekonstruksi AAD Kanonikal &amp; Verifikasi ECDSA (L371–L388):</strong> Menyusun ulang AAD dari metadata amplop lalu memverifikasi tanda tangan digital pengirim atas <code>expected_aad || nonce || ciphertext</code>. Manipulasi 1 bit pada header maupun ciphertext langsung menggagalkan ECDSA.</li>
      <li><strong>Lapis 4 — Dekripsi &amp; Autentikasi AES-256-GCM (L390–L395):</strong> Memverifikasi <em>128-bit GMAC Authentication Tag</em> terhadap <code>K_enc</code>, <code>nonce</code>, dan <code>expected_aad</code>; hanya jika seluruh 4 lapis lulus, <code>last_seq_by_sender</code> diperbarui dan plaintext/berkas dikembalikan.</li>
    </ol>

    <h2 class="section-title" data-toc-id="sec_3_3">3.3 Implementasi Inti From-Scratch vs Backend Produksi OpenSSL</h2>
    <p>
      Keputusan desain paling strategis dalam EllipGuard adalah menyediakan kedua mesin ECC secara berdampingan dengan antarmuka seragam pada <code>EllipGuardSessionManager</code>. Tabel 8 merangkum perbedaan arsitektural kedua mesin tersebut.
    </p>

    <div class="table-caption" data-toc-id="tbl_8">Tabel 8. Perbandingan Mesin ECC From-Scratch vs Backend OpenSSL pada EllipGuard</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 22%;">Aspek Desain</th>
          <th style="width: 39%;">Engine From-Scratch (<code>app/crypto/ecc_core.py</code>)</th>
          <th style="width: 39%;">Engine Stdlib (<code>app/crypto/ecc_stdlib.py</code>)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Implementasi Aritmetika</strong></td><td>Python murni <code>int</code> presisi arbitrer, Extended Euclidean <code>mod_inv</code>, koordinat afin Weierstrass, <em>Binary Double-and-Add</em>.</td><td><code>cryptography 48.0.0</code> terkompilasi ke <code>OpenSSL 4.0.0</code> (C/Assembly teroptimasi &amp; teraudit).</td></tr>
        <tr><td><strong>Pembangkitan Nonce ECDSA</strong></td><td>RFC 6979 deterministik (HMAC-SHA256 DRBG) + normalisasi low-<em>S</em>.</td><td>OpenSSL CSPRNG / <code>ec.ECDSA(hashes.SHA256())</code> standar industri.</td></tr>
        <tr><td><strong>Validasi Titik Publik</strong></td><td><code>validate_public_key()</code> cek <em>P &ne; O</em>, rentang <code>[0, p-1]</code>, persamaan kurva, dan <code>n&middot;P == O</code>.</td><td>Validasi internal X9.62 uncompressed point di OpenSSL <code>from_encoded_point()</code>.</td></tr>
        <tr><td><strong>Ketahanan Side-Channel</strong></td><td><span class="badge warn">Non-Constant-Time</span> (Khusus edukasi, transparansi matematis &amp; <em>trace</em>).</td><td><span class="badge pass">Constant-Time</span> (Direkomendasikan untuk sistem produksi nyata).</td></tr>
        <tr><td><strong>Interoperabilitas</strong></td><td colspan="2"><strong>100% Cross-Verified:</strong> Kunci, shared secret ECDH 32-byte, dan tanda tangan DER dari <code>ecc_core.py</code> terverifikasi langsung oleh OpenSSL dan sebaliknya (terbukti di <code>tests/test_interop.py</code>).</td></tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_3_4">3.4 Implementasi FastAPI, WebSocket Relay, dan Antarmuka 3-Kolom ITS 2026</h2>
    <p>
      Backend <code>app/server/main.py</code> mengekspos seluruh siklus hidup kriptografi melalui 13 endpoint REST dan saluran WebSocket <code>/ws/network</code> yang menyiarkan setiap paket amplop ke antarmuka web secara <em>real-time</em>. Antarmuka web dibangun mengikuti Panduan Identitas Visual ITS 2026 (tema <em>Clean Institutional Security Lab</em> berlatar terang <code>#F4F7FB</code>, navbar putih <code>#FFFFFF</code> dengan logo resmi Departemen Teknologi Informasi ITS, tipografi <em>Montserrat</em> &amp; <em>JetBrains Mono</em>). Gambar 4 memperlihatkan tampilan aktual aplikasi EllipGuard saat menyelesaikan Authenticated ECDHE dan memblokir upaya <em>bit-flip tampering</em> oleh Mallory.
    </p>

    <div data-toc-id="fig_4">
      <figure class="report-fig screenshot">
        <img src="${IMG_ECDHE_URI}" alt="Tampilan EllipGuard Authenticated ECDHE Selesai" style="max-height:94mm;" />
        <figcaption>Gambar 4(a). Tangkapan Layar Aktual Antarmuka 3-Kolom EllipGuard: Authenticated ECDHE Selesai (S_Alice == S_Bob) &amp; Live Inspector Edu-97.</figcaption>
      </figure>
      <figure class="report-fig screenshot">
        <img src="${IMG_TAMPER_URI}" alt="Tampilan EllipGuard Memblokir Bit-Flip Tampering Mallory" style="max-height:94mm;" />
        <figcaption>Gambar 4(b). Tangkapan Layar Aktual Antarmuka 3-Kolom EllipGuard: Serangan Bit-Flip Mallory Terdeteksi &amp; Ditolak pada Verifikasi Bob.</figcaption>
      </figure>
    </div>
  </section>

  <!-- ======================================================================
       BAB 4: ANALISIS KEAMANAN, PEMODELAN ANCAMAN, DAN SIMULASI SERANGAN
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_4">
    <h1 class="chapter-title">BAB 4: ANALISIS KEAMANAN, PEMODELAN ANCAMAN, DAN SIMULASI SERANGAN</h1>

    <h2 class="section-title" data-toc-id="sec_4_1">4.1 Model Ancaman Dolev-Yao dan Matriks Mitigasi STRIDE</h2>
    <p>
      Evaluasi keamanan EllipGuard mengasumsikan <strong>Model Ancaman Dolev-Yao</strong>, yaitu penyerang aktif (Mallory) menguasai penuh jaringan komunikasi antara Alice dan Bob: Mallory dapat menyadap seluruh lalu lintas, menyisipkan paket baru, mengubah sembarang bit pada <em>ciphertext</em> maupun header JSON, mengirim ulang paket sah sebelumnya, serta mencegat kunci publik pada saat <em>handshake</em>. Mallory diasumsikan terbatas secara komputasi polinomial (tidak mampu memecahkan ECDLP pada NIST P-256 atau memalsukan AES-256-GCM / SHA-256). Pemetaan ancaman menggunakan kerangka <strong>STRIDE</strong> beserta mekanisme mitigasinya dirangkum pada Tabel 9.
    </p>

    <div class="table-caption" data-toc-id="tbl_9">Tabel 9. Matriks Pemodelan Ancaman STRIDE &amp; Mitigasi Kriptografis EllipGuard</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 15%;">Kategori STRIDE</th>
          <th style="width: 24%;">Skenario Ancaman</th>
          <th style="width: 39%;">Mekanisme Mitigasi di EllipGuard</th>
          <th style="width: 22%;">Verifikasi Kode</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Spoofing</strong></td>
          <td>MITM saat pertukaran kunci ECDH (substitusi <em>E<sub>A</sub>/E<sub>B</sub></em> dengan <em>E<sub>M</sub></em>)</td>
          <td>Authenticated ECDHE: setiap kunci ephemeral ditandatangani ECDSA menggunakan kunci identitas jangka panjang bersama <code>session_id || ts</code>.</td>
          <td class="mono" style="font-size:7.6pt;">sim_mitm_attack()<br/>test_mitm_handshake</td>
        </tr>
        <tr>
          <td><strong>Tampering</strong></td>
          <td>Modifikasi 1 bit pada <em>ciphertext</em>, <em>nonce</em>, atau metadata JSON AAD</td>
          <td>Perlindungan ganda: tanda tangan ECDSA atas <code>AAD || nonce || ct</code> + tag autentikasi 128-bit AES-256-GCM.</td>
          <td class="mono" style="font-size:7.6pt;">sim_ciphertext_tampering()<br/>_canonical_aad()</td>
        </tr>
        <tr>
          <td><strong>Repudiation</strong></td>
          <td>Pengirim menyangkal pernah mengirim pesan atau berkas tertentu</td>
          <td>Non-repudiation kriptografis: setiap amplop membawa tanda tangan ECDSA-SHA256 terikat kunci identitas pengirim &amp; hash SHA-256 berkas.</td>
          <td class="mono" style="font-size:7.6pt;">ecdsa_sign()<br/>verify_and_decrypt</td>
        </tr>
        <tr>
          <td><strong>Information Disclosure</strong></td>
          <td>Penyadapan pasif &amp; kompromi kunci jangka panjang di masa depan</td>
          <td>Kerahasiaan AES-256-GCM + kunci ephemeral per sesi (PFS): kompromi kunci identitas jangka panjang tidak dapat mendekripsi sesi terdahulu.</td>
          <td class="mono" style="font-size:7.6pt;">test_perfect_forward_secrecy_sec08</td>
        </tr>
        <tr>
          <td><strong>Tampering / Replay</strong></td>
          <td>Pengiriman ulang amplop sah yang sebelumnya disadap (<em>Replay Attack</em>)</td>
          <td>Nomor urut monoton <code>seq_no</code> per pengirim diikat di dalam AAD &amp; ECDSA; penerima menolak <code>seq_no &le; last_seen</code>.</td>
          <td class="mono" style="font-size:7.6pt;">sim_replay_attack()<br/>ReplayDetectedError</td>
        </tr>
        <tr>
          <td><strong>Elevation / Key Leak</strong></td>
          <td>Injeksi titik di luar kurva (<em>Invalid-Curve</em>) atau titik <strong>O</strong> saat ECDH</td>
          <td><code>validate_public_key()</code> memverifikasi <code>P &ne; O</code>, rentang koordinat, persamaan kurva, dan <code>n&middot;P == O</code> sebelum perkalian skalar.</td>
          <td class="mono" style="font-size:7.6pt;">sim_invalid_curve_attack()<br/>InvalidPointError</td>
        </tr>
        <tr>
          <td><strong>Information Disclosure</strong></td>
          <td>Kebocoran kunci privat ECDSA akibat <em>nonce k</em> terpakai ulang (cacat RNG)</td>
          <td>Eliminasi ketergantungan RNG melalui <em>deterministic nonce</em> <strong>RFC 6979</strong> berbasis HMAC-SHA256(<em>d</em>, <em>H(m)</em>).</td>
          <td class="mono" style="font-size:7.6pt;">sim_ecdsa_nonce_reuse()<br/>rfc6979_generate_k()</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_4_2">4.2 Hasil Empiris 6 Skenario Interactive Attack Simulation Lab</h2>
    <p>
      Seluruh skenario ancaman pada Tabel 9 tidak berhenti pada analisis teoretis, melainkan dieksekusi langsung secara nyata melalui <code>app/crypto/attacks.py</code> (Gambar 5). Hasil eksekusi aktual untuk keenam simulasi serangan disajikan pada Tabel 10 dan Tabel 11.
    </p>

    <div class="table-caption" data-toc-id="tbl_10">Tabel 10. Hasil Uji Empiris 6 Skenario Interactive Attack Simulation Lab (<code>app/crypto/attacks.py</code>)</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 5%;" class="center">No</th>
          <th style="width: 21%;">Skenario Serangan</th>
          <th style="width: 31%;">Mode Rentan (Tanpa Mitigasi)</th>
          <th style="width: 32%;">Mode Terlindungi (EllipGuard)</th>
          <th style="width: 11%;" class="center">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="center">1</td>
          <td><strong>MITM Attack</strong><br/><code>sim_mitm_attack()</code></td>
          <td>ECDH polos: Mallory menyisipkan <em>E<sub>M</sub></em> dan membentuk dua rahasia berbeda (Alice–Mallory &amp; Mallory–Bob).</td>
          <td>Authenticated ECDHE: verifikasi ECDSA kunci ephemeral gagal; <em>handshake</em> dibatalkan otomatis (<code>MITMDetectedError</code>).</td>
          <td class="center"><span class="badge pass">PROTECTED</span></td>
        </tr>
        <tr>
          <td class="center">2</td>
          <td><strong>Ciphertext &amp; AAD Bit-Flip Tampering</strong></td>
          <td>Enkripsi tanpa MAC (AES-CBC polos): bit-flip mengubah plaintext tak terdeteksi / <em>padding oracle</em>.</td>
          <td>1 bit diubah pada ciphertext langsung ditolak oleh verifikasi ECDSA &amp; tag autentikasi AES-256-GCM (<code>TamperDetectedError</code>).</td>
          <td class="center"><span class="badge pass">PROTECTED</span></td>
        </tr>
        <tr>
          <td class="center">3</td>
          <td><strong>Packet Replay Attack</strong><br/><code>sim_replay_attack()</code></td>
          <td>Tanpa <code>seq_no</code>: paket sah dikirim ulang dan diproses dua kali oleh penerima.</td>
          <td>Paket pertama (<code>seq_no=1</code>) lulus; pengiriman ulang ditolak (<code>ReplayDetectedError: seq_no=1 sudah pernah diproses</code>).</td>
          <td class="center"><span class="badge pass">PROTECTED</span></td>
        </tr>
        <tr>
          <td class="center">4</td>
          <td><strong>Invalid Curve &amp; Infinity Injection</strong></td>
          <td>ECDH tanpa validasi titik: titik kurva lemah membocorkan bit kunci privat via CRT.</td>
          <td>Titik luar kurva ditolak (<code>is not on curve NIST P-256</code>) dan titik <strong>O</strong> ditolak (<code>cannot be point at infinity O</code>).</td>
          <td class="center"><span class="badge pass">PROTECTED</span></td>
        </tr>
        <tr>
          <td class="center">5</td>
          <td><strong>ECDSA Nonce Reuse Key Recovery</strong></td>
          <td>Dua pesan memakai <code>fixed_k</code> sama &rarr; <code>r1 == r2</code> &rarr; pemulihan aljabar membongkar <strong><code>d_recovered == d_orig</code> (100% identik)</strong>.</td>
          <td>Mode aman <code>deterministic=True</code> (RFC 6979) menghasilkan nilai <code>r_safe1 &ne; r_safe2</code> yang unik dan aman secara deterministik.</td>
          <td class="center"><span class="badge pass">PROTECTED</span></td>
        </tr>
        <tr>
          <td class="center">6</td>
          <td><strong>ECDLP Scaling (Baby-Step Giant-Step)</strong></td>
          <td>Kurva kecil 10–20 bit terpecahkan 100% (<code>recovered_d == target_d</code>) dalam 0,28–12,12 ms.</td>
          <td>Pertumbuhan eksponensial <em>O</em>(&radic;<em>n</em>) membuat NIST P-256 membutuhkan ~2<sup>128</sup> (&approx; 3,4 &times; 10<sup>38</sup>) operasi — mustahil dipecahkan.</td>
          <td class="center"><span class="badge info">VERIFIED</span></td>
        </tr>
      </tbody>
    </table>

    <figure class="report-fig screenshot" data-toc-id="fig_5">
      <img src="${IMG_ATTACKS_URI}" alt="Tampilan Interactive Attack Simulation Lab EllipGuard" />
      <figcaption>Gambar 5. Tangkapan Layar Aktual <em>Interactive Security &amp; Attack Simulation Lab</em> pada EllipGuard yang Memverifikasi Seluruh 6 Skenario Serangan.</figcaption>
    </figure>

    <p>
      Secara khusus pada Skenario 6, fungsi <code>_solve_bsgs()</code> (<code>app/crypto/attacks.py</code> L250–L292) menerapkan algoritma <strong>Baby-Step Giant-Step</strong> dengan ukuran tabel <em>m</em> = &lceil;&radic;<em>n</em>&rceil;. Fase <em>baby steps</em> menyimpan pasangan (<em>j&middot;G &rarr; j</em>) untuk <em>j &isin; [0, m)</em>, kemudian fase <em>giant steps</em> mencari tabrakan <em>Q &minus; i&middot;(mG)</em> di tabel untuk memulihkan kunci privat <em>d = i&middot;m + j</em>. Hasil uji empiris pada 4 kurva uji ditampilkan pada Tabel 11 dan divisualisasikan pada Gambar 6.
    </p>

    <div class="table-caption" data-toc-id="tbl_11">Tabel 11. Hasil Uji Empiris Kompleksitas ECDLP (Baby-Step Giant-Step) vs NIST P-256</div>
    <table class="its-table">
      <thead>
        <tr>
          <th>Kurva Uji</th>
          <th class="num">Ukuran (bit)</th>
          <th class="num">Prima <em>p</em></th>
          <th class="num">Orde <em>n</em></th>
          <th class="num">Langkah BSGS</th>
          <th class="num">Waktu (ms)</th>
          <th class="center">Hasil Pemulihan <em>d</em></th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Toy-10bit</td><td class="num">10</td><td class="num">1.009</td><td class="num">263</td><td class="num">27</td><td class="num">0,282</td><td class="center"><span class="badge fail">Terpecahkan (156)</span></td></tr>
        <tr><td>Toy-14bit</td><td class="num">14</td><td class="num">16.381</td><td class="num">16.567</td><td class="num">231</td><td class="num">1,752</td><td class="center"><span class="badge fail">Terpecahkan (13.062)</span></td></tr>
        <tr><td>Toy-17bit</td><td class="num">17</td><td class="num">131.071</td><td class="num">65.677</td><td class="num">475</td><td class="num">3,565</td><td class="center"><span class="badge fail">Terpecahkan (55.910)</span></td></tr>
        <tr><td>Toy-20bit</td><td class="num">20</td><td class="num">1.048.573</td><td class="num">1.049.603</td><td class="num">1.566</td><td class="num">12,116</td><td class="center"><span class="badge fail">Terpecahkan (553.816)</span></td></tr>
        <tr style="font-weight:700;"><td>NIST P-256 (EllipGuard)</td><td class="num">256</td><td class="num">&approx; 2<sup>256</sup></td><td class="num">&approx; 2<sup>256</sup></td><td class="num">&approx; 3,4 &times; 10<sup>38</sup></td><td class="num">&gt; 10<sup>21</sup> tahun</td><td class="center"><span class="badge pass">Infeasible (128-bit)</span></td></tr>
      </tbody>
    </table>

    <figure class="report-fig" data-toc-id="fig_6">
      <img src="${FIG_BSGS_URI}" alt="Grafik Pertumbuhan Eksponensial BSGS ECDLP hingga NIST P-256" />
      <figcaption>Gambar 6. (A) Pengukuran Langkah dan Waktu Eksekusi BSGS Empiris pada Kurva 10–20 bit; (B) Ekstrapolasi Logaritmik Kompleksitas O(2<sup>b/2</sup>) hingga NIST P-256 (2<sup>128</sup> Operasi).</figcaption>
    </figure>

    <h2 class="section-title" data-toc-id="sec_4_3">4.3 Analisis Kekuatan Matematis ECDLP vs Integer Factorization (RSA)</h2>
    <p>
      Keamanan RSA bertumpu pada <em>Integer Factorization Problem</em> (IFP) yang dapat diserang menggunakan <em>General Number Field Sieve</em> (GNFS) dengan kompleksitas sub-eksponensial <em>L<sub>N</sub></em>[1/3, (64/9)<sup>1/3</sup>]. Sebaliknya, algoritma serangan generik terbaik terhadap ECDLP pada kurva prima non-anomalous (<em>Pollard's rho</em> dan BSGS) tetap memiliki kompleksitas eksponensial penuh <em>O</em>(&radic;<em>n</em>) &approx; <em>O</em>(2<sup><em>b</em>/2</sup>). Tabel 12 memperlihatkan perbandingan ukuran kunci setara menurut <strong>NIST SP 800-57 Rev. 1 Part 1</strong>.
    </p>

    <div class="table-caption" data-toc-id="tbl_12">Tabel 12. Kesetaraan Kekuatan Kunci ECC vs RSA menurut NIST SP 800-57 Rev. 1</div>
    <table class="its-table">
      <thead>
        <tr>
          <th class="center">Kekuatan Simetris (bit)</th>
          <th class="center">Ukuran Kunci ECC (bit)</th>
          <th class="center">Ukuran Modulus RSA (bit)</th>
          <th class="center">Rasio Ukuran RSA : ECC</th>
          <th>Keterangan Standar</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="center mono">80</td><td class="center mono">160 – 223</td><td class="center mono">1.024</td><td class="center mono">6,4 : 1</td><td><em>Deprecated</em> (tidak lagi direkomendasikan)</td></tr>
        <tr><td class="center mono">112</td><td class="center mono">224 – 255</td><td class="center mono">2.048</td><td class="center mono">9,1 : 1</td><td>Minimum legacy; menuju transisi 128-bit</td></tr>
        <tr style="font-weight:700;background:#EBF5FC;"><td class="center mono">128</td><td class="center mono">256 (NIST P-256)</td><td class="center mono">3.072</td><td class="center mono">12,0 : 1</td><td>Standar utama EllipGuard &amp; komparasi benchmark</td></tr>
        <tr><td class="center mono">192</td><td class="center mono">384 (NIST P-384)</td><td class="center mono">7.680</td><td class="center mono">20,0 : 1</td><td>Keamanan jangka panjang / data sangat rahasia</td></tr>
        <tr><td class="center mono">256</td><td class="center mono">521 (NIST P-521)</td><td class="center mono">15.360</td><td class="center mono">29,5 : 1</td><td>RSA menjadi terlalu lambat secara praktis</td></tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_4_4">4.4 Analisis Keterbatasan Implementasi dan Risiko Timing Side-Channel</h2>
    <div class="callout warn">
      <div class="callout-title">Evaluasi Kritis Side-Channel (<code>app/crypto/ecc_core.py</code> Baris 7–11)</div>
      Implementasi <em>from-scratch</em> pada <code>app/crypto/ecc_core.py</code> menggunakan tipe <code>int</code> presisi arbitrer Python dan percabangan bersyarat <code>if bit == "1": result = result + addend</code> pada algoritma <em>Binary Double-and-Add</em>. Karakteristik ini menghasilkan variasi waktu eksekusi dan pola akses <em>CPU cache</em> yang berkorelasi dengan bit-bit kunci privat <em>d</em> (<em>timing &amp; cache side-channel leakage</em>).
    </div>
    <p>
      Sesuai praktik <em>honest security engineering</em>, EllipGuard secara eksplisit memisahkan peran kedua mesin: <code>ecc_core.py</code> diposisikan sebagai instrumen transparansi matematis, edukasi, dan audit silang, sedangkan seluruh operasi berisiko rahasia di lingkungan produksi diarahkan ke <strong><code>app/crypto/ecc_stdlib.py</code></strong> (OpenSSL 4.0.0 <code>SECP256R1</code>) yang menerapkan algoritma <em>constant-time</em> (seperti <em>Montgomery Ladder</em> / <em>windowed table masking</em>) di level C dan assembly. Selain itu, EllipGuard belum menerapkan <em>Double Ratchet</em> per-pesan dan skema <em>Post-Quantum Hybrid</em> (ML-KEM) yang menjadi rekomendasi pengembangan lanjutan pada Bab 6.
    </p>
  </section>

  <!-- ======================================================================
       BAB 5: HASIL PENGUJIAN OTOMATIS, INTEROPERABILITAS, DAN BENCHMARK
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_5">
    <h1 class="chapter-title">BAB 5: HASIL PENGUJIAN OTOMATIS, INTEROPERABILITAS, DAN BENCHMARK KINERJA</h1>

    <h2 class="section-title" data-toc-id="sec_5_1">5.1 Metodologi dan Lingkungan Pengujian Empiris</h2>
    <p>
      Seluruh pengujian fungsional, validasi aksioma matematika, interoperabilitas silang OpenSSL, verifikasi ketahanan serangan, dan benchmark kinerja dijalankan secara terotomasi dan dapat direproduksi penuh melalui perintah <code>py -m pytest -v</code> dan <code>py scripts/export_report_charts.py</code>. Spesifikasi lingkungan uji aktual meliputi:
    </p>
    <ul>
      <li><strong>Sistem Operasi &amp; Runtime:</strong> Windows 11 (x86_64) &bull; Python <code>3.12.10</code> &bull; <code>pytest 9.2.0</code>.</li>
      <li><strong>Pustaka Kriptografi Pembanding:</strong> <code>cryptography 48.0.0</code> dengan backend <code>OpenSSL 4.0.0 (14 Apr 2026)</code>.</li>
      <li><strong>Metodologi Pengukuran Benchmark:</strong> Pencacahan waktu resolusi tinggi <code>time.perf_counter()</code> untuk rata-rata operasi KeyGen, Key Exchange, Sign, dan Verify pada kesetaraan keamanan 128-bit (ECC NIST P-256 vs RSA-3072), serta pengukuran <em>throughput</em> AES-256-GCM pada payload biner acak 100 KB, 1 MB, dan 5 MB.</li>
    </ul>

    <h2 class="section-title" data-toc-id="sec_5_2">5.2 Hasil Pengujian Otomatis Unit, Interoperabilitas OpenSSL, dan Keamanan (14/14 PASS)</h2>
    <p>
      Eksekusi <code>py -m pytest -v</code> menyelesaikan seluruh <strong>14 kasus uji otomatis</strong> dalam <strong>13,51 detik</strong> dengan tingkat kelulusan <strong>100% (14 passed, 0 failed)</strong>. Rincian setiap kasus uji tercantum pada Tabel 13.
    </p>

    <div class="table-caption" data-toc-id="tbl_13">Tabel 13. Rincian Hasil 14 Kasus Uji Otomatis <code>pytest</code> EllipGuard (100% PASS)</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 5%;" class="center">No</th>
          <th style="width: 22%;">Suite Pengujian</th>
          <th style="width: 34%;">Nama Kasus Uji</th>
          <th style="width: 29%;">Aspek yang Diverifikasi</th>
          <th style="width: 10%;" class="center">Hasil</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="center">1</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_singular_curve_rejected</td><td>Penolakan kurva singular &Delta; &equiv; 0 (mod p)</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">2</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_off_curve_point_rejected</td><td>Penolakan koordinat di luar persamaan kurva</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">3</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_abelian_group_axioms_edu_97</td><td>Identitas O, invers, komutatif, asosiatif, n&middot;G = O</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">4</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_point_doubling_y_zero_returns_infinity</td><td>Kasus batas y=0 saat doubling menghasilkan O</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">5</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_p256_order_and_scalar_mul_trace</td><td>Orde NIST P-256 (n&middot;G = O) &amp; trace Double-and-Add</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">6</td><td class="mono">test_ecc_math.py</td><td class="mono" style="font-size:7.6pt;">test_mod_inv_zero_raises</td><td>Penolakan invers modular 0 (ZeroDivisionError)</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">7</td><td class="mono">test_interop.py</td><td class="mono" style="font-size:7.6pt;">test_ecdh_cross_verification_scratch_vs_openssl</td><td>Shared secret 32B <code>ecc_core</code> == OpenSSL 100%</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">8</td><td class="mono">test_interop.py</td><td class="mono" style="font-size:7.6pt;">test_ecdsa_scratch_signed_verified_by_openssl</td><td>Tanda tangan RFC 6979 <code>ecc_core</code> diverifikasi OpenSSL</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">9</td><td class="mono">test_interop.py</td><td class="mono" style="font-size:7.6pt;">test_ecdsa_openssl_signed_verified_by_scratch</td><td>Tanda tangan OpenSSL diverifikasi oleh <code>ecc_core</code></td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">10</td><td class="mono">test_interop.py</td><td class="mono" style="font-size:7.6pt;">test_der_signature_roundtrip</td><td>Serialisasi &amp; deserialisasi ASN.1 DER (r, s)</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">11</td><td class="mono">test_security.py</td><td class="mono" style="font-size:7.6pt;">test_all_six_attack_simulations_pass</td><td>Seluruh 6 simulasi Attack Lab bekerja akurat</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">12</td><td class="mono">test_security.py</td><td class="mono" style="font-size:7.6pt;">test_perfect_forward_secrecy_sec08</td><td>Kunci sesi S<sub>1</sub> &ne; S<sub>2</sub> &amp; ciphertext sesi tak tertukar</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">13</td><td class="mono">test_security.py</td><td class="mono" style="font-size:7.6pt;">test_mitm_handshake_raises_in_protocol_manager</td><td>Handshake MITM diblokir oleh ProtocolManager</td><td class="center"><span class="badge pass">PASS</span></td></tr>
        <tr><td class="center">14</td><td class="mono">test_security.py</td><td class="mono" style="font-size:7.6pt;">test_fastapi_end_to_end_endpoints</td><td>Uji E2E seluruh REST endpoint chat, file, &amp; attack</td><td class="center"><span class="badge pass">PASS</span></td></tr>
      </tbody>
    </table>

    <h2 class="section-title" data-toc-id="sec_5_3">5.3 Hasil Benchmark Kinerja: ECC NIST P-256 vs RSA-3072 &amp; AES-256-GCM</h2>
    <p>
      Pengukuran empiris dari <code>outputs/ellipguard_benchmark.csv</code> dirangkum pada Tabel 14 dan Tabel 15 serta divisualisasikan pada Gambar 7. Hasil ini mengonfirmasi secara kuantitatif mengapa ECC menjadi fondasi standar komunikasi modern dan perangkat IoT/mobile berdaya terbatas.
    </p>

    <div class="table-caption" data-toc-id="tbl_14">Tabel 14. Hasil Benchmark Empiris ECC NIST P-256 vs RSA-3072 (Tingkat Keamanan Setara 128-bit)</div>
    <table class="its-table">
      <thead>
        <tr>
          <th>Kategori &amp; Metrik</th>
          <th class="num">ECC P-256 (Stdlib)</th>
          <th class="num">ECC P-256 (From-Scratch)</th>
          <th class="num">RSA-3072 (Stdlib)</th>
          <th class="num">Keunggulan ECC Stdlib</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>Latensi KeyGen (Mean)</strong></td><td class="num"><strong>0,061 ms</strong></td><td class="num">15,430 ms</td><td class="num">166,510 ms</td><td class="num" style="color:#0B746A;font-weight:700;">2.730&times; lebih cepat</td></tr>
        <tr><td><strong>Latensi Key Exchange (ECDH vs OAEP)</strong></td><td class="num"><strong>0,129 ms</strong></td><td class="num">14,190 ms</td><td class="num">1,405 ms</td><td class="num" style="color:#0B746A;font-weight:700;">10,9&times; lebih cepat</td></tr>
        <tr><td><strong>Latensi Digital Signature (Sign)</strong></td><td class="num"><strong>0,077 ms</strong></td><td class="num">13,611 ms</td><td class="num">1,273 ms</td><td class="num" style="color:#0B746A;font-weight:700;">16,5&times; lebih cepat</td></tr>
        <tr><td><strong>Latensi Signature Verification (Verify)</strong></td><td class="num">0,101 ms</td><td class="num">18,542 ms</td><td class="num"><strong>0,037 ms</strong></td><td class="num" style="color:#233F7C;">RSA 2,7&times; cepat (e=65537)</td></tr>
        <tr><td><strong>Ukuran Public Key (DER / SPKI)</strong></td><td class="num"><strong>91 B</strong></td><td class="num">91 B</td><td class="num">422 B</td><td class="num" style="color:#0B746A;font-weight:700;">4,6&times; lebih ringkas</td></tr>
        <tr><td><strong>Ukuran Private Key (DER / PKCS#8)</strong></td><td class="num"><strong>138 B</strong></td><td class="num">138 B</td><td class="num">1.793 B</td><td class="num" style="color:#0B746A;font-weight:700;">13,0&times; lebih ringkas</td></tr>
        <tr><td><strong>Ukuran Digital Signature</strong></td><td class="num"><strong>64 B</strong></td><td class="num">64 B</td><td class="num">384 B</td><td class="num" style="color:#0B746A;font-weight:700;">6,0&times; lebih ringkas</td></tr>
      </tbody>
    </table>

    <figure class="report-fig" data-toc-id="fig_7">
      <img src="${FIG_BENCH_URI}" alt="Grafik Benchmark ECC NIST P-256 vs RSA-3072" />
      <figcaption>Gambar 7. Perbandingan Empiris Latensi Operasi (Skala Logaritmik) dan Ukuran Artefak Kunci/Tanda Tangan ECC NIST P-256 vs RSA-3072 pada Tingkat Keamanan 128-bit (<code>outputs/ellipguard_benchmark_its2026.png</code>, 300 DPI).</figcaption>
    </figure>

    <p>
      Tiga temuan penting terungkap dari Tabel 14 dan Gambar 7: <strong>Pertama</strong>, pembangkitan kunci (<em>KeyGen</em>) ECC P-256 hanya <strong>0,061 ms</strong> dibandingkan <strong>166,51 ms</strong> pada RSA-3072 (<strong>2.730&times; lebih cepat</strong>) karena ECC cukup membangkitkan skalar acak 256-bit dan satu perkalian titik, sedangkan RSA harus mencari dua bilangan prima besar 1536-bit lewat uji primalitas Miller-Rabin. Inilah alasan <em>ephemeral key generation</em> untuk PFS sangat efisien pada ECDHE. <strong>Kedua</strong>, pada sisi verifikasi, RSA-3072 sedikit lebih cepat (0,037 ms vs 0,101 ms) karena eksponen publik kecil <em>e</em> = 65537 hanya memerlukan 17 kuadrat modular, sedangkan ECDSA memerlukan dua perkalian skalar titik. <strong>Ketiga</strong>, mesin <em>from-scratch</em> Python tetap menyelesaikan operasi NIST P-256 dalam kisaran 13,6–18,5 ms (sangat responsif untuk demo interaktif), namun mesin OpenSSL C/assembly 100–250&times; lebih cepat sekaligus tahan <em>timing side-channel</em>.
    </p>

    <div class="table-caption" data-toc-id="tbl_15">Tabel 15. Hasil Pengukuran Throughput Enkripsi &amp; Dekripsi AES-256-GCM pada Payload Biner</div>
    <table class="its-table">
      <thead>
        <tr>
          <th>Ukuran Payload</th>
          <th class="num">Waktu Enkripsi (ms)</th>
          <th class="num">Waktu Dekripsi (ms)</th>
          <th class="num">Throughput Enkripsi (MB/s)</th>
          <th class="num">Throughput Dekripsi (MB/s)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>100 KB</strong></td><td class="num">0,26</td><td class="num">0,07</td><td class="num">376,9 MB/s</td><td class="num">1.350,7 MB/s</td></tr>
        <tr><td><strong>1 MB</strong></td><td class="num">0,65</td><td class="num">0,50</td><td class="num">1.528,4 MB/s</td><td class="num">2.007,2 MB/s</td></tr>
        <tr><td><strong>5 MB</strong></td><td class="num">2,63</td><td class="num">1,77</td><td class="num"><strong>1.904,7 MB/s</strong></td><td class="num"><strong>2.823,9 MB/s</strong></td></tr>
      </tbody>
    </table>
    <p>
      Dengan <em>throughput</em> enkripsi mencapai <strong>1,90 GB/s</strong> dan dekripsi <strong>2,82 GB/s</strong> pada berkas 5 MB (berkat akselerasi perangkat keras AES-NI pada OpenSSL), arsitektur <em>Hybrid ECC + AES-256-GCM</em> EllipGuard mampu mengenkripsi dan mentransfer berkas batas maksimum 10 MB dalam hitungan milidetik tanpa menjadi hambatan performa.
    </p>

    <h2 class="section-title" data-toc-id="sec_5_4">5.4 Ringkasan Artefak Video Demo, Bedah Kode, dan Verifikasi End-to-End</h2>
    <p>
      Sesuai ketentuan pengumpulan mata kuliah Kriptografi tanpa presentasi tatap muka di kelas, seluruh demonstrasi aplikasi dan penjelasan detail implementasi kode didokumentasikan melalui dua video HD (<code>1920&times;1080</code>, <code>30 fps</code>) berdurasi di bawah batas maksimal 5 menit yang dibawakan bergantian oleh ketiga anggota kelompok (Tabel 16).
    </p>

    <div class="table-caption" data-toc-id="tbl_16">Tabel 16. Ringkasan Artefak Video Presentasi dan Verifikasi Teknis</div>
    <table class="its-table">
      <thead>
        <tr>
          <th style="width: 28%;">Artefak Video</th>
          <th style="width: 13%;" class="center">Durasi</th>
          <th style="width: 18%;">Spesifikasi Teknis</th>
          <th>Cakupan Materi &amp; Pembicara</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="mono" style="font-size:7.7pt;">EllipGuard_Demo_Video.mp4</td>
          <td class="center mono"><strong>04:51.50</strong></td>
          <td class="mono" style="font-size:7.6pt;">1920&times;1080, 30fps<br/>H.264 + AAC 48kHz<br/>44,02 MB</td>
          <td>Demo langsung seluruh fitur web EllipGuard: Live Inspector Edu-97, pytest interop, Authenticated ECDHE, Chat &amp; File E2EE, Mallory Tamper/Replay, Attack Lab 6 skenario, dan Benchmark (Rayhan &rarr; Paundra &rarr; Binar).</td>
        </tr>
        <tr>
          <td class="mono" style="font-size:7.7pt;">EllipGuard_Code_Walkthrough_Video.mp4</td>
          <td class="center mono"><strong>04:52.63</strong></td>
          <td class="mono" style="font-size:7.6pt;">1920&times;1080, 30fps<br/>H.264 + AAC 48kHz<br/>36,04 MB</td>
          <td>Bedah baris demi baris 7 file kode inti (<code>ecc_core.py</code>, <code>test_interop.py</code>, <code>protocol.py</code>, <code>ecc_stdlib.py</code>, <code>main.py</code>, <code>attacks.py</code>, <code>benchmark.py</code>) disertai <strong>kamera wajah pembicara aktif</strong> beserta <strong>Nama Lengkap &amp; NRP</strong>.</td>
        </tr>
      </tbody>
    </table>
  </section>

  <!-- ======================================================================
       BAB 6: PENUTUP
       ====================================================================== -->
  <section class="page-break" data-toc-id="bab_6">
    <h1 class="chapter-title">BAB 6: PENUTUP</h1>

    <h2 class="section-title" data-toc-id="sec_6_1">6.1 Kesimpulan</h2>
    <p>
      Berdasarkan perancangan, implementasi, pengujian otomatis, analisis keamanan, dan pengukuran benchmark kinerja yang telah dilaksanakan, Kelompok 1 menyimpulkan hal-hal berikut:
    </p>
    <ol>
      <li><strong>Ketepatan Implementasi Matematis &amp; Interoperabilitas 100%:</strong> Mesin ECC <em>from-scratch</em> (<code>app/crypto/ecc_core.py</code>) yang mengimplementasikan aritmetika GF(<em>p</em>), hukum grup Weierstrass, <em>Binary Double-and-Add</em>, validasi keanggotaan titik, ECDH, dan ECDSA deterministik RFC 6979 terbukti menghasilkan kunci, <em>shared secret</em> 32-byte, dan tanda tangan ASN.1 DER yang <strong>100% interoperabel secara bit-demi-bit</strong> dengan OpenSSL 4.0.0 melalui 14/14 kasus uji <code>pytest</code> yang seluruhnya lulus.</li>
      <li><strong>Ketangguhan Protokol E2EE Berlapis:</strong> Integrasi <strong>Authenticated ECDHE (PFS) + HKDF-SHA256 + AES-256-GCM + AAD Kanonikal + ECDSA + Monotonic <code>seq_no</code></strong> pada <code>app/crypto/protocol.py</code> secara efektif memblokir seluruh vektor serangan pada model Dolev-Yao — termasuk MITM, <em>bit-flip tampering</em>, <em>replay attack</em>, <em>invalid-curve/infinity injection</em>, dan <em>ECDSA nonce reuse</em> — sebagaimana dibuktikan melalui 6 skenario <em>Attack Simulation Lab</em>.</li>
      <li><strong>Keunggulan Kuantitatif ECC NIST P-256 atas RSA-3072:</strong> Pada kesetaraan keamanan 128-bit, ECC P-256 (stdlib) unggul <strong>2.730&times; lebih cepat pada KeyGen</strong> (0,061 ms vs 166,51 ms), <strong>10,9&times; lebih cepat pada Key Exchange</strong>, <strong>16,5&times; lebih cepat pada Sign</strong>, serta menghasilkan kunci publik <strong>4,6&times; lebih ringkas</strong> (91 B vs 422 B) dan tanda tangan <strong>6,0&times; lebih ringkas</strong> (64 B vs 384 B). Kombinasinya dengan AES-256-GCM mencapai <em>throughput</em> hingga <strong>2,82 GB/s</strong>.</li>
      <li><strong>Kesadaran Kritis Keamanan Implementasi:</strong> Evaluasi <em>side-channel</em> menegaskan bahwa implementasi <em>big-integer</em> Python berguna untuk transparansi dan audit matematis, namun sistem produksi wajib mengeksekusi operasi rahasia di atas backend <em>constant-time</em> teraudit (<code>app/crypto/ecc_stdlib.py</code> / OpenSSL).</li>
    </ol>

    <h2 class="section-title" data-toc-id="sec_6_2">6.2 Saran Pengembangan Lanjutan</h2>
    <p>Untuk meningkatkan kematangan EllipGuard menuju skala produksi enterprise di masa mendatang, beberapa pengembangan lanjutan yang direkomendasikan antara lain:</p>
    <ol>
      <li><strong>Mekanisme Double Ratchet (Signal Protocol):</strong> Menambahkan rotasi kunci simetris dan DH <em>ratchet</em> per-pesan agar sistem tidak hanya memiliki <em>Forward Secrecy</em>, tetapi juga <em>Post-Compromise Security</em> (pemulihan otomatis jika state sesi sempat bocor).</li>
      <li><strong>Kriptografi Hibrida Pasca-Kuantum (Post-Quantum Hybrid):</strong> Mengombinasikan ECDHE NIST P-256/X25519 dengan algoritma KEM berbasis kisi standar NIST FIPS 203 (<strong>ML-KEM-768 / Kyber</strong>) guna memitigasi ancaman jangka panjang <em>Harvest Now, Decrypt Later</em> dari komputer kuantum (algoritma Shor).</li>
      <li><strong>Penyimpanan Kunci Berbasis Perangkat Keras &amp; WebCrypto:</strong> Memindahkan penyimpanan kunci privat identitas ke <em>Hardware Security Module</em> (HSM) atau <em>WebAuthn / WebCrypto non-extractable keys</em> di sisi browser agar kunci privat tidak pernah meninggalkan perangkat klien.</li>
    </ol>
  </section>

  <!-- ======================================================================
       DAFTAR PUSTAKA
       ====================================================================== -->
  <section class="page-break" data-toc-id="sec_pustaka">
    <h1 class="chapter-title">DAFTAR PUSTAKA</h1>

    <div class="ref-item">Barker, E. (2020). <em>Recommendation for Key Management, Part 1: General (NIST Special Publication 800-57 Part 1 Revision 5)</em>. National Institute of Standards and Technology (NIST), U.S. Department of Commerce.</div>
    <div class="ref-item">Brown, D. R. L. (2010). <em>SEC 2: Recommended Elliptic Curve Domain Parameters (Version 2.0)</em>. Standards for Efficient Cryptography Group (SECG), Certicom Research.</div>
    <div class="ref-item">Certicom Research. (2009). <em>SEC 1: Elliptic Curve Cryptography (Version 2.0)</em>. Standards for Efficient Cryptography Group (SECG).</div>
    <div class="ref-item">Dolev, D., &amp; Yao, A. C. (1983). On the security of public key protocols. <em>IEEE Transactions on Information Theory</em>, 29(2), 198–208.</div>
    <div class="ref-item">Dworkin, M. (2007). <em>Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC (NIST Special Publication 800-38D)</em>. National Institute of Standards and Technology (NIST).</div>
    <div class="ref-item">Hankerson, D., Menezes, A., &amp; Vanstone, S. (2004). <em>Guide to Elliptic Curve Cryptography</em>. New York: Springer-Verlag.</div>
    <div class="ref-item">Institut Teknologi Sepuluh Nopember. (2026). <em>Materi Perkuliahan Kriptografi Week 14: Elliptic Curve Cryptography (ECC Part 1 &amp; Part 2)</em>. Surabaya: Departemen Teknologi Informasi, Fakultas Teknologi Elektro dan Informatika Cerdas, ITS.</div>
    <div class="ref-item">Katz, J., &amp; Lindell, Y. (2020). <em>Introduction to Modern Cryptography</em> (3rd ed.). Boca Raton: Chapman and Hall/CRC.</div>
    <div class="ref-item">Koblitz, N. (1987). Elliptic curve cryptosystems. <em>Mathematics of Computation</em>, 48(177), 203–209.</div>
    <div class="ref-item">Krawczyk, H., &amp; Eronen, P. (2010). <em>HMAC-based Extract-and-Expand Key Derivation Function (HKDF) — RFC 5869</em>. Internet Engineering Task Force (IETF).</div>
    <div class="ref-item">Miller, V. S. (1986). Use of elliptic curves in cryptography. Dalam <em>Advances in Cryptology — CRYPTO '85 Proceedings</em> (hlm. 417–426). Springer-Verlag.</div>
    <div class="ref-item">National Institute of Standards and Technology. (2023). <em>Digital Signature Standard (DSS) — FIPS PUB 186-5</em>. U.S. Department of Commerce.</div>
    <div class="ref-item">Pornin, T. (2013). <em>Deterministic Usage of the Digital Signature Algorithm (DSA) and Elliptic Curve Digital Signature Algorithm (ECDSA) — RFC 6979</em>. Internet Engineering Task Force (IETF).</div>
    <div class="ref-item">Python Cryptographic Authority (PyCA). (2026). <em>cryptography 48.0.0 Documentation — Elliptic Curve Cryptography &amp; AEAD Primitives</em>. Diakses dari https://cryptography.io/en/latest/</div>
  </section>

  <!-- ======================================================================
       LAMPIRAN 1: STRUKTUR REPOSITORY & KATALOG ENDPOINT API
       ====================================================================== -->
  <section class="page-break" data-toc-id="lamp_1">
    <h1 class="chapter-title">LAMPIRAN 1: STRUKTUR REPOSITORY &amp; KATALOG ENDPOINT API ELLIPGUARD</h1>

    <p>
      Seluruh kode sumber, skrip pengujian, dokumentasi, dan proyek HyperFrames tersedia secara terbuka pada repository GitHub: <code>https://github.com/knownasrayy/Final-Project-Kriptografi</code> (branch <code>main</code>).
    </p>

    <pre class="code-block" style="font-size:7.1pt;line-height:1.32;padding:7px 10px;margin:5px 0 8px 0;">Final-Project-Kriptografi/
├── app/
│   ├── crypto/
│   │   ├── ecc_core.py       # Aritmetika GF(p), Point, Double-and-Add, RFC 6979, DER, NIST P-256 &amp; Edu-97
│   │   ├── ecc_stdlib.py     # Wrapper OpenSSL SECP256R1, HKDF-SHA256, AES-256-GCM
│   │   ├── protocol.py       # Authenticated ECDHE (PFS), Canonical AAD, Verifikasi 4 Lapis, Anti-Replay
│   │   ├── attacks.py        # 6 Skenario Interactive Attack Simulation Lab + BSGS ECDLP
│   │   └── benchmark.py      # Benchmark ECC P-256 (stdlib &amp; scratch) vs RSA-3072 + AES-GCM Throughput
│   ├── server/
│   │   ├── main.py           # Server FastAPI (13 endpoint REST + /ws/network)
│   │   └── ws_manager.py     # WebSocket ConnectionManager untuk relay real-time
│   └── static/
│       ├── index.html, app.js, styles.css  # UI 3-Kolom ITS 2026 + Live Inspector Canvas + Chart.js
│       └── assets/logo-ti-its.png          # Logo Resmi Departemen Teknologi Informasi ITS
├── tests/
│   ├── test_ecc_math.py      # 6 uji aksioma grup Abelian &amp; validasi kurva
│   ├── test_interop.py       # 4 uji cross-verification from_scratch vs OpenSSL
│   └── test_security.py      # 4 uji 6 Attack Lab, PFS, MITM, &amp; FastAPI E2E
├── scripts/                  # Skrip ekspor grafik 300 DPI, PDF naskah/laporan, &amp; pipeline video HyperFrames
├── docs/                     # Naskah video (MD &amp; PDF) serta Laporan Final Project PDF
├── video-demo-project/       # Komposisi HyperFrames Video 1 (Demo Aplikasi 04:51.50)
├── video-code-project/       # Komposisi HyperFrames Video 2 (Bedah Kode + Facecam Aktif 04:52.63)
├── PRD.md, README.md, requirements.txt</pre>

    <div class="table-caption" data-toc-id="tbl_17">Tabel 17. Katalog Endpoint REST API dan WebSocket FastAPI (<code>app/server/main.py</code>)</div>
    <table class="its-table compact">
      <thead>
        <tr>
          <th style="width: 10%;" class="center">Metode</th>
          <th style="width: 32%;">Endpoint Path</th>
          <th>Fungsi &amp; Respon Kriptografi</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="center mono">GET</td><td class="mono">/api/state</td><td>Mengembalikan status identitas Alice/Bob, sesi ECDHE aktif, mode engine, dan counter <code>seq_no</code>.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/keys/generate</td><td>Membangkitkan pasangan kunci identitas jangka panjang ECDSA baru untuk Alice &amp; Bob.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/handshake/run</td><td>Menjalankan Authenticated ECDHE (opsi <code>engine</code>, <code>mallory_mitm</code>, <code>require_ecdsa_auth</code>) + HKDF.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/chat/send</td><td>Mengenkripsi &amp; menandatangani pesan chat (opsi <code>tamper_bit</code> Mallory) dan menyiarkan via WebSocket.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/chat/replay</td><td>Mengirim ulang amplop terakhir yang tertangkap di jaringan untuk menguji blokir <em>Replay Attack</em>.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/file/send</td><td>Mengenkripsi berkas biner &le;10 MB dengan AES-256-GCM + SHA-256 dalam AAD &amp; tanda tangan ECDSA.</td></tr>
        <tr><td class="center mono">GET</td><td class="mono">/api/inspector/curve-edu97</td><td>Mengembalikan seluruh 100 titik valid kurva Edu-97 dan jejak langkah <code>scalar_mul(k, G, trace=True)</code>.</td></tr>
        <tr><td class="center mono">POST</td><td class="mono">/api/attacks/run/{attack_id}</td><td>Menjalankan salah satu dari 6 skenario serangan (<code>mitm</code>, <code>tamper</code>, <code>replay</code>, <code>invalid_point</code>, <code>nonce_reuse</code>, <code>bsgs</code>).</td></tr>
        <tr><td class="center mono">GET</td><td class="mono">/api/benchmark/run</td><td>Menjalankan benchmark empiris ECC P-256 vs RSA-3072 dan mengembalikan metrik JSON lengkap.</td></tr>
        <tr><td class="center mono">WS</td><td class="mono">/ws/network</td><td>Saluran WebSocket <em>real-time</em> yang mengalirkan log amplop jaringan dan alert serangan ke panel tengah.</td></tr>
      </tbody>
    </table>
  </section>

  <!-- ======================================================================
       LAMPIRAN 2: CUPLIKAN KODE INTI TERVERIFIKASI
       ====================================================================== -->
  <section class="page-break" data-toc-id="lamp_2">
    <h1 class="chapter-title">LAMPIRAN 2: CUPLIKAN KODE INTI TERVERIFIKASI</h1>

    <h3 class="sub-title">L2.1 Hukum Grup Kurva Eliptik &amp; Validasi Titik (<code>app/crypto/ecc_core.py</code>)</h3>
    <pre class="code-block"># app/crypto/ecc_core.py — Point Addition &amp; Point Doubling atas GF(p)
if self.x == other.x:
    if (self.y + other.y) % p == 0:
        return Point.infinity(self.curve)          # P + (-P) = O
    if self.y == 0:
        return Point.infinity(self.curve)          # Garis singgung vertikal
    numerator = (3 * self.x * self.x + self.curve.a) % p
    denominator = (2 * self.y) % p
    lam = (numerator * mod_inv(denominator, p)) % p
else:
    numerator = (other.y - self.y) % p
    denominator = (other.x - self.x) % p
    lam = (numerator * mod_inv(denominator, p)) % p

xr = (lam * lam - self.x - other.x) % p
yr = (lam * (self.x - xr) - self.y) % p
return Point(curve=self.curve, x=xr, y=yr)</pre>

    <h3 class="sub-title">L2.2 Verifikasi Penerima 4 Lapis &amp; Anti-Replay (<code>app/crypto/protocol.py</code>)</h3>
    <pre class="code-block"># app/crypto/protocol.py — verify_and_decrypt_envelope() L353-L396
if envelope["session_id"] != self.session.session_id:
    raise TamperDetectedError("Session ID paket tidak cocok dengan sesi aktif.")

seq_no = int(envelope["seq_no"])
last_seen = self.session.last_seq_by_sender.get(sender_id, 0)
if seq_no &lt;= last_seen:
    raise ReplayDetectedError(f"Replay Attack terdeteksi! seq_no={seq_no} sudah diproses.")

expected_aad = _canonical_aad(
    version=envelope["version"], msg_type=envelope["type"],
    session_id=envelope["session_id"], sender_id=sender_id,
    receiver_id=envelope["receiver_id"], seq_no=seq_no,
    timestamp=int(envelope["timestamp"]), extra=envelope.get("aad_extra"),
)
sig_ok = self._verify(self.engine, sender_pub, expected_aad + nonce + ciphertext, (r, s))
if not sig_ok:
    raise TamperDetectedError("Tanda tangan ECDSA tidak valid! Paket telah diubah di jaringan.")

plaintext = aes_gcm_decrypt(self.session.aes_key, nonce, ciphertext, expected_aad)
self.session.last_seq_by_sender[sender_id] = seq_no</pre>

    <h3 class="sub-title">L2.3 Pemulihan Kunci Privat ECDSA Nonce Reuse vs RFC 6979 (<code>app/crypto/attacks.py</code>)</h3>
    <pre class="code-block"># app/crypto/attacks.py — sim_ecdsa_nonce_reuse() L198-L214
r1, s1 = ecdsa_sign(NIST_P256, d_orig, msg1, deterministic=False, fixed_k=reused_k)
r2, s2 = ecdsa_sign(NIST_P256, d_orig, msg2, deterministic=False, fixed_k=reused_k)

# Pemulihan aljabar kunci privat d saat nonce k terpakai ulang:
k_recovered = ((z1 - z2) * mod_inv((s1 - s2) % n, n)) % n
d_recovered = (mod_inv(r1, n) * ((s1 * k_recovered - z1) % n)) % n
key_compromised = (d_recovered == d_orig)          # True (100% kunci privat pulih!)

# Mitigasi EllipGuard — RFC 6979 menghasilkan nonce k &amp; koordinat r unik per pesan:
r_safe1, s_safe1 = ecdsa_sign(NIST_P256, d_orig, msg1, deterministic=True)
r_safe2, s_safe2 = ecdsa_sign(NIST_P256, d_orig, msg2, deterministic=True)
assert r_safe1 != r_safe2</pre>
  </section>

</body>
</html>`;

// ─────────────────────────────────────────────────────────────────────────────
// 4. RUNNING HEADER & FOOTER TEMPLATES (Clean #FFFFFF ITS 2026 Header + Navy Footer)
// ─────────────────────────────────────────────────────────────────────────────
const headerTemplate = `
<style>*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important;box-sizing:border-box;}</style>
<div style="width:100%;font-family:'Work Sans',Arial,sans-serif;margin:0;padding:0 16mm;">
  <div style="height:3.2px;width:100%;background:linear-gradient(90deg,#233F7C 0%,#233F7C 72%,#FDBB16 72%,#FDBB16 100%);margin-bottom:5px;border-radius:1px;"></div>
  <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:5px;border-bottom:1.2px solid #CBD7E8;background:#FFFFFF;">
    <div style="font-size:8pt;line-height:1.3;color:#233F7C;font-weight:700;">
      LAPORAN FINAL PROJECT KRIPTOGRAFI &mdash; ELLIPGUARD<br/>
      <span style="font-weight:500;color:#475569;font-family:'JetBrains Mono',monospace;font-size:7.2pt;">ITS-FTEIC/DTI/KRIPTO/2026/K01-001 &bull; Kelompok 1 (TI FTEIC ITS)</span>
    </div>
    <img src="${LOGO_URI}" style="height:30px;width:auto;object-fit:contain;" />
  </div>
</div>`;

const footerTemplate = `
<style>*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important;box-sizing:border-box;}</style>
<div style="width:100%;font-family:'Work Sans',Arial,sans-serif;margin:0;padding:0 16mm;">
  <div style="display:flex;justify-content:space-between;align-items:center;background-color:#233F7C;color:#FFFFFF;padding:5px 12px;border-radius:4px;font-size:7.8pt;height:24px;">
    <div style="color:#FFFFFF;"><strong style="color:#FFFFFF;">Kelompok 1</strong> (5027241102 &bull; 5027241008 &bull; 5027241101) &nbsp;|&nbsp; Departemen Teknologi Informasi FTEIC ITS</div>
    <div style="width:105px;">&nbsp;</div>
  </div>
</div>`;

async function renderPdf() {
  const browser = await chromium.launch({ headless: true });
  try {
    // 1. Render Cover Page (1 full-bleed page)
    const coverPage = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await coverPage.setContent(coverHtml, { waitUntil: "networkidle" });
    await coverPage.evaluate(() => document.fonts.ready);
    await coverPage.pdf({
      path: COVER_OUT,
      format: "A4",
      printBackground: true,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    });
    await coverPage.close();

    // 2. Render Body Pages (with running ITS 2026 header & footer)
    const bodyPage = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await bodyPage.setContent(bodyHtml, { waitUntil: "networkidle" });
    await bodyPage.evaluate(() => document.fonts.ready);
    await bodyPage.pdf({
      path: BODY_OUT,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate,
      footerTemplate,
      margin: { top: "22mm", right: "16mm", bottom: "18mm", left: "16mm" },
    });
    await bodyPage.close();
    console.log("Rendered cover & body PDFs successfully.");
  } finally {
    await browser.close();
  }
}

renderPdf().catch((err) => {
  console.error(err);
  process.exit(1);
});
