"""Render vertical shorts and a horizontal compilation with ffmpeg."""
from __future__ import annotations

import json
import re
from pathlib import Path

from . import camera, ffmpeg, timeline
from . import music as moods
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


def is_vertical(src_w: int, src_h: int) -> bool:
    return bool(src_w and src_h and src_h / src_w >= 1.7)


def pan_window(cfg: Config, src_w: int, src_h: int) -> tuple[int, int, int]:
    """Pan layout: (crop width in source pixels, window height on screen, window top)."""
    aspect = min(max(cfg.pan_aspect, 0.5), src_w / src_h)
    cw = min(src_w, int(round(src_h * aspect / 2)) * 2)
    wh = int(round(W * src_h / cw / 2)) * 2
    top = max(0, min(int(cfg.pan_top), H - wh))
    return cw, wh, top


def game_size(cfg: Config, src_w: int, src_h: int) -> tuple[int, int]:
    """The part of the source the pan layout shows: the gameplay box if set, else everything."""
    g = cfg.gameplay
    return (g.w, g.h) if g.w and g.h else (src_w, src_h)


def caption_y(cfg: Config, src_w: int, src_h: int) -> int:
    """Where centred captions go: the seam between facecam and game in split layout, the
    bottom edge of the game window in pan layout."""
    if cfg.short_layout == "split" and cfg.facecam.w:
        return cam_height(cfg)
    if cfg.short_layout == "pan" and src_w and src_h and not is_vertical(src_w, src_h):
        _, wh, top = pan_window(cfg, *game_size(cfg, src_w, src_h))
        return top + wh
    return H // 2


BUBBLE_POS = {"top-left": ("60", "170"), "top-right": ("W-w-60", "170"),
              "bottom-left": ("60", "H-h-260"), "bottom-right": ("W-w-60", "H-h-260")}


def hook_y(cfg: Config) -> int:
    """Keep the hook text clear of a facecam bubble at the top of the frame."""
    if cfg.short_layout == "bubble" and cfg.bubble_position.startswith("top"):
        return max(cfg.hook_top, 170 + int(cfg.bubble_size) + 40)
    return cfg.hook_top


