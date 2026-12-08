"""Pick the best moments: Claude reads the transcript + excitement hints and returns clips."""
from __future__ import annotations

import csv
import json
from pathlib import Path

import numpy as np
from pydantic import BaseModel, Field, field_validator

from .config import Config
from .transcribe import fmt_ts


class Effect(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD (inside the clip)")
    sfx: str = Field(default="", description="Sound effect name from the list, or empty")
    sticker: str = Field(default="", description="Sticker name from the list, or empty")
    text: str = Field(default="", description="Short narrator pop-up text (max ~5 words), or empty")


class MusicCue(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD where this music starts")
    mood: str = Field(description="Music mood folder name from the list (tension, hype...)")


class Line(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD where the narrator speaks")
    text: str = Field(description="What the narrator says (short hook, 3-9 words)")


class Cut(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD")
    dur: float = Field(default=1.0, description="How long it lasts, seconds")
    type: str = Field(default="zoom", description="zoom | push | shake | react")


# where the pan layout's camera looks: names a person may type in the CSV, and their position
POSITIONS = {"left": -1.0, "izquierda": -1.0, "center": 0.0, "centre": 0.0, "middle": 0.0,
             "centro": 0.0, "right": 1.0, "derecha": 1.0}


def position(value) -> float:
    """'left' / 'center' / 'right' (or -1..1) -> -1..1."""
    if isinstance(value, str):
        key = value.strip().lower()
        value = POSITIONS[key] if key in POSITIONS else float(key or 0)
    return max(-1.0, min(1.0, float(value)))


class Frame(BaseModel):
    at: float = Field(description="Seconds from the beginning of the VOD where the camera starts to move")
    x: float = Field(default=0.0, description="Where it looks: -1 left, 0 center, 1 right (or the names)")

    @field_validator("x", mode="before")
    @classmethod
    def _named(cls, value):
        return position(value)


class Span(BaseModel):
    start: float = Field(description="Seconds from the beginning of the VOD")
    end: float = Field(description="Seconds from the beginning of the VOD")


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
    voiceover: list[Line] = Field(default_factory=list,
                                  description="Narrator lines for shorts: the opening hook, maybe one more")
    music: list[MusicCue] = Field(default_factory=list,
                                  description="Background music moods for shorts, changing with the story")
    cuts: list[Cut] = Field(default_factory=list,
                            description="Camera moves for shorts: zoom-ins, push-ins, shakes, facecam reactions")
    remove: list[Span] = Field(default_factory=list,
                               description="Dead parts inside a short to jump-cut out")
    frame: list[Frame] = Field(default_factory=list,
                               description="Pan layout: where the camera looks (left/center/right) over time")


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

Narrator (when enabled): a voice that opens the short with the hook, like story-time gaming \
and rap clip channels. 1-2 lines per short, 3-9 words each, in the streamer's language, \
building curiosity without spoiling the payoff: a question or a bold claim ("¿Cómo sobrevivió \
a esto?", "Nadie esperaba que lograra este trickshot", "Pensó que estaba a salvo..."). The first \
line starts at the clip start; an optional second line goes right before the climax ("Y entonces..."). \
Never talk over the punchline itself. Use the opening line as the "hook" text too. \
Write the lines with energy for an animated voice: short, punchy, with ¡! and ¿?, and "..." \
for a dramatic pause. Avoid English words and gamer slang the voice may misread \
("bug" -> "error", "clutch" -> "jugada imposible").

Music (when moods are listed): background music that follows the story. Start with the mood \
of the setup (tension while hunting or in danger, chill while looting or talking) and switch \
exactly on the turning point (hype on the play or the kill, funny on a fail or a troll, epic on \
a win, sad on a loss). 1-3 music cues per short; the first one at the clip start.

Camera (cuts): 3-6 per short to keep the eye busy. "zoom" = instant punch-in (0.5-2 s) on an \
important action or line; "push" = slow move toward the action (2-5 s) during build-up; \
"shake" = 0.3-0.5 s on an impact or explosion; "react" = cut to the streamer's facecam or avatar \
(1-2 s) right after a big moment to show the reaction, only when the prompt says a facecam is \
available. Do not stack two cuts at the same moment except a shake inside a zoom.

Dead space (remove): list the boring parts inside each short to jump-cut out: walking, running \
or swimming with nothing happening, menus, waiting, long silences, filler talk. Keep what the \
story needs (the setup, every line that matters, the payoff and the reaction) and never cut \
the narrator's lines, effects or camera moves. Each span at least 1 s; usually 15-40% of the clip.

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
    from .music import moods
    found = moods(cfg)
    if found:
        notes += f"\nMusic moods available: {', '.join(found)}\n"
    notes += f"\nNarrator: {'on (write voiceover lines)' if cfg.narrator else 'off (leave voiceover empty)'}\n"
    if cfg.camera:
        cam = cfg.facecam.w and cfg.facecam.h
        notes += ("Camera cuts: on (write cuts); facecam " +
                  ("available, use 'react' cuts\n" if cam else "NOT available, do not use 'react'\n"))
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
     "effects": [{"at": 771.5, "sfx": "boom", "sticker": "", "text": ""}],
     "voiceover": [{"at": 754.2, "text": "Nadie esperaba lo que hizo después"}],
     "music": [{"at": 754.2, "mood": "tension"}, {"at": 771.3, "mood": "hype"}],
     "cuts": [{"at": 765.0, "dur": 4.0, "type": "push"}, {"at": 771.4, "dur": 1.2, "type": "zoom"},
              {"at": 771.5, "dur": 0.4, "type": "shake"}, {"at": 773.0, "dur": 1.5, "type": "react"}],
     "remove": [{"start": 758.0, "end": 763.5}]}
  ],
  "compilation": [ same fields as shorts, in chronological order ],
  "compilation_title": "..."
}
start/end and every "at" are seconds from the beginning of the video (numbers, not "mm:ss").
voiceover, music, cuts and remove are only needed for shorts."""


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
        for key in ("effects", "voiceover", "music", "cuts", "remove", "frame"):
            if not isinstance(clip.get(key), list):
                clip[key] = []
            for item in clip[key]:
                for k in ("at", "start", "end"):
                    if isinstance(item, dict) and isinstance(item.get(k), str):
                        item[k] = _secs(item[k])
    try:
        return Selection.model_validate(data)
    except Exception as exc:
        raise ValueError(f"Claude's reply is missing fields: {exc}") from exc


# ---- review files: the user may edit these before rendering ----

FIELDS = ["kind", "start", "end", "title", "hook", "description", "hashtags", "score", "reason",
          "effects", "voiceover", "music", "cuts", "remove", "frame"]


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


def voiceover_to_text(lines: list[Line]) -> str:
    """'754.2/Nadie esperaba esto; 770/Y entonces...' (time/text)."""
    return "; ".join(f"{round(x.at, 2)}/{x.text}" for x in lines)


def voiceover_from_text(text: str) -> list[Line]:
    out = []
    for item in (text or "").split(";"):
        if item.strip():
            at, _, words = item.strip().partition("/")
            out.append(Line(at=_secs(at), text=words.strip()))
    return out


def music_to_text(cues: list[MusicCue]) -> str:
    """'754.2/tension; 771/hype' (time/mood)."""
    return "; ".join(f"{round(c.at, 2)}/{c.mood}" for c in cues)


def music_from_text(text: str) -> list[MusicCue]:
    out = []
    for item in (text or "").split(";"):
        if item.strip():
            at, _, mood = item.strip().partition("/")
            out.append(MusicCue(at=_secs(at), mood=mood.strip()))
    return out


def cuts_to_text(cuts: list[Cut]) -> str:
    """'765/4/push; 771.4/1.2/zoom' (time/seconds/type)."""
    return "; ".join(f"{round(c.at, 2)}/{round(c.dur, 2)}/{c.type}" for c in cuts)


def cuts_from_text(text: str) -> list[Cut]:
    out = []
    for item in (text or "").split(";"):
        if item.strip():
            at, dur, kind = (item.strip().split("/", 2) + ["", ""])[:3]
            out.append(Cut(at=_secs(at), dur=float(dur or 1), type=kind.strip() or "zoom"))
    return out


def remove_to_text(spans: list[Span]) -> str:
    """'758-763.5; 780-782' (start-end)."""
    return "; ".join(f"{round(r.start, 2)}-{round(r.end, 2)}" for r in spans)


def remove_from_text(text: str) -> list[Span]:
    out = []
    for item in (text or "").split(";"):
        if item.strip():
            a, _, b = item.strip().partition("-")
            out.append(Span(start=_secs(a), end=_secs(b)))
    return out


def frame_to_text(frames: list[Frame]) -> str:
    """'754.2/left; 760/center; 765/0.5' (time/where)."""
    names = {-1.0: "left", 0.0: "center", 1.0: "right"}
    return "; ".join(f"{round(f.at, 2)}/{names.get(f.x, round(f.x, 2))}" for f in frames)


def frame_from_text(text: str) -> list[Frame]:
    out = []
    for item in (text or "").split(";"):
        if item.strip():
            at, _, where = item.strip().partition("/")
            out.append(Frame(at=_secs(at), x=where or 0))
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
                row["voiceover"] = voiceover_to_text(c.voiceover)
                row["music"] = music_to_text(c.music)
                row["cuts"] = cuts_to_text(c.cuts)
                row["remove"] = remove_to_text(c.remove)
                row["frame"] = frame_to_text(c.frame)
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
                        effects=effects_from_text(row.get("effects", "")),
                        voiceover=voiceover_from_text(row.get("voiceover", "")),
                        music=music_from_text(row.get("music", "")),
                        cuts=cuts_from_text(row.get("cuts", "")),
                        remove=remove_from_text(row.get("remove", "")),
                        frame=frame_from_text(row.get("frame", "")))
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
