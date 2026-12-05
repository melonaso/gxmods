"""Render vertical shorts and a horizontal compilation with ffmpeg."""
from __future__ import annotations

import json
import re
from pathlib import Path

from . import ffmpeg
from .captions import build_ass
from .config import Config
from .effects import resolve as resolve_effects
from .highlights import Clip, Selection
from .transcribe import fmt_ts, words_between

W, H = 1080, 1920


def safe_name(i: int, title: str) -> str:
    s = re.sub(r"[^\w\- ]+", "", title, flags=re.UNICODE).strip().replace(" ", "_")
    return f"{i:02d}_{s[:40] or 'clip'}"


def cam_height(cfg: Config) -> int:
    """Facecam height in the split layout (even number of pixels)."""
    return int(round(H * min(0.7, max(0.2, cfg.split_ratio)) / 2) * 2)


def caption_y(cfg: Config, src_w: int, src_h: int) -> int:
    """Where centred captions go: the seam between facecam and game in split layout."""
    if cfg.short_layout == "split" and cfg.facecam.w:
        return cam_height(cfg)
    return H // 2


BUBBLE_POS = {"top-left": ("60", "170"), "top-right": ("W-w-60", "170"),
              "bottom-left": ("60", "H-h-260"), "bottom-right": ("W-w-60", "H-h-260")}


def hook_y(cfg: Config) -> int:
    """Keep the hook text clear of a facecam bubble at the top of the frame."""
    if cfg.short_layout == "bubble" and cfg.bubble_position.startswith("top"):
        return 170 + int(cfg.bubble_size) + 40
    return 180


