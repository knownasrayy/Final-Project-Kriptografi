# EllipGuard Demo Video — Production Spec (HyperFrames)

- **Format:** `1920×1080`, `30 fps`, H.264 + AAC (`outputs/EllipGuard_Demo_Video.mp4`)
- **Total Duration:** `291.50 s` (`04:51.50` — safely under the 05:00 course limit)
- **Visual Identity:** Clean Institutional Security Lab — ITS Visual Identity Guideline 2026 (`its_brand_guideline_2026.md`)
  - Primary Anchor Blue: `#233F7C`, Cover Blue: `#243F81`, Action Blue: `#127BBE`, Sky Accent: `#75BDE0`
  - FTEIC Gold: `#FDBB16`, Verified Tosca: `#12B0A2`, Alert Danger: `#B31E23`
  - Terminal Navy: `#192841`, Body Ink: `#231F20`, App Ground: `#F4F7FB`, Card Surface: `#FFFFFF`
  - Fonts: `Montserrat` (UI/Titles) & `JetBrains Mono` (cryptographic values, terminal, coordinates)
  - Official Logo: `assets/logo-ti-its.png` strictly on `#FFFFFF` with `object-fit: contain` and proportional clear space

## Speaker Audio Tracks (Mastered -16 LUFS, 48 kHz Stereo)
| Track ID | Speaker | NRP | Media Start | Global Window | Duration |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `vo1Rayhan` | Rayhan Agnan Kusuma | `5027241102` | `0.48 s` | `1.80 s – 96.28 s` | `94.48 s` |
| `vo2Paundra` | Paundra Pujo Darmawan | `5027241008` | `0.00 s` | `96.75 s – 176.80 s` | `80.05 s` |
| `vo3Binar` | Binar Najmuddin Mahya | `5027241101` | `0.40 s` | `177.25 s – 288.01 s` | `110.76 s` |

## 9-Scene Timeline
| Scene ID | Title | Start | Duration | End |
| :--- | :--- | :---: | :---: | :---: |
| `s01_intro_overview` | Pembukaan Kelompok 1 ITS & Arsitektur E2EE | `0.0 s` | `42.6 s` | `42.6 s` |
| `s02_math_trace` | Matematika GF(p), Trace Double-and-Add & ECDLP | `42.6 s` | `32.8 s` | `75.4 s` |
| `s03_pytest_interop` | Bukti 14/14 pytest & Cross-Verification OpenSSL | `75.4 s` | `21.1 s` | `96.5 s` |
| `s04_ecdhe_handshake` | Authenticated ECDHE & HKDF-SHA256 Inspector | `96.5 s` | `32.0 s` | `128.5 s` |
| `s05_chat_file` | Chat E2EE AES-256-GCM & Transfer File SHA-256 | `128.5 s` | `29.0 s` | `157.5 s` |
| `s06_tamper_replay` | Demo Bit-Flip Tampering & Replay Attack Guard | `157.5 s` | `19.5 s` | `177.0 s` |
| `s07_attack_lab` | Security & Attack Lab (6 Simulasi Dolev-Yao) | `177.0 s` | `55.0 s` | `232.0 s` |
| `s08_benchmark` | Benchmark Kinerja & Footprint ECC vs RSA-3072 | `232.0 s` | `38.0 s` | `270.0 s` |
| `s09_outro` | Ringkasan Verifikasi & Penutup Kelompok 1 | `270.0 s` | `21.5 s` | `291.5 s` |
