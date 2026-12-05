"""Configuration with sane defaults, optionally overridden by a YAML file."""
from __future__ import annotations

from dataclasses import dataclass, field, fields, asdict
from pathlib import Path

import yaml


@dataclass
class CaptionStyle:
    font: str = "Arial Black"
    size: int = 78
    primary_color: str = "&H00FFFFFF"   # ASS colours are &HAABBGGRR (white)
    highlight_color: str = "&H0000E5FF"  # yellow-ish for the word being spoken
    outline_color: str = "&H00000000"
    outline: int = 5
    words_per_line: int = 3
    margin_v: int = 520                   # distance from bottom on a 1920px tall frame
    uppercase: bool = True


@dataclass
class Box:
    """Crop box in source pixels: x, y, width, height."""
    x: int = 0
    y: int = 0
    w: int = 0
    h: int = 0


@dataclass
class Config:
    output_dir: str = "output"
    # transcription
    whisper_model: str = "small"          # tiny/base/small/medium/large-v3
    language: str | None = None           # None = auto-detect (works for Spanish/English)
    device: str = "auto"                  # auto/cpu/cuda
    # highlight selection
    model: str = "claude-opus-5-5"
    effort: str = "medium"
    max_shorts: int = 8
    min_clip_seconds: float = 15.0
    max_clip_seconds: float = 60.0
    compilation_target_minutes: float = 10.0
    streamer_notes: str = ""              # e.g. "Spanish-speaking Valorant streamer, catchphrase 'vamos'"
    # rendering
    short_layout: str = "blur"            # blur | crop | split
    facecam: Box = field(default_factory=Box)   # used by split layout
    gameplay: Box = field(default_factory=Box)  # used by split layout
    captions: CaptionStyle = field(default_factory=CaptionStyle)
    burn_captions: bool = True
    music: str | None = None              # background music: a file, or a folder of files (royalty-free!)
    music_volume: float = 0.25            # music level under the streamer's voice (0-1)
    loudnorm: bool = True
    video_crf: int = 20
    preset: str = "medium"

    @classmethod
    def load(cls, path: str | Path | None) -> "Config":
        cfg = cls()
        if not path:
            return cfg
        data = yaml.safe_load(Path(path).read_text(encoding="utf-8")) or {}
        return _merge(cfg, data)

    def to_dict(self) -> dict:
        return asdict(self)


def _merge(obj, data: dict):
    valid = {f.name: f for f in fields(obj)}
    for key, value in data.items():
        if key not in valid:
            raise ValueError(f"Unknown config key: {key}")
        current = getattr(obj, key)
        if hasattr(current, "__dataclass_fields__") and isinstance(value, dict):
            _merge(current, value)
        else:
            setattr(obj, key, value)
    return obj
