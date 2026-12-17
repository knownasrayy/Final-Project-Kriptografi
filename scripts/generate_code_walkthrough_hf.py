"""Generate the complete ITS 2026 HyperFrames Code-Walkthrough video project
from video-code-project/analysis/code_timeline.json and real verbatim EllipGuard source files.

Features:
- Real verbatim Python source code rendered with clean ITS-harmonized syntax highlighting.
- Animated line-spotlight + smooth scroll synced to every spoken cue.
- Active-speaker-only facecam (<video data-has-audio="true">) positioned cleanly in the
  right institutional sidebar alongside official Nama Lengkap + NRP badge.
- Strict compliance with .agents/rules/its-brand-guideline.md and HyperFrames contract.
"""

from __future__ import annotations

import html
import json
import keyword
import math
import re
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PROJ_DIR = ROOT_DIR / "video-code-project"
COMP_DIR = PROJ_DIR / "compositions"
COMP_DIR.mkdir(parents=True, exist_ok=True)

SPEAKERS = {
    "rayhan": {
        "name": "Rayhan Agnan Kusuma",
        "nrp": "5027241102",
        "role": "Pembicara 1 • ECC Core & Interop",
        "accent": "#127BBE",
        "chapter": "01 / ECC Core & Cross-Verification",
    },
    "paundra": {
        "name": "Paundra Pujo Darmawan",
        "nrp": "5027241008",
        "role": "Pembicara 2 • Protokol E2EE & HKDF",
        "accent": "#233F7C",
        "chapter": "02 / Authenticated ECDHE & AEAD",
    },
    "binar": {
        "name": "Binar Najmuddin Mahya",
        "nrp": "5027241101",
        "role": "Pembicara 3 • Attack Lab & Benchmark",
        "accent": "#12B0A2",
        "chapter": "03 / Attack Lab, Benchmark & OpenSSL",
    },
}

PY_KEYWORDS = set(keyword.kwlist) | {"self", "cls", "True", "False", "None"}
TOKEN_RE = re.compile(
    r"(?P<comment>#.*$)"
    r"|(?P<string>b?\"\"\"[\s\S]*?\"\"\"|b?'''[\s\S]*?'''|b?\"(?:\\.|[^\"\\])*\"|b?'(?:\\.|[^'\\])*')"
    r"|(?P<decorator>@[A-Za-z_][A-Za-z0-9_.]*)"
    r"|(?P<number>\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?\b)"
    r"|(?P<ident>\b[A-Za-z_][A-Za-z0-9_]*\b)"
)


def highlight_python_line(raw_line: str) -> str:
    """Apply clean, deterministic ITS-harmonized Python syntax highlighting."""
    out: list[str] = []
    pos = 0
    for m in TOKEN_RE.finditer(raw_line):
        if m.start() > pos:
            out.append(html.escape(raw_line[pos : m.start()]))
        kind = m.lastgroup
        tok = html.escape(m.group(0))
        if kind == "comment":
            out.append(f'<span class="tok-cmt">{tok}</span>')
        elif kind == "string":
            out.append(f'<span class="tok-str">{tok}</span>')
        elif kind == "decorator":
            out.append(f'<span class="tok-dec">{tok}</span>')
        elif kind == "number":
            out.append(f'<span class="tok-num">{tok}</span>')
        elif kind == "ident":
            if m.group(0) in PY_KEYWORDS:
                out.append(f'<span class="tok-kw">{tok}</span>')
            elif m.start() >= 4 and raw_line[m.start() - 4 : m.start()] == "def ":
                out.append(f'<span class="tok-fn">{tok}</span>')
            elif m.start() >= 6 and raw_line[m.start() - 6 : m.start()] == "class ":
                out.append(f'<span class="tok-fn">{tok}</span>')
            elif m.group(0)[0].isupper() and any(c.islower() for c in m.group(0)):
                out.append(f'<span class="tok-cls">{tok}</span>')
            else:
                out.append(tok)
        pos = m.end()
    if pos < len(raw_line):
        out.append(html.escape(raw_line[pos:]))
    return "".join(out) or "&nbsp;"


def load_code_window(rel_path: str, start_line: int, end_line: int) -> list[tuple[int, str]]:
    lines = (ROOT_DIR / rel_path).read_text(encoding="utf-8").splitlines()
    s = max(1, start_line)
    e = min(len(lines), end_line)
    return [(ln, lines[ln - 1]) for ln in range(s, e + 1)]


