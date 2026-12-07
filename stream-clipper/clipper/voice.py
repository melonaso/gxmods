"""Narrator voice: turns hook lines ("¿Cómo sobrevivió?") into speech with Piper.

Piper is free, runs offline and its Spanish voices are CC0 / public domain. The voice model
(~60 MB) is downloaded once into the voices/ folder the first time it is needed.
"""
from __future__ import annotations

import hashlib
import subprocess
import urllib.request
import wave
from pathlib import Path

from .config import Config
from .effects import ROOT

VOICE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/{lang}/{loc}/{name}/{q}/{voice}.onnx"


def model_path(voice: str, folder: Path | None = None) -> Path:
    """Path to the voice model, downloading it the first time ('es_ES-davefx-medium')."""
    folder = folder or ROOT / "voices"
    onnx = folder / f"{voice}.onnx"
    if onnx.exists() and onnx.with_suffix(".onnx.json").exists():
        return onnx
    try:
        loc, name, q = voice.split("-")
    except ValueError:
        raise ValueError(f"narrator_voice '{voice}' should look like es_ES-davefx-medium") from None
    url = VOICE_URL.format(lang=loc.split("_")[0], loc=loc, name=name, q=q, voice=voice)
    folder.mkdir(parents=True, exist_ok=True)
    print(f"[voice] downloading narrator voice {voice} (once, ~60 MB)...")
    for src, dst in ((url, onnx), (url + ".json", onnx.with_suffix(".onnx.json"))):
        tmp = dst.with_suffix(dst.suffix + ".part")
        urllib.request.urlretrieve(src, tmp)
        tmp.replace(dst)
    return onnx


def narrator_filter(rate: int = 22050, pitch: float = 0.94, speed: float = 1.06) -> str:
    """Make the TTS sound like a shorts narrator: a bit deeper and faster, compressed, full."""
    return (f"highpass=f=60,asetrate={rate}*{pitch},aresample=48000,atempo={speed / pitch:.4f},"
            "equalizer=f=140:t=q:w=1.2:g=4,equalizer=f=3500:t=q:w=1.5:g=3,"
            "acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=4,"
            "alimiter=limit=0.9,aformat=sample_rates=48000:channel_layouts=stereo")


_loaded: dict[str, object] = {}


def _piper(voice: str):
    if voice not in _loaded:
        try:
            from piper_tts import PiperVoice
        except ImportError:
            from piper import PiperVoice
        _loaded[voice] = PiperVoice.load(str(model_path(voice)))
    return _loaded[voice]


def synthesize(text: str, cfg: Config, out_dir: Path) -> tuple[Path, float]:
    """Speak one line; returns (wav file, seconds). Cached by text + voice."""
    key = hashlib.sha1(f"{cfg.narrator_voice}|{cfg.narrator_speed}|{text}".encode()).hexdigest()[:12]
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"vo_{key}.wav"
    if not out.exists():
        try:
            from piper_tts import SynthesisConfig
        except ImportError:
            from piper import SynthesisConfig
        raw = out_dir / f"vo_{key}_raw.wav"
        with wave.open(str(raw), "wb") as wf:
            _piper(cfg.narrator_voice).synthesize_wav(
                text, wf, syn_config=SynthesisConfig(length_scale=1.0, noise_scale=0.6))
        with wave.open(str(raw)) as wf:
            rate = wf.getframerate()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                        narrator_filter(rate, speed=cfg.narrator_speed), str(out)], check=True)
        raw.unlink()
    with wave.open(str(out)) as wf:
        return out, wf.getnframes() / wf.getframerate()
