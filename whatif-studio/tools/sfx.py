#!/usr/bin/env python3
"""Efectos de sonido sintetizados (libres de derechos) para los Shorts.
Lee la lista "sfx" de episodes/<ep>/build/starts.json ([{t, type}], la escribe tools/render.mjs)
y genera una pista con cada efecto en su lugar.
Uso: python3 tools/sfx.py <starts.json> <salida.wav>
Tipos: whoosh (corte de escena), boom (golpe grave), click (interruptor), pop (algo que desaparece),
       splash (algo que cae al agua), crack (algo que se rompe).
       Canal de la Biblia: lapiz (se dibuja algo), papel (corte de escena), giro (honda girando), zum (piedra
       volando), baja (algo que se encoge), ding (sale un resultado).
       Ambiente (aceptan "dur" en segundos, ver engine2d/studio2d.js): olas, lluvia, viento, ciudad (murmullo de gente),
       pajaros, burbujas (bajo el agua), crujido (barco de madera), remos, fuego, latido, pasos.
       Golpes de historia: trueno, balido (oveja), mugido (vaca/buey), dados (echar suertes), brillo (algo que crece
       o aparece), trago (el pez se lo traga), golpe_ola (ola que revienta), cuerno (trompeta de cuerno: decreto).
"""
import json, os, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import band as fb, noise, smooth_env, fades, peak, reverb, conv  # noqa: E402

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


# ---- Ambiente y golpes de las historias largas (con duración) ----
def _t(dur):
    n = int(dur * SR)
    return n, np.arange(n) / SR


def olas(dur=8.0):
    """Mar: cada ~6 s una ola sube (rumor grave) y revienta (siseo agudo), más un fondo constante."""
    n, t = _t(dur)
    per = 6.2 + 1.5 * np.sin(2 * np.pi * t / 37)
    ph = np.cumsum(1 / per) / SR
    swell = (0.5 + 0.5 * np.sin(2 * np.pi * ph - np.pi / 2)) ** 2
    swell = 0.3 + 0.7 * swell * smooth_env(n, 0.12, 5, 0.6, 1.0)
    low = fb(noise(n, 1, 'brown'), 50, 650) * swell
    hiss = fb(noise(n, 2), 1200, 7500) * np.maximum(0, swell - 0.55) ** 2 * 1.6
    return fades(low + hiss, 1.2, 1.5)


def lluvia(dur=8.0):
    """Lluvia: siseo parejo + gotas sueltas + rumor grave."""
    n, t = _t(dur)
    base = fb(noise(n, 3), 900, 9000) * 0.45 * smooth_env(n, 0.3, 4, 0.75, 1.0)
    r = np.random.default_rng(6)
    imp = np.zeros(n)
    k = int(dur * 70)
    imp[r.integers(0, n, k)] = r.random(k) ** 2
    drop = np.exp(-np.arange(int(0.004 * SR)) / SR * 900)
    drops = fb(conv(imp, drop)[:n], 1500, 7000) * 6
    rumble = fb(noise(n, 5, 'brown'), 35, 280) * 0.35
    return fades(base + drops + rumble, 1.0, 1.5)


def viento(dur=8.0):
    """Viento: ráfagas lentas; cuando sopla fuerte, silba un poco."""
    n, t = _t(dur)
    g = smooth_env(n, 0.22, 7, 0.12, 1.0, 1.4)
    w1 = fb(noise(n, 8, 'pink'), 220, 900, 3)
    w2 = fb(noise(n, 9), 650, 1500, 4)
    w3 = fb(noise(n, 10, 'brown'), 30, 220)
    return fades(w1 * g + w2 * g ** 3 * 0.6 + w3 * (0.35 + 0.65 * g), 1.0, 1.5)


def trueno():
    """Trueno (4.5 s): chasquido seco y retumbo largo con varios golpes que se apagan."""
    n, t = _t(4.5)
    crack = fb(noise(n, 11), 250, 7000) * np.exp(-t * 22) * 1.3
    r = np.random.default_rng(12)
    env = np.zeros(n)
    for k in range(6):
        t0 = 0.05 + r.random() * 1.6 * (k / 5)
        env += (0.5 + r.random()) * np.clip((t - t0) / 0.06, 0, 1) * np.exp(-np.maximum(0, t - t0) * (1.4 + r.random()))
    rumble = fb(noise(n, 13, 'brown'), 25, 380) * env
    return crack + rumble * 1.4


