"""Transcribe RECORD VIDEO CODE.mp4 segment-by-segment using silence detection + Whisper
so we can pinpoint clean takes for Rayhan, Paundra, and Binar without long-form drift.
"""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

import numpy as np
import torch
from transformers import pipeline

ROOT_DIR = Path(__file__).resolve().parent.parent
VIDEO_PATH = ROOT_DIR / "RECORD VIDEO CODE.mp4"
OUT_DIR = ROOT_DIR / "video-code-project" / "analysis"
OUT_DIR.mkdir(parents=True, exist_ok=True)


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


def detect_silences(path: Path, dur: float, noise_db: str = "-34dB", min_dur: float = 0.55) -> list[tuple[float, float]]:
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
        silences.append((cur_start, dur))
    return silences


def build_chunks(dur: float, silences: list[tuple[float, float]], max_chunk_s: float = 22.0) -> list[tuple[float, float]]:
    raw: list[tuple[float, float]] = []
    cur = 0.0
    for sa, sb in silences:
        if sa > cur + 0.15:
            raw.append((cur, sa))
        cur = max(cur, sb)
    if cur < dur - 0.15:
        raw.append((cur, dur))

    # Merge tiny neighbors if combined <= 14s and gap < 0.9s; split > max_chunk_s
    merged: list[tuple[float, float]] = []
    for a, b in raw:
        if merged and (a - merged[-1][1]) < 0.85 and (b - merged[-1][0]) <= 14.0:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))

    final_chunks: list[tuple[float, float]] = []
    for a, b in merged:
        if (b - a) <= max_chunk_s:
            final_chunks.append((a, b))
        else:
            t = a
            while t < b - 0.5:
                nxt = min(b, t + max_chunk_s)
                final_chunks.append((t, nxt))
                t = nxt
    return final_chunks


def main() -> None:
    dur = probe_duration(VIDEO_PATH)
    silences = detect_silences(VIDEO_PATH, dur)
    chunks = build_chunks(dur, silences)
    print(f"Video duration={dur:.2f}s | {len(silences)} silences | {len(chunks)} speech chunks", flush=True)

    # Decode entire audio once into RAM (16kHz mono float32 ~ 44MB for 11.5 min)
    proc = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(VIDEO_PATH),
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
    audio = np.frombuffer(proc.stdout, dtype=np.float32)

    torch.set_num_threads(max(1, torch.get_num_threads() or 8))
    asr = pipeline(
        "automatic-speech-recognition",
        model="openai/whisper-small",
        device="cpu",
        dtype=torch.float32,
    )

    records = []
    for idx, (a, b) in enumerate(chunks):
        i0 = max(0, int((a - 0.08) * 16000))
        i1 = min(len(audio), int((b + 0.08) * 16000))
        seg = audio[i0:i1]
        if len(seg) < 3200:
            continue
        out = asr(
            {"array": seg, "sampling_rate": 16000},
            generate_kwargs={"language": "indonesian", "task": "transcribe"},
        )
        txt = out.get("text", "").strip()
        rec = {
            "idx": idx,
            "start": round(a, 2),
            "end": round(b, 2),
            "dur": round(b - a, 2),
            "text": txt,
        }
        records.append(rec)
        print(f"[{idx:02d}] {a:6.2f} -> {b:6.2f} ({b-a:5.2f}s): {txt}", flush=True)

    out_path = OUT_DIR / "zoom_raw_transcript.json"
    out_path.write_text(
        json.dumps(
            {
                "video": VIDEO_PATH.name,
                "duration_s": round(dur, 3),
                "silences": [{"start": round(s, 3), "end": round(e, 3)} for s, e in silences],
                "segments": records,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"Saved: {out_path}", flush=True)


if __name__ == "__main__":
    main()