# Detailed visual cue steps for each of the 14 editorial clips
# Each beat: { rel_t (fraction 0..1 of clip duration), hl_start, hl_end, scroll_line, heading, bullets }
SCENE_SPECS = {
    "r1_intro_arch": {
        "view_start": 500,
        "view_end": 534,
        "badge": "app/crypto/ecc_core.py • L505–L514",
        "formula_title": "Arsitektur Modular EllipGuard (Kelompok 1)",
        "formula_eq": "y² ≡ x³ + ax + b (mod p) — NIST P-256",
        "bullets": [
            "app/crypto/ecc_core.py — Mesin ECC GF(p) Python murni",
            "app/crypto/ecc_stdlib.py — Wrapper OpenSSL & HKDF-SHA256",
            "app/crypto/protocol.py — Authenticated ECDHE + AES-256-GCM",
            "app/server/main.py — REST API & WebSocket /ws/network",
        ],
        "steps": [
            (0.00, 505, 514, 504),
            (0.60, 505, 526, 504),
        ],
    },
    "r2_point_scalar": {
        "view_start": 143,
        "view_end": 284,
        "badge": "app/crypto/ecc_core.py • L143–L283",
        "formula_title": "Hukum Grup Kurva Eliptik & Double-and-Add",
        "formula_eq": "Doubling: λ = (3x²+a)(2y)⁻¹ | Q = kG (MSB→LSB)",
        "bullets": [
            "L148–L159: Penanganan titik tak hingga O & invers titik",
            "L160–L167: Point Doubling (P == Q) & Point Addition (P != Q)",
            "L231–L283: scalar_mul() biner Double-and-Add O(log k)",
            "L253–L281: trace=True merekam langkah kurva Edu-97",
        ],
        "steps": [
            (0.00, 143, 171, 143),
            (0.54, 231, 283, 231),
        ],
    },
    "r3_rfc6979_ecdsa": {
        "view_start": 341,
        "view_end": 417,
        "badge": "app/crypto/ecc_core.py • L341–L416",
        "formula_title": "ECDSA Deterministik (RFC 6979) & Low-S",
        "formula_eq": "k = HMAC-SHA256(d, H(m)) | s ≤ n // 2",
        "bullets": [
            "L341–L366: rfc6979_generate_k() anti cacat RNG / nonce reuse",
            "L375–L416: ecdsa_sign() menghitung (r, s) dengan k deterministik",
            "L414–L415: Normalisasi Low-S cegah signature malleability",
        ],
        "steps": [
            (0.00, 341, 366, 341),
            (0.58, 375, 416, 375),
        ],
    },
    "r4_interop_pytest": {
        "view_start": 20,
        "view_end": 57,
        "badge": "tests/test_interop.py • L24–L57",
        "formula_title": "Cross-Verification 2 Arah vs OpenSSL",
        "formula_eq": "14 / 14 pytest PASSED (100% Parity)",
        "bullets": [
            "L24–L31: ECDH shared secret scratch == OpenSSL",
            "L34–L41: ECDSA ditandatangani scratch → diverifikasi OpenSSL",
            "L44–L49: ECDSA ditandatangani OpenSSL → diverifikasi scratch",
            "L52–L57: Roundtrip ASN.1 DER signature valid",
        ],
        "steps": [
            (0.00, 24, 31, 20),
            (0.40, 34, 49, 24),
        ],
    },
    "p1_handshake_pfs": {
        "view_start": 181,
        "view_end": 262,
        "badge": "app/crypto/protocol.py • L181–L260",
        "formula_title": "Authenticated ECDHE & Perfect Forward Secrecy",
        "formula_eq": "Sig_A = ECDSA(d_A, E_A || session_id || ts)",
        "bullets": [
            "L199–L200: Kunci ephemeral baru (ea, eb) setiap sesi (PFS)",
            "L202–L214: Pengikatan kunci ephemeral ke session_id & timestamp",
            "L228–L240: validate_public_key() + ECDSA anti-MITM",
        ],
        "steps": [
            (0.00, 181, 215, 181),
            (0.55, 202, 240, 198),
        ],
    },
    "p2_mitm_hkdf": {
        "view_start": 74,
        "view_end": 102,
        "badge": "app/crypto/ecc_stdlib.py • L77–L99",
        "formula_title": "Proteksi MITM & Penurunan Kunci HKDF-SHA256",
        "formula_eq": "K_enc (256-bit) = HKDF-SHA256(x_S, salt, info)",
        "bullets": [
            "protocol.py L236: Gagal ECDSA → langsung lempar HandshakeError",
            "protocol.py L253: hmac.compare_digest(x_alice, x_bob)",
            "ecc_stdlib.py L84–L98: Salt deterministik + 64B OKM (k_enc, k_meta)",
        ],
        "steps": [
            (0.00, 77, 86, 74),
            (0.45, 84, 99, 74),
        ],
    },
    "p3_envelope_aad": {
        "view_start": 304,
        "view_end": 348,
        "badge": "app/crypto/protocol.py • L304–L347",
        "formula_title": "Konstruksi Envelope, Canonical AAD & AES-GCM",
        "formula_eq": "CT = AES-256-GCM(K_enc, nonce_96b, PT, AAD)",
        "bullets": [
            "L318–L319: seq_no monotonik per pengirim cegah replay",
            "L322–L330: _canonical_aad() (L69–L87) ikat seluruh metadata JSON",
            "L331–L333: Nonce acak 96-bit os.urandom(12) + ECDSA(aad|nonce|ct)",
        ],
        "steps": [
            (0.00, 318, 330, 304),
            (0.50, 331, 347, 308),
        ],
    },
    "p4_verify_4layer": {
        "view_start": 349,
        "view_end": 407,
        "badge": "app/crypto/protocol.py • L349–L406",
        "formula_title": "Verifikasi Penerima 4 Lapis Berurutan",
        "formula_eq": "SessionID → seq_no > last → AAD & ECDSA → AES-GCM",
        "bullets": [
            "L354–L355: Lapis 1 — Validasi session_id paket aktif",
            "L357–L362: Lapis 2 — Tolak ReplayAttack jika seq_no <= last_seen",
            "L371–L388: Lapis 3 — Verifikasi AAD kanonikal & tanda tangan ECDSA",
            "L390–L395: Lapis 4 — Dekripsi & cek Authentication Tag AES-256-GCM",
        ],
        "steps": [
            (0.00, 353, 362, 349),
            (0.48, 371, 396, 362),
        ],
    },
    "p5_handoff_binar": {
        "view_start": 94,
        "view_end": 162,
        "badge": "app/server/main.py • L94–L161",
        "formula_title": "REST API FastAPI & WebSocket Real-Time",
        "formula_eq": "/api/handshake/run • /api/chat/send • /api/file/send",
        "bullets": [
            "Seluruh protokol diekspos via FastAPI + WebSocket /ws/network",
            "Selanjutnya: Bedah Attack Lab & Benchmark — Binar (NRP 5027241101)",
        ],
        "steps": [
            (0.00, 94, 132, 94),
        ],
    },
    "b1_intro_attacks": {
        "view_start": 36,
        "view_end": 85,
        "badge": "app/crypto/attacks.py • L36–L84",
        "formula_title": "Interactive Security & Attack Simulation Lab",
        "formula_eq": "6 Skenario Serangan Dolev-Yao Teruji Nyata",
        "bullets": [
            "sim_mitm_attack() — ECDH Polos vs Authenticated ECDHE",
            "sim_ecdsa_nonce_reuse() — Pemulihan kunci privat d 100%",
            "_solve_bsgs() — Kompleksitas ECDLP Baby-Step Giant-Step",
        ],
        "steps": [
            (0.00, 36, 62, 36),
        ],
    },
    "b2_nonce_reuse": {
        "view_start": 189,
        "view_end": 247,
        "badge": "app/crypto/attacks.py • L189–L215",
        "formula_title": "ECDSA Nonce Reuse Key Recovery vs RFC 6979",
        "formula_eq": "k = (z₁−z₂)(s₁−s₂)⁻¹ mod n → d = r⁻¹(s₁k−z₁) mod n",
        "bullets": [
            "L198–L199: Dua pesan ditandatangani dengan fixed_k yang sama",
            "L207–L208: Pemulihan aljabar membongkar d_recovered == d_orig (100%)",
            "L212–L214: Mode aman deterministic=True (RFC 6979) hasilkan r unik",
        ],
        "steps": [
            (0.00, 189, 205, 189),
            (0.35, 206, 210, 189),
            (0.74, 211, 215, 195),
        ],
    },
    "b3_bsgs_ecdlp": {
        "view_start": 250,
        "view_end": 300,
        "badge": "app/crypto/attacks.py • L250–L292",
        "formula_title": "Kompleksitas ECDLP (Baby-Step Giant-Step)",
        "formula_eq": "O(√n) ≈ O(2^(b/2)) | NIST P-256 ≈ 2¹²⁸ operasi",
        "bullets": [
            "L260–L266: Baby steps — simpan tabel j·G untuk j ∈ [0, m)",
            "L269–L279: Giant steps — cari Q − i·(mG) di tabel → pulihkan d",
            "Kurva 10–20 bit: < 6 ms vs NIST P-256 ~3.4 × 10³⁸ operasi (mustahil)",
        ],
        "steps": [
            (0.00, 250, 267, 250),
            (0.45, 268, 282, 255),
        ],
    },
    "b4_benchmark": {
        "view_start": 64,
        "view_end": 122,
        "badge": "app/crypto/benchmark.py • L64–L120",
        "formula_title": "Benchmark Empiris: ECC P-256 vs RSA-3072",
        "formula_eq": "Setara 128-bit Security | time.perf_counter()",
        "bullets": [
            "L86–L91: ECC P-256 Stdlib (KeyGen ~0,06 ms, Sign ~0,08 ms)",
            "L94–L103: ECC P-256 From-Scratch Python murni (pembanding edukasi)",
            "L106–L120: RSA-3072 (KeyGen ~166 ms, PubKey 422B, Sig 384B)",
        ],
        "steps": [
            (0.00, 64, 91, 64),
            (0.48, 93, 120, 82),
        ],
    },
    "b5_sidechannel_outro": {
        "view_start": 1,
        "view_end": 75,
        "badge": "ecc_core.py (L7–L11) & ecc_stdlib.py (L27–L75)",
        "formula_title": "Evaluasi Side-Channel & Backend Produksi OpenSSL",
        "formula_eq": "Python GF(p): Edukasi | OpenSSL C/ASM: Constant-Time",
        "bullets": [
            "ecc_core.py L7–L11: Big-integer Python belum constant-time",
            "ecc_stdlib.py L27–L75: Operasi produksi memakai OpenSSL SECP256R1",
            "Kelompok 1 TI ITS — Rayhan (1102) • Paundra (1008) • Binar (1101)",
        ],
        "steps": [
            (0.00, 7, 11, 1),
            (0.42, 27, 45, 27),
        ],
    },
}