def ciudad(dur=10.0):
    """Murmullo de mucha gente platicando (voces lejanas, sin palabras)."""
    n, t = _t(dur)
    r = np.random.default_rng(20)
    out = np.zeros(n)
    for k in range(16):
        rate = 3.6 + 2.2 * r.random()
        syl = (0.5 + 0.5 * np.sin(2 * np.pi * (rate * t + r.random()) + 0.8 * np.sin(2 * np.pi * (0.9 + r.random()) * t))) ** 2
        phrase = smooth_env(n, 0.5, 100 + k, 0, 1) > 0.42
        phrase = fb(phrase.astype(float), None, 3, 1)
        v = noise(n, 200 + k) * syl * np.clip(phrase, 0, 1)
        out += peak(v, 450 + 400 * r.random(), 3, 1.0) + peak(v, 1300 + 900 * r.random(), 4, 0.6)
    out = fb(out, 160, 3200)
    return fades(out, 1.2, 1.5)


def pajaros(dur=8.0):
    """Pajaritos: grupos de 2 a 5 trinos cortos, a ratos."""
    n, t = _t(dur)
    r = np.random.default_rng(30)
    out = np.zeros(n)
    t0 = 0.3
    while t0 < dur - 0.6:
        f0 = 2600 + 2000 * r.random()
        for _ in range(r.integers(2, 6)):
            L = 0.05 + 0.07 * r.random()
            m = int(L * SR)
            i0 = int(t0 * SR)
            if i0 + m >= n:
                break
            tt = np.arange(m) / SR
            sweep = f0 * (1 + (0.35 if r.random() < 0.5 else -0.25) * tt / L) * (1 + 0.04 * np.sin(2 * np.pi * 38 * tt))
            out[i0:i0 + m] += np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.sin(np.pi * tt / L) ** 1.5 * (0.5 + 0.5 * r.random())
            t0 += L + 0.03 + 0.05 * r.random()
        t0 += 0.8 + 2.4 * r.random()
    return fades(out, 0.3, 0.6)


