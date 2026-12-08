"""Camera moves for shorts: punch-in zooms, slow push-ins, shakes, cuts to the facecam and
pans of the game window (pan layout) to where the action is.

Zooms use ffmpeg's perspective filter evaluated per frame, which interpolates sub-pixel
positions, so slow push-ins are smooth (zoompan would wobble).
"""
from __future__ import annotations

FPS = 30
T = f"(in/{FPS})"  # perspective counts frames; the short is rendered at 30 fps


def clip_cuts(clip, cfg) -> list[tuple[float, float, str]]:
    """(start, end, type) relative to the clip. Falls back to automatic zooms on effects."""
    dur = clip.end - clip.start
    cuts = [(c.at - clip.start, c.dur, c.type.strip().lower()) for c in clip.cuts]
    if not cuts and cfg.auto_cuts:
        for e in clip.effects:
            cuts.append((e.at - clip.start - 0.1, 1.0, "zoom"))
            if e.sfx.strip().lower() in ("boom", "bruh"):
                cuts.append((e.at - clip.start, 0.4, "shake"))
    out = []
    for t, d, kind in cuts:
        if kind not in ("zoom", "push", "shake", "react"):
            print(f"[camera] unknown cut type '{kind}' (use zoom, push, shake or react)")
            continue
        t = max(0.0, t)
        d = max(0.2, min(d, dur - t))
        if t < dur - 0.2:
            out.append((round(t, 2), round(t + d, 2), kind))
    return sorted(out)


def _zoom_expr(cuts, zmax: float) -> str:
    """Zoom factor as a function of time: 1 = no zoom."""
    terms = []
    for a, b, kind in cuts:
        if kind == "zoom":
            terms.append(f"{zmax - 1:.3f}*between({T},{a},{b})")
        elif kind == "push":  # ease in and out toward the subject, then cut back
            p = f"clip(({T}-{a})/{b - a:.3f},0,1)"
            terms.append(f"{(zmax - 1) * 0.75:.3f}*between({T},{a},{b})*{p}*{p}*(3-2*{p})")
        elif kind == "jump":  # every other piece after a jump cut, slightly closer
            terms.append(f"{(zmax - 1) * 0.45:.3f}*between({T},{a},{b})")
        elif kind == "shake":  # a little zoom so the shake never shows the frame's edge
            terms.append(f"0.06*between({T},{a},{b})")
    # stacked moves never go further than the strongest zoom (plus room for a shake)
    return f"min(1{''.join(f'+{t}' for t in terms)},{zmax + 0.06:.3f})"


def _shake_expr(cuts, axis: str) -> str:
    """Offset in pixels for shakes: fast wobble that dies down."""
    freq, amp = (57, 22) if axis == "x" else (43, 16)
    terms = [f"{amp}*sin({T}*{freq})*between({T},{a},{b})*(1-({T}-{a})/{b - a:.3f})"
             for a, b, kind in cuts if kind == "shake"]
    return "+".join(terms) or "0"


def move_filter(cuts, zmax: float = 1.3) -> str:
    """perspective filter for zooms/pushes/shakes, or '' when there are none."""
    moves = [c for c in cuts if c[2] in ("zoom", "push", "shake", "jump")]
    if not moves:
        return ""
    z = f"({_zoom_expr(moves, zmax)})"
    cx = f"(W/2+{_shake_expr(moves, 'x')})"
    cy = f"(H/2+{_shake_expr(moves, 'y')})"
    l, r = f"{cx}-W/(2*{z})", f"{cx}+W/(2*{z})"
    t, b = f"{cy}-H/(2*{z})", f"{cy}+H/(2*{z})"
    return (f"perspective=x0='{l}':y0='{t}':x1='{r}':y1='{t}':x2='{l}':y2='{b}':"
            f"x3='{r}':y3='{b}':interpolation=linear:eval=frame")


def jump_cuts(pieces) -> list[tuple[float, float, str]]:
    """Gentle zoom on every other piece of a jump-cut clip (output times)."""
    return [(a, b, "jump") for i, (a, b) in enumerate(pieces) if i % 2 == 1]


def react_windows(cuts) -> list[tuple[float, float]]:
    return [(a, b) for a, b, kind in cuts if kind == "react"]


def react_push(windows) -> str:
    """Slow push-in on the face during each reaction shot."""
    if not windows:
        return ""
    return move_filter([(a, b, "push") for a, b in windows], zmax=1.2)


PAN_MOVE = 0.6  # seconds a pan from one framing to the next takes


def clip_frames(clip) -> list[tuple[float, float]]:
    """Pan keyframes (time relative to the clip, position -1 left .. 0 center .. 1 right)."""
    dur = clip.end - clip.start
    out = []
    for f in sorted(clip.frame, key=lambda f: f.at):
        t = max(0.0, f.at - clip.start)
        if t < dur:
            out.append((round(t, 2), max(-1.0, min(1.0, float(f.x)))))
    return out


def at_cuts(frames, cut_times, tol: float = 0.05):
    """Keyframes that land on a jump cut switch instantly (a pan right after a cut looks off):
    they get a move time of 0."""
    return [(t, x, 0.0) if any(abs(t - c) <= tol for c in cut_times) else (t, x)
            for t, x, *_ in frames]


def _steps(frames, move: float):
    """(time, change, move seconds) for each keyframe that changes the position, after the start."""
    first_t, first_x = frames[0][0], frames[0][1]
    prev = first_x if first_t <= 0.05 else 0.0
    start, out = prev, []
    for t, x, *rest in frames:
        if x != prev:
            out.append((t, x - prev, rest[0] if rest else move))
            prev = x
    return start, out


def pan_expr(frames, move: float = PAN_MOVE) -> str:
    """Camera position (-1..1) as a function of t: starts centered (or on a keyframe at 0) and
    eases (smoothstep) to each keyframe's position in `move` seconds (instantly when 0)."""
    if not frames:
        return "0"
    start, steps = _steps(frames, move)
    expr = f"{start:g}"
    for t, dx, m in steps:
        if m <= 0:
            expr += f"+({dx:g})*gte(t,{t:g})"
        else:
            u = f"clip((t-{t:g})/{m:g},0,1)"
            expr += f"+({dx:g})*{u}*{u}*(3-2*{u})"
    return expr


def pan_at(frames, t: float, move: float = PAN_MOVE) -> float:
    """Python twin of pan_expr (for checks and tests)."""
    if not frames:
        return 0.0
    pos, steps = _steps(frames, move)
    for k, dx, m in steps:
        u = (1.0 if t >= k else 0.0) if m <= 0 else min(1.0, max(0.0, (t - k) / m))
        pos += dx * u * u * (3 - 2 * u)
    return pos
