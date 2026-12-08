"""Narrator voice: turns hook lines ("¿Cómo sobrevivió?") into speech.

Two engines, both free for commercial use:
- chatterbox (default): Resemble AI's Chatterbox, MIT licence. Expressive and animated; its
  `narrator_energy` (exaggeration) makes it sound like a hype shorts narrator. Needs the optional
  libraries in requirements-voice.txt (~3 GB of model files downloaded once). Every line is checked
  with Whisper: lines it garbles or that ramble on are generated again, and the tail is trimmed.
- piper: small, fast and offline, CC0 Spanish voices, but flat. Used when Chatterbox is not
  installed, or when narrator_engine is "piper".
The Piper voice model (~60 MB) is downloaded once into the voices/ folder the first time it is needed.
"""
from __future__ import annotations

import difflib
import hashlib
import re
import subprocess
import unicodedata
import urllib.request
import wave
from pathlib import Path

import numpy as np

from .config import Config
from .effects import ROOT

VOICE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/{lang}/{loc}/{name}/{q}/{voice}.onnx"
# what the Piper voice reads to give Chatterbox a Spanish accent to copy (the voice is CC0)
REF_TEXT = ("¡Atención! Lo que vas a ver ahora es increíble. Nadie esperaba que lo lograra, "
            "pero mira lo que pasó después.")
TRIES = 4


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
    """Make the TTS sound like a shorts narrator: compressed and full (Piper also deeper)."""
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


def _piper_wav(text: str, voice: str, out: Path, length_scale: float = 1.0, noise: float = 0.6) -> None:
    try:
        from piper_tts import SynthesisConfig
    except ImportError:
        from piper import SynthesisConfig
    with wave.open(str(out), "wb") as wf:
        _piper(voice).synthesize_wav(
            text, wf, syn_config=SynthesisConfig(length_scale=length_scale, noise_scale=noise))


def engine(cfg: Config) -> str:
    """The engine that will really speak: chatterbox falls back to piper when not installed."""
    want = (cfg.narrator_engine or "chatterbox").strip().lower()
    if want not in ("chatterbox", "piper"):
        raise ValueError(f"narrator_engine '{cfg.narrator_engine}' should be chatterbox or piper")
    if want == "chatterbox" and "fallback" not in _loaded:
        try:
            import chatterbox.mtl_tts  # noqa: F401
        except Exception as e:  # not installed, or a broken install
            print(f"[voice] Chatterbox is not available ({type(e).__name__}: {e}); using the Piper "
                  "voice. Install requirements-voice.txt for the animated narrator.")
            _loaded["fallback"] = True
    return "piper" if want == "piper" or _loaded.get("fallback") else "chatterbox"


# --- checking a generated line ---------------------------------------------------------------

def _norm(text: str) -> str:
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if unicodedata.category(c) != "Mn")
    return " ".join(re.sub(r"[^a-z0-9ñ ]+", " ", text).split())


def similarity(said: str, wanted: str) -> float:
    """0-1: how close the transcription is to the line we asked for."""
    return difflib.SequenceMatcher(None, _norm(said), _norm(wanted)).ratio()


def max_seconds(text: str) -> float:
    """Longest a line may take; Chatterbox sometimes keeps talking after the text ends."""
    return 1.2 + 0.6 * len(text.split()) + 0.5 * text.count("...")


def _whisper(cfg: Config):
    if "whisper" not in _loaded:
        from faster_whisper import WhisperModel
        _loaded["whisper"] = WhisperModel(cfg.whisper_model, device="cpu", compute_type="int8")
    return _loaded["whisper"]


