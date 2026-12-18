#!/usr/bin/env python3
"""Efectos de sonido sintetizados (libres de derechos) para los Shorts.
Lee la lista "sfx" de episodes/<ep>/build/starts.json ([{t, type}], la escribe tools/render.mjs)
y genera una pista con cada efecto en su lugar.
Uso: python3 tools/sfx.py <starts.json> <salida.wav>
Tipos: whoosh (corte de escena), boom (golpe grave), click (interruptor), pop (algo que desaparece),
       splash (algo que cae al agua), crack (algo que se rompe).
       Canal de la Biblia: lapiz (se dibuja algo), papel (corte de escena), giro (honda girando), zum (piedra
       volando), baja (algo que se encoge), ding (sale un resultado).
"""
import json, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(11)


def lowpass_var(x, a):
    """Filtro de un polo con coeficiente variable en el tiempo (a[i] cerca de 1 = más grave)."""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = a[i] * acc + (1 - a[i]) * v
        y[i] = acc
    return y


def env(n, attack, decay):
    tt = np.arange(n) / SR
    return np.clip(tt / attack, 0, 1) * np.exp(-np.maximum(0, tt - attack) * decay)


def whoosh():
    n = int(0.42 * SR)
    tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    # El filtro se abre y se cierra: suena como algo que pasa rápido frente a ti.
    sweep = np.sin(np.pi * np.clip(tt / 0.42, 0, 1))
    y = lowpass_var(x, 0.985 - 0.2 * sweep)
    return y * sweep ** 1.5 * 6.0


def boom():
    n = int(1.1 * SR)
    tt = np.arange(n) / SR
    tone = np.sin(2 * np.pi * (34 * tt + (70 / 7) * (1 - np.exp(-7 * tt)))) * np.exp(-tt * 3.2)
    x = rng.standard_normal(n)
    rumble = lowpass_var(x, np.full(n, 0.995)) * np.exp(-tt * 4) * 9
    return 0.9 * tone + rumble


def click():
    n = int(0.08 * SR)
    tt = np.arange(n) / SR
    return np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120) + 0.5 * np.sin(2 * np.pi * 420 * tt) * np.exp(-tt * 60)


def pop():
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    f = 500 + 1400 * tt / 0.12
    return 0.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 35)


def splash():
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    y = lowpass_var(x, 0.9 + 0.08 * np.clip(tt / 0.9, 0, 1))
    return y * env(n, 0.01, 5) * 3.5


def crack():
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    y = (x - lowpass_var(x, np.full(n, 0.7))) * np.exp(-tt * 14)
    return y * 0.9 + 0.5 * np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 10)


def thud():
    """Bote de pelota: golpe grave corto con un chasquido de goma."""
    n = int(0.25 * SR)
    tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * (95 * tt + 60 * (1 - np.exp(-30 * tt)) / 30)) * np.exp(-tt * 22)
    x = rng.standard_normal(n)
    snap = (x - lowpass_var(x, np.full(n, 0.5))) * np.exp(-tt * 90) * 0.5
    return body + snap


def alarm():
    """Alarma de coche: dos tonos que se alternan (1.6 s)."""
    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    f = np.where((tt * 5).astype(int) % 2 == 0, 1150, 820)
    sig = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5
    return lowpass_var(sig, np.full(n, 0.6)) * np.clip((1.6 - tt) / 0.1, 0, 1)


def jet():
    """Avión pasando: ruido grave que crece y se aleja (2.5 s)."""
    n = int(2.5 * SR)
    tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    a = 0.985 - 0.03 * np.sin(np.pi * tt / 2.5)
    return lowpass_var(x, a) * np.sin(np.pi * tt / 2.5) ** 2 * 6


# ---- Sonidos del canal de la Biblia (estilo cuaderno) ----
def band(x, lo, hi):
    """Pasa-banda sencillo: quita lo grave (resta un pasa-bajos) y lo muy agudo (pasa-bajos suave)."""
    n = len(x)
    y = x - lowpass_var(x, np.full(n, lo))
    return lowpass_var(y, np.full(n, hi))


