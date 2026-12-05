"""Local speech-to-text with faster-whisper, keeping word-level timestamps."""
from __future__ import annotations

import json
from pathlib import Path


def transcribe(video: Path, out_json: Path, model_size: str = "small",
               language: str | None = None, device: str = "auto") -> list[dict]:
    from faster_whisper import WhisperModel

    compute = "int8"
    if device in ("auto", "cuda"):
        try:
            import ctranslate2
            if ctranslate2.get_cuda_device_count() > 0:
                device, compute = "cuda", "float16"
            else:
                device = "cpu"
        except Exception:
            device = "cpu"

    print(f"[transcribe] whisper '{model_size}' on {device} ({compute}) - long VODs take a while on CPU")
    model = WhisperModel(model_size, device=device, compute_type=compute)
    segments, info = model.transcribe(str(video), language=language, word_timestamps=True,
                                      vad_filter=True)
    result = []
    for seg in segments:
        result.append({
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
            "text": seg.text.strip(),
            "words": [{"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip()}
                      for w in (seg.words or [])],
        })
        if len(result) % 50 == 0:
            print(f"[transcribe] {seg.end/60:.1f} min processed")
    out_json.write_text(json.dumps({"language": info.language, "segments": result},
                                   ensure_ascii=False), encoding="utf-8")
    return result


def load(path: Path) -> list[dict]:
    return json.loads(path.read_text(encoding="utf-8"))["segments"]


def words_between(segments: list[dict], start: float, end: float) -> list[dict]:
    """All words overlapping [start, end], re-timed relative to `start`."""
    out = []
    for seg in segments:
        if seg["end"] < start or seg["start"] > end:
            continue
        for w in seg.get("words", []):
            if w["end"] <= start or w["start"] >= end or not w["word"]:
                continue
            out.append({"start": max(0.0, w["start"] - start),
                        "end": min(end, w["end"]) - start,
                        "word": w["word"]})
    return out


def fmt_ts(seconds: float) -> str:
    seconds = max(0, int(seconds))
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"