def vertical_filter(cfg: Config, src_w: int, src_h: int) -> str:
    """Filtergraph from [0:v] to [v] producing a 1080x1920 frame."""
    layout = cfg.short_layout
    if src_w and src_h and src_h / src_w >= 1.7 and layout not in ("split", "bubble"):
        # already vertical (phone recording, vertical stream): just fit it to 1080x1920
        return (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,"
                f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,setsar=1[v]")
    if layout == "crop":
        return f"[0:v]scale=-2:{H},crop={W}:{H},setsar=1[v]"
    if layout in ("split", "bubble"):
        f, g = cfg.facecam, cfg.gameplay
        if not (f.w and f.h and g.w and g.h):
            raise ValueError(f"{layout} layout needs facecam and gameplay boxes in the config "
                             "(x, y, w, h in source pixels)")
    if layout == "split":
        cam_h = cam_height(cfg)
        return (f"[0:v]split[a][b];"
                f"[a]crop={f.w}:{f.h}:{f.x}:{f.y},scale={W}:{cam_h}:force_original_aspect_ratio=increase,"
                f"crop={W}:{cam_h}[cam];"
                f"[b]crop={g.w}:{g.h}:{g.x}:{g.y},scale={W}:{H - cam_h}:force_original_aspect_ratio=increase,"
                f"crop={W}:{H - cam_h}[game];"
                f"[cam][game]vstack,setsar=1[v]")
    if layout == "bubble":
        s = int(cfg.bubble_size) // 2 * 2
        x, y = BUBBLE_POS.get(cfg.bubble_position, BUBBLE_POS["top-left"])
        r = "hypot(X-W/2,Y-H/2)"
        return (f"[0:v]split[a][b];"
                f"[b]crop={g.w}:{g.h}:{g.x}:{g.y},scale={W}:{H}:force_original_aspect_ratio=increase,"
                f"crop={W}:{H},setsar=1[game];"
                f"[a]crop={f.w}:{f.h}:{f.x}:{f.y},scale={s}:{s}:force_original_aspect_ratio=increase,"
                f"crop={s}:{s},format=yuva444p,"
                f"geq=lum='if(gt({r},W/2-9),235,lum(X,Y))':cb='if(gt({r},W/2-9),128,cb(X,Y))':"
                f"cr='if(gt({r},W/2-9),128,cr(X,Y))':a='if(lte({r},W/2-1),255,0)'[cam];"
                f"[game][cam]overlay={x}:{y},setsar=1[v]")
    if layout == "blur":
        return (f"[0:v]split[a][b];"
                f"[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                f"boxblur=25:2,eq=brightness=-0.08[bg];"
                f"[b]scale={W}:-2[fg];"
                f"[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]")
    raise ValueError(f"unknown short_layout '{layout}' (use blur, crop, split or bubble)")


MUSIC_EXT = (".mp3", ".m4a", ".wav", ".ogg", ".flac", ".aac")


def music_files(cfg: Config) -> list[Path]:
    """The configured background track, or every audio file in the configured folder."""
    if not cfg.music:
        return []
    from .effects import folder
    path = folder(cfg.music) or Path(cfg.music)
    if path.is_dir():
        files = sorted(f for f in path.iterdir() if f.suffix.lower() in MUSIC_EXT)
    else:
        files = [path] if path.exists() else []
    if not files:
        raise ValueError(f"music: no audio files found at '{cfg.music}' "
                         f"(use .mp3/.m4a/.wav files, royalty-free only)")
    return files


def audio_graph(cfg: Config, voice: bool, music: Path | None, dur: float,
                fade: float = 0.0, sfx: list[tuple[float, Path]] | None = None
                ) -> tuple[list[str], str]:
    """Extra ffmpeg inputs (after the video, input 0) and the filtergraph ending in [a].

    voice: the source has real (non-silent) audio. music: optional background track
    (input 1, looped). With both, the music is ducked under the voice (sidechain).
    """
    inputs: list[str] = []
    if music:
        inputs = ["-stream_loop", "-1", "-i", str(music.resolve())]
        m = f"[1:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo"
        if voice:
            graph = (f"{m},volume={cfg.music_volume}[m0];"
                     f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v1][v2];"
                     f"[m0][v1]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[md];"
                     f"[v2][md]amix=inputs=2:duration=first:normalize=0[mix]")
        else:  # silent source: the music is the whole soundtrack
            graph = f"{m}[mix]"
    elif voice:
        graph = "[0:a]aformat=sample_rates=48000:channel_layouts=stereo[mix]"
    else:
        inputs = ["-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=48000:cl=stereo"]
        graph = "[1:a]anull[mix]"
    if sfx:  # sound effects on top of everything, each delayed to its moment
        first = 1 + (1 if inputs else 0)
        labels = []
        for n, (t, f) in enumerate(sfx):
            inputs += ["-i", str(Path(f).resolve())]
            ms = int(t * 1000)
            graph += (f";[{first + n}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                      f"volume=0.9,adelay={ms}|{ms}[fx{n}]")
            labels.append(f"[fx{n}]")
        graph += f";[mix]{''.join(labels)}amix=inputs={len(sfx) + 1}:duration=first:normalize=0[mix2]"
        mix = "[mix2]"
    else:
        mix = "[mix]"
    post = []
    if fade:
        post.append(f"afade=t=in:st=0:d={fade:.2f},afade=t=out:st={max(0.0, dur - fade):.2f}:d={fade:.2f}")
    if cfg.loudnorm and (voice or music or sfx):
        post.append("loudnorm=I=-14:TP=-1.5:LRA=11")
    post.append("aresample=48000")
    return inputs, f"{graph};{mix}{','.join(post)}[a]"


def short_args(src: Path, clip: Clip, out: Path, cfg: Config, info: dict,
               ass_name: str | None, music: Path | None = None, voice: bool | None = None,
               fx: dict | None = None) -> list[str]:
    voice = info["has_audio"] if voice is None else voice
    fx = fx or {}
    dur = clip.end - clip.start
    vf = vertical_filter(cfg, info["width"], info["height"])[: -len("[v]")]
    if cfg.color_boost:
        vf += ",eq=saturation=1.25:contrast=1.06:brightness=0.02"
    extra, ag = audio_graph(cfg, voice, music, dur, sfx=fx.get("sfx"))
    n_inputs = 1 + extra.count("-i")
    stickers = fx.get("stickers", [])
    if stickers:
        cur = "[base]"
        vf += cur
        cy = caption_y(cfg, info["width"], info["height"])
        for n, (t, png) in enumerate(stickers):
            extra += ["-loop", "1", "-framerate", "30", "-t", f"{dur:.2f}", "-i", str(Path(png).resolve())]
            end = t + 1.6
            vf += (f";[{n_inputs + n}:v]scale=380:-1,format=rgba,"
                   f"fade=t=in:st={t:.2f}:d=0.12:alpha=1,fade=t=out:st={end - 0.25:.2f}:d=0.25:alpha=1[sk{n}];"
                   f"{cur}[sk{n}]overlay=x=(W-w)/2+200:y='{cy - 480}-70*max(0,1-(t-{t:.2f})/0.18)':"
                   f"enable='between(t,{t:.2f},{end:.2f})'[ov{n}]")
            cur = f"[ov{n}]"
        vf += f";{cur}" + (f"ass={ass_name}" if ass_name else "null") + "[v]"
    else:
        vf += (f",ass={ass_name}" if ass_name else "") + "[v]"
    args = ["-ss", f"{clip.start:.2f}", "-t", f"{dur:.2f}", "-i", str(src.resolve()), *extra,
            "-filter_complex", f"{vf};{ag}", "-map", "[v]", "-map", "[a]",
            "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", f"{dur:.2f}",
            "-c:v", "libx264", "-preset", cfg.preset, "-crf", str(cfg.video_crf),
            "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart", str(out.resolve())]
    return args


def source_has_voice(src: Path, info: dict) -> bool:
    if not info["has_audio"]:
        return False
    from .signals import is_silent, loudness_per_second
    return not is_silent(loudness_per_second(src))


def render_shorts(src: Path, sel: Selection, segments: list[dict], out_dir: Path,
                  cfg: Config) -> list[dict]:
    info = ffmpeg.video_info(src)
    voice = source_has_voice(src, info)
    tracks = music_files(cfg)
    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for i, clip in enumerate(sel.shorts, 1):
        name = safe_name(i, clip.title)
        fx = resolve_effects(cfg, clip.start, clip.end, clip.effects)
        ass_name = None
        if cfg.burn_captions or cfg.watermark or fx["texts"]:
            words = words_between(segments, clip.start, clip.end) if cfg.burn_captions else []
            ass_name = f"{name}.ass"
            ass = build_ass(words, cfg.captions, clip.hook if cfg.burn_captions else "",
                            center_y=caption_y(cfg, info["width"], info["height"]),
                            texts=fx["texts"], watermark=cfg.watermark,
                            duration=clip.end - clip.start, hook_y=hook_y(cfg))
            # run ffmpeg from out_dir so the subtitle path needs no escaping (Windows drive letters)
            (out_dir / ass_name).write_text(ass, encoding="utf-8")
        out = out_dir / f"{name}.mp4"
        print(f"[render] short {i}/{len(sel.shorts)}: {clip.title} ({fmt_ts(clip.start)}-{fmt_ts(clip.end)})")
        music = tracks[(i - 1) % len(tracks)] if tracks else None
        ffmpeg.run(short_args(src, clip, out, cfg, info, ass_name, music, voice, fx), cwd=out_dir)
        results.append({"file": out.name, **clip.model_dump(),
                        "music": music.name if music else None})
    return results


def render_compilation(src: Path, sel: Selection, out_dir: Path, cfg: Config) -> dict | None:
    if not sel.compilation:
        return None
    info = ffmpeg.video_info(src)
    voice = source_has_voice(src, info)
    tracks = music_files(cfg)
    music_len = ffmpeg.probe(tracks[0])["format"].get("duration") if tracks else None
    music_len = float(music_len or 1e9)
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
        music = tracks[0] if tracks else None  # one track across the whole compilation
        extra, ag = audio_graph(cfg, voice, music, dur, fade)
        if music:  # continue the song from where the previous part stopped
            extra = ["-ss", f"{cursor % music_len:.2f}"] + extra
        args = ["-ss", f"{clip.start:.2f}", "-t", f"{dur:.2f}", "-i", str(src.resolve()), *extra,
                "-filter_complex", f"[0:v]{vf}[v];{ag}", "-map", "[v]", "-map", "[a]",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-t", f"{dur:.2f}",
                "-c:v", "libx264", "-preset", cfg.preset, "-crf", str(cfg.video_crf),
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