def vertical_filter(cfg: Config, src_w: int, src_h: int,
                    cuts: list[tuple[float, float, str]] | None = None,
                    frames: list[tuple[float, float]] | None = None) -> str:
    """Filtergraph from [0:v] to [v] producing a 1080x1920 frame at 30 fps.

    cuts: camera moves (start, end, type) relative to the clip: zoom/push/shake move the
    gameplay, react cuts to the facecam full screen. frames: pan layout keyframes
    (time, -1 left .. 1 right) for where the game window looks.
    """
    cuts = cuts if cfg.camera else []
    move = camera.move_filter(cuts or [], cfg.zoom_max)
    mv = f",{move}" if move else ""
    react = camera.react_windows(cuts or [])
    f, g = cfg.facecam, cfg.gameplay
    if react and not (f.w and f.h):
        print("[camera] skipping 'react' cuts: set the facecam box in the config to use them")
        react = []
    src = "[vin]" if react else "[0:v]fps=30,"
    out = "[vm]" if react else "[v]"
    layout = cfg.short_layout
    if is_vertical(src_w, src_h) and layout not in ("split", "bubble"):
        # already vertical (phone recording, vertical stream): just fit it to 1080x1920
        graph = (f"{src}scale={W}:{H}:force_original_aspect_ratio=decrease,"
                 f"pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,setsar=1{mv}{out}")
    elif layout == "crop":
        graph = f"{src}scale=-2:{H},crop={W}:{H},setsar=1{mv}{out}"
    elif layout in ("split", "bubble"):
        if not (f.w and f.h and g.w and g.h):
            raise ValueError(f"{layout} layout needs facecam and gameplay boxes in the config "
                             "(x, y, w, h in source pixels)")
        if layout == "split":
            cam_h = cam_height(cfg)
            graph = (f"{src}split[a][b];"
                     f"[a]crop={f.w}:{f.h}:{f.x}:{f.y},scale={W}:{cam_h}:force_original_aspect_ratio=increase,"
                     f"crop={W}:{cam_h}[cam];"
                     f"[b]crop={g.w}:{g.h}:{g.x}:{g.y},scale={W}:{H - cam_h}:force_original_aspect_ratio=increase,"
                     f"crop={W}:{H - cam_h}{mv}[game];"
                     f"[cam][game]vstack,setsar=1{out}")
        else:
            s_ = int(cfg.bubble_size) // 2 * 2
            x, y = BUBBLE_POS.get(cfg.bubble_position, BUBBLE_POS["top-left"])
            r = "hypot(X-W/2,Y-H/2)"
            graph = (f"{src}split[a][b];"
                     f"[b]crop={g.w}:{g.h}:{g.x}:{g.y},scale={W}:{H}:force_original_aspect_ratio=increase,"
                     f"crop={W}:{H},setsar=1{mv}[game];"
                     f"[a]crop={f.w}:{f.h}:{f.x}:{f.y},scale={s_}:{s_}:force_original_aspect_ratio=increase,"
                     f"crop={s_}:{s_},format=yuva444p,"
                     f"geq=lum='if(gt({r},W/2-9),235,lum(X,Y))':cb='if(gt({r},W/2-9),128,cb(X,Y))':"
                     f"cr='if(gt({r},W/2-9),128,cr(X,Y))':a='if(lte({r},W/2-1),255,0)'[cam];"
                     f"[game][cam]overlay={x}:{y},setsar=1{out}")
    elif layout == "pan":
        # a wide window of the game (not just the streamer's avatar) that pans left/right to
        # the action, over a blurred copy of the frame; captions sit on its bottom edge
        pre = f"crop={g.w}:{g.h}:{g.x}:{g.y}," if g.w and g.h else ""
        gw, gh = game_size(cfg, src_w, src_h)
        cw, wh, top = pan_window(cfg, gw, gh)
        x = f"{gw - cw}*(1+({camera.pan_expr(frames or [])}))/2"
        graph = (f"{src}split[a][b];"
                 f"[a]{pre}scale=270:480:force_original_aspect_ratio=increase,crop=270:480,"
                 f"boxblur=12:2,eq=brightness=-0.12,scale={W}:{H},setsar=1[bg];"
                 f"[b]{pre}crop={cw}:{gh}:x='{x}':y=0,scale={W}:{wh},setsar=1{mv}[fg];"
                 f"[bg][fg]overlay=0:{top},setsar=1{out}")
    elif layout == "blur":
        graph = (f"{src}split[a][b];"
                 f"[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
                 f"boxblur=25:2,eq=brightness=-0.08[bg];"
                 f"[b]scale={W}:-2[fg];"
                 f"[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1{mv}{out}")
    else:
        raise ValueError(f"unknown short_layout '{layout}' (use blur, crop, split, bubble or pan)")
    if not react:
        return graph
    push = camera.react_push(react)
    when = "+".join(f"between(t,{a},{b})" for a, b in react)
    return (f"[0:v]fps=30,split[vin][fin];{graph};"
            f"[fin]crop={f.w}:{f.h}:{f.x}:{f.y},scale={W}:{H}:force_original_aspect_ratio=increase,"
            f"crop={W}:{H},setsar=1{',' + push if push else ''}[face];"
            f"[vm][face]overlay=0:0:enable='{when}'[v]")


MUSIC_EXT = moods.MUSIC_EXT


def music_files(cfg: Config) -> list[Path]:
    """The configured background track, or the audio files in the configured folder
    (with mood folders: the chill songs, else the default mood's)."""
    if not cfg.music:
        return []
    from .effects import folder
    path = folder(cfg.music) or Path(cfg.music)
    if path.is_dir():
        files = sorted(f for f in path.iterdir() if f.suffix.lower() in MUSIC_EXT)
        lib = moods.library(cfg)
        if not files and lib:
            files = lib.get("chill") or lib.get(cfg.default_mood.lower()) or next(iter(lib.values()))
    else:
        files = [path] if path.exists() else []
    if not files:
        raise ValueError(f"music: no audio files found at '{cfg.music}' "
                         f"(use .mp3/.m4a/.wav files, royalty-free only)")
    return files


