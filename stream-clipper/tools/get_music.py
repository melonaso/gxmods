"""Download the background music library: public-domain (CC0) songs sorted by mood.

The songs come from FreePD (closed in 2025; its archive lives on Hugging Face). We only use
songs by Kevin MacLeod and Bryan Teoh, which FreePD published as CC0: free for monetized
videos, no credit needed. Each song is trimmed to its best part and saved as
music/<mood>/<name>.mp3. Songs already downloaded are skipped.

Run:  python tools/get_music.py
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://huggingface.co/datasets/Youmiel/FreePD-Data/resolve/main/music/"
MAX_SECONDS = 150  # a short never needs more; keeps the folder small

# mood -> [(FreePD folder, file name, start second)]
LIBRARY = {
    "tension": [  # suspense before the big moment
        ("Electronic_mp3", "Beat One.mp3", 0),
        ("Epic_Dramatic_mp3", "Evil Incoming.mp3", 0),
        ("Epic_Dramatic_mp3", "Gothamlicious.mp3", 0),
        ("Miscellaneaous_mp3", "Abstract Anxiety.mp3", 0),
    ],
    "hype": [  # action, kill, clutch
        ("Electronic_mp3", "Goodnightmare.mp3", 0),
        ("Electronic_mp3", "Backbeat.mp3", 0),
        ("Electronic_mp3", "Bit Bit Loop.mp3", 0),
        ("Epic_Dramatic_mp3", "Battle Ready.mp3", 0),
        ("Epic_Dramatic_mp3", "Release the Hybrids.mp3", 72),
    ],
    "funny": [  # fails, trolling, silly moments
        ("Comedy_mp3", "Wakka Wakka.mp3", 0),
        ("Comedy_mp3", "Comic Game Loop - Mischief.mp3", 0),
        ("Comedy_mp3", "Fenster's Explanation.mp3", 0),
        ("Miscellaneaous_mp3", "Sunday Dub.mp3", 0),
    ],
    "epic": [  # victory, impossible play
        ("Epic_Dramatic_mp3", "Strength of the Titans.mp3", 0),
        ("Electronic_mp3", "Hear What They Say.mp3", 0),
        ("Epic_Dramatic_mp3", "New Hero in Town.mp3", 0),
        ("Epic_Dramatic_mp3", "Honor Bound.mp3", 0),
    ],
    "sad": [  # losing, "F", emotional
        ("Romantic_Sentimental_mp3", "Piano Magic Motive.mp3", 0),
        ("Miscellaneaous_Classical_mp3", "Painful Disorientation.mp3", 0),
        ("Epic_Dramatic_mp3", "Night Vigil.mp3", 0),
        ("Romantic_Sentimental_mp3", "Isolation Waltz.mp3", 0),
    ],
    "chill": [  # calm intro, talking, looting
        ("Miscellaneaous_Jazz_mp3", "Funkeriffic.mp3", 0),
        ("Underscoring_mp3", "Funky Energy Loop.mp3", 0),
        ("Miscellaneaous_Jazz_mp3", "Hold on a Sec.mp3", 0),
        ("Miscellaneaous_Chill_mp3", "Downtown Boogie.mp3", 0),
    ],
}


def fetch(folder: str, name: str, start: int, out: Path) -> None:
    url = BASE + urllib.parse.quote(f"{folder}/{name}")
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "song.mp3"
        urllib.request.urlretrieve(url, raw)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(MAX_SECONDS), "-i", str(raw),
             "-af", f"afade=t=out:st={MAX_SECONDS - 3}:d=3", "-ac", "2", "-b:a", "128k", str(out)],
            check=True,
        )


def main() -> int:
    failed = 0
    for mood, songs in LIBRARY.items():
        folder = ROOT / "music" / mood
        folder.mkdir(parents=True, exist_ok=True)
        for src_folder, name, start in songs:
            out = folder / name.replace("'", "")
            if out.exists():
                continue
            print(f"[music] {mood}: {name}")
            try:
                fetch(src_folder, name, start, out)
            except Exception as e:  # keep going: one missing song is not fatal
                failed += 1
                print(f"[music] could not download {name}: {e}")
    print("[music] done" + (f", {failed} failed" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