def render_code_scene_html(clip: dict, scene_idx: int, total_scenes: int) -> str:
    cid = clip["id"]
    sp = SPEAKERS[clip["speaker"]]
    spec = SCENE_SPECS[cid]
    dur = float(clip["duration"])

    # Special combo for b5_sidechannel_outro: show ecc_core.py L7-L11 security note + ecc_stdlib.py L27-L75
    if cid == "b5_sidechannel_outro":
        note_lines = load_code_window("app/crypto/ecc_core.py", 1, 12)
        std_lines = load_code_window("app/crypto/ecc_stdlib.py", 27, 75)
        code_rows = []
        code_rows.append(
            '<div class="code-divider" data-line="0"># --- app/crypto/ecc_core.py (Security Note: L7-L11) ---</div>'
        )
        for ln, raw in note_lines:
            code_rows.append(
                f'<div class="code-line" data-line="{ln}"><span class="ln">{ln:3d}</span><span class="src">{highlight_python_line(raw)}</span></div>'
            )
        code_rows.append(
            '<div class="code-divider" data-line="26"># --- app/crypto/ecc_stdlib.py (OpenSSL Constant-Time Backend: L27-L75) ---</div>'
        )
        for ln, raw in std_lines:
            code_rows.append(
                f'<div class="code-line" data-line="{ln}"><span class="ln">{ln:3d}</span><span class="src">{highlight_python_line(raw)}</span></div>'
            )
        base_line = 1
        line_index_map = {}
        idx_counter = 0
        idx_counter += 1  # divider
        for ln, _ in note_lines:
            line_index_map[ln] = idx_counter
            idx_counter += 1
        idx_counter += 1  # divider
        for ln, _ in std_lines:
            line_index_map[ln] = idx_counter
            idx_counter += 1
    else:
        rows = load_code_window(clip["file"], spec["view_start"], spec["view_end"])
        code_rows = [
            f'<div class="code-line" data-line="{ln}"><span class="ln">{ln:3d}</span><span class="src">{highlight_python_line(raw)}</span></div>'
            for ln, raw in rows
        ]
        line_index_map = {ln: i for i, (ln, _) in enumerate(rows)}

    line_h = 28.5
    steps_js = []
    for rel_t, hl_a, hl_b, scroll_ln in spec["steps"]:
        t_sec = round(rel_t * dur, 2)
        idx_a = line_index_map.get(hl_a, 0)
        idx_b = line_index_map.get(hl_b, idx_a)
        idx_scroll = line_index_map.get(scroll_ln, 0)
        # Keep scroll within visible viewport (28 lines visible in ~830px body)
        scroll_y = max(0, int((idx_scroll - 1) * line_h))
        hl_top = int(idx_a * line_h)
        hl_height = max(int(line_h), int((idx_b - idx_a + 1) * line_h))
        steps_js.append({"t": t_sec, "scrollY": scroll_y, "hlTop": hl_top, "hlHeight": hl_height})

    bullets_html = "".join(
        f'<li id="{cid}-b{i}" class="concept-item">{html.escape(b)}</li>'
        for i, b in enumerate(spec["bullets"])
    )

    bullet_tweens = []
    n_b = len(spec["bullets"])
    for i in range(n_b):
        bt = round(0.45 + (i / max(1, n_b)) * min(dur * 0.55, 8.0), 2)
        bullet_tweens.append(
            f'tl.fromTo("#{cid}-b{i}", {{ opacity: 0, x: 14 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }}, {bt});'
        )

    scroll_tweens = []
    first = steps_js[0]
    scroll_tweens.append(
        f'tl.fromTo("#{cid}-code-inner", {{ y: -{first["scrollY"]} }}, {{ y: -{first["scrollY"]}, duration: 0.01 }}, 0);'
    )
    scroll_tweens.append(
        f'tl.fromTo("#{cid}-hl-band", {{ y: {first["hlTop"]}, height: {first["hlHeight"]}, opacity: 0 }}, {{ y: {first["hlTop"]}, height: {first["hlHeight"]}, opacity: 1, duration: 0.4, ease: "power3.out" }}, 0.15);'
    )
    for st in steps_js[1:]:
        scroll_tweens.append(
            f'tl.to("#{cid}-code-inner", {{ y: -{st["scrollY"]}, duration: 0.85, ease: "power2.inOut" }}, {st["t"]});'
        )
        scroll_tweens.append(
            f'tl.to("#{cid}-hl-band", {{ y: {st["hlTop"]}, height: {st["hlHeight"]}, duration: 0.65, ease: "power2.inOut" }}, {st["t"]});'
        )

    return f"""<template>
  <style>
    #root {{
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: #F4F7FB;
      font-family: "Montserrat", sans-serif;
      color: #231F20;
    }}
    .its-grid-bg {{
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(rgba(18, 123, 190, 0.07) 1px, transparent 1px),
        linear-gradient(to right, rgba(35, 63, 124, 0.025) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(35, 63, 124, 0.025) 1px, transparent 1px);
      background-size: 24px 24px, 48px 48px, 48px 48px;
    }}
    .top-bar {{
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 88px;
      background: #FFFFFF;
      border-bottom: 1.5px solid #CBD7E8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 48px;
      z-index: 15;
    }}
    .anchor-strip {{
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 5px;
      background: linear-gradient(90deg, #233F7C 0%, #233F7C 82%, #FDBB16 82%, #FDBB16 100%);
    }}
    .brand-left {{
      display: flex;
      align-items: center;
      gap: 20px;
    }}
    .its-logo {{
      height: 46px;
      width: auto;
      object-fit: contain;
      display: block;
    }}
    .brand-sep {{
      width: 1px;
      height: 36px;
      background: #CBD7E8;
    }}
    .brand-title {{
      font-size: 20px;
      font-weight: 700;
      color: #233F7C;
      line-height: 1.2;
    }}
    .brand-sub {{
      font-size: 13px;
      color: #475569;
    }}
    .top-right {{
      display: flex;
      align-items: center;
      gap: 14px;
    }}
    .file-pill {{
      font-family: "JetBrains Mono", monospace;
      font-size: 14px;
      font-weight: 600;
      color: #192841;
      background: #F4F7FB;
      border: 1px solid #CBD7E8;
      border-left: 4px solid {sp["accent"]};
      padding: 8px 16px;
      border-radius: 8px;
    }}
    .chap-pill {{
      font-size: 13px;
      font-weight: 600;
      color: #FFFFFF;
      background: #233F7C;
      padding: 8px 16px;
      border-radius: 999px;
    }}
    /* Left Code IDE Window */
    .ide-card {{
      position: absolute;
      left: 48px;
      top: 108px;
      width: 1248px;
      height: 924px;
      background: #192841;
      border: 1.5px solid #2A3D5F;
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      z-index: 10;
    }}
    .ide-head {{
      height: 48px;
      background: #121E33;
      border-bottom: 1px solid #2A3D5F;
      padding: 0 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "JetBrains Mono", monospace;
      font-size: 14px;
      color: #CBD7E8;
      flex-shrink: 0;
    }}
    .ide-dots {{
      display: flex;
      align-items: center;
      gap: 8px;
    }}
    .d-r {{ width: 11px; height: 11px; border-radius: 50%; background: #B31E23; }}
    .d-y {{ width: 11px; height: 11px; border-radius: 50%; background: #FDBB16; }}
    .d-g {{ width: 11px; height: 11px; border-radius: 50%; background: #12B0A2; }}
    .ide-tab {{
      color: #FFFFFF;
      font-weight: 600;
      margin-left: 12px;
    }}
    .ide-viewport {{
      position: relative;
      flex: 1;
      overflow: hidden;
      padding: 16px 0;
    }}
    .code-inner {{
      position: relative;
      padding: 0 20px;
    }}
    .hl-band {{
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      background: rgba(18, 123, 190, 0.22);
      border-left: 5px solid #FDBB16;
      border-top: 1px solid rgba(117, 189, 224, 0.32);
      border-bottom: 1px solid rgba(117, 189, 224, 0.32);
      pointer-events: none;
      z-index: 1;
    }}
    .code-line {{
      position: relative;
      z-index: 2;
      height: 28.5px;
      line-height: 28.5px;
      font-family: "JetBrains Mono", monospace;
      font-size: 16.5px;
      white-space: pre;
      color: #E2ECF7;
      display: flex;
      align-items: center;
    }}
    .code-divider {{
      position: relative;
      z-index: 2;
      height: 28.5px;
      line-height: 28.5px;
      font-family: "JetBrains Mono", monospace;
      font-size: 14px;
      font-weight: 600;
      color: #FDBB16;
      padding-left: 12px;
    }}
    .ln {{
      display: inline-block;
      width: 52px;
      color: #64748B;
      text-align: right;
      padding-right: 16px;
      user-select: none;
      flex-shrink: 0;
    }}
    .src {{ overflow: hidden; text-overflow: ellipsis; }}
    .tok-kw {{ color: #75BDE0; font-weight: 600; }}
    .tok-fn {{ color: #FDBB16; font-weight: 600; }}
    .tok-cls {{ color: #75BDE0; }}
    .tok-str {{ color: #12B0A2; }}
    .tok-num {{ color: #FDBB16; }}
    .tok-cmt {{ color: #94A3B8; font-style: italic; }}
    .tok-dec {{ color: #12B0A2; font-weight: 600; }}

    /* Right Sidebar: Active Facecam Frame + Name/NRP Card + Formula Card */
    .face-card {{
      position: absolute;
      left: 1320px;
      top: 108px;
      width: 552px;
      height: 416px;
      background: #FFFFFF;
      border: 1.5px solid #CBD7E8;
      border-top: 5px solid {sp["accent"]};
      border-radius: 14px;
      padding: 12px;
      z-index: 10;
    }}
    .face-slot {{
      width: 526px;
      height: 275px;
      border-radius: 10px;
      background: #192841;
      border: 1px solid #CBD7E8;
    }}
    .speaker-meta {{
      margin-top: 14px;
      padding: 8px 12px;
      background: #F4F7FB;
      border: 1px solid #E6EDF7;
      border-left: 5px solid {sp["accent"]};
      border-radius: 10px;
    }}
    .sp-name {{
      font-size: 22px;
      font-weight: 700;
      color: #192841;
      line-height: 1.2;
    }}
    .sp-nrp-row {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 6px;
    }}
    .sp-nrp {{
      font-family: "JetBrains Mono", monospace;
      font-size: 16px;
      font-weight: 700;
      color: #233F7C;
    }}
    .sp-role {{
      font-size: 12.5px;
      font-weight: 600;
      color: {sp["accent"]};
    }}

    .concept-card {{
      position: absolute;
      left: 1320px;
      top: 544px;
      width: 552px;
      height: 488px;
      background: #FFFFFF;
      border: 1.5px solid #CBD7E8;
      border-top: 5px solid #233F7C;
      border-radius: 14px;
      padding: 22px 24px;
      z-index: 10;
      display: flex;
      flex-direction: column;
    }}
    .concept-kicker {{
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: {sp["accent"]};
      margin-bottom: 6px;
    }}
    .concept-title {{
      font-size: 20px;
      font-weight: 700;
      color: #233F7C;
      line-height: 1.25;
      margin-bottom: 14px;
    }}
    .formula-box {{
      background: #192841;
      color: #FDBB16;
      font-family: "JetBrains Mono", monospace;
      font-size: 14.5px;
      font-weight: 600;
      padding: 12px 14px;
      border-radius: 9px;
      border-left: 4px solid #FDBB16;
      margin-bottom: 16px;
      line-height: 1.4;
    }}
    .concept-list {{
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 11px;
      flex: 1;
    }}
    .concept-item {{
      font-size: 14.5px;
      line-height: 1.42;
      color: #231F20;
      padding: 9px 12px;
      background: #F4F7FB;
      border: 1px solid #E6EDF7;
      border-left: 4px solid {sp["accent"]};
      border-radius: 8px;
    }}
    .progress-foot {{
      margin-top: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: "JetBrains Mono", monospace;
      font-size: 12px;
      color: #64748B;
      border-top: 1px solid #E6EDF7;
      padding-top: 8px;
    }}
  </style>

  <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080">
    <div class="its-grid-bg" data-layout-ignore></div>

    <header class="top-bar">
      <div class="anchor-strip" data-layout-ignore></div>
      <div class="brand-left">
        <img class="its-logo" src="assets/logo-ti-its.png" alt="Logo TI ITS" />
        <div class="brand-sep" data-layout-ignore></div>
        <div>
          <div class="brand-title">EllipGuard &mdash; Bedah Detail Kode ECC</div>
          <div class="brand-sub">Kelompok 1 &bull; Kelas Kriptografi A &bull; Departemen Teknologi Informasi ITS</div>
        </div>
      </div>
      <div class="top-right">
        <div class="file-pill">{html.escape(spec["badge"])}</div>
        <div class="chap-pill">{html.escape(sp["chapter"])}</div>
      </div>
    </header>

    <section class="ide-card">
      <div class="ide-head">
        <div class="ide-dots">
          <span class="d-r" data-layout-ignore></span>
          <span class="d-y" data-layout-ignore></span>
          <span class="d-g" data-layout-ignore></span>
          <span class="ide-tab">{html.escape(clip["file"])}</span>
        </div>
        <span>Python 3.12 &bull; NIST P-256 (secp256r1)</span>
      </div>
      <div class="ide-viewport" data-layout-allow-overflow>
        <div id="{cid}-code-inner" class="code-inner">
          <div id="{cid}-hl-band" class="hl-band" data-layout-ignore></div>
          {"".join(code_rows)}
        </div>
      </div>
    </section>

    <!-- Active Speaker Facecam Card (Video sits at z-index 25 cleanly inside .face-slot) -->
    <aside class="face-card">
      <div class="face-slot" data-layout-ignore></div>
      <div class="speaker-meta">
        <div class="sp-name">{html.escape(sp["name"])}</div>
        <div class="sp-nrp-row">
          <span class="sp-nrp">NRP {sp["nrp"]}</span>
          <span class="sp-role">{html.escape(sp["role"])}</span>
        </div>
      </div>
    </aside>

    <aside class="concept-card">
      <div class="concept-kicker">Detail Implementasi Kriptografi</div>
      <div class="concept-title">{html.escape(spec["formula_title"])}</div>
      <div class="formula-box">{html.escape(spec["formula_eq"])}</div>
      <ul class="concept-list">
        {bullets_html}
      </ul>
      <div class="progress-foot">
        <span>Segmen {scene_idx:02d} / {total_scenes:02d}</span>
        <span>ITS Visual Identity 2026</span>
      </div>
    </aside>
  </div>

  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join("    " + s for s in scroll_tweens)}
    {chr(10).join("    " + s for s in bullet_tweens)}
    window.__timelines = window.__timelines || {{}};
    window.__timelines["{cid}"] = tl;
  </script>
</template>
"""


