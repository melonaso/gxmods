"""Pick the best moments: Claude reads the transcript + excitement hints and returns clips."""
from __future__ import annotations

import csv
import json
from pathlib import Path

import numpy as np
from pydantic import BaseModel, Field

from .config import Config
from .transcribe import fmt_ts


class Effect(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD (inside the clip)")
    sfx: str = Field(default="", description="Sound effect name from the list, or empty")
    sticker: str = Field(default="", description="Sticker name from the list, or empty")
    text: str = Field(default="", description="Short narrator pop-up text (max ~5 words), or empty")


class Clip(BaseModel):
    start: float = Field(description="Clip start, seconds from the beginning of the VOD")
    end: float = Field(description="Clip end, seconds from the beginning of the VOD")
    title: str = Field(description="Short punchy title for TikTok/Shorts, max ~70 chars")
    hook: str = Field(description="On-screen hook text for the first 2 seconds, max ~6 words")
    description: str = Field(description="One or two sentence caption for the post")
    hashtags: list[str]
    score: int = Field(description="1-10 how likely this is to perform as a short")
    reason: str = Field(description="Why this moment works")
    effects: list[Effect] = Field(default_factory=list,
                                  description="1-3 punchline effects for shorts (sound/sticker/text)")


class Selection(BaseModel):
    shorts: list[Clip]
    compilation: list[Clip] = Field(description="Ordered moments for a long-form YouTube highlight video")
    compilation_title: str


SYSTEM = """You are an expert short-form video editor who clips livestreams for TikTok, \
Instagram Reels, YouTube Shorts and YouTube highlight compilations.

You get a timestamped transcript of a stream VOD and per-window excitement scores \
(audio loudness + chat activity; higher = more hype). Choose the moments with the best \
chance to perform: funny reactions, rage/hype moments, clutch plays, surprising statements, \
good stories with a payoff, wholesome or relatable moments. Avoid dead air, long setup \
without payoff, reading sponsor ads, and moments that only make sense with long context.

Rules for shorts:
- Each clip must be self-contained and start right before the action or the setup line \
(no slow intros) and end right after the payoff/reaction.
- Respect the requested duration range. Clips must not overlap.
- Write titles and hooks in the same language the streamer speaks.

Effects for shorts: when sound effects or stickers are listed, add 1-3 effects per short exactly \
on the punchline, a scream, a fail or a big reaction (a 'boom' on the payoff, a heart on a \
wholesome moment, a short narrator text like "they were so happy"). Use only names from the \
lists. Less is more: never more than one effect every 4 seconds.

Rules for the compilation: pick a larger set of good moments (shorts may be reused), \
in chronological order, each 20-120 s, totaling close to the target length.

Timestamps you return are seconds (floats) from the start of the VOD and must fall \
inside the transcript's range."""


def clip_range(cfg: Config, duration: float) -> tuple[float, float]:
    """Min/max short length, capped to the video's own length (for very short inputs)."""
    hi = min(cfg.max_clip_seconds, duration)
    return min(cfg.min_clip_seconds, hi), hi


def transcript_text(segments: list[dict]) -> str:
    return "\n".join(f"[{s['start']:.1f}-{s['end']:.1f}] {s['text']}" for s in segments)


def hints_text(windows: list[tuple[int, float]], top: int = 25) -> str:
    best = sorted(windows, key=lambda w: w[1], reverse=True)[:top]
    best.sort()
    return "\n".join(f"{fmt_ts(t)} ({t}s): excitement {s:+.2f}" for t, s in best)


def build_prompt(segments: list[dict], windows: list[tuple[int, float]], cfg: Config,
                 duration: float) -> str:
    lo, hi = clip_range(cfg, duration)
    notes = f"\nAbout the streamer: {cfg.streamer_notes}\n" if cfg.streamer_notes else ""
    from .effects import available
    sfx, stickers = available(cfg)
    if sfx or stickers:
        notes += (f"\nSound effects available: {', '.join(sfx) or 'none'}"
                  f"\nStickers available: {', '.join(stickers) or 'none'}\n")
    return f"""VOD length: {fmt_ts(duration)} ({duration:.0f} s).{notes}
Pick up to {cfg.max_shorts} shorts, each {lo:.0f}-{hi:.0f} seconds, best first. Then pick moments for a ~{cfg.compilation_target_minutes:.0f} minute YouTube compilation.

<excitement_peaks>
{hints_text(windows)}
</excitement_peaks>

<transcript>
{transcript_text(segments) or "(no speech detected - pick moments from the excitement peaks)"}
</transcript>"""


def pick_with_claude(segments: list[dict], windows: list[tuple[int, float]], cfg: Config,
                     duration: float, client=None) -> Selection:
    import anthropic

    client = client or anthropic.Anthropic()  # reads ANTHROPIC_API_KEY or an `ant auth login` profile
    response = client.beta.messages.parse(
        model=cfg.model,
        max_tokens=16000,
        system=SYSTEM,
        thinking={"type": "adaptive"},
        output_config={"effort": cfg.effort},
        # If a safety classifier declines, retry server-side on a suitable fallback model.
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        messages=[{"role": "user", "content": build_prompt(segments, windows, cfg, duration)}],
        output_format=Selection,
    )
    if response.stop_reason == "refusal":
        raise RuntimeError("Claude declined to process this transcript; use --no-ai for this VOD.")
    if response.stop_reason == "max_tokens" or response.parsed_output is None:
        raise RuntimeError(f"Claude response incomplete (stop_reason={response.stop_reason}).")
    usage = response.usage
    print(f"[claude] {usage.input_tokens} input / {usage.output_tokens} output tokens")
    return clean(response.parsed_output, cfg, duration)


def pick_without_ai(segments: list[dict], score: np.ndarray, cfg: Config,
                    duration: float) -> Selection:
    """Fallback: clip around the loudest / most chat-active seconds."""
    from .signals import top_peaks

    lo, hi = clip_range(cfg, duration)
    length = (lo + hi) / 2
    clips = []
    peaks = top_peaks(score, cfg.max_shorts, min_gap=int(length) + 5)
    top = max((float(score[p]) for p in peaks), default=1.0) or 1.0
    for i, peak in enumerate(peaks):
        start = max(0.0, peak - length * 0.65)  # most of the clip is the build-up
        end = min(duration, start + length)
        text = " ".join(s["text"] for s in segments if s["end"] > start and s["start"] < end)
        title = (text[:60] + "...") if len(text) > 60 else (text or f"Highlight {i + 1}")
        clips.append(Clip(start=start, end=end, title=title, hook="", description=text[:150],
                          hashtags=["#stream", "#clips"],
                          score=max(1, min(10, round(10 * float(score[peak]) / top))),
                          reason=f"excitement peak at {fmt_ts(peak)}"))
    return clean(Selection(shorts=clips, compilation=list(clips),
                           compilation_title="Stream highlights"), cfg, duration)


def clean(sel: Selection, cfg: Config, duration: float) -> Selection:
    """Clamp to the VOD, enforce lengths for shorts, drop overlaps, sort compilation."""
    def clamp(c: Clip, lo: float, hi: float) -> Clip | None:
        start, end = max(0.0, c.start), min(duration, c.end)
        if end - start > hi:
            end = start + hi
        if end - start < lo:
            pad = (lo - (end - start)) / 2
            start, end = max(0.0, start - pad), min(duration, end + pad)
            if end - start < lo:  # hit the start/end of the VOD: extend the other way
                if start == 0.0:
                    end = min(duration, lo)
                else:
                    start = max(0.0, end - lo)
        if end - start < min(lo, 3):
            return None
        return c.model_copy(update={"start": round(start, 2), "end": round(end, 2)})

    shorts: list[Clip] = []
    for c in sorted(sel.shorts, key=lambda c: c.score, reverse=True):
        c = clamp(c, *clip_range(cfg, duration))
        if c and all(c.end <= o.start or c.start >= o.end for o in shorts):
            shorts.append(c)
    comp = [c for c in (clamp(c, 5, 180) for c in sel.compilation) if c]
    comp.sort(key=lambda c: c.start)
    return Selection(shorts=shorts[: cfg.max_shorts], compilation=comp,
                     compilation_title=sel.compilation_title)


# ---- Claude chat mode (Claude Pro subscription, no API key) ----

REPLY_FORMAT = """Reply with ONLY one JSON object, no other text, in exactly this shape:
{
  "shorts": [
    {"start": 754.2, "end": 789.0, "title": "...", "hook": "...", "description": "...",
     "hashtags": ["#...", "#..."], "score": 9, "reason": "...",
     "effects": [{"at": 771.5, "sfx": "boom", "sticker": "", "text": ""}]}
  ],
  "compilation": [ same fields as shorts, in chronological order ],
  "compilation_title": "..."
}
start/end are seconds from the beginning of the video (numbers, not "mm:ss")."""


def chat_prompt(segments: list[dict], windows: list[tuple[int, float]], cfg: Config,
                duration: float) -> str:
    """Everything to paste into claude.ai (or give to Claude Code) in one block."""
    return f"{SYSTEM}\n\n{build_prompt(segments, windows, cfg, duration)}\n\n{REPLY_FORMAT}\n"


def parse_reply(text: str) -> Selection:
    """Read Claude's chat reply: tolerates ```json fences and text before/after the JSON."""
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        raise ValueError("No JSON found in Claude's reply. Copy the whole reply (use the copy "
                         "button under Claude's message) into claude_reply.txt.")
    try:
        data = json.loads(text[start:end + 1])
    except json.JSONDecodeError as exc:
        raise ValueError(f"Claude's reply is not valid JSON ({exc}). Ask Claude: "
                         "'Send the same answer again as valid JSON only.'") from exc
    data.setdefault("compilation", [])
    data.setdefault("compilation_title", "Stream highlights")
    for clip in data.get("shorts", []) + data["compilation"]:
        for key in ("start", "end"):
            if isinstance(clip.get(key), str):
                clip[key] = _secs(clip[key])
        clip.setdefault("hook", "")
        clip.setdefault("description", "")
        clip.setdefault("hashtags", [])
        clip.setdefault("score", 5)
        clip.setdefault("reason", "")
        if not isinstance(clip.get("effects"), list):
            clip["effects"] = []
        for fx in clip["effects"]:
            if isinstance(fx, dict) and isinstance(fx.get("at"), str):
                fx["at"] = _secs(fx["at"])
    try:
        return Selection.model_validate(data)
    except Exception as exc:
        raise ValueError(f"Claude's reply is missing fields: {exc}") from exc


# ---- review files: the user may edit these before rendering ----

FIELDS = ["kind", "start", "end", "title", "hook", "description", "hashtags", "score", "reason",
          "effects"]


def effects_to_text(effects: list[Effect]) -> str:
    """'771.5/boom/heart/they were so happy; ...' (time/sound/sticker/text) for Excel."""
    return "; ".join("/".join([str(round(e.at, 2)), e.sfx, e.sticker, e.text]) for e in effects)


def effects_from_text(text: str) -> list[Effect]:
    out = []
    for item in (text or "").split(";"):
        if not item.strip():
            continue
        at, sfx, sticker, txt = (item.strip().split("/", 3) + ["", "", ""])[:4]
        out.append(Effect(at=_secs(at), sfx=sfx.strip(), sticker=sticker.strip(), text=txt.strip()))
    return out


def save(sel: Selection, json_path: Path, csv_path: Path) -> None:
    json_path.write_text(sel.model_dump_json(indent=2), encoding="utf-8")
    with csv_path.open("w", newline="", encoding="utf-8-sig") as f:  # utf-8-sig opens cleanly in Excel
        w = csv.DictWriter(f, fieldnames=FIELDS)
        w.writeheader()
        for kind, clips in (("short", sel.shorts), ("compilation", sel.compilation)):
            for c in clips:
                row = c.model_dump()
                row["hashtags"] = " ".join(c.hashtags)
                row["effects"] = effects_to_text(c.effects)
                row["kind"] = kind
                w.writerow({k: row[k] for k in FIELDS})


def load_csv(csv_path: Path, compilation_title: str = "Stream highlights") -> Selection:
    shorts, comp = [], []
    with csv_path.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if not row.get("start"):
                continue
            clip = Clip(start=_secs(row["start"]), end=_secs(row["end"]), title=row["title"],
                        hook=row.get("hook", ""), description=row.get("description", ""),
                        hashtags=row.get("hashtags", "").split(), score=int(row.get("score") or 5),
                        reason=row.get("reason", ""),
                        effects=effects_from_text(row.get("effects", "")))
            (comp if row["kind"].strip().lower().startswith("comp") else shorts).append(clip)
    return Selection(shorts=shorts, compilation=comp, compilation_title=compilation_title)


def _secs(value: str) -> float:
    """Accept '754.2', '12:34' or '1:02:03' so times are easy to edit by hand."""
    value = value.strip()
    if ":" not in value:
        return float(value)
    total = 0.0
    for part in value.split(":"):
        total = total * 60 + float(part)
    return total
