"""Render vertical shorts and a horizontal compilation with ffmpeg."""
from __future__ import annotations

import json
import re
from pathlib import Path

from . import ffmpeg
from .captions import build_ass
from .config import Config
from .highlights import Clip, Selection
from .transcribe import fmt_ts, words_between

W, H = 1080, 1920


def safe_name(i: int, title: str) -> str:
    s = re.sub(r"[^\w\- ]+", "", title, flags=re.UNICODE).strip().replace(" ", "_")
    return f"{i:02d}_{s[:40] or 'clip'}"


def vertical_filter(cfg: Config, src_w: int, src_h: int) -> str:
    """Filtergraph from [0:v] to [v] producing a 1080x1920 frame."""
    layout = cfg.short_layout
    if src_w and src_h and src_h / src_w >= 1.7 and layout != "split":
        # already vertical (phone recording, vertical stream): just fit it to 1080x1920
        return (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
                f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,setsar=1[v]")
    if layout == "crop":
        return f"[0:v]scale=-2:{H},crop={W}:{H},setsar=1[v]"
    if layout == "split":
        f, g = cfg.facecam, cfg.gameplay
        if not (f.w and f.h and g.w and g.h):
            raise ValueError("split layout needs facecam and gameplay boxes in the config "
                             "(x, y, w, h in source pixels)")
        cam_h = 640
        return (f"[0:v]split[a][b];"
                f"[a]crop={f.w}:{f.h}:{f.x}:{f.y},scale={W}:{cam_h}:force_original_aspect_ratio=increase,"
                f"crop={W}:{cam_h}[cam];"
                f"[b]crop={g.w}:{g.h}:{g.x}:{g.y},scale={W}:{H - cam_h}:force_original_aspect_ratio=increase,"
                f"crop={W}:{H - cam_h}[game];"
                f"[cam][game]vstack,setsar=1[v]")
    if layout == "blur":
        return (f"[0:v]split[a][b];"
                f"[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                f"boxblur=25:2,eq=brightness=-0.08[bg];"
                f"[b]scale={W}:-2[fg];"
                f"[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]")
    raise ValueError(f"unknown short_layout '{layout}' (use blur, crop or split)")


def short_args(src: Path, clip: Clip, out: Path, cfg: Config, info: dict,
               ass_name: str | None) -> list[str]:
    vf = vertical_filter(cfg, info["width"], info["height"])
    if ass_name:
        vf = vf[: -len("[v]")] + f",ass={ass_name}[v]"
    args = ["-ss", f"{clip.start:.2f}", "-t", f"{clip.end - clip.start:.2f}", "-i", str(src.resolve()),
            "-filter_complex", vf, "-map", "[v]"]
    if info["has_audio"]:
        args += ["-map", "0:a:0"]
        if cfg.loudnorm:
            args += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11"]
        args += ["-c:a", "aac", "-b:a", "160k", "-ar", "48000"]
    args += ["-c:v", "libx264", "-preset", cfg.preset, "-crf", str(cfg.video_crf),
             "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart", str(out.resolve())]
    return args


def render_shorts(src: Path, sel: Selection, segments: list[dict], out_dir: Path,
                  cfg: Config) -> list[dict]:
    info = ffmpeg.video_info(src)
    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for i, clip in enumerate(sel.shorts, 1):
        name = safe_name(i, clip.title)
        ass_name = None
        if cfg.burn_captions:
            words = words_between(segments, clip.start, clip.end)
            ass_name = f"{name}.ass"
            # run ffmpeg from out_dir so the subtitle path needs no escaping (Windows drive letters)
            (out_dir / ass_name).write_text(build_ass(words, cfg.captions, clip.hook), encoding="utf-8")
        out = out_dir / f"{name}.mp4"
        print(f"[render] short {i}/{len(sel.shorts)}: {clip.title} ({fmt_ts(clip.start)}-{fmt_ts(clip.end)})")
        ffmpeg.run(short_args(src, clip, out, cfg, info, ass_name), cwd=out_dir)
        results.append({"file": out.name, **clip.model_dump()})
    return results


def render_compilation(src: Path, sel: Selection, out_dir: Path, cfg: Config) -> dict | None:
    if not sel.compilation:
        return None
    info = ffmpeg.video_info(src)
    parts_dir = out_dir / "parts"
    parts_dir.mkdir(parents=True, exist_ok=True)
    chapters, cursor, part_files = [], 0.0, []
    for i, clip in enumerate(sel.compilation, 1):
        dur = clip.end - clip.start
        fade = min(0.4, dur / 4)
        part = parts_dir / f"part_{i:03d}.mp4"
        vf = (f"scale=1920:1080:force_original_aspect_ratio=decrease,"
              f"pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,"
              f"fade=t=in:st=0:d={fade:.2f},fade=t=out:st={dur - fade:.2f}:d={fade:.2f}")
        args = ["-ss", f"{clip.start:.2f}", "-t", f"{dur:.2f}", "-i", str(src.resolve()), "-vf", vf]
        if info["has_audio"]:
            af = f"afade=t=in:st=0:d={fade:.2f},afade=t=out:st={dur - fade:.2f}:d={fade:.2f}"
            args += ["-af", af, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
        else:  # keep every part with an audio track so concat stays valid
            args = args[:-2] + ["-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=48000:cl=stereo",
                                "-vf", vf, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-shortest"]
        args += ["-c:v", "libx264", "-preset", cfg.preset, "-crf", str(cfg.video_crf),
                 "-pix_fmt", "yuv420p", str(part.resolve())]
        print(f"[render] compilation part {i}/{len(sel.compilation)}")
        ffmpeg.run(args)
        part_files.append(part)
        chapters.append(f"{fmt_ts(cursor) if cursor >= 3600 else _mmss(cursor)} {clip.title}")
        cursor += dur

    list_file = parts_dir / "list.txt"
    list_file.write_text("".join(f"file '{p.name}'\n" for p in part_files), encoding="utf-8")
    out = out_dir / "compilation.mp4"
    ffmpeg.run(["-f", "concat", "-safe", "0", "-i", list_file.name, "-c", "copy",
                "-movflags", "+faststart", str(out.resolve())], cwd=parts_dir)
    for p in part_files:
        p.unlink()
    list_file.unlink()
    parts_dir.rmdir()

    description = sel.compilation_title + "\n\nChapters:\n" + "\n".join(chapters) + "\n"
    (out_dir / "compilation_description.txt").write_text(description, encoding="utf-8")
    return {"file": out.name, "title": sel.compilation_title, "chapters": chapters,
            "duration": round(cursor, 1)}


def _mmss(seconds: float) -> str:
    m, s = divmod(int(seconds), 60)
    return f"{m:02d}:{s:02d}"  # YouTube chapters need the first one to be 00:00


def write_metadata(out_dir: Path, shorts: list[dict], compilation: dict | None) -> Path:
    path = out_dir / "metadata.json"
    path.write_text(json.dumps({"shorts": shorts, "compilation": compilation},
                               ensure_ascii=False, indent=2), encoding="utf-8")
    lines = []
    for s in shorts:
        lines += [f"== {s['file']} ==", s["title"], s["description"], " ".join(s["hashtags"]), ""]
    (out_dir / "posting_captions.txt").write_text("\n".join(lines), encoding="utf-8")
    return path
