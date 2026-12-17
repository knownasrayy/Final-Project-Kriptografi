"""Master the 3 EllipGuard VO recordings (gentle pause compression, EBU R128 -16 LUFS)
and extract exact segment-level timestamps on the final video timeline.
"""

from __future__ import annotations

import json
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import torch
from transformers import pipeline

ROOT_DIR = Path(__file__).resolve().parent.parent
PROJECT_DIR = ROOT_DIR / "video-demo-project"
ANALYSIS_DIR = PROJECT_DIR / "analysis"
AUDIO_OUT_DIR = PROJECT_DIR / "assets" / "audio"
AUDIO_OUT_DIR.mkdir(parents=True, exist_ok=True)
ANALYSIS_DIR.mkdir(parents=True, exist_ok=True)

RAW_SOURCES = [
    ("vo1_rayhan", "Rayhan", ROOT_DIR / "VO BAGIAN 1 - RAYHAN.wav"),
    ("vo2_paundra", "Paundra", ROOT_DIR / "VO BAGIAN 2 - PAUNDRA.mp3"),
    ("vo3_binar", "Binar", ROOT_DIR / "VO BAGIAN 3 - BINAR.wav"),
]


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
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
    return float(out)


def detect_silences(path: Path, duration: float, noise_db: str = "-35dB", min_dur: float = 0.35) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(path),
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
    silences: list[tuple[float, float]] = []
    cur_start: float | None = None
    for line in proc.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([0-9.]+)", line)
        m2 = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m1:
            cur_start = float(m1.group(1))
        if m2 and cur_start is not None:
            silences.append((cur_start, float(m2.group(1))))
            cur_start = None
    if cur_start is not None:
        silences.append((cur_start, duration))
    return silences


def build_keep_intervals(
    duration: float,
    silences: list[tuple[float, float]],
    lead_keep: float = 0.08,
    trail_keep: float = 0.08,
    max_internal_pause: float = 0.22,
) -> list[tuple[float, float]]:
    """Convert silence spans into speech intervals that keep up to `max_internal_pause` natural pause."""
    raw_speech: list[tuple[float, float]] = []
    cur = 0.0
    for s_start, s_end in silences:
        if s_start > cur + 0.05:
            raw_speech.append((cur, s_start))
        cur = max(cur, s_end)
    if cur < duration - 0.05:
        raw_speech.append((cur, duration))

    if not raw_speech:
        return [(0.0, duration)]

    half_pause = max_internal_pause / 2.0
    padded: list[tuple[float, float]] = []
    for idx, (a, b) in enumerate(raw_speech):
        left = max(0.0, a - (lead_keep if idx == 0 else half_pause))
        right = min(duration, b + (trail_keep if idx == len(raw_speech) - 1 else half_pause))
        if padded and left <= padded[-1][1] + 0.02:
            padded[-1] = (padded[-1][0], max(padded[-1][1], right))
        else:
            padded.append((left, right))
    return padded


def process_voice_track(
    src_path: Path,
    out_wav: Path,
    atempo: float = 1.025,
    max_internal_pause: float = 0.22,
) -> float:
    dur = probe_duration(src_path)
    silences = detect_silences(src_path, dur, noise_db="-35dB", min_dur=0.35)
    keeps = build_keep_intervals(dur, silences, max_internal_pause=max_internal_pause)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        seg_files: list[Path] = []
        for idx, (a, b) in enumerate(keeps):
            seg_wav = tmp / f"seg_{idx:03d}.wav"
            seg_len = max(0.05, b - a)
            fade_d = min(0.015, seg_len / 4.0)
            fade_out_st = max(0.0, seg_len - fade_d)
            af = f"afade=t=in:st=0:d={fade_d:.4f},afade=t=out:st={fade_out_st:.4f}:d={fade_d:.4f}"
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-ss",
                    f"{a:.4f}",
                    "-to",
                    f"{b:.4f}",
                    "-i",
                    str(src_path),
                    "-af",
                    af,
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(seg_wav),
                ],
                check=True,
            )
            seg_files.append(seg_wav)

        concat_txt = tmp / "concat.txt"
        concat_txt.write_text(
            "\n".join(f"file '{p.as_posix()}'" for p in seg_files),
            encoding="utf-8",
        )
        merged_wav = tmp / "merged.wav"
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
                str(merged_wav),
            ],
            check=True,
        )

        # Clean studio EQ + gentle compression + slight atempo (pitch-preserving) + two-pass loudnorm (-16 LUFS)
        pre_chain = f"highpass=f=75,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=110,atempo={atempo:.4f}"
        styled_wav = tmp / "styled.wav"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(merged_wav),
                "-af",
                pre_chain,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(styled_wav),
            ],
            check=True,
        )

        # Pass 1: measure loudnorm stats
        p1 = subprocess.run(
            [
                "ffmpeg",
                "-i",
                str(styled_wav),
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
            raise RuntimeError(f"Failed to parse loudnorm JSON for {src_path.name}")
        stats = json.loads(m.group(0))

        # Pass 2: apply linear loudnorm
        ln_filter = (
            f"loudnorm=I=-16:TP=-1.5:LRA=11:linear=true:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}"
        )
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(styled_wav),
                "-af",
                ln_filter,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(out_wav),
            ],
            check=True,
        )

    return probe_duration(out_wav)


