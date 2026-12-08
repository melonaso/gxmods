"""Dead space removal: jump cuts that skip the boring parts of a short.

Claude marks dead spans (walking, swimming, menus, waiting) in `remove`; optionally long quiet
pauses are found automatically. Everything else (effects, narrator, music, camera, captions)
is re-timed onto the shorter timeline.
"""
from __future__ import annotations

import re
import subprocess
from pathlib import Path

import numpy as np

from .config import Config

MIN_PIECE = 0.4   # kept pieces shorter than this are dropped (they would just flash)
PROTECT = 0.8     # never cut this close to an effect, a camera move or a music change


def _merge(spans: list[tuple[float, float]]) -> list[tuple[float, float]]:
    out: list[list[float]] = []
    for a, b in sorted(spans):
        if out and a <= out[-1][1] + 0.05:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return [(a, b) for a, b in out]


def _subtract(spans, holes):
    out = []
    for a, b in spans:
        pieces = [(a, b)]
        for ha, hb in holes:
            nxt = []
            for pa, pb in pieces:
                if hb <= pa or ha >= pb:
                    nxt.append((pa, pb))
                    continue
                if ha > pa:
                    nxt.append((pa, ha))
                if hb < pb:
                    nxt.append((hb, pb))
            pieces = nxt
        out += pieces
    return out


def loudness(src: Path, start: float, dur: float, step: float = 0.1) -> np.ndarray:
    """RMS level in dB every `step` seconds of the clip."""
    n = max(1, int(8000 * step))
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{start:.2f}", "-t", f"{dur:.2f}", "-i", str(src), "-vn",
         "-af", f"aresample=8000,asetnsamples={n},astats=metadata=1:reset=1,"
                "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-",
         "-f", "null", "-"], capture_output=True, text=True).stdout
    vals = [float(v) if v not in ("-inf", "inf", "nan") else -120.0
            for v in re.findall(r"RMS_level=(\S+)", out)]
    return np.array(vals, dtype=float)


def quiet_spans(levels: np.ndarray, min_len: float, step: float = 0.1, below: float = 25.0,
                pad: float = 0.2) -> list[tuple[float, float]]:
    """Spans at least min_len long that are `below` dB under the loud parts, minus some padding."""
    if levels.size == 0:
        return []
    loud = np.percentile(levels, 95)
    quiet = levels < max(loud - below, -70.0)
    spans, start = [], None
    for i, q in enumerate(list(quiet) + [False]):
        if q and start is None:
            start = i
        elif not q and start is not None:
            a, b = start * step + pad, i * step - pad
            if b - a >= min_len - 2 * pad:
                spans.append((round(a, 2), round(b, 2)))
            start = None
    return spans


def protected(clip) -> list[tuple[float, float]]:
    """Moments that must stay: effects, narrator lines, camera moves, music changes (clip-relative)."""
    s = clip.start
    out = [(e.at - s - PROTECT, e.at - s + PROTECT) for e in clip.effects]
    out += [(c.at - s - 0.3, c.at - s + c.dur + 0.3) for c in clip.cuts]
    out += [(m.at - s - 0.3, m.at - s + 0.3) for m in clip.music]
    # a spoken line takes about 0.4 s per word
    out += [(v.at - s - 0.3, v.at - s + 0.4 * len(v.text.split()) + 0.6) for v in clip.voiceover]
    return out


