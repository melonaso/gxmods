"""Cheap "something happened here" signals: audio loudness and chat activity."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np

from .ffmpeg import require

SR = 8000  # low sample rate is plenty for loudness


def loudness_per_second(video: Path) -> np.ndarray:
    """RMS loudness in dB for every second of audio."""
    cmd = [require("ffmpeg"), "-hide_banner", "-loglevel", "error", "-i", str(video),
           "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.decode(errors="replace"))
    samples = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    n = len(samples) // SR
    if n == 0:
        return np.zeros(0)
    frames = samples[: n * SR].reshape(n, SR)
    rms = np.sqrt(np.mean(frames ** 2, axis=1)) + 1e-9
    return 20 * np.log10(rms)


def is_silent(loud_db: np.ndarray, threshold_db: float = -60.0) -> bool:
    """True when the whole audio track is (near) silent, e.g. a screen recording without sound."""
    return len(loud_db) == 0 or float(np.max(loud_db)) < threshold_db


def chat_per_second(chat_json: Path | None, duration: int) -> np.ndarray:
    counts = np.zeros(max(duration, 1))
    if not chat_json or not Path(chat_json).exists():
        return counts
    for m in json.loads(Path(chat_json).read_text(encoding="utf-8")):
        i = int(m["t"])
        if 0 <= i < len(counts):
            counts[i] += 1
    return counts


def zscore(x: np.ndarray, window: int = 5) -> np.ndarray:
    if len(x) == 0 or np.std(x) == 0:
        return np.zeros_like(x)
    # pad with edge values (not zeros: loudness is in negative dB, zeros would fake a peak)
    padded = np.pad(x.astype(float), (window // 2, window - 1 - window // 2), mode="edge")
    smooth = np.convolve(padded, np.ones(window) / window, mode="valid")
    return (smooth - smooth.mean()) / (smooth.std() + 1e-9)


def excitement(loud: np.ndarray, chat: np.ndarray) -> np.ndarray:
    """Combined per-second score. Chat spikes lag the moment by ~5-10 s, so shift them back."""
    n = len(loud)
    chat = np.resize(chat, n) if len(chat) else np.zeros(n)
    chat_shifted = np.concatenate([chat[7:], np.zeros(min(7, n))])[:n]
    score = zscore(loud)
    if chat_shifted.any():
        score = 0.5 * score + 0.5 * zscore(chat_shifted, window=10)
    return score


def top_peaks(score: np.ndarray, count: int, min_gap: int = 60,
              min_score: float = 0.5) -> list[int]:
    """Indices of the highest peaks (z-score >= min_score), at least `min_gap` seconds apart."""
    order = np.argsort(score, kind="stable")[::-1]
    picked: list[int] = []
    for i in order:
        if score[i] < min_score:
            break
        if all(abs(int(i) - p) >= min_gap for p in picked):
            picked.append(int(i))
        if len(picked) >= count:
            break
    return sorted(picked)


def summarize_windows(score: np.ndarray, window: int | None = None) -> list[tuple[int, float]]:
    """(start_second, mean score) for each window - fed to Claude as hints."""
    if window is None:  # 30 s windows for long VODs, smaller for short videos
        window = int(min(30, max(2, len(score) // 10)))
    return [(i, float(score[i:i + window].mean())) for i in range(0, len(score), window)]
