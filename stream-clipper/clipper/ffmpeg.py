"""Thin helpers around the ffmpeg / ffprobe executables."""
from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path


def require(binary: str = "ffmpeg") -> str:
    path = shutil.which(binary)
    if not path:
        raise RuntimeError(
            f"'{binary}' was not found on PATH. On Windows run: winget install Gyan.FFmpeg"
        )
    return path


def run(args: list[str], quiet: bool = True, cwd: str | Path | None = None) -> subprocess.CompletedProcess:
    cmd = [require("ffmpeg"), "-hide_banner", "-y"] + (["-loglevel", "error"] if quiet else []) + args
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                          cwd=cwd)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed ({proc.returncode}):\n{' '.join(cmd)}\n{proc.stderr[-3000:]}")
    return proc


def probe(path: str | Path) -> dict:
    cmd = [require("ffprobe"), "-v", "error", "-print_format", "json",
           "-show_format", "-show_streams", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {proc.stderr}")
    return json.loads(proc.stdout)


def video_info(path: str | Path) -> dict:
    info = probe(path)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    return {
        "duration": float(info["format"].get("duration", 0)),
        "width": int(v["width"]) if v else 0,
        "height": int(v["height"]) if v else 0,
        "has_audio": has_audio,
    }
