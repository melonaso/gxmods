"""Command line entry point.

    python -m clipper run <vod url or file>      # analyse + pick highlights (+ render with --auto)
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

    tjson = work / "transcript.json"
    if tjson.exists() and not args.retranscribe:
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
    loud = signals.loudness_per_second(video)
    chat = signals.chat_per_second(chat_file, len(loud))
    score = signals.excitement(loud, chat)

    if args.no_ai:
        sel = highlights.pick_without_ai(segments, score, cfg, info["duration"])
    else:
        print(f"[claude] asking {cfg.model} to pick highlights")
        sel = highlights.pick_with_claude(segments, signals.summarize_windows(score), cfg,
                                          info["duration"])

    highlights.save(sel, work / "highlights.json", work / "highlights.csv")
    (work / "state.json").write_text(json.dumps({"video": str(video.resolve()), "source": args.source,
                                                 "config": args.config}, indent=2), encoding="utf-8")
    print(f"\n[done] {len(sel.shorts)} shorts + {len(sel.compilation)} compilation moments picked.")
    for c in sel.shorts:
        print(f"  {transcribe.fmt_ts(c.start)}-{transcribe.fmt_ts(c.end)}  [{c.score}/10] {c.title}")

    if args.auto:
        return do_render(work, cfg, from_csv=False)
    print(f"\nReview/edit {work / 'highlights.csv'} (delete rows, change times), then run:\n"
          f"  python -m clipper render \"{work}\"")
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
    r.add_argument("--auto", action="store_true", help="render immediately, skip the review step")
    r.add_argument("--no-ai", action="store_true", help="pick by loudness/chat only (no Claude API)")
    r.add_argument("--no-chat", action="store_true", help="don't download chat replay")
    r.add_argument("--retranscribe", action="store_true", help="ignore cached transcript")
    r.set_defaults(func=cmd_run)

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