def keep_spans(clip, cfg: Config, src: Path | None = None) -> list[tuple[float, float]] | None:
    """Clip-relative pieces to keep, or None when nothing is cut."""
    dur = clip.end - clip.start
    cut = []
    if cfg.cut_dead_space:
        cut += [(max(0.0, r.start - clip.start), min(dur, r.end - clip.start))
                for r in clip.remove if r.end > r.start]
    if cfg.cut_silence and src is not None:
        auto = _subtract(quiet_spans(loudness(src, clip.start, dur), cfg.silence_seconds), protected(clip))
        auto = [(a, b) for a, b in auto if b - a >= cfg.silence_seconds * 0.6]
        cut += auto
    cut = [(a, b) for a, b in _merge(cut) if b - a > 0.1]
    if not cut:
        return None
    keep = [(a, b) for a, b in _subtract([(0.0, dur)], cut) if b - a >= MIN_PIECE]
    total = sum(b - a for a, b in keep)
    if total < min(5.0, dur * 0.3):
        print("[cuts] removing dead space would leave too little of the clip; keeping it whole")
        return None
    return [(round(a, 2), round(b, 2)) for a, b in keep]


def to_out(t: float, keep: list[tuple[float, float]]) -> float:
    """Clip-relative time -> time in the shortened clip. Inside a removed part it moves to
    where the next kept piece starts."""
    acc = 0.0
    for a, b in keep:
        if t < a:
            return acc
        if t <= b:
            return acc + (t - a)
        acc += b - a
    return acc


def is_kept(t: float, keep) -> bool:
    return any(a <= t <= b for a, b in keep)


def condense(clip, keep):
    """The clip with every time moved onto the shortened timeline (still VOD-based: start + t)."""
    s = clip.start
    m = lambda t: round(s + to_out(t - s, keep), 2)  # noqa: E731
    total = sum(b - a for a, b in keep)
    cuts = []
    for c in clip.cuts:
        a, b = m(c.at), m(c.at + c.dur)
        if b - a >= 0.2:
            cuts.append(c.model_copy(update={"at": a, "dur": round(b - a, 2)}))
    return clip.model_copy(update={
        "end": round(s + total, 2),
        "effects": [e.model_copy(update={"at": m(e.at)}) for e in clip.effects],
        "voiceover": [v.model_copy(update={"at": m(v.at)}) for v in clip.voiceover],
        "music": [x.model_copy(update={"at": m(x.at)}) for x in clip.music],
        "cuts": cuts,
        "frame": [f.model_copy(update={"at": m(f.at)}) for f in clip.frame],
        "remove": [],
    })


def remap_words(words: list[dict], keep) -> list[dict]:
    """Caption words (clip-relative) onto the shortened timeline; words in cut parts go."""
    out = []
    for w in words:
        if not is_kept(w["start"], keep):
            continue
        out.append({**w, "start": round(to_out(w["start"], keep), 3),
                    "end": round(to_out(min(w["end"], _piece_end(w["start"], keep)), keep), 3)})
    return out


def _piece_end(t: float, keep) -> float:
    for a, b in keep:
        if a <= t <= b:
            return b
    return t


def out_pieces(keep) -> list[tuple[float, float]]:
    """Where each kept piece sits on the shortened timeline."""
    out, acc = [], 0.0
    for a, b in keep:
        out.append((round(acc, 2), round(acc + b - a, 2)))
        acc += b - a
    return out


def video_select(keep) -> str:
    """Filters that keep only the pieces, with fresh timestamps (after fps=30)."""
    expr = "+".join(f"between(t,{a},{b})" for a, b in keep)
    return f"select='{expr}',setpts=N/30/TB"


def audio_pieces(keep, label: str = "[0:a]", out: str = "[gcut]") -> str:
    """Audio of the kept pieces joined with tiny fades so the cuts don't click."""
    n = len(keep)
    parts = [f"{label}asplit={n}" + "".join(f"[ac{i}]" for i in range(n))] if n > 1 else []
    names = []
    for i, (a, b) in enumerate(keep):
        src = f"[ac{i}]" if n > 1 else label
        d = b - a
        parts.append(f"{src}atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,"
                     f"afade=t=out:st={max(0.0, d - 0.02):.3f}:d=0.02[ap{i}]")
        names.append(f"[ap{i}]")
    parts.append(f"{''.join(names)}concat=n={n}:v=0:a=1{out}")
    return ";".join(parts)