FMT = "aformat=sample_rates=48000:channel_layouts=stereo"


def audio_graph(cfg: Config, voice: bool, music: Path | None, dur: float,
                fade: float = 0.0, sfx: list[tuple[float, Path]] | None = None,
                music_parts: list[tuple[float, float, Path]] | None = None,
                narration: list[tuple[float, Path]] | None = None) -> tuple[list[str], str]:
    """Extra ffmpeg inputs (after the video, input 0) and the filtergraph ending in [a].

    voice: the source has real (non-silent) audio. music: one background track (looped), or
    music_parts: (start, end, song) parts that change with the mood. The music is ducked under
    the streamer's voice; everything is ducked under the narrator. sfx go on top.
    """
    inputs: list[str] = []
    graph: list[str] = []
    count = [1]

    def add(*args: str) -> int:
        inputs.extend(args)
        count[0] += 1
        return count[0] - 1

    mus = False
    if music_parts:
        labels = []
        for k, (a, b, song) in enumerate(music_parts):
            last = k == len(music_parts) - 1
            length = (b - a) + (0.0 if last else 0.25)  # tiny overlap so a mood change has no gap
            i = add("-stream_loop", "-1", "-t", f"{length + 0.5:.2f}", "-i", str(Path(song).resolve()))
            ms = int(a * 1000)
            fade_in = "afade=t=in:d=0.04," if k else ""
            graph.append(f"[{i}:a]{FMT},atrim=0:{length:.2f},asetpts=PTS-STARTPTS,{fade_in}"
                         f"afade=t=out:st={max(0.0, length - 0.3):.2f}:d=0.3,adelay={ms}|{ms}[mp{k}]")
            labels.append(f"[mp{k}]")
        graph.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:normalize=0,"
                     f"volume={cfg.music_volume}[mus]")
        mus = True
    elif music:
        i = add("-stream_loop", "-1", "-i", str(music.resolve()))
        graph.append(f"[{i}:a]atrim=0:{dur:.2f},asetpts=PTS-STARTPTS,{FMT},volume={cfg.music_volume}[mus]")
        mus = True

    if voice and mus:
        graph.append(f"[0:a]{FMT},asplit=2[v1][v2];"
                     f"[mus][v1]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=400[md];"
                     f"[v2][md]amix=inputs=2:duration=first:normalize=0[bed]")
    elif voice:
        graph.append(f"[0:a]{FMT}[bed]")
    elif mus:  # silent source: the music is the whole soundtrack
        graph.append(f"[mus]apad=whole_dur={dur:.2f}[bed]")
    else:
        i = add("-f", "lavfi", "-t", f"{dur:.2f}", "-i", "anullsrc=r=48000:cl=stereo")
        graph.append(f"[{i}:a]anull[bed]")
    mix = "[bed]"

    if narration:  # narrator on top, game and music ducked hard while it talks
        labels = []
        for k, (t, wav) in enumerate(narration):
            i = add("-i", str(Path(wav).resolve()))
            ms = int(t * 1000)
            graph.append(f"[{i}:a]{FMT},volume={cfg.narrator_volume},adelay={ms}|{ms}[vo{k}]")
            labels.append(f"[vo{k}]")
        graph.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:normalize=0,"
                     f"apad=whole_dur={dur:.2f},asplit=2[vok][vom];"
                     f"[bed]apad=whole_dur={dur:.2f}[bedp];"
                     f"[bedp][vok]sidechaincompress=threshold=0.01:ratio=12:attack=15:release=250[bedd];"
                     f"[bedd][vom]amix=inputs=2:duration=first:normalize=0[nar]")
        mix = "[nar]"

    if sfx:  # sound effects on top of everything, each delayed to its moment
        labels = []
        for n, (t, f) in enumerate(sfx):
            i = add("-i", str(Path(f).resolve()))
            ms = int(t * 1000)
            graph.append(f"[{i}:a]{FMT},volume=0.9,adelay={ms}|{ms}[fx{n}]")
            labels.append(f"[fx{n}]")
        graph.append(f"{mix}{''.join(labels)}amix=inputs={len(sfx) + 1}:duration=first:normalize=0[fxm]")
        mix = "[fxm]"

    post = []
    if fade:
        post.append(f"afade=t=in:st=0:d={fade:.2f},afade=t=out:st={max(0.0, dur - fade):.2f}:d={fade:.2f}")
    if cfg.loudnorm and (voice or mus or sfx or narration):
        post.append("loudnorm=I=-14:TP=-1.5:LRA=11")
    post.append("aresample=48000")
    return inputs, ";".join(graph) + f";{mix}{','.join(post)}[a]"


