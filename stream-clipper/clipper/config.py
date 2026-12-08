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
    glow: bool = False                    # coloured glow behind the text (donut style)
    position: str = "bottom"              # bottom | center (center = where facecam and game meet)
    colors: list[str] = field(default_factory=list)  # rotate one colour per phrase (glow style)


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
    style: str = "classic"                # classic | donut (split 50/50, glowing centre captions, colour boost)
    short_layout: str = "blur"            # blur | crop | split | bubble | pan
    facecam: Box = field(default_factory=Box)   # used by split / bubble layouts
    gameplay: Box = field(default_factory=Box)  # used by split / bubble layouts
    split_ratio: float = 1 / 3            # split layout: share of the height for the facecam
    bubble_position: str = "top-left"     # bubble layout: top-left | top-right | bottom-left | bottom-right
    bubble_size: int = 420                # bubble layout: circle diameter in pixels
    pan_aspect: float = 1.0               # pan layout: game window width/height (1 = square,
                                          #   1.33 = more of the game but a smaller window)
    pan_top: int = 360                    # pan layout: distance from the top to the game window
    color_boost: bool = False             # brighter, more saturated image
    watermark: str = ""                   # your clipper name, shown small on every short
    hook_top: int = 180                   # distance from the top for the hook / narrator text
    sfx: str | None = "sfx"               # folder with sound effects Claude can place (boom, ding...)
    stickers: str | None = "stickers"     # folder with PNG stickers Claude can place (heart, star...)
    captions: CaptionStyle = field(default_factory=CaptionStyle)
    burn_captions: bool = True
    music: str | None = None              # background music: a file, a folder of files, or a folder of
                                          # mood folders (music/tension, music/hype...) - royalty-free only!
    music_volume: float = 0.25            # music level under the streamer's voice (0-1)
    default_mood: str = "hype"            # mood used when Claude gave no music plan for a short
    narrator: bool = True                 # speak the short's voiceover lines (Claude writes them)
    narrator_engine: str = "chatterbox"   # chatterbox (animated, needs requirements-voice.txt) | piper (flat)
    narrator_energy: float = 0.9          # chatterbox: 0.5 calm, 0.9 hype narrator, 1.2+ over the top
    narrator_ref: str = ""                # chatterbox: a .wav whose voice it copies; "builtin" = its own
                                          # voice; empty = the Piper voice below (male, Spanish accent)
    narrator_voice: str = "es_ES-davefx-medium"  # Piper voice, e.g. es_MX-ald-medium (Mexican accent)
    narrator_speed: float = 1.06          # 1 = normal speed
    narrator_volume: float = 1.0
    camera: bool = True                   # zoom-ins, push-ins, shakes and cuts to the facecam
    zoom_max: float = 1.3                 # strongest zoom-in (1.3 = 30% closer)
    auto_cuts: bool = True                # no cuts from Claude: zoom in on each effect automatically
    cut_dead_space: bool = True           # jump-cut the dead parts Claude marks (walking, waiting, menus)
    cut_silence: bool = False             # also cut long quiet pauses automatically
    silence_seconds: float = 1.2          # shortest quiet pause that gets cut
    jump_zoom: bool = True                # slight zoom on every other piece so jump cuts feel intentional
    loudnorm: bool = True
    video_crf: int = 20
    preset: str = "medium"

    @classmethod
    def load(cls, path: str | Path | None) -> "Config":
        cfg = cls()
        if not path:
            return cfg
        data = yaml.safe_load(Path(path).read_text(encoding="utf-8")) or {}
        cfg = _merge(cfg, data)
        if cfg.style == "donut":
            apply_donut(cfg, data)
        elif cfg.style != "classic":
            raise ValueError(f"unknown style '{cfg.style}' (use classic or donut)")
        return cfg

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


# ASS colours are &HAABBGGRR
DONUT_COLORS = ["&H0000C8FF", "&H00FFE14D", "&H004D4DFF", "&H0066FF66"]  # gold, cyan, red, green


def apply_donut(cfg: Config, data: dict) -> None:
    """Dr. Donut-style clips: facecam/game split 50/50 (no facecam: a wide game window that pans
    to the action), glowing captions at the seam, punchier colours. Only fills in settings the
    user did not set themselves."""
    has_boxes = cfg.facecam.w and cfg.gameplay.w
    top = {"split_ratio": 0.5, "color_boost": True, "music": "music", "cut_silence": True,
           "short_layout": "split" if has_boxes else "pan"}
    for key, value in top.items():
        if key not in data:
            setattr(cfg, key, value)
    cap = {"glow": True, "position": "center", "colors": list(DONUT_COLORS), "size": 100,
           "words_per_line": 2, "outline": 4}
    given = data.get("captions") or {}
    for key, value in cap.items():
        if key not in given:
            setattr(cfg.captions, key, value)