def check(wav: Path, text: str, cfg: Config) -> tuple[float, float, float]:
    """(similarity, first word start, last word end) of a generated line."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, np.float32)
    lang = (cfg.language or cfg.narrator_voice[:2] or "es")[:2]
    segs, _ = _whisper(cfg).transcribe(audio, language=lang, word_timestamps=True, vad_filter=False)
    words = [w for s in segs for w in (s.words or [])]
    if not words:
        return 0.0, 0.0, 0.0
    said = " ".join(w.word for w in words)
    return similarity(said, text), words[0].start, words[-1].end


# --- chatterbox ------------------------------------------------------------------------------

def _chatterbox():
    if "chatterbox" not in _loaded:
        import torch
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"[voice] loading the Chatterbox narrator on {dev} (first time downloads ~3 GB)...")
        _loaded["chatterbox"] = ChatterboxMultilingualTTS.from_pretrained(device=dev)
    return _loaded["chatterbox"]


def reference(cfg: Config) -> str | None:
    """Voice Chatterbox copies: narrator_ref file, 'builtin' (its own voice), or by default the
    Piper voice reading a sentence, which keeps the narrator male with a Spanish accent."""
    ref = (cfg.narrator_ref or "").strip()
    if ref.lower() == "builtin":
        return None
    if ref:
        path = Path(ref) if Path(ref).is_absolute() else ROOT / ref
        if not path.exists():
            raise FileNotFoundError(f"narrator_ref {path} does not exist")
        return str(path)
    out = ROOT / "voices" / f"ref_{cfg.narrator_voice}.wav"
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        _piper_wav(REF_TEXT, cfg.narrator_voice, out, length_scale=0.95, noise=0.7)
    return str(out)


def _chatterbox_wav(text: str, cfg: Config, out: Path) -> None:
    """Generate the line a few times if needed; keep the first clean take, trimmed to the words."""
    import torch
    import torchaudio
    model = _chatterbox()
    ref = reference(cfg)
    lang = (cfg.language or cfg.narrator_voice[:2] or "es")[:2]
    best = None
    for n in range(TRIES):
        torch.manual_seed(1234 + n)
        wav = model.generate(text, language_id=lang, audio_prompt_path=ref,
                             exaggeration=cfg.narrator_energy, cfg_weight=0.3, temperature=0.7)
        take = out.with_name(f"{out.stem}_take{n}.wav")
        torchaudio.save(str(take), wav, model.sr)
        score, start, end = check(take, text, cfg)
        ok = score >= 0.8 and end - start <= max_seconds(text)
        if best is None or (ok, score) > (best[0], best[1]):
            best = (ok, score, start, end, take)
        if ok:
            break
        print(f"[voice] take {n + 1} of '{text}' was off (match {score:.0%}), trying again")
    ok, score, start, end, take = best
    if not ok:
        print(f"[voice] best take of '{text}' only matches {score:.0%}; check how it sounds")
    a, b = max(0.0, start - 0.06), end + 0.18
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(take), "-ss", f"{a:.3f}", "-to", f"{b:.3f}",
                    "-af", f"afade=t=out:st={max(0.0, b - a - 0.1):.3f}:d=0.1", str(out)], check=True)
    for f in out.parent.glob(f"{out.stem}_take*.wav"):
        f.unlink()


def synthesize(text: str, cfg: Config, out_dir: Path) -> tuple[Path, float]:
    """Speak one line; returns (wav file, seconds). Cached by text + voice settings."""
    eng = engine(cfg)
    extra = f"{cfg.narrator_energy}|{cfg.narrator_ref}" if eng == "chatterbox" else ""
    key = hashlib.sha1(f"{eng}|{cfg.narrator_voice}|{cfg.narrator_speed}|{extra}|{text}"
                       .encode()).hexdigest()[:12]
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"vo_{key}.wav"
    if not out.exists():
        raw = out_dir / f"vo_{key}_raw.wav"
        if eng == "chatterbox":
            _chatterbox_wav(text, cfg, raw)
            pitch = 1.0  # keep the natural voice; only Piper gets the deeper narrator tone
        else:
            _piper_wav(text, cfg.narrator_voice, raw)
            pitch = 0.94
        with wave.open(str(raw)) as wf:
            rate = wf.getframerate()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                        narrator_filter(rate, pitch=pitch, speed=cfg.narrator_speed), str(out)], check=True)
        raw.unlink()
    with wave.open(str(out)) as wf:
        return out, wf.getnframes() / wf.getframerate()