def burbujas(dur=6.0):
    """Bajo el agua: rumor sordo y burbujitas que suben."""
    n, t = _t(dur)
    r = np.random.default_rng(40)
    out = fb(noise(n, 41, 'brown'), 25, 160) * 0.9
    k = int(dur * 5)
    for _ in range(k):
        i0 = r.integers(0, max(1, n - SR // 8))
        m = int(0.06 * SR)
        tt = np.arange(m) / SR
        f = (280 + 700 * r.random()) * (1 + 1.4 * tt / 0.06)
        out[i0:i0 + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 45) * (0.3 + 0.5 * r.random())
    return fades(out, 0.8, 1.0)


def _madera(imp, modes=((420, 70), (910, 90), (1720, 120)), seed=0):
    m = int(0.06 * SR)
    tt = np.arange(m) / SR
    ir = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in modes)
    return conv(imp, ir)[: len(imp)]


def crujido(dur=8.0):
    """Barco de madera que cruje: rechinidos de tablas cada 1.5–3.5 s y agua que golpea el casco."""
    n, t = _t(dur)
    r = np.random.default_rng(50)
    imp = np.zeros(n)
    t0 = 0.4
    while t0 < dur - 1:
        L = 0.4 + 0.5 * r.random()
        f0, f1 = 22 + 15 * r.random(), 45 + 30 * r.random()
        tt = np.arange(int(L * SR)) / SR
        ph = np.cumsum(f0 + (f1 - f0) * tt / L) / SR
        idx = np.nonzero(np.diff(np.floor(ph)) > 0)[0] + int(t0 * SR)
        idx = idx[idx < n]
        imp[idx] += np.sin(np.pi * (idx / SR - t0) / L) * (0.6 + 0.4 * r.random(len(idx)))
        t0 += L + 1.2 + 2.2 * r.random()
    creak = _madera(imp)
    slosh = fb(noise(n, 51, 'brown'), 40, 500) * smooth_env(n, 0.4, 52, 0.3, 1.0) * 0.5
    return fades(creak * 1.2 + slosh, 0.6, 1.0)


def remos(dur=8.0):
    """Remos: cada ~2.2 s una paletada al agua y el golpecito del remo en la madera."""
    n, t = _t(dur)
    out = np.zeros(n)
    m = int(0.45 * SR)
    tt = np.arange(m) / SR
    spl = fb(noise(m, 60), 500, 4500) * np.clip(tt / 0.03, 0, 1) * np.exp(-tt * 9)
    imp = np.zeros(n)
    for k in range(int(dur / 2.2) + 1):
        i0 = int((0.3 + k * 2.2) * SR)
        if i0 + m < n:
            out[i0:i0 + m] += spl
        j = i0 + int(1.1 * SR)
        if j < n:
            imp[j] = 0.5
    return fades(out + _madera(imp) * 0.6, 0.3, 0.6)


def fuego(dur=6.0):
    """Fuego (sacrificio, fogata): rumor grave y chasquidos."""
    n, t = _t(dur)
    r = np.random.default_rng(70)
    base = fb(noise(n, 71, 'brown'), 40, 500) * smooth_env(n, 1.5, 72, 0.6, 1.0)
    imp = np.zeros(n)
    k = int(dur * 9)
    imp[r.integers(0, n, k)] = r.random(k) ** 3
    pops = fb(conv(imp, np.exp(-np.arange(int(0.003 * SR)) / SR * 1500))[:n], 900, 6500) * 8
    return fades(base + pops, 0.5, 1.0)


def latido(dur=6.0, bpm=58):
    """Latido grave (dentro del pez): «pum-pum» lento."""
    n, t = _t(dur)
    out = np.zeros(n)
    m = int(0.16 * SR)
    tt = np.arange(m) / SR
    thump = np.sin(2 * np.pi * (48 * tt + 30 * (1 - np.exp(-25 * tt)) / 25)) * np.exp(-tt * 22)
    beat = 60 / bpm
    for k in range(int(dur / beat) + 1):
        for off, g in ((0, 1.0), (0.24, 0.7)):
            i0 = int((0.2 + k * beat + off) * SR)
            if i0 + m < n:
                out[i0:i0 + m] += g * thump
    return fades(fb(out, None, 300), 0.3, 0.8)


def pasos(dur=6.0):
    """Pasos sobre tierra (gente caminando): golpecitos sordos, de dos o tres personas."""
    n, t = _t(dur)
    r = np.random.default_rng(80)
    imp = np.zeros(n)
    for p in range(3):
        per = 0.48 + 0.12 * r.random()
        t0 = r.random() * per
        while t0 < dur:
            imp[min(n - 1, int(t0 * SR))] += 0.5 + 0.5 * r.random()
            t0 += per * (0.95 + 0.1 * r.random())
    m = int(0.07 * SR)
    tt = np.arange(m) / SR
    step = fb(noise(m, 81), 150, 2200) * np.exp(-tt * 70) + np.sin(2 * np.pi * 85 * tt) * np.exp(-tt * 50)
    return fades(conv(imp, step)[:n], 0.4, 0.8)


def _harm(f, n_h=18, tilt=1.0):
    """Tono con armónicos (como una voz) siguiendo la curva de frecuencia f (Hz por muestra)."""
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(np.sin(k * ph) / k ** tilt for k in range(1, n_h + 1) if np.all(k * f < SR / 2.2))


def balido():
    """Oveja: «beeeh» con temblor (vibrato) y formantes de voz."""
    n, t = _t(0.95)
    f = 310 * (1 + 0.05 * np.sin(2 * np.pi * 7.5 * t)) * (1 - 0.06 * t)
    x = _harm(f, 16, 0.9) * (0.65 + 0.35 * np.sin(2 * np.pi * 7.5 * t))
    x = peak(x, 750, 3, 1.0) + peak(x, 1750, 4, 0.7) + peak(x, 2800, 5, 0.35)
    return x * np.clip(t / 0.06, 0, 1) * np.clip((0.95 - t) / 0.25, 0, 1)


def mugido():
    """Buey o vaca: «muuu» grave que baja y se abre."""
    n, t = _t(1.7)
    f = 135 - 30 * t / 1.7 + 4 * np.sin(2 * np.pi * 4 * t)
    x = _harm(f, 22, 1.0)
    closed = fb(x, None, 380)
    opened = peak(x, 560, 2.5, 1.0) + peak(x, 1050, 3, 0.5)
    o = np.clip((t - 0.15) / 0.5, 0, 1)
    return (closed * (1 - o) + opened * o) * np.clip(t / 0.12, 0, 1) * np.clip((1.7 - t) / 0.35, 0, 1)


def dados():
    """Echar suertes: piedritas que caen y rebotan sobre la madera."""
    n, t = _t(0.9)
    imp = np.zeros(n)
    tt, g = 0.0, 1.0
    for d in (0.13, 0.11, 0.09, 0.07, 0.055, 0.045, 0.035, 0.03):
        imp[int(tt * SR)] += g
        tt += d; g *= 0.78
    return _madera(imp, ((1900, 160), (3300, 220), (5200, 300)))


def brillo():
    """Algo que crece o aparece: arpegio de campanitas que sube, con eco."""
    n, t = _t(2.2)
    out = np.zeros(n)
    for k, m in enumerate((84, 88, 91, 96, 100)):
        f = 440 * 2 ** ((m - 69) / 12)
        i0 = int(k * 0.11 * SR)
        tt = t[: n - i0]
        out[i0:] += (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2.76 * f * tt)) * np.exp(-tt * 3.5) * (0.7 + 0.06 * k)
    return reverb(out, 1.8, 0.45)


