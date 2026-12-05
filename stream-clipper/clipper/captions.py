"""Generate animated word-by-word captions (ASS subtitles) for vertical shorts."""
from __future__ import annotations

from .config import CaptionStyle

PLAY_W, PLAY_H = 1080, 1920


def _ts(seconds: float) -> str:
    seconds = max(0.0, seconds)
    cs = int(round(seconds * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def _clean(text: str) -> str:
    return text.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def chunk_words(words: list[dict], per_line: int) -> list[list[dict]]:
    """Group words into short on-screen phrases; break early on long pauses or punctuation."""
    chunks, cur = [], []
    for i, w in enumerate(words):
        if cur and (len(cur) >= per_line or w["start"] - cur[-1]["end"] > 0.6):
            chunks.append(cur)
            cur = []
        cur.append(w)
        if w["word"].endswith((".", "?", "!", ",")) and len(cur) >= 2:
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def build_ass(words: list[dict], style: CaptionStyle, hook: str = "",
              hook_seconds: float = 2.5) -> str:
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {PLAY_W}
PlayResY: {PLAY_H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{style.font},{style.size},{style.primary_color},{style.highlight_color},{style.outline_color},&H80000000,-1,0,0,0,100,100,0,0,1,{style.outline},2,2,60,60,{style.margin_v},1
Style: Hook,{style.font},{int(style.size * 0.9)},&H00FFFFFF,&H00FFFFFF,&H00000000,&HC0000000,-1,0,0,0,100,100,0,0,3,18,0,8,80,80,220,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    if hook:
        lines.append(f"Dialogue: 1,{_ts(0)},{_ts(hook_seconds)},Hook,,0,0,0,,{_clean(hook)}")

    for chunk in chunk_words(words, style.words_per_line):
        texts = [_clean(w["word"]).upper() if style.uppercase else _clean(w["word"]) for w in chunk]
        for i, w in enumerate(chunk):
            start = w["start"]
            # hold each word until the next one starts so captions don't flicker
            end = chunk[i + 1]["start"] if i + 1 < len(chunk) else w["end"] + 0.15
            if end <= start:
                end = start + 0.05
            parts = [
                f"{{\\c{style.highlight_color}\\fscx110\\fscy110}}{t}{{\\c{style.primary_color}\\fscx100\\fscy100}}"
                if j == i else t
                for j, t in enumerate(texts)
            ]
            pop = "{\\t(0,80,\\fscx105\\fscy105)\\t(80,160,\\fscx100\\fscy100)}" if i == 0 else ""
            lines.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Cap,,0,0,0,,{pop}{' '.join(parts)}")
    return header + "\n".join(lines) + "\n"
