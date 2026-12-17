"""Extract, pause-trim, crop (active speaker only), speed-fit (<= 04:55 total),
and loudness-normalize (-16 LUFS) the 3 speaker facecam+audio tracks from
RECORD VIDEO CODE.mp4 for the HyperFrames code-walkthrough video.
"""

from __future__ import annotations

import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SRC_VIDEO = ROOT_DIR / "RECORD VIDEO CODE.mp4"
PROJ_DIR = ROOT_DIR / "video-code-project"
MEDIA_DIR = PROJ_DIR / "assets" / "video"
ANALYSIS_DIR = PROJ_DIR / "analysis"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)
ANALYSIS_DIR.mkdir(parents=True, exist_ok=True)

# Verified clean Zoom tile crops (1280x720 -> 624x326 excluding Zoom bottom nametags)
SPEAKER_CROPS = {
    "rayhan": "crop=624:326:648:0",
    "paundra": "crop=624:326:328:360",
    "binar": "crop=624:326:8:0",
}

# Clean silence-bounded editorial clips covering every core EllipGuard file & function
EDITORIAL_CLIPS = [
    # --- SPEAKER 1: RAYHAN AGNAN KUSUMA (NRP 5027241102) ---
    {
        "id": "r1_intro_arch",
        "speaker": "rayhan",
        "start": 2.80,
        "end": 45.15,
        "file": "app/crypto/ecc_core.py",
        "lines": [504, 526],
        "title": "Arsitektur EllipGuard & NIST P-256",
    },
    {
        "id": "r2_point_scalar",
        "speaker": "rayhan",
        "start": 105.35,
        "end": 153.62,
        "file": "app/crypto/ecc_core.py",
        "lines": [143, 283],
        "title": "Hukum Grup Point.__add__ & scalar_mul",
    },
    {
        "id": "r3_rfc6979_ecdsa",
        "speaker": "rayhan",
        "start": 154.38,
        "end": 176.35,
        "file": "app/crypto/ecc_core.py",
        "lines": [341, 416],
        "title": "ECDSA Deterministik RFC 6979",
    },
    {
        "id": "r4_interop_pytest",
        "speaker": "rayhan",
        "start": 191.98,
        "end": 219.05,
        "file": "tests/test_interop.py",
        "lines": [24, 57],
        "title": "Cross-Verification OpenSSL (14/14 pytest)",
    },
    # --- SPEAKER 2: PAUNDRA PUJO DARMAWAN (NRP 5027241008) ---
    {
        "id": "p1_handshake_pfs",
        "speaker": "paundra",
        "start": 223.18,
        "end": 270.52,
        "file": "app/crypto/protocol.py",
        "lines": [181, 240],
        "title": "Authenticated ECDHE & PFS (run_handshake)",
    },
    {
        "id": "p2_mitm_hkdf",
        "speaker": "paundra",
        "start": 284.85,
        "end": 326.35,
        "file": "app/crypto/ecc_stdlib.py",
        "lines": [77, 100],
        "title": "Blokir MITM & HKDF-SHA256 (derive_session_keys)",
    },
    {
        "id": "p3_envelope_aad",
        "speaker": "paundra",
        "start": 328.55,
        "end": 363.24,
        "file": "app/crypto/protocol.py",
        "lines": [304, 347],
        "title": "Konstruksi Envelope, AAD & AES-256-GCM",
    },
    {
        "id": "p4_verify_4layer",
        "speaker": "paundra",
        "start": 376.52,
        "end": 400.18,
        "file": "app/crypto/protocol.py",
        "lines": [349, 406],
        "title": "Verifikasi 4 Lapis & Anti-Replay",
    },
    {
        "id": "p5_handoff_binar",
        "speaker": "paundra",
        "start": 469.80,
        "end": 473.32,
        "file": "app/server/main.py",
        "lines": [94, 161],
        "title": "Endpoint FastAPI & Transisi ke Binar",
    },
    # --- SPEAKER 3: BINAR NAJMUDDIN MAHYA (NRP 5027241101) ---
    {
        "id": "b1_intro_attacks",
        "speaker": "binar",
        "start": 475.72,
        "end": 488.90,
        "file": "app/crypto/attacks.py",
        "lines": [36, 65],
        "title": "Attack Lab (app/crypto/attacks.py)",
    },
    {
        "id": "b2_nonce_reuse",
        "speaker": "binar",
        "start": 527.65,
        "end": 568.20,
        "file": "app/crypto/attacks.py",
        "lines": [189, 215],
        "title": "ECDSA Nonce Reuse Key Recovery (L207-L208)",
    },
    {
        "id": "b3_bsgs_ecdlp",
        "speaker": "binar",
        "start": 569.68,
        "end": 605.05,
        "file": "app/crypto/attacks.py",
        "lines": [250, 292],
        "title": "Baby-Step Giant-Step ECDLP O(sqrt(n))",
    },
    {
        "id": "b4_benchmark",
        "speaker": "binar",
        "start": 606.02,
        "end": 640.45,
        "file": "app/crypto/benchmark.py",
        "lines": [64, 120],
        "title": "Benchmark ECC P-256 vs RSA-3072",
    },
    {
        "id": "b5_sidechannel_outro",
        "speaker": "binar",
        "start": 641.22,
        "end": 676.08,
        "file": "app/crypto/ecc_stdlib.py",
        "lines": [27, 75],
        "title": "Evaluasi Side-Channel OpenSSL & Penutup",
    },
]


