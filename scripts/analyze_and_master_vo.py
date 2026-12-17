"""Analyze and transcribe the 3 raw EllipGuard VO recordings with Whisper (transformers)."""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

import numpy as np
import torch
from transformers import pipeline

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "video-demo-project" / "analysis"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VO_FILES = [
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


def detect_silences(path: Path, duration: float) -> list[dict[str, float]]:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-i",
            str(path),
            "-af",
            "silencedetect=noise=-35dB:d=0.35",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    silences: list[dict[str, float]] = []
    cur_start: float | None = None
    for line in proc.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        m_end = re.search(
            r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", line
        )
        if m_start:
            cur_start = float(m_start.group(1))
        if m_end and cur_start is not None:
            end_val = float(m_end.group(1))
            dur_val = float(m_end.group(2))
            silences.append({"start": round(cur_start, 3), "end": round(end_val, 3), "duration": round(dur_val, 3)})
            cur_start = None
    if cur_start is not None:
        silences.append(
            {
                "start": round(cur_start, 3),
                "end": round(duration, 3),
                "duration": round(max(0.0, duration - cur_start), 3),
            }
        )
    return silences


def decode_audio_16k_mono(path: Path) -> np.ndarray:
    proc = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(path),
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
    return np.frombuffer(proc.stdout, dtype=np.float32)


def main() -> None:
    torch.set_num_threads(max(1, (torch.get_num_threads() or 8)))
    print("Loading openai/whisper-small via transformers...", flush=True)
    asr = pipeline(
        "automatic-speech-recognition",
        model="openai/whisper-small",
        device="cpu",
        torch_dtype=torch.float32,
    )

    results: dict[str, dict] = {}
    for key, speaker, path in VO_FILES:
        if not path.exists():
            raise FileNotFoundError(f"Missing audio file: {path}")
        duration = probe_duration(path)
        silences = detect_silences(path, duration)
        audio = decode_audio_16k_mono(path)

        print(f"\n=== TRANSCRIBING {key} ({speaker}, {duration:.2f}s) ===", flush=True)
        out = asr(
            {"array": audio, "sampling_rate": 16000},
            chunk_length_s=30,
            stride_length_s=5,
            return_timestamps=True,
            generate_kwargs={"language": "indonesian", "task": "transcribe"},
        )
        chunks = []
        for ch in out.get("chunks", []):
            ts = ch.get("timestamp", (None, None))
            chunks.append(
                {
                    "start": round(float(ts[0]), 3) if ts[0] is not None else None,
                    "end": round(float(ts[1]), 3) if ts[1] is not None else None,
                    "text": ch.get("text", "").strip(),
                }
            )
            print(f"  [{chunks[-1]['start']} -> {chunks[-1]['end']}] {chunks[-1]['text']}", flush=True)

        results[key] = {
            "speaker": speaker,
            "file": path.name,
            "duration_s": round(duration, 3),
            "silences": silences,
            "full_text": out.get("text", "").strip(),
            "chunks": chunks,
        }

    out_path = OUT_DIR / "vo_raw_transcript.json"
    out_path.write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved raw transcript & silence map to: {out_path}", flush=True)


if __name__ == "__main__":
    main()