def write_intro_and_outro() -> None:
    intro_html = """<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: #F4F7FB;
      font-family: "Montserrat", sans-serif;
      color: #231F20;
    }
    .its-top {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 120px;
      background: #FFFFFF;
      border-bottom: 2px solid #CBD7E8;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 110px;
    }
    .anchor-strip {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 6px;
      background: linear-gradient(90deg, #233F7C 0%, #233F7C 82%, #FDBB16 82%, #FDBB16 100%);
    }
    .its-logo { height: 62px; width: auto; object-fit: contain; display: block; }
    .kicker { font-size: 14px; font-weight: 700; color: #127BBE; letter-spacing: 0.06em; text-transform: uppercase; }
    .sub-inst { font-size: 17px; font-weight: 600; color: #233F7C; margin-top: 3px; }
    .card {
      position: absolute;
      left: 140px; top: 190px; width: 1640px;
      background: #FFFFFF;
      border: 1.5px solid #CBD7E8;
      border-top: 6px solid #243F81;
      border-radius: 18px;
      padding: 52px 62px;
    }
    .badge {
      display: inline-block;
      background: #233F7C; color: #FFFFFF;
      font-size: 16px; font-weight: 700;
      padding: 8px 18px; border-radius: 8px;
      border-left: 5px solid #FDBB16;
      margin-bottom: 20px;
    }
    h1 { font-size: 68px; font-weight: 700; color: #233F7C; line-height: 1.1; }
    .accent { color: #127BBE; }
    .desc { font-size: 24px; color: #475569; margin-top: 14px; line-height: 1.4; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; margin-top: 38px; }
    .mcard {
      background: #F4F7FB; border: 1px solid #CBD7E8;
      border-left: 6px solid #127BBE; border-radius: 12px; padding: 18px 22px;
    }
    .mname { font-size: 21px; font-weight: 700; color: #192841; }
    .mnrp { font-family: "JetBrains Mono", monospace; font-size: 16px; font-weight: 700; color: #233F7C; margin-top: 6px; }
    .mrole { font-size: 14px; color: #475569; margin-top: 4px; }
  </style>
  <div id="root" data-composition-id="s00_intro" data-width="1920" data-height="1080">
    <header class="its-top">
      <div class="anchor-strip" data-layout-ignore></div>
      <img class="its-logo" src="assets/logo-ti-its.png" alt="Logo TI ITS" />
      <div style="text-align:right;">
        <div class="kicker">Final Project Kriptografi &bull; Kelas A</div>
        <div class="sub-inst">Departemen Teknologi Informasi &bull; FTEIC ITS</div>
      </div>
    </header>
    <div id="s00-card" class="card">
      <div class="badge">KELOMPOK 1 &bull; BEDAH DETAIL SOURCE CODE ECC</div>
      <h1>Ellip<span class="accent">Guard</span> Code Walkthrough</h1>
      <p class="desc">Bedah implementasi ECC NIST P-256: <code>ecc_core.py</code>, <code>test_interop.py</code>, <code>protocol.py</code>, <code>ecc_stdlib.py</code>, <code>attacks.py</code> &amp; <code>benchmark.py</code>.</p>
      <div class="grid">
        <div class="mcard" style="border-left-color:#127BBE;">
          <div class="mname">Rayhan Agnan Kusuma</div>
          <div class="mnrp">NRP 5027241102</div>
          <div class="mrole">ECC Core GF(p), RFC 6979 &amp; Interop</div>
        </div>
        <div class="mcard" style="border-left-color:#233F7C;">
          <div class="mname">Paundra Pujo Darmawan</div>
          <div class="mnrp">NRP 5027241008</div>
          <div class="mrole">Authenticated ECDHE, HKDF &amp; AEAD</div>
        </div>
        <div class="mcard" style="border-left-color:#12B0A2;">
          <div class="mname">Binar Najmuddin Mahya</div>
          <div class="mnrp">NRP 5027241101</div>
          <div class="mrole">Attack Lab, BSGS, Benchmark &amp; OpenSSL</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#s00-card", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.08);
    window.__timelines = window.__timelines || {};
    window.__timelines["s00_intro"] = tl;
  </script>
</template>
"""
    (COMP_DIR / "s00_intro.html").write_text(intro_html, encoding="utf-8")

    outro_html = """<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: #243F81;
      font-family: "Montserrat", sans-serif;
      color: #FFFFFF;
    }
    .its-top {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 118px;
      background: #FFFFFF;
      border-bottom: 3px solid #FDBB16;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 110px;
    }
    .anchor-strip {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 6px;
      background: linear-gradient(90deg, #233F7C 0%, #233F7C 82%, #FDBB16 82%, #FDBB16 100%);
    }
    .its-logo { height: 58px; width: auto; object-fit: contain; display: block; }
    .tagline { font-size: 16px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #233F7C; }
    .body {
      position: absolute;
      left: 140px; right: 140px; top: 220px;
    }
    .kicker { font-size: 16px; font-weight: 700; color: #FDBB16; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 12px; }
    h1 { font-size: 58px; font-weight: 700; color: #FFFFFF; margin-bottom: 16px; }
    .sub { font-size: 22px; color: #D7E5F5; margin-bottom: 44px; }
    .roster {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px;
    }
    .rcard {
      background: rgba(25, 40, 65, 0.72);
      border: 1px solid rgba(117, 189, 224, 0.45);
      border-top: 4px solid #FDBB16;
      border-radius: 14px; padding: 24px 26px;
    }
    .rname { font-size: 22px; font-weight: 700; color: #FFFFFF; }
    .rnrp { font-family: "JetBrains Mono", monospace; font-size: 16px; color: #75BDE0; margin-top: 6px; }
    .rrole { font-size: 14px; color: #CBD7E8; margin-top: 6px; }
  </style>
  <div id="root" data-composition-id="s99_outro" data-width="1920" data-height="1080">
    <header class="its-top">
      <div class="anchor-strip" data-layout-ignore></div>
      <img class="its-logo" src="assets/logo-ti-its.png" alt="Logo TI ITS" />
      <div class="tagline">Advancing Humanity</div>
    </header>
    <div id="s99-body" class="body">
      <div class="kicker">Final Project Kriptografi &bull; Kelompok 1 &bull; TI FTEIC ITS</div>
      <h1>Terima Kasih &mdash; EllipGuard</h1>
      <p class="sub">ECDHE + ECDSA-SHA256 (RFC 6979) + HKDF-SHA256 + AES-256-GCM &bull; 14/14 pytest Cross-Verified OpenSSL</p>
      <div class="roster">
        <div class="rcard" style="border-top-color:#127BBE;">
          <div class="rname">Rayhan Agnan Kusuma</div>
          <div class="rnrp">NRP 5027241102</div>
          <div class="rrole">Pembicara 1 &bull; ECC Core &amp; Interop</div>
        </div>
        <div class="rcard" style="border-top-color:#75BDE0;">
          <div class="rname">Paundra Pujo Darmawan</div>
          <div class="rnrp">NRP 5027241008</div>
          <div class="rrole">Pembicara 2 &bull; Protokol E2EE &amp; AEAD</div>
        </div>
        <div class="rcard" style="border-top-color:#12B0A2;">
          <div class="rname">Binar Najmuddin Mahya</div>
          <div class="rnrp">NRP 5027241101</div>
          <div class="rrole">Pembicara 3 &bull; Attack Lab &amp; Benchmark</div>
        </div>
      </div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#s99-body", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.05);
    window.__timelines = window.__timelines || {};
    window.__timelines["s99_outro"] = tl;
  </script>
</template>
"""
    (COMP_DIR / "s99_outro.html").write_text(outro_html, encoding="utf-8")


