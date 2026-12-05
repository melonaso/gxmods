"""Sound effects and stickers that Claude can place on the punchline of a short."""
from __future__ import annotations

from pathlib import Path

from .config import Config

ROOT = Path(__file__).resolve().parent.parent  # the stream-clipper folder
SFX_EXT = (".mp3", ".wav", ".m4a", ".ogg")
STICKER_EXT = (".png",)


def folder(path: str | None) -> Path | None:
    """A configured folder: as given (relative to where you run), else inside stream-clipper."""
    if not path:
        return None
    p = Path(path)
    if p.is_dir():
        return p
    alt = ROOT / path
    return alt if alt.is_dir() else None


def _index(path: str | None, ext: tuple[str, ...]) -> dict[str, Path]:
    d = folder(path)
    if not d:
        return {}
    return {f.stem.lower(): f for f in sorted(d.iterdir()) if f.suffix.lower() in ext}


def available(cfg: Config) -> tuple[list[str], list[str]]:
    return list(_index(cfg.sfx, SFX_EXT)), list(_index(cfg.stickers, STICKER_EXT))


def resolve(cfg: Config, clip_start: float, clip_end: float, effects) -> dict:
    """Turn a clip's effects (VOD times + names) into files and clip-relative times.

    Unknown names are skipped with a warning instead of failing the render.
    """
    sfx_files, sticker_files = _index(cfg.sfx, SFX_EXT), _index(cfg.stickers, STICKER_EXT)
    out = {"sfx": [], "stickers": [], "texts": []}
    for e in effects:
        t = e.at - clip_start
        if not 0 <= t < clip_end - clip_start:
            print(f"[effects] skipped effect at {e.at:.1f}s: outside the clip")
            continue
        for name, files, key in ((e.sfx, sfx_files, "sfx"), (e.sticker, sticker_files, "stickers")):
            if not name:
                continue
            f = files.get(name.strip().lower())
            if f:
                out[key].append((t, f))
            else:
                print(f"[effects] no {key} named '{name}' (have: {', '.join(files) or 'none'})")
        if e.text.strip():
            out["texts"].append((t, e.text.strip()))
    return out