def probe_duration(path: Path) -> float:
    return float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=nw=1:nk=1",
                str(path),
            ],
            text=True,
        ).strip()
    )


def detect_internal_silences(start_s: float, end_s: float, noise_db: str = "-33dB", min_dur: float = 0.32) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-ss",
            f"{start_s:.3f}",
            "-to",
            f"{end_s:.3f}",
            "-i",
            str(SRC_VIDEO),
            "-af",
            f"silencedetect=noise={noise_db}:d={min_dur}",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    dur = end_s - start_s
    sils: list[tuple[float, float]] = []
    cs: float | None = None
    for line in proc.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([0-9.]+)", line)
        m2 = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m1:
            cs = float(m1.group(1))
        if m2 and cs is not None:
            sils.append((cs, float(m2.group(1))))
            cs = None
    if cs is not None:
        sils.append((cs, dur))
    return sils


def build_sub_intervals(start_s: float, end_s: float, max_pause: float = 0.14) -> list[tuple[float, float]]:
    dur = end_s - start_s
    sils = detect_internal_silences(start_s, end_s)
    speech: list[tuple[float, float]] = []
    cur = 0.0
    for sa, sb in sils:
        if sa > cur + 0.06:
            speech.append((cur, sa))
        cur = max(cur, sb)
    if cur < dur - 0.06:
        speech.append((cur, dur))

    if not speech:
        return [(start_s, end_s)]

    half = max_pause / 2.0
    padded: list[tuple[float, float]] = []
    for idx, (a, b) in enumerate(speech):
        left = max(0.0, a - (0.04 if idx == 0 else half))
        right = min(dur, b + (0.04 if idx == len(speech) - 1 else half))
        if padded and left <= padded[-1][1] + 0.03:
            padded[-1] = (padded[-1][0], max(padded[-1][1], right))
        else:
            padded.append((left, right))
    return [(round(start_s + a, 3), round(start_s + b, 3)) for a, b in padded]


def measure_loudnorm(wav_or_mp4: Path) -> dict[str, str]:
    p1 = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(wav_or_mp4),
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{[\s\S]*?\}", p1.stderr)
    if not m:
        raise RuntimeError(f"Could not parse loudnorm JSON for {wav_or_mp4}")
    return json.loads(m.group(0))