def lapiz():
    """Lápiz rayando papel (0.7 s): ruido agudo que sube y baja con cada trazo (~9 por segundo)."""
    n = int(0.7 * SR)
    tt = np.arange(n) / SR
    x = band(rng.standard_normal(n), 0.55, 0.25)
    strokes = 0.55 + 0.45 * np.sin(2 * np.pi * (9 * tt + 0.8 * np.sin(2 * np.pi * 1.3 * tt))) ** 2
    grain = 0.7 + 0.3 * (rng.random(n) > 0.6)
    return x * strokes * grain * np.clip(tt / 0.03, 0, 1) * np.clip((0.7 - tt) / 0.12, 0, 1)


def papel():
    """Hoja que se voltea (0.35 s): crujido de papel, ráfagas cortas de ruido agudo."""
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    x = band(rng.standard_normal(n), 0.4, 0.1)
    bursts = np.repeat(rng.random(n // 300 + 1) ** 3, 300)[:n]
    return x * (0.3 + bursts) * np.sin(np.pi * tt / 0.35) ** 0.7


def giro():
    """Honda girando (1.05 s): un «fiu» por vuelta, cada vez más rápido (de 3 a 7 vueltas por segundo)."""
    n = int(1.05 * SR)
    tt = np.arange(n) / SR
    ph = 2 * np.pi * (3 * tt + 2 * tt ** 2)
    x = lowpass_var(rng.standard_normal(n), 0.93 - 0.05 * (0.5 + 0.5 * np.sin(ph)))
    return x * (0.5 + 0.5 * np.sin(ph)) ** 3 * (0.4 + 0.6 * tt / 1.05) * 4


def zum():
    """Piedra volando (0.6 s): silbido que baja un poco y se aleja."""
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    f = 1500 - 500 * tt / 0.6
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    air = lowpass_var(rng.standard_normal(n), np.full(n, 0.8)) * 1.5
    return (tone + air) * np.sin(np.pi * np.clip(tt / 0.6, 0, 1)) ** 1.2


def baja():
    """Silbato que baja (1.0 s): algo que se encoge (Goliat de 2.9 m a 2 m)."""
    n = int(1.0 * SR)
    tt = np.arange(n) / SR
    f = 950 * (380 / 950) ** (tt / 1.0) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(tt / 0.04, 0, 1) * np.clip((1.0 - tt) / 0.15, 0, 1)


def ding():
    """Campanita suave (1.3 s): cuando sale un resultado."""
    n = int(1.3 * SR)
    tt = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, a, d in ((1318.5, 1, 3.2), (2637, 0.3, 5), (3955.5, 0.12, 7)))


KINDS = {'thud': (thud, 0.75), 'alarm': (alarm, 0.4), 'jet': (jet, 0.6),
         'whoosh': (whoosh, 0.55), 'boom': (boom, 0.9), 'click': (click, 0.6), 'pop': (pop, 0.35),
         'splash': (splash, 0.7), 'crack': (crack, 0.7),
         'lapiz': (lapiz, 0.32), 'papel': (papel, 0.4), 'giro': (giro, 0.9), 'zum': (zum, 0.45),
         'baja': (baja, 0.16), 'ding': (ding, 0.28)}


def main():
    st = json.load(open(sys.argv[1]))
    n = int(st['duration'] * SR) + SR
    out = np.zeros(n)
    cache = {}
    for ev in st.get('sfx', []):
        fn, gain = KINDS[ev['type']]
        if ev['type'] not in cache:
            s = fn()
            cache[ev['type']] = s / (np.max(np.abs(s)) + 1e-9)
        s = cache[ev['type']]
        # El whoosh se adelanta para que su punto más fuerte coincida con el corte.
        i0 = max(0, int((ev['t'] - (0.21 if ev['type'] == 'whoosh' else 0)) * SR))
        i1 = min(n, i0 + len(s))
        out[i0:i1] += gain * s[: i1 - i0]
    out = out[: int(st['duration'] * SR)]
    out = np.clip(out, -1, 1) * 0.8
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print(f"{len(st.get('sfx', []))} efectos -> {sys.argv[2]}")


if __name__ == '__main__':
    main()
