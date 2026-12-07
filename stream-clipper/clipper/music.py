"""Background music that follows the story: one mood per part of the short.

music/ can hold songs directly, or mood folders (music/tension, music/hype, music/funny...).
Claude marks where the mood changes (tension while hunting, hype on the kill) and each part
gets a song from that mood's folder.
"""
from __future__ import annotations

from pathlib import Path

from .config import Config

MUSIC_EXT = (".mp3", ".m4a", ".wav", ".ogg", ".flac", ".aac")


def _songs(folder: Path) -> list[Path]:
    return sorted(f for f in folder.iterdir() if f.is_file() and f.suffix.lower() in MUSIC_EXT)


def library(cfg: Config) -> dict[str, list[Path]]:
    """mood -> songs. Empty if music is off or the folder has no mood folders."""
    if not cfg.music:
        return {}
    from .effects import folder
    root = folder(cfg.music)
    if not root:
        return {}
    lib = {d.name.lower(): _songs(d) for d in sorted(root.iterdir()) if d.is_dir()}
    return {mood: songs for mood, songs in lib.items() if songs}


def moods(cfg: Config) -> list[str]:
    return list(library(cfg))


def plan(cfg: Config, clip, index: int, lib: dict[str, list[Path]] | None = None
         ) -> list[tuple[float, float, Path]]:
    """(start, end, song) parts of a short, times relative to the clip.

    Songs rotate with the short's number so consecutive shorts don't sound the same.
    """
    lib = library(cfg) if lib is None else lib
    if not lib:
        return []
    dur = clip.end - clip.start
    cues = sorted(((max(0.0, c.at - clip.start), c.mood.strip().lower()) for c in clip.music),
                  key=lambda c: c[0])
    cues = [(t, m) for t, m in cues if t < dur - 0.5]
    if not cues or cues[0][0] > 0.5:  # music always starts with the short
        first = cues[0][1] if cues else cfg.default_mood.lower()
        cues = [(0.0, first)] + cues
    cues[0] = (0.0, cues[0][1])
    parts: list[tuple[float, float, Path]] = []
    for k, (t, mood) in enumerate(cues):
        if mood not in lib:
            fallback = cfg.default_mood.lower() if cfg.default_mood.lower() in lib else next(iter(lib))
            print(f"[music] no '{mood}' folder, using '{fallback}' (have: {', '.join(lib)})")
            mood = fallback
        end = cues[k + 1][0] if k + 1 < len(cues) else dur
        if parts and parts[-1][2].parent.name.lower() == mood:  # same mood: keep the song going
            parts[-1] = (parts[-1][0], end, parts[-1][2])
            continue
        songs = lib[mood]
        parts.append((t, end, songs[(index + k) % len(songs)]))
    return [p for p in parts if p[1] - p[0] > 0.2]