def main() -> None:
    # Step 1: Compute silence-tightened intervals for all 14 clips and auto-compute optimal gentle speed
    clip_subs: dict[str, list[tuple[float, float]]] = {}
    total_speech_s = 0.0
    for clip in EDITORIAL_CLIPS:
        subs = build_sub_intervals(clip["start"], clip["end"], max_pause=0.14)
        clip_subs[clip["id"]] = subs
        sub_dur = sum(b - a for a, b in subs)
        total_speech_s += sub_dur
        print(f"  {clip['id']:22s} ({clip['speaker']:7s}): raw={clip['end']-clip['start']:5.2f}s -> trimmed={sub_dur:5.2f}s ({len(subs)} sub-segs)", flush=True)

    # Target total clips duration <= 286s so with 1.4s intro + 0.35s*2 handoffs + 2.4s outro -> ~291s (<= 04:52)
    target_clips_s = 286.0
    speed = max(1.18, min(1.42, round(total_speech_s / target_clips_s, 3)))
    print(f"Total trimmed speech = {total_speech_s:.2f}s -> using synchronized speed = {speed:.3f}x (est clips = {total_speech_s/speed:.2f}s)", flush=True)

    # Step 2: Render each speaker's concatenated cropped facecam + normalized audio track
    speakers_order = ["rayhan", "paundra", "binar"]
    speaker_meta: dict[str, dict] = {}
    clip_timings: list[dict] = []

    intro_lead = 1.40
    handoff_gap = 0.35
    global_cursor = intro_lead

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for sp in speakers_order:
            sp_clips = [c for c in EDITORIAL_CLIPS if c["speaker"] == sp]
            crop_expr = SPEAKER_CROPS[sp]
            sp_seg_files: list[Path] = []
            local_cursor = 0.0
            sp_global_start = round(global_cursor, 3)

            for c in sp_clips:
                subs = clip_subs[c["id"]]
                clip_local_start = local_cursor
                clip_sub_files: list[Path] = []
                for j, (sa, sb) in enumerate(subs):
                    seg_mp4 = tmp / f"{c['id']}_{j:02d}.mp4"
                    vf = f"{crop_expr},scale=624:326:flags=lanczos,setpts=(PTS-STARTPTS)/{speed:.4f},fps=30"
                    seg_dur_est = max(0.08, (sb - sa) / speed)
                    afade_d = min(0.015, seg_dur_est / 4.0)
                    af = (
                        f"highpass=f=80,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=110,"
                        f"atempo={speed:.4f},"
                        f"afade=t=in:st=0:d={afade_d:.4f},afade=t=out:st={max(0.0, seg_dur_est-afade_d):.4f}:d={afade_d:.4f}"
                    )
                    subprocess.run(
                        [
                            "ffmpeg",
                            "-y",
                            "-v",
                            "error",
                            "-ss",
                            f"{sa:.3f}",
                            "-to",
                            f"{sb:.3f}",
                            "-i",
                            str(SRC_VIDEO),
                            "-vf",
                            vf,
                            "-af",
                            af,
                            "-c:v",
                            "libx264",
                            "-preset",
                            "veryfast",
                            "-crf",
                            "17",
                            "-g",
                            "15",
                            "-pix_fmt",
                            "yuv420p",
                            "-c:a",
                            "aac",
                            "-ar",
                            "48000",
                            "-ac",
                            "2",
                            "-b:a",
                            "192k",
                            str(seg_mp4),
                        ],
                        check=True,
                    )
                    d_actual = probe_duration(seg_mp4)
                    local_cursor += d_actual
                    clip_sub_files.append(seg_mp4)
                    sp_seg_files.append(seg_mp4)

                clip_local_end = local_cursor
                clip_timings.append(
                    {
                        "id": c["id"],
                        "speaker": sp,
                        "file": c["file"],
                        "lines": c["lines"],
                        "title": c["title"],
                        "local_start": round(clip_local_start, 3),
                        "local_end": round(clip_local_end, 3),
                        "global_start": round(sp_global_start + clip_local_start, 3),
                        "global_end": round(sp_global_start + clip_local_end, 3),
                        "duration": round(clip_local_end - clip_local_start, 3),
                    }
                )

            # Concatenate all segments for this speaker
            concat_txt = tmp / f"{sp}_concat.txt"
            concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in sp_seg_files), encoding="utf-8")
            raw_sp_mp4 = tmp / f"{sp}_raw.mp4"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    str(concat_txt),
                    "-c",
                    "copy",
                    str(raw_sp_mp4),
                ],
                check=True,
            )

            # Two-pass EBU R128 loudness normalization (-16 LUFS) keeping video stream untouched (-c:v copy)
            stats = measure_loudnorm(raw_sp_mp4)
            ln = (
                f"loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:"
                f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
                f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
                f"offset={stats['target_offset']}"
            )
            out_mp4 = MEDIA_DIR / f"cam_{sp}.mp4"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(raw_sp_mp4),
                    "-c:v",
                    "copy",
                    "-af",
                    ln,
                    "-c:a",
                    "aac",
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-b:a",
                    "192k",
                    "-movflags",
                    "+faststart",
                    str(out_mp4),
                ],
                check=True,
            )

            sp_dur = probe_duration(out_mp4)
            speaker_meta[sp] = {
                "file": f"assets/video/cam_{sp}.mp4",
                "global_start": sp_global_start,
                "duration": round(sp_dur, 3),
                "global_end": round(sp_global_start + sp_dur, 3),
            }
            print(f"Built {out_mp4.name}: {sp_dur:.2f}s (global {sp_global_start:.2f}..{sp_global_start+sp_dur:.2f}s)", flush=True)
            global_cursor = sp_global_start + sp_dur + handoff_gap

    outro_tail = 2.40
    total_video_s = round(global_cursor - handoff_gap + outro_tail, 2)
    if total_video_s > 299.0:
        raise RuntimeError(f"Total video duration {total_video_s}s exceeds 299s safety limit!")
    print(f"FINAL TOTAL CODE VIDEO DURATION = {total_video_s:.2f}s ({total_video_s/60:.2f} min)", flush=True)

    manifest = {
        "speed_factor": speed,
        "intro_lead_s": intro_lead,
        "outro_tail_s": outro_tail,
        "total_duration_s": total_video_s,
        "speakers": speaker_meta,
        "clips": clip_timings,
    }
    out_json = ANALYSIS_DIR / "code_timeline.json"
    out_json.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved manifest: {out_json}", flush=True)


if __name__ == "__main__":
    main()