def trago():
    """El pez se lo traga: «glup» grave que baja, con agua."""
    n, t = _t(0.8)
    f = 190 * np.exp(-t * 2.8) + 45
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(t / 0.02, 0, 1) * np.exp(-t * 4)
    water = fb(noise(n, 90), 80, 900) * np.exp(-t * 6) * 0.6
    return thump + water


def golpe_ola():
    """Ola grande que revienta (2.2 s)."""
    n, t = _t(2.2)
    e = np.clip(t / 0.25, 0, 1) ** 2 * np.exp(-np.maximum(0, t - 0.25) * 2.2)
    return fb(noise(n, 95, 'pink'), 60, 6000) * e + fb(noise(n, 96, 'brown'), 30, 200) * e * 0.8


def cuerno():
    """Trompeta de cuerno (para un decreto del rey): nota que sube al empezar, con aire."""
    n, t = _t(2.0)
    f = 233 * (1 - 0.08 * np.exp(-t * 9)) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t))
    x = _harm(f, 14, 0.7)
    x = peak(x, 900, 2, 1.0) + peak(x, 2200, 3, 0.4) + fb(noise(n, 97), 800, 4000) * 0.04
    return reverb(x * np.clip(t / 0.08, 0, 1) * np.clip((2.0 - t) / 0.4, 0, 1), 1.5, 0.3)


def ronquido(dur=4.0):
    """Ronquidos: aire áspero que entra vibrando y sale con un silbidito (ciclo de 1.7 s)."""
    n, t = _t(dur)
    u = (t % 1.7) / 1.7
    x = fb(noise(n, 98, 'pink'), 90, 1500)
    trem = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t)) * 0.9
    dentro = np.clip(u / 0.08, 0, 1) * np.clip((0.46 - u) / 0.08, 0, 1)
    fuera = np.clip((u - 0.54) / 0.06, 0, 1) * np.clip((0.94 - u) / 0.22, 0, 1)
    gr = _harm(np.full(n, 78.0) + 9 * np.sin(2 * np.pi * u), 14, 0.9)
    s = peak(x * trem + 0.5 * gr * trem, 420, 2, 1.0) * dentro
    f = 1250 - 480 * np.clip((u - 0.54) / 0.4, 0, 1)
    s = s / (np.max(np.abs(s)) + 1e-9) + (0.13 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.0) * fuera
    return s


AMB = {'olas', 'lluvia', 'viento', 'ciudad', 'pajaros', 'burbujas', 'crujido', 'remos', 'fuego', 'latido', 'pasos', 'ronquido'}


KINDS = {'thud': (thud, 0.75), 'alarm': (alarm, 0.4), 'jet': (jet, 0.6),
         'whoosh': (whoosh, 0.55), 'boom': (boom, 0.9), 'click': (click, 0.6), 'pop': (pop, 0.35),
         'splash': (splash, 0.7), 'crack': (crack, 0.7),
         'lapiz': (lapiz, 0.32), 'papel': (papel, 0.4), 'giro': (giro, 0.9), 'zum': (zum, 0.45),
         'baja': (baja, 0.16), 'ding': (ding, 0.28),
         'olas': (olas, 0.5), 'lluvia': (lluvia, 0.45), 'viento': (viento, 0.45), 'ciudad': (ciudad, 0.4),
         'pajaros': (pajaros, 0.22), 'burbujas': (burbujas, 0.45), 'crujido': (crujido, 0.4), 'remos': (remos, 0.4),
         'fuego': (fuego, 0.35), 'latido': (latido, 0.55), 'pasos': (pasos, 0.3),
         'trueno': (trueno, 0.85), 'balido': (balido, 0.3), 'mugido': (mugido, 0.32), 'dados': (dados, 0.5),
         'brillo': (brillo, 0.3), 'trago': (trago, 0.8), 'golpe_ola': (golpe_ola, 0.7), 'cuerno': (cuerno, 0.35), 'ronquido': (ronquido, 0.34)}


def main():
    st = json.load(open(sys.argv[1]))
    n = int(st['duration'] * SR) + SR
    out = np.zeros(n)
    cache = {}
    for ev in st.get('sfx', []):
        fn, gain = KINDS[ev['type']]
        gain *= ev.get('gain', 1.0)
        key = (ev['type'], round(ev['dur'], 1)) if ev['type'] in AMB and ev.get('dur') else ev['type']
        if key not in cache:
            s = fn(max(1.5, ev['dur'])) if key != ev['type'] else fn()
            cache[key] = s / (np.max(np.abs(s)) + 1e-9)
        s = cache[key]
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
