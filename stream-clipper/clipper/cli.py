"""Command line entry point.

    python -m clipper run <vod url or file>      # analyse, write prompt_for_claude.txt
    python -m clipper import <output/vod-folder> # read Claude's reply (claude_reply.txt)
    python -m clipper sheets <output/vod-folder> # frame sheets to choose where the camera looks
    python -m clipper render <output/vod-folder> # render after you reviewed highlights.csv
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from . import download, highlights, render, signals, transcribe
from .config import Config
from .ffmpeg import require, video_info


def cmd_run(args) -> int:
    cfg = Config.load(args.config)
    require("ffmpeg"), require("ffprobe")
    root = Path(cfg.output_dir)
    dl_dir = root / "_downloads"

    video, vod_id = download.fetch_video(args.source, dl_dir)
    work = root / vod_id
    work.mkdir(parents=True, exist_ok=True)
    info = video_info(video)
    print(f"[info] {video.name}: {info['width']}x{info['height']}, {info['duration'] / 60:.1f} min")

    loud = signals.loudness_per_second(video)
    silent = signals.is_silent(loud)
    if silent:
        print("\n[WARNING] This video has NO SOUND (the audio track is silent).\n"
              "  No transcript or captions can be made. If you recorded it from the browser,\n"
              "  turn on 'Share tab audio' (or record with OBS) and record again.\n"
              "  Continuing: clips will be picked from the picture only.\n")

    tjson = work / "transcript.json"
    if silent:
        segments = []
        tjson.write_text(json.dumps({"language": None, "segments": []}), encoding="utf-8")
    elif tjson.exists() and not args.retranscribe:
        print("[transcribe] using cached transcript.json")
        segments = transcribe.load(tjson)
    else:
        segments = transcribe.transcribe(video, tjson, cfg.whisper_model, cfg.language, cfg.device)

    chat_file = None
    if not args.no_chat:
        chat_file = work / "chat.json"
        if not chat_file.exists():
            chat_file = download.fetch_chat(args.source, chat_file)
    print("[signals] measuring loudness" + (" + chat" if chat_file else ""))
    chat = signals.chat_per_second(chat_file, len(loud))
    score = signals.excitement(loud, chat)

    (work / "state.json").write_text(json.dumps({"video": str(video.resolve()), "source": args.source,
                                                 "config": args.config,
                                                 "duration": info["duration"]}, indent=2),
                                     encoding="utf-8")
    windows = signals.summarize_windows(score)

    if args.no_ai:
        sel = highlights.pick_without_ai(segments, score, cfg, info["duration"])
    elif args.api:
        print(f"[claude] asking {cfg.model} (API) to pick highlights")
        sel = highlights.pick_with_claude(segments, windows, cfg, info["duration"])
    else:
        prompt = work / "prompt_for_claude.txt"
        prompt.write_text(highlights.chat_prompt(segments, windows, cfg, info["duration"]),
                          encoding="utf-8")
        reply = work / "claude_reply.txt"
        if not reply.exists():
            reply.write_text("", encoding="utf-8")
        print(f"""
[next] Let Claude pick the clips (uses your Claude Pro subscription, no API):
  1. Open {prompt.resolve()}
     copy everything, paste it into a new chat at claude.ai and send it.
  2. Copy Claude's whole reply into {reply.resolve()} and save.
  3. Run:  python -m clipper import "{work}"
