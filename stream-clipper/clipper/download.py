"""Fetch a VOD (Twitch / YouTube / Kick / any yt-dlp site) or accept a local file."""
from __future__ import annotations

import json
import re
from pathlib import Path


def is_url(source: str) -> bool:
    return bool(re.match(r"^https?://", source))


def slug(text: str) -> str:
    s = re.sub(r"[^A-Za-z0-9_-]+", "_", text).strip("_")
    return s[:60] or "vod"


def fetch_video(source: str, workdir: Path) -> tuple[Path, str]:
    """Return (local video path, vod id)."""
    if not is_url(source):
        path = Path(source)
        if not path.exists():
            raise FileNotFoundError(path)
        return path, slug(path.stem)

    import yt_dlp  # imported lazily so local-file use doesn't need it

    workdir.mkdir(parents=True, exist_ok=True)
    opts = {
        "outtmpl": str(workdir / "%(extractor)s_%(id)s.%(ext)s"),
        "format": "bv*[height<=1080]+ba/b[height<=1080]/b",
        "merge_output_format": "mp4",
        "quiet": False,
        "noprogress": False,
    }
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(source, download=True)
        path = Path(ydl.prepare_filename(info)).with_suffix(".mp4")
    vod_id = slug(f"{info.get('extractor', 'vod')}_{info.get('id', 'x')}")
    (workdir / "source.json").write_text(
        json.dumps({"url": source, "title": info.get("title"), "id": info.get("id"),
                    "uploader": info.get("uploader")}, indent=2), encoding="utf-8")
    return path, vod_id


def fetch_chat(source: str, out_path: Path) -> Path | None:
    """Download chat replay timestamps (Twitch/YouTube) if chat-downloader is installed.

    Writes a JSON list of message offsets in seconds. Returns None when unavailable.
    """
    if not is_url(source):
        return None
    try:
        from chat_downloader import ChatDownloader
    except ImportError:
        return None
    try:
        chat = ChatDownloader().get_chat(source)
        offsets = []
        for msg in chat:
            t = msg.get("time_in_seconds")
            if t is not None and t >= 0:
                offsets.append({"t": float(t), "text": msg.get("message", "")[:200]})
    except Exception as exc:  # chat replay is a bonus signal; never fail the run over it
        print(f"[chat] skipped: {exc}")
        return None
    out_path.write_text(json.dumps(offsets), encoding="utf-8")
    return out_path
