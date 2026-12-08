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
        # never put the end of one sentence and the start of the next on screen together
        if cur and (len(cur) >= per_line or w["start"] - cur[-1]["end"] > 0.6
                    or cur[-1]["word"].endswith((".", "?", "!"))):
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
              hook_seconds: float = 2.5, center_y: int | None = None,
              texts: list[tuple[float, str]] | None = None, watermark: str = "",
              duration: float | None = None, hook_y: int = 180,
              narration: list[tuple[float, float, str]] | None = None) -> str:
    """ASS subtitles for one short.

    words: the clip's words (times relative to the clip). center_y: where the captions sit
    when style.position == "center" (the seam between facecam and game). texts: extra pop-up
    lines (time, text) such as "*THEY WERE SO HAPPY*". watermark: shown for the whole clip.
    narration: the narrator's lines (start, end, text), shown like the hook while spoken.
    """
    glow = style.glow
    cy = center_y or PLAY_H // 2
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {PLAY_W}
PlayResY: {PLAY_H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{style.font},{style.size},{style.primary_color},{style.highlight_color},{style.outline_color},&H80000000,-1,0,0,0,100,100,0,0,1,{style.outline},{0 if glow else 2},2,60,60,{style.margin_v},1
Style: Hook,{style.font},{int(style.size * 0.9)},&H00FFFFFF,&H00FFFFFF,&H00000000,&HC0000000,-1,0,0,0,100,100,0,0,3,18,0,8,80,80,220,1
Style: HookG,{style.font},{int(style.size * 0.85)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,8,60,60,0,1
Style: Pop,{style.font},{int(style.size * 0.85)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,-1,0,0,100,100,0,0,1,4,0,5,60,60,0,1
Style: Wm,{style.font},40,&H60FFFFFF,&H60FFFFFF,&H90000000,&H00000000,-1,0,0,0,100,100,2,0,1,2,0,2,60,60,90,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    colors = style.colors or [style.primary_color]

    def glowing(text: str, color: str, start: float, end: float, st: str, pos: str) -> list[str]:
        """A soft blurred copy (the glow) under the sharp text."""
        return [
            f"Dialogue: 0,{_ts(start)},{_ts(end)},{st},,0,0,0,,"
            f"{{{pos}\\1a&HFF&\\3c{color}\\3a&H10&\\bord18\\blur16}}{text}",
            f"Dialogue: 1,{_ts(start)},{_ts(end)},{st},,0,0,0,,"
            f"{{{pos}\\1c{color}\\3c&H00101010&\\bord{style.outline}\\blur1}}{text}",
        ]

    lines = []
    if watermark:
        end = duration if duration else 3600
        lines.append(f"Dialogue: 0,{_ts(0)},{_ts(end)},Wm,,0,0,0,,{_clean(watermark).upper()}")
    if hook:
        if glow:
            lines += glowing(_clean(hook).upper(), colors[0], 0, hook_seconds, "HookG",
                             f"\\an8\\pos(540,{hook_y})")
        else:
            lines.append(f"Dialogue: 1,{_ts(0)},{_ts(hook_seconds)},Hook,,0,0,0,,{_clean(hook)}")
    for start, end, text in narration or []:
        end = max(end + 0.3, start + 2.0)
        if duration:
            end = min(end, duration)
        if glow:
            lines += glowing(_clean(text).upper(), colors[0], start, end, "HookG",
                             f"\\an8\\pos(540,{hook_y})\\fad(120,150)")
        else:
            lines.append(f"Dialogue: 1,{_ts(start)},{_ts(end)},Hook,,0,0,0,,{{\\fad(120,150)}}{_clean(text)}")
    for t, text in texts or []:
        body = f"*{_clean(text).strip('*').upper()}*"
        pos = f"\\an5\\q2\\fs{int(style.size * 0.7)}\\pos(540,{cy - int(style.size * 1.2)})\\fad(80,200)"
        lines += glowing(body, "&H00FFFFFF", t, t + 1.8, "Pop", pos)

    center = style.position == "center"
    chunks = chunk_words(words, style.words_per_line)
    for n, chunk in enumerate(chunks):
        texts_ = [_clean(w["word"]).upper() if style.uppercase else _clean(w["word"]) for w in chunk]
        color = colors[n % len(colors)]
        # a phrase leaves when the next one comes in (word timings may overlap), never on top of it
        nxt = chunks[n + 1][0]["start"] if n + 1 < len(chunks) else float("inf")
        for i, w in enumerate(chunk):
            start = w["start"]
            # hold each word until the next one starts so captions don't flicker
            end = chunk[i + 1]["start"] if i + 1 < len(chunk) else min(w["end"] + 0.15, nxt)
            if end <= start:
                end = start + 0.05
            pop = "\\t(0,80,\\fscx108\\fscy108)\\t(80,160,\\fscx100\\fscy100)" if i == 0 else ""
            if glow:
                parts = [f"{{\\fscx115\\fscy115}}{t}{{\\fscx100\\fscy100}}" if j == i else t
                         for j, t in enumerate(texts_)]
                pos = (f"\\an5\\pos(540,{cy})" if center else "\\an2") + pop
                lines += glowing(" ".join(parts), color, start, end, "Cap", pos)
                continue
            parts = [
                f"{{\\c{style.highlight_color}\\fscx110\\fscy110}}{t}{{\\c{style.primary_color}\\fscx100\\fscy100}}"
                if j == i else t
                for j, t in enumerate(texts_)
            ]
            pos = f"\\an5\\pos(540,{cy})" if center else ""
            tag = f"{{{pos}{pop}}}" if (pos or pop) else ""
            lines.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Cap,,0,0,0,,{tag}{' '.join(parts)}")
    return header + "\n".join(lines) + "\n"