def main() -> None:
    manifest = json.loads((PROJ_DIR / "analysis" / "code_timeline.json").read_text(encoding="utf-8"))
    clips = manifest["clips"]
    speakers = manifest["speakers"]
    total_dur = manifest["total_duration_s"]
    intro_lead = manifest["intro_lead_s"]

    write_intro_and_outro()

    # Build contiguous graphic scene windows covering [0, total_dur]
    scene_hosts: list[str] = []
    # 0. Intro card [0 .. intro_lead]
    scene_hosts.append(
        f"""      <div
        id="s00_intro"
        class="clip"
        data-composition-id="s00_intro"
        data-composition-src="compositions/s00_intro.html"
        data-start="0"
        data-duration="{intro_lead}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="1920"
        data-height="1080"
        style="z-index: 5;"
      ></div>"""
    )

    for idx, clip in enumerate(clips):
        cid = clip["id"]
        # Extend each scene slightly to cover handoff gaps cleanly so screen never blanks
        g_start = clip["global_start"]
        if idx < len(clips) - 1:
            g_end = clips[idx + 1]["global_start"]
        else:
            g_end = speakers["binar"]["global_end"]
        scene_dur = round(max(0.5, g_end - g_start), 3)

        comp_html = render_code_scene_html(clip, idx + 1, len(clips))
        (COMP_DIR / f"{cid}.html").write_text(comp_html, encoding="utf-8")

        scene_hosts.append(
            f"""      <div
        id="{cid}"
        class="clip"
        data-composition-id="{cid}"
        data-composition-src="compositions/{cid}.html"
        data-start="{g_start}"
        data-duration="{scene_dur}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="1920"
        data-height="1080"
        style="z-index: 5;"
      ></div>"""
        )

    outro_start = speakers["binar"]["global_end"]
    outro_dur = round(max(1.5, total_dur - outro_start), 3)
    scene_hosts.append(
        f"""      <div
        id="s99_outro"
        class="clip"
        data-composition-id="s99_outro"
        data-composition-src="compositions/s99_outro.html"
        data-start="{outro_start}"
        data-duration="{outro_dur}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="1920"
        data-height="1080"
        style="z-index: 5;"
      ></div>"""
    )

    # Active-speaker-only facecam videos on Lane 2 (z-index: 25) aligned cleanly inside .face-slot
    # .face-card is at left:1320, top:108, padding:12, border-top:5 -> slot is left:1333, top:125, w:526, h:275
    def _safe_media_dur(rel_path: str, fallback: float) -> float:
        p = PROJ_DIR / rel_path
        durs = [fallback]
        for sel in ("v:0", "a:0"):
            res = subprocess.run(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-select_streams",
                    sel,
                    "-show_entries",
                    "stream=duration",
                    "-of",
                    "default=nw=1:nk=1",
                    str(p),
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            txt = res.stdout.strip()
            if txt:
                try:
                    durs.append(float(txt) - 0.02)
                except ValueError:
                    pass
        return round(math.floor(min(durs) * 100.0) / 100.0, 2)

    video_tags: list[str] = []
    for sp_key in ("rayhan", "paundra", "binar"):
        sm = speakers[sp_key]
        safe_dur = _safe_media_dur(sm["file"], float(sm["duration"]))
        video_tags.append(
            f"""      <video
        id="cam_{sp_key}"
        class="clip facecam-video"
        src="{sm["file"]}"
        playsinline
        data-has-audio="true"
        data-start="{sm["global_start"]}"
        data-duration="{safe_dur}"
        data-track-index="2"
        data-volume="1"
        data-fade-in="0.06"
        data-fade-out="0.08"
      ></video>"""
        )

    # Subtle transition SFX on speaker switches & outro
    sfx_tags = [
        f'      <audio id="sfxIntro" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="{intro_lead}" data-duration="0.5" data-track-index="11" data-volume="0.22"></audio>',
        f'      <audio id="sfxToPaundra" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="{speakers["paundra"]["global_start"]}" data-duration="0.5" data-track-index="11" data-volume="0.22"></audio>',
        f'      <audio id="sfxToBinar" class="clip" src="assets/sfx/whoosh-short.mp3" data-start="{speakers["binar"]["global_start"]}" data-duration="0.5" data-track-index="11" data-volume="0.22"></audio>',
        f'      <audio id="sfxOutro" class="clip" src="assets/sfx/chime.mp3" data-start="{outro_start}" data-duration="1.2" data-track-index="11" data-volume="0.22"></audio>',
    ]

    index_html = f"""<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>EllipGuard — Video Bedah Kode Kelompok 1 (TI ITS)</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: #F4F7FB;
        font-family: "Montserrat", sans-serif;
      }}
      #root {{
        position: relative;
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: #F4F7FB;
      }}
      .facecam-video {{
        position: absolute;
        left: 1333px;
        top: 125px;
        width: 526px;
        height: 275px;
        object-fit: cover;
        border-radius: 10px;
        z-index: 25;
      }}
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="{total_dur}"
      data-width="1920"
      data-height="1080"
      data-fps="30"
    >
      <!-- Lane 1: Modular ITS 2026 Code Walkthrough Scenes -->
{chr(10).join(scene_hosts)}

      <!-- Lane 2: Active-Speaker-Only Facecam Videos (with mastered -16 LUFS audio) -->
{chr(10).join(video_tags)}

      <!-- Lane 11: Subtle Transition SFX -->
{chr(10).join(sfx_tags)}

      <!-- Lane 12: Subtle Clean Low-Passed Institutional BGM Bed -->
      <audio
        id="bgmBed"
        class="clip"
        src="assets/audio/bgm_bed_305s.mp3"
        data-start="0"
        data-duration="{total_dur}"
        data-track-index="12"
        data-volume="0.04"
        data-fade-in="1.0"
        data-fade-out="2.0"
      ></audio>
    </div>

    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""
    (PROJ_DIR / "index.html").write_text(index_html, encoding="utf-8")
    print(f"Generated video-code-project/index.html + {len(clips)+2} modular compositions (total={total_dur}s).", flush=True)


if __name__ == "__main__":
    main()