def short_args(src: Path, clip: Clip, out: Path, cfg: Config, info: dict,
               ass_name: str | None, music: Path | None = None, voice: bool | None = None,
               fx: dict | None = None, music_parts: list | None = None,
               narration: list | None = None, cuts: list | None = None,
               keep: list[tuple[float, float]] | None = None,
               frames: list[tuple[float, float]] | None = None) -> list[str]:
    """ffmpeg arguments for one short. keep: clip-relative pieces to keep (jump cuts);
    every other timing (fx, music, narration, cuts) is already on the shortened timeline."""
    voice = info["has_audio"] if voice is None else voice
    fx = fx or {}
    span = clip.end - clip.start            # what is read from the source
    dur = sum(b - a for a, b in keep) if keep else span   # how long the short is
    vf = vertical_filter(cfg, info["width"], info["height"], cuts, frames)[: -len("[v]")]
    if keep:
        vf = vf.replace("[0:v]fps=30,", f"[0:v]fps=30,{timeline.video_select(keep)},", 1)
    if cfg.color_boost:
        vf += ",eq=saturation=1.25:contrast=1.06:brightness=0.02"
    extra, ag = audio_graph(cfg, voice, music, dur, sfx=fx.get("sfx"),
                            music_parts=music_parts, narration=narration)
    if keep and voice:
        ag = timeline.audio_pieces(keep) + ";" + ag.replace("[0:a]", "[gcut]", 1)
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
    args = ["-ss", f"{clip.start:.2f}", "-t", f"{span:.2f}", "-i", str(src.resolve()), *extra,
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
    lib = moods.library(cfg)
    tracks = [] if lib else music_files(cfg)
    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for i, original in enumerate(sel.shorts, 1):
        name = safe_name(i, original.title)
        keep = timeline.keep_spans(original, cfg, src if voice else None)
        clip = timeline.condense(original, keep) if keep else original
        dur = clip.end - clip.start
        if keep:
            print(f"[cuts] {original.title}: {original.end - original.start:.1f}s -> {dur:.1f}s "
                  f"({len(keep) - 1} jump cuts)")
        fx = resolve_effects(cfg, clip.start, clip.end, clip.effects)
        parts = moods.plan(cfg, clip, i - 1, lib) if lib else []
        narration, spoken = narrate(clip, cfg, out_dir / "voice")
        cuts = camera.clip_cuts(clip, cfg) if cfg.camera else []
        frames = camera.clip_frames(clip)
        if keep:
            frames = camera.at_cuts(frames, [a for a, _ in timeline.out_pieces(keep)[1:]])
        if cfg.camera and keep and cfg.jump_zoom:
            cuts = sorted(cuts + camera.jump_cuts(timeline.out_pieces(keep)))
        ass_name = None
        if cfg.burn_captions or cfg.watermark or fx["texts"] or spoken:
            words = words_between(segments, original.start, original.end) if cfg.burn_captions else []
            if keep:
                words = timeline.remap_words(words, keep)
            # the narrator's opening line is the hook: show it while it is spoken
            hook = clip.hook if cfg.burn_captions and not (spoken and spoken[0][0] < 0.5) else ""
            ass_name = f"{name}.ass"
            ass = build_ass(words, cfg.captions, hook,
                            center_y=caption_y(cfg, info["width"], info["height"]),
                            texts=fx["texts"], watermark=cfg.watermark,
                            duration=dur, hook_y=hook_y(cfg), narration=spoken)
            # run ffmpeg from out_dir so the subtitle path needs no escaping (Windows drive letters)
            (out_dir / ass_name).write_text(ass, encoding="utf-8")
        out = out_dir / f"{name}.mp4"
        print(f"[render] short {i}/{len(sel.shorts)}: {original.title} "
              f"({fmt_ts(original.start)}-{fmt_ts(original.end)})")
        music = tracks[(i - 1) % len(tracks)] if tracks else None
        ffmpeg.run(short_args(src, original, out, cfg, info, ass_name, music, voice, fx,
                              music_parts=parts, narration=narration, cuts=cuts, keep=keep,
                              frames=frames), cwd=out_dir)
        songs = [p[2].name for p in parts] or ([music.name] if music else [])
        results.append({"file": out.name, **original.model_dump(), "songs": songs,
                        "length": round(dur, 1)})
    return results


def sheet_args(src: Path, clip: Clip, out: Path, cfg: Config, info: dict,
               cols: int = 5, max_frames: int = 40) -> list[str]:
    """ffmpeg arguments for one contact sheet: a frame every second or so, labelled with its
    VOD time, and a box showing what the pan layout's centered camera sees."""
    dur = clip.end - clip.start
    step = max(1.0, round(dur / max_frames, 1))
    rows = -(-(int(dur // step) + 1) // cols)
    g = cfg.gameplay
    pre = f"crop={g.w}:{g.h}:{g.x}:{g.y}," if g.w and g.h else ""
    gw, gh = game_size(cfg, info["width"], info["height"])
    frac = pan_window(cfg, gw, gh)[0] / gw if gw and gh else 1.0
    vf = (f"{pre}fps=1/{step:g},scale=384:-2,"
          f"drawbox=x=iw*{(1 - frac) / 2:.4f}:y=0:w=iw*{frac:.4f}:h=ih:color=white@0.7:t=2,"
          f"drawtext=text='%{{pts\\:hms\\:{clip.start:.2f}}}':x=6:y=6:fontsize=18:"
          f"fontcolor=yellow:box=1:boxcolor=black@0.6,tile={cols}x{rows}:padding=4")
    return ["-ss", f"{clip.start:.2f}", "-t", f"{dur:.2f}", "-i", str(src.resolve()),
            "-vf", vf, "-frames:v", "1", "-update", "1", str(out.resolve())]


def contact_sheets(src: Path, sel: Selection, out_dir: Path, cfg: Config) -> list[Path]:
    """One image per short so Claude Code (or you) can see where the action is and set
    the pan layout's `frame` keyframes."""
    info = ffmpeg.video_info(src)
    out_dir.mkdir(parents=True, exist_ok=True)
    files = []
    for i, clip in enumerate(sel.shorts, 1):
        out = out_dir / f"{safe_name(i, clip.title)}.png"
        print(f"[sheets] {i}/{len(sel.shorts)}: {clip.title}")
        ffmpeg.run(sheet_args(src, clip, out, cfg, info))
        files.append(out)
    return files


def narrate(clip: Clip, cfg: Config, voice_dir: Path
            ) -> tuple[list[tuple[float, Path]], list[tuple[float, float, str]]]:
    """Speak the clip's voiceover lines: ([(time, wav)], [(start, end, text)]) relative to the clip."""
    if not (cfg.narrator and clip.voiceover):
        return [], []
    from .voice import synthesize
    dur = clip.end - clip.start
    audio, spoken = [], []
    for line in sorted(clip.voiceover, key=lambda l: l.at):
        t = max(0.0, line.at - clip.start)
        if not line.text.strip() or t >= dur - 0.5:
            continue
        wav, secs = synthesize(line.text.strip(), cfg, voice_dir)
        audio.append((round(t, 2), wav))
        spoken.append((round(t, 2), round(min(dur, t + secs), 2), line.text.strip()))
    return audio, spoken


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