""")
        return 0

    return finish_selection(work, sel, cfg, auto=args.auto)


def finish_selection(work: Path, sel, cfg: Config, auto: bool) -> int:
    highlights.save(sel, work / "highlights.json", work / "highlights.csv")
    print(f"\n[done] {len(sel.shorts)} shorts + {len(sel.compilation)} compilation moments picked.")
    for c in sel.shorts:
        print(f"  {transcribe.fmt_ts(c.start)}-{transcribe.fmt_ts(c.end)}  [{c.score}/10] {c.title}")

    if auto:
        return do_render(work, cfg, from_csv=False)
    print(f"\nReview/edit {work / 'highlights.csv'} (delete rows, change times), then run:\n"
          f"  python -m clipper render \"{work}\"")
    return 0


def cmd_import(args) -> int:
    work = Path(args.workdir)
    state = json.loads((work / "state.json").read_text(encoding="utf-8"))
    cfg = Config.load(args.config or state.get("config"))
    reply = work / "claude_reply.txt"
    if not reply.exists() or not reply.read_text(encoding="utf-8").strip():
        raise ValueError(f"{reply} is empty. Paste Claude's reply into it and save first.")
    sel = highlights.parse_reply(reply.read_text(encoding="utf-8"))
    sel = highlights.clean(sel, cfg, state.get("duration") or video_info(state["video"])["duration"])
    if not sel.shorts and not sel.compilation:
        raise ValueError("Claude's reply had no usable clips (times outside the video?).")
    return finish_selection(work, sel, cfg, auto=args.auto)


def cmd_sheets(args) -> int:
    work = Path(args.workdir)
    state = json.loads((work / "state.json").read_text(encoding="utf-8"))
    cfg = Config.load(args.config or state.get("config"))
    sel = highlights.load_csv(work / "highlights.csv")
    files = render.contact_sheets(Path(state["video"]), sel, work / "sheets", cfg)
    print(f"\n[done] {len(files)} sheets in {work / 'sheets'}: a frame every ~1 s with its VOD time;"
          f"\n  the white box is what the centered camera shows. Where the action is outside it,"
          f"\n  add a 'frame' keyframe in highlights.csv, e.g.  3654.2/left; 3660/center")
    return 0


def cmd_render(args) -> int:
    work = Path(args.workdir)
    state = json.loads((work / "state.json").read_text(encoding="utf-8"))
    cfg = Config.load(args.config or state.get("config"))
    return do_render(work, cfg, from_csv=True, only=args.only)


def do_render(work: Path, cfg: Config, from_csv: bool, only: str | None = None) -> int:
    state = json.loads((work / "state.json").read_text(encoding="utf-8"))
    video = Path(state["video"])
    title = json.loads((work / "highlights.json").read_text(encoding="utf-8")).get(
        "compilation_title", "Stream highlights")
    sel = (highlights.load_csv(work / "highlights.csv", title) if from_csv
           else highlights.Selection.model_validate_json((work / "highlights.json").read_text(encoding="utf-8")))
    segments = transcribe.load(work / "transcript.json")

    shorts = [] if only == "compilation" else render.render_shorts(video, sel, segments, work / "shorts", cfg)
    comp = None if only == "shorts" else render.render_compilation(video, sel, work, cfg)
    if only and (work / "metadata.json").exists():  # keep the part we didn't re-render
        old = json.loads((work / "metadata.json").read_text(encoding="utf-8"))
        shorts = shorts if only == "shorts" else old.get("shorts", [])
        comp = comp if only == "compilation" else old.get("compilation")
    meta = render.write_metadata(work, shorts, comp)
    print(f"\n[done] outputs in {work}  (metadata: {meta.name}, posting_captions.txt)")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="clipper", description="Turn stream VODs into clips.")
    sub = p.add_subparsers(dest="cmd", required=True)

    r = sub.add_parser("run", help="download/transcribe a VOD and pick highlights")
    r.add_argument("source", help="VOD URL (Twitch, YouTube, Kick...) or local video file")
    r.add_argument("-c", "--config", help="YAML config file (see config.example.yaml)")
    r.add_argument("--auto", action="store_true",
                   help="with --api or --no-ai: render immediately, skip the review step")
    r.add_argument("--api", action="store_true",
                   help="pick clips with the Claude API (needs an API key) instead of claude.ai chat")
    r.add_argument("--no-ai", action="store_true", help="pick by loudness/chat only (no Claude)")
    r.add_argument("--no-chat", action="store_true", help="don't download chat replay")
    r.add_argument("--retranscribe", action="store_true", help="ignore cached transcript")
    r.set_defaults(func=cmd_run)

    i = sub.add_parser("import", help="read Claude's reply from claude_reply.txt")
    i.add_argument("workdir", help="the output/<vod-id> folder created by 'run'")
    i.add_argument("-c", "--config")
    i.add_argument("--auto", action="store_true", help="render right after importing")
    i.set_defaults(func=cmd_import)

    s = sub.add_parser("sheets", help="frame sheets per short, to choose where the camera looks")
    s.add_argument("workdir", help="the output/<vod-id> folder created by 'run'")
    s.add_argument("-c", "--config")
    s.set_defaults(func=cmd_sheets)

    d = sub.add_parser("render", help="render clips from a reviewed highlights.csv")
    d.add_argument("workdir", help="the output/<vod-id> folder created by 'run'")
    d.add_argument("-c", "--config")
    d.add_argument("--only", choices=["shorts", "compilation"])
    d.set_defaults(func=cmd_render)

    args = p.parse_args(argv)
    try:
        return args.func(args)
    except (RuntimeError, ValueError, FileNotFoundError) as exc:
        print(f"\nError: {exc}")
        return 1
