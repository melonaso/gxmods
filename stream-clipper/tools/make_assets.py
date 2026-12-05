"""Re-create the bundled sound effects and stickers (all synthesized here, royalty-free).

Run from the stream-clipper folder:  python tools/make_assets.py
"""
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent

SFX = {  # name: (ffmpeg aevalsrc expression, seconds)
    "boom": ("0.9*sin(2*PI*(58*t-14*t*t))*exp(-2.5*t)+0.35*(random(0)*2-1)*exp(-30*t)", 1.3),
    "ding": ("0.5*sin(2*PI*1320*t)*exp(-4*t)+0.3*sin(2*PI*2640*t)*exp(-7*t)", 1.4),
    "pop": ("0.8*sin(2*PI*(500*t+2600*t*t))*exp(-28*t)", 0.3),
    "whoosh": ("0.6*(random(0)*2-1)*sin(PI*t/0.7)*sin(PI*t/0.7)", 0.7),
    "bruh": ("0.6*(sin(2*PI*110*t)+0.5*sin(2*PI*220*t)+0.3*sin(2*PI*330*t))*min(1,t*30)*exp(-1.6*t)", 0.8),
}


def make_sfx(out: Path) -> None:
    out.mkdir(exist_ok=True)
    for name, (expr, dur) in SFX.items():
        af = "lowpass=f=3000,highpass=f=300" if name == "whoosh" else "anull"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
                        f"aevalsrc='{expr}':s=44100:d={dur}", "-af", f"{af},alimiter=limit=0.9",
                        "-ac", "2", "-b:a", "128k", str(out / f"{name}.mp3")], check=True)


def _png(rgba: np.ndarray, path: Path) -> None:
    h, w, _ = rgba.shape
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba",
                    "-s", f"{w}x{h}", "-i", "-", str(path)], input=rgba.tobytes(), check=True)


def _render(inside: np.ndarray, color, outline=18) -> np.ndarray:
    """Fill a boolean mask with a colour, add a white outline and a soft shading."""
    n = inside.shape[0]
    grown = inside.copy()
    for dy in range(-outline, outline + 1, 3):
        for dx in range(-outline, outline + 1, 3):
            if dx * dx + dy * dy <= outline * outline:
                grown |= np.roll(np.roll(inside, dy, 0), dx, 1)
    shade = np.linspace(1.15, 0.8, n)[:, None]
    img = np.zeros((n, n, 4), np.uint8)
    img[grown] = (255, 255, 255, 255)
    rgb = np.broadcast_to(np.clip(np.array(color)[None, None, :] * shade[..., None], 0, 255),
                          (n, n, 3))
    img[inside, :3] = rgb[inside].astype(np.uint8)
    img[inside, 3] = 255
    return img


def make_stickers(out: Path, n: int = 400) -> None:
    out.mkdir(exist_ok=True)
    m = 30
    y, x = np.mgrid[0:n - 2 * m, 0:n - 2 * m] / (n - 2 * m) * 2.6 - 1.3
    x, y = x, -y
    heart = (x ** 2 + y ** 2 - 1) ** 3 - x ** 2 * y ** 3 <= 0
    ang, r = np.arctan2(y, x), np.hypot(x, y)
    star = r <= 0.55 + 0.6 * (np.cos(5 * (ang - np.pi / 2)) * 0.5 + 0.5) ** 3
    burst = r <= 0.75 + 0.45 * (np.cos(12 * ang) > 0)
    for name, mask, color in (("heart", heart, (235, 40, 70)), ("star", star, (255, 205, 40)),
                              ("boom", burst, (255, 120, 20))):
        _png(_render(np.pad(mask, m), color), out / f"{name}.png")


if __name__ == "__main__":
    make_sfx(ROOT / "sfx")
    make_stickers(ROOT / "stickers")
    print("ok")