def transcribe_segments(wav_path: Path, asr) -> list[dict]:
    dur = probe_duration(wav_path)
    # Split on shorter natural pauses (>=0.18s at -34dB) for tight sentence-level timestamps
    silences = detect_silences(wav_path, dur, noise_db="-34dB", min_dur=0.18)
    intervals: list[tuple[float, float]] = []
    cur = 0.0
    for s_a, s_b in silences:
        if s_a > cur + 0.12:
            intervals.append((cur, s_a))
        cur = max(cur, s_b)
    if cur < dur - 0.12:
        intervals.append((cur, dur))

    # Merge ultra-short fragments (< 0.8s) with neighbor
    merged: list[tuple[float, float]] = []
    for a, b in intervals:
        if merged and (b - a) < 0.7 and (a - merged[-1][1]) < 0.4:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))

    segs: list[dict] = []
    for a, b in merged:
        proc = subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-ss",
                f"{max(0.0, a - 0.05):.3f}",
                "-to",
                f"{min(dur, b + 0.05):.3f}",
                "-i",
                str(wav_path),
                "-ar",
                "16000",
                "-ac",
                "1",
                "-f",
                "f32le",
                "-",
            ],
            capture_output=True,
            check=True,
        )
        arr = np.frombuffer(proc.stdout, dtype=np.float32)
        if len(arr) < 1600:
            continue
        out = asr(
            {"array": arr, "sampling_rate": 16000},
            generate_kwargs={"language": "indonesian", "task": "transcribe"},
        )
        segs.append(
            {
                "start": round(a, 2),
                "end": round(b, 2),
                "dur": round(b - a, 2),
                "text": out.get("text", "").strip(),
            }
        )
    return segs


def main() -> None:
    durations: dict[str, float] = {}
    out_paths: dict[str, Path] = {}

    for key, speaker, src in RAW_SOURCES:
        out_wav = AUDIO_OUT_DIR / f"{key}.wav"
        dur = process_voice_track(src, out_wav, atempo=1.025, max_internal_pause=0.22)
        durations[key] = round(dur, 3)
        out_paths[key] = out_wav
        print(f"Mastered {key} ({speaker}): {dur:.2f}s -> {out_wav.name}", flush=True)

    sum_vo = sum(durations.values())
    print(f"Combined mastered VO duration: {sum_vo:.2f}s", flush=True)
    if sum_vo > 292.0:
        raise RuntimeError(f"Combined VO {sum_vo:.2f}s too long to fit safely under 300s with intro/outro!")

    # Compute exact global offsets on video timeline
    intro_lead = 1.80
    gap_1_to_2 = 0.45
    gap_2_to_3 = 0.45
    outro_tail = 3.00

    vo1_start = intro_lead
    vo1_end = vo1_start + durations["vo1_rayhan"]
    vo2_start = round(vo1_end + gap_1_to_2, 3)
    vo2_end = vo2_start + durations["vo2_paundra"]
    vo3_start = round(vo2_end + gap_2_to_3, 3)
    vo3_end = vo3_start + durations["vo3_binar"]
    total_video_dur = round(min(299.0, vo3_end + outro_tail), 2)

    print(
        f"Global timeline: VO1 [{vo1_start:.2f}..{vo1_end:.2f}] | "
        f"VO2 [{vo2_start:.2f}..{vo2_end:.2f}] | VO3 [{vo3_start:.2f}..{vo3_end:.2f}] | "
        f"TOTAL={total_video_dur:.2f}s ({total_video_dur/60:.2f}m)",
        flush=True,
    )

    torch.set_num_threads(max(1, (torch.get_num_threads() or 8)))
    asr = pipeline(
        "automatic-speech-recognition",
        model="openai/whisper-small",
        device="cpu",
        torch_dtype=torch.float32,
    )

    offsets = {
        "vo1_rayhan": vo1_start,
        "vo2_paundra": vo2_start,
        "vo3_binar": vo3_start,
    }

    report = {
        "timeline": {
            "intro_lead_s": intro_lead,
            "vo1_start_s": round(vo1_start, 3),
            "vo1_end_s": round(vo1_end, 3),
            "vo2_start_s": round(vo2_start, 3),
            "vo2_end_s": round(vo2_end, 3),
            "vo3_start_s": round(vo3_start, 3),
            "vo3_end_s": round(vo3_end, 3),
            "total_video_duration_s": total_video_dur,
        },
        "tracks": {},
    }

    for key, speaker, _ in RAW_SOURCES:
        segs = transcribe_segments(out_paths[key], asr)
        off = offsets[key]
        print(f"\n=== MASTERED SEGMENTS: {key} (offset +{off:.2f}s) ===", flush=True)
        for s in segs:
            s["global_start"] = round(off + s["start"], 2)
            s["global_end"] = round(off + s["end"], 2)
            print(
                f"  local [{s['start']:6.2f}..{s['end']:6.2f}] | global [{s['global_start']:6.2f}..{s['global_end']:6.2f}]: {s['text']}",
                flush=True,
            )
        report["tracks"][key] = {
            "speaker": speaker,
            "file": f"assets/audio/{key}.wav",
            "duration_s": durations[key],
            "global_start_s": round(off, 3),
            "segments": segs,
        }

    out_json = ANALYSIS_DIR / "vo_master_timestamps.json"
    out_json.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved mastered timestamp map: {out_json}", flush=True)


if __name__ == "__main__":
    main()
