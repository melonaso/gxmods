#!/usr/bin/env python3
"""Música por escenas (libre de derechos, sintetizada aquí): cada escena del guion puede pedir un «ánimo» con
"mood" y la música cambia con un fundido cruzado cuando cambia el ánimo. Si una escena no dice nada, sigue el de antes.
Uso: python3 tools/score.py <starts.json> <salida.wav> <script.json>

Ánimos (tonalidad · pulsos por minuto · instrumentos):
  calma            Sol mayor · 72 · cuerdas suaves, arpa en arpegio, flauta          (narración tranquila)
  inquieto         Re menor  · 92 · cuerdas graves en pulso, laúd, pandero suave       (alguien huye, algo va mal)
  tormenta         Re menor  · 112 · cuerdas en trémolo, metales graves, timbales      (tormenta, peligro)
  abismo           Re menor  · lento · zumbido grave, colchón oscuro, campanas con eco (en lo hondo, dentro del pez)
  oracion          Re mayor  · 66 · órgano, coro «aah», arpa                           (oración, rescate)
  ciudad           Re mixolidio · 104 · laúd, darbuka, pandero, flauta alegre         (ciudad viva y feliz)
  aviso            Re frigio · 80 · zumbido, cuerdas oscuras, timbal                   (anuncio serio, amenaza)
  arrepentimiento  La menor  · 60 · cuerdas, duduk (flauta grave y triste), arpa       (tristeza, ayuno)
  enojo            Mi menor  · 88 · cuerdas cortadas, pizzicato, timbal                (enojo)
  tierno           Fa mayor  · 70 · cajita musical, arpa, cuerdas                      (ternura, compasión)
  triste           Re menor  · 64 · arpa lenta, cuerdas, flauta grave                  (algo se seca, pérdida)
  final            Do mayor  · 76 · cuerdas, coro, arpa, timbal que crece              (Jesús, cierre con esperanza)
Teoría en corto: «mayor» suena alegre/abierto; «menor» triste o tenso; «mixolidio» = mayor con la 7.ª baja (suena a
fiesta de pueblo); «frigio» = menor con la 2.ª baja (suena oscuro, de Medio Oriente). Los acordes van en ciclos de
4 (p. ej. I–IV–vi–V: tónica, subdominante, relativo menor y dominante, la base de miles de canciones).
"""
import json, os, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, band as fb, noise, reverb, peak, norm  # noqa: E402

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
SCALES = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'mixo': [0, 2, 4, 5, 7, 9, 10],
          'phryg': [0, 1, 3, 5, 7, 8, 10]}


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def chord(name, low=50):
    """'Em' → notas MIDI de la tríada, con la fundamental entre low y low+11."""
    r = NOTE[name[0]] + (1 if name[1:2] == '#' else -1 if name[1:2] == 'b' else 0)
    minor = name.endswith('m') and not name.endswith('dim')
    root = low + (r - low) % 12
    return [root, root + (3 if minor else 4), root + 7]


# ---------- osciladores (tabla de onda: una vuelta precalculada, rápida) ----------
TL = 4096


def table(recipe, f):
    """recipe: lista de (armónico, amplitud). Se quitan los armónicos que pasarían de 11 kHz (no suenan bien)."""
    ph = np.arange(TL) / TL
    tb = np.zeros(TL)
    for k, a in recipe:
        if k * f < 11000:
            tb += a * np.sin(2 * np.pi * k * ph + 0.37 * k)
    return tb


def osc(recipe, f, n, vib=0.0, vib_rate=5.0, phase0=0.0, t0=0.0):
    t = np.arange(n) / SR + t0
    if vib:
        fv = f * (1 + vib * np.sin(2 * np.pi * vib_rate * t) * np.clip((t - t0) / 0.3, 0, 1))
        ph = phase0 + np.cumsum(fv) / SR
    else:
        ph = phase0 + f * t
    return table(recipe, f)[((ph % 1) * TL).astype(np.int64) % TL]


SAW = [(k, 1 / k) for k in range(1, 14)]
STR = [(k, 1 / k ** 1.25) for k in range(1, 12)]
ORGAN = [(1, 1), (2, 0.55), (3, 0.3), (4, 0.22), (6, 0.1), (8, 0.06)]
FLUTE = [(1, 1), (2, 0.12), (3, 0.05)]
DUDUK = [(1, 1), (2, 0.5), (3, 0.35), (4, 0.15), (5, 0.08)]


def adsr(n, a=0.02, r=0.1, sustain_end=None):
    t = np.arange(n) / SR
    L = n / SR
    return np.clip(t / max(a, 1e-3), 0, 1) * np.clip((L - t) / max(r, 1e-3), 0, 1)


def pluck(f, L, bright=1.0, decay=2.5):
    """Arpa / laúd: armónicos que se apagan, los agudos más rápido."""
    n = int(L * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 10):
        if k * f > 10000:
            break
        out += np.sin(2 * np.pi * k * f * t + 0.5 * k) / k ** (1.6 - 0.4 * bright) * np.exp(-t * (decay + 1.8 * k * bright))
    return out * np.clip(t / 0.003, 0, 1)


def bell(f, L=2.5):
    n = int(L * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.8) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 3.5)
            + 0.15 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 6)) * np.clip(t / 0.002, 0, 1)


def put(out, sig, t0, g=1.0):
    i0 = int(t0 * SR)
    if i0 >= len(out) or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    i1 = min(len(out), i0 + len(sig))
    out[i0 + s0:i1] += g * sig[s0:i1 - i0]


# ---------- capas ----------
def pad_layer(out, prog, cl, recipe, vol, low=50, detune=0.005, trem=0.0, cut=2600, octave_bass=True):
    n = len(out)
    lay = np.zeros(n)
    k = 0
    while k * cl < n / SR + cl:
        s0 = k * cl
        notes = chord(prog[k % len(prog)], low)
        if octave_bass:
            notes = notes + [notes[0] - 12]
        L = cl + 1.0
        m = int(L * SR)
        seg = np.zeros(m)
        for j, nt in enumerate(notes):
            for d in (-detune, 0, detune):
                seg += osc(recipe, hz(nt) * (1 + d), m, phase0=0.13 * j + d * 40) * (0.6 if d else 1.0)
        t = np.arange(m) / SR
        seg *= np.clip((t + 0.0) / 0.7, 0, 1) * np.clip((L - t) / 1.0, 0, 1)
        put(lay, seg, s0 - 0.3)
        k += 1
    lay = fb(lay, 60, cut)
    if trem:
        lay *= 0.65 + 0.35 * np.sin(2 * np.pi * trem * np.arange(n) / SR)
    out += norm(lay, vol)


def arp_layer(out, prog, cl, beat, vol, inst='harp', div=2, pattern=(0, 1, 2, 3, 2, 1), octave=12, low=50, decay=2.5):
    n = len(out)
    lay = np.zeros(n)
    step = beat / div
    for j in range(int(n / SR / step) + 1):
        s0 = j * step
        notes = chord(prog[int(s0 / cl) % len(prog)], low)
        notes = notes + [notes[0] + 12]
        m = notes[pattern[j % len(pattern)]] + octave
        if inst == 'bell':
            sig = bell(hz(m), 1.6) * 0.6
        elif inst == 'lute':
            sig = pluck(hz(m), 0.6, 1.3, 6)
        else:
            sig = pluck(hz(m), 1.6, 0.8, decay)
        put(lay, sig, s0, 0.8 + 0.2 * (j % div == 0))
    out += norm(lay, vol)


def pulse_layer(out, prog, cl, beat, vol, div=2, low=38, recipe=SAW, cut=1400):
    """Cuerdas graves en corcheas cortas (da prisa sin ser batería)."""
    n = len(out)
    lay = np.zeros(n)
    step = beat / div
    for j in range(int(n / SR / step) + 1):
        s0 = j * step
        root = chord(prog[int(s0 / cl) % len(prog)], low)[0]
        m = int(step * 0.8 * SR)
        sig = (osc(recipe, hz(root), m) + 0.6 * osc(recipe, hz(root + 12), m)) * adsr(m, 0.01, step * 0.35)
        put(lay, sig, s0, 1.0 if j % div == 0 else 0.7)
    out += norm(fb(lay, 40, cut), vol)


def melody_layer(out, prog, cl, beat, vol, key, scale, seed, inst='flute', octave=72, rest_bars=(2, 2), busy=0.5):
    """Melodía inventada (con semilla): frases de 2 compases, notas fuertes en notas del acorde, pasos cortos."""
    n = len(out)
    r = np.random.default_rng(seed)
    lay = np.zeros(n)
    bar = 4 * beat
    sc = [octave + key + s for s in SCALES[scale]]
    sc = [x - 12 for x in sc] + sc + [x + 12 for x in sc]
    idx = len(sc) // 2
    t0 = 0.0
    play_b, rest_b = rest_bars
    total = n / SR
    rhythms = [[1, 1, 2], [2, 1, 1], [1, 0.5, 0.5, 2], [3, 1], [0.5, 0.5, 1, 2], [2, 2], [1.5, 0.5, 2]]
    if busy > 0.7:
        rhythms += [[0.5] * 8, [0.5, 0.5, 0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1, 1]]
    while t0 < total:
        for b in range(play_b):
            rh = rhythms[r.integers(len(rhythms))]
            tt = t0 + b * bar
            for k, d in enumerate(rh):
                if tt >= total:
                    break
                ch = chord(prog[int(tt / cl) % len(prog)], 0)
                ctones = {c % 12 for c in ch}
                idx = int(np.clip(idx + r.choice([-2, -1, -1, 0, 1, 1, 2]), 4, len(sc) - 5))
                if k == 0:   # tiempo fuerte: nota del acorde más cercana
                    cands = [i for i in range(len(sc)) if sc[i] % 12 in ctones]
                    idx = min(cands, key=lambda i: abs(i - idx))
                f = hz(sc[idx])
                L = d * beat
                m = int((L + 0.15) * SR)
                if inst == 'lute':
                    sig = pluck(f, L + 0.4, 1.2, 4)
                else:
                    rec = DUDUK if inst == 'duduk' else FLUTE
                    sig = osc(rec, f, m, vib=0.006 if inst == 'flute' else 0.009, vib_rate=5.2) * adsr(m, 0.06, 0.18)
                    breath = fb(noise(m, int(f)), f * 0.8, f * 3) * 0.05 * adsr(m, 0.04, 0.1)
                    sig = sig + breath
                put(lay, sig, tt, 0.85 + 0.15 * (k == 0))
                tt += L
        t0 += (play_b + rest_b) * bar
    out += norm(lay, vol)


def choir_layer(out, prog, cl, vol, low=57):
    n = len(out)
    lay = np.zeros(n)
    k = 0
    while k * cl < n / SR + cl:
        notes = chord(prog[k % len(prog)], low)
        L = cl + 1.2
        m = int(L * SR)
        seg = np.zeros(m)
        for j, nt in enumerate(notes):
            for d in (-0.004, 0.003):
                seg += osc(SAW, hz(nt) * (1 + d), m, vib=0.005, vib_rate=4.6 + j * 0.3, phase0=j * 0.21)
        t = np.arange(m) / SR
        seg *= np.clip(t / 0.9, 0, 1) * np.clip((L - t) / 1.2, 0, 1)
        put(lay, seg, k * cl - 0.4)
        k += 1
    lay = peak(lay, 700, 3, 1.0) + peak(lay, 1150, 4, 0.55) + peak(lay, 2600, 5, 0.25)   # formantes de «aah»
    out += norm(lay, vol)


def drone_layer(out, root, vol, sweep=10.0):
    n = len(out)
    t = np.arange(n) / SR
    x = osc(SAW, hz(root), n) + osc(SAW, hz(root + 7), n) * 0.6 + osc(SAW, hz(root) * 1.003, n) * 0.7
    dark, bright = fb(x, 30, 250), fb(x, 30, 900)
    w = 0.5 + 0.5 * np.sin(2 * np.pi * t / sweep)
    out += norm(dark * (1 - w) + bright * w, vol)


def bells_layer(out, key, scale, vol, seed, every=(3.0, 5.5), octave=74):
    n = len(out)
    r = np.random.default_rng(seed)
    lay = np.zeros(n)
    sc = [octave + key + s for s in SCALES[scale]]
    t0 = 0.8
    while t0 < n / SR:
        put(lay, bell(hz(sc[r.integers(len(sc))]), 3.0), t0, 0.6 + 0.4 * r.random())
        t0 += every[0] + (every[1] - every[0]) * r.random()
    out += norm(lay, vol)


def brass_layer(out, prog, cl, beat, vol, low=38, hits=((0, 1.2), (1.5, 0.5))):
    """Metales graves en golpes (tormenta): sierra filtrada, ataque rápido."""
    n = len(out)
    lay = np.zeros(n)
    bar = 4 * beat
    for b in range(int(n / SR / bar) + 1):
        for off, L in hits:
            s0 = b * bar + off * beat
            notes = chord(prog[int(s0 / cl) % len(prog)], low)
            m = int(L * beat * SR + 0.2 * SR)
            sig = sum(osc(SAW, hz(x), m) for x in notes + [notes[0] + 12]) * adsr(m, 0.03, 0.25)
            put(lay, sig, s0)
    out += norm(fb(lay, 50, 1500), vol)


def perc_layer(out, beat, vol, kind, seed, root=38):
    n = len(out)
    r = np.random.default_rng(seed)
    lay = np.zeros(n)
    nb = int(n / SR / beat) + 2

    def dum(f0=85):
        m = int(0.35 * SR)
        t = np.arange(m) / SR
        return np.sin(2 * np.pi * (f0 * 0.75 * t + f0 * 0.25 * (1 - np.exp(-20 * t)) / 20)) * np.exp(-t * 11) + fb(noise(m, 1), None, 400) * np.exp(-t * 30) * 0.4

    def tek():
        m = int(0.09 * SR)
        t = np.arange(m) / SR
        return fb(noise(m, 2), 1800, 7000) * np.exp(-t * 55) + 0.3 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 60)

    def jingle():
        m = int(0.18 * SR)
        t = np.arange(m) / SR
        return (fb(noise(m, 3), 5000, 11000) + sum(np.sin(2 * np.pi * f * t) * 0.15 for f in (6100, 7300, 8900))) * np.exp(-t * 28)

    def timp(m0):
        m = int(2.0 * SR)
        t = np.arange(m) / SR
        f = hz(m0)
        return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 1.5 * f * t) * np.exp(-t * 2) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)) * np.exp(-t * 2.2) + fb(noise(m, 4), 80, 1200) * np.exp(-t * 25) * 0.5

    D, T, J, TP = dum(), tek(), jingle(), timp(root)
    for b in range(nb):
        s = b * beat
        if kind == 'maqsum':          # ritmo árabe de fiesta: dum tek · tek dum · tek ·
            pat = {0: [('D', 0), ('T', 0.5)], 1: [('T', 0.5)], 2: [('D', 0)], 3: [('T', 0), ('T', 0.5)]}[b % 4]
            for w, off in pat:
                put(lay, D if w == 'D' else T, s + off * beat, 1.0 if w == 'D' else 0.7)
            put(lay, J, s + 0.5 * beat, 0.35)
        elif kind == 'soft':          # pandero suave
            if b % 4 == 0:
                put(lay, D, s, 0.7)
            put(lay, T, s + 0.5 * beat, 0.35)
        elif kind == 'storm':         # timbales en 1 y 3 y redoble cada 4 compases
            if b % 2 == 0:
                put(lay, TP, s, 1.0)
            put(lay, dum(70), s + 0.5 * beat, 0.5)
            if b % 16 == 14:
                for k in range(8):
                    put(lay, timp(root) * np.exp(-np.arange(int(2 * SR)) / SR * 6), s + k * beat / 4, 0.3 + 0.08 * k)
        elif kind == 'timp1':         # un timbal al empezar cada compás (serio)
            if b % 4 == 0:
                put(lay, TP, s, 0.9)
        elif kind == 'swell':         # timbal suave cada 2 compases (final)
            if b % 8 == 0:
                put(lay, TP, s, 0.8)
    out += norm(lay, vol)


# ---------- ánimos ----------
def render(mood, dur, seed=1):
    n = int((dur + 0.5) * SR)
    out = np.zeros(n)
    if mood == 'calma':
        bpm, prog, key = 72, ['G', 'C', 'Em', 'D'], 7
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.30, low=50)
        arp_layer(out, prog, cl, beat, 0.30, 'harp', 2, (0, 1, 2, 3, 2, 1, 2, 1))
        melody_layer(out, prog, cl, beat, 0.22, key, 'major', seed, 'flute', 72, (2, 2))
        wet, gain = 0.32, 0.9
    elif mood == 'inquieto':
        bpm, prog = 92, ['Dm', 'Bb', 'C', 'Am']
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.18, low=50, cut=1800)
        pulse_layer(out, prog, cl, beat, 0.30)
        arp_layer(out, prog, cl, beat, 0.16, 'lute', 4, (0, 1, 2, 1), 12)
        perc_layer(out, beat, 0.20, 'soft', seed)
        wet, gain = 0.22, 1.0
    elif mood == 'tormenta':
        bpm, prog = 112, ['Dm', 'Bb', 'Gm', 'A']
        beat = 60 / bpm; cl = 4 * beat
        pad_layer(out, prog, cl, SAW, 0.26, low=50, trem=11, cut=3200)
        brass_layer(out, prog, cl, beat, 0.30)
        pulse_layer(out, prog, cl, beat, 0.24, div=2)
        perc_layer(out, beat, 0.42, 'storm', seed, root=38)
        wet, gain = 0.22, 1.15
    elif mood == 'abismo':
        prog = ['Dm', 'Bb', 'Gm', 'Dm']
        cl = 8.0
        drone_layer(out, 26, 0.36, 11)
        pad_layer(out, prog, cl, STR, 0.22, low=45, cut=800)
        bells_layer(out, 2, 'minor', 0.18, seed)
        wet, gain = 0.5, 0.8
    elif mood == 'oracion':
        bpm, prog = 66, ['D', 'A', 'Bm', 'G']
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, ORGAN, 0.26, low=50, detune=0.002, cut=2200)
        choir_layer(out, prog, cl, 0.20, low=57)
        arp_layer(out, prog, cl, beat, 0.14, 'harp', 2, (0, 2, 3, 2), 12)
        wet, gain = 0.4, 0.9
    elif mood == 'ciudad':
        bpm, prog, key = 104, ['D', 'C', 'G', 'D'], 2
        beat = 60 / bpm; cl = 4 * beat
        pad_layer(out, prog, cl, STR, 0.10, low=50)
        arp_layer(out, prog, cl, beat, 0.24, 'lute', 4, (0, 2, 1, 2, 3, 2, 1, 2), 12)
        melody_layer(out, prog, cl, beat, 0.24, key, 'mixo', seed, 'flute', 74, (2, 1), busy=0.8)
        perc_layer(out, beat, 0.34, 'maqsum', seed)
        wet, gain = 0.2, 1.0
    elif mood == 'aviso':
        bpm, prog = 80, ['Dm', 'Eb', 'Dm', 'C']
        beat = 60 / bpm; cl = 8 * beat
        drone_layer(out, 26, 0.26, 8)
        pad_layer(out, prog, cl, STR, 0.26, low=45, cut=1200)
        perc_layer(out, beat, 0.30, 'timp1', seed, root=38)
        wet, gain = 0.35, 0.95
    elif mood == 'arrepentimiento':
        bpm, prog, key = 60, ['Am', 'F', 'Dm', 'E'], 9
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.24, low=45, cut=1800)
        melody_layer(out, prog, cl, beat, 0.26, key, 'minor', seed, 'duduk', 64, (2, 2))
        arp_layer(out, prog, cl, beat, 0.10, 'harp', 1, (0, 1, 2, 1), 12)
        wet, gain = 0.38, 0.85
    elif mood == 'enojo':
        bpm, prog = 88, ['Em', 'C', 'Am', 'B']
        beat = 60 / bpm; cl = 8 * beat
        pulse_layer(out, prog, cl, beat, 0.30, div=2, low=40)
        arp_layer(out, prog, cl, beat, 0.16, 'lute', 2, (0, 0, 2, 1), 0, decay=7)
        pad_layer(out, prog, cl, STR, 0.14, low=52, cut=1500)
        perc_layer(out, beat, 0.26, 'timp1', seed, root=40)
        wet, gain = 0.25, 0.95
    elif mood == 'tierno':
        bpm, prog = 70, ['F', 'C', 'Dm', 'Bb']
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.20, low=48)
        arp_layer(out, prog, cl, beat, 0.22, 'bell', 2, (0, 1, 2, 3, 2, 1, 2, 1), 24)
        arp_layer(out, prog, cl, beat, 0.12, 'harp', 1, (0, 2, 1, 2), 0)
        wet, gain = 0.36, 0.85
    elif mood == 'triste':
        bpm, prog, key = 64, ['Dm', 'Gm', 'Bb', 'A'], 2
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.22, low=48, cut=1600)
        arp_layer(out, prog, cl, beat, 0.16, 'harp', 1, (0, 1, 2, 1), 12, decay=1.8)
        melody_layer(out, prog, cl, beat, 0.18, key, 'minor', seed, 'flute', 62, (2, 2))
        wet, gain = 0.4, 0.8
    elif mood == 'final':
        bpm, prog, key = 76, ['C', 'G', 'Am', 'F'], 0
        beat = 60 / bpm; cl = 8 * beat
        pad_layer(out, prog, cl, STR, 0.28, low=48)
        choir_layer(out, prog, cl, 0.18, low=55)
        arp_layer(out, prog, cl, beat, 0.22, 'harp', 2, (0, 1, 2, 3, 2, 1, 2, 3))
        melody_layer(out, prog, cl, beat, 0.16, key, 'major', seed, 'flute', 72, (2, 2))
        perc_layer(out, beat, 0.22, 'swell', seed, root=36)
        wet, gain = 0.36, 1.0
    else:
        raise SystemExit(f'Ánimo desconocido: {mood}')
    out = reverb(out, 2.6, wet)
    out = out / (np.sqrt(np.mean(out ** 2)) + 1e-9) * 0.12 * gain     # mismo volumen percibido entre ánimos
    return out


def main():
    st = json.load(open(sys.argv[1]))
    script = json.load(open(sys.argv[3]))
    total = st['duration']
    default = script.get('music', {}).get('mood', 'calma')
    by_id = {s['id']: s for s in script['scenes']}
    segs, cur = [], None
    for k, s in enumerate(st['starts']):
        mood = by_id.get(s['id'], {}).get('mood') or (cur or default)
        if mood != cur:
            segs.append([mood, s['start'] if segs else 0.0])
            cur = mood
    XF = 2.4                                        # segundos de fundido cruzado entre ánimos
    n = int(total * SR)
    out = np.zeros(n)
    for i, (mood, t0) in enumerate(segs):
        t1 = segs[i + 1][1] if i + 1 < len(segs) else total
        a = t0 - (XF / 2 if i else 0)
        b = t1 + (XF / 2 if i + 1 < len(segs) else 0)
        x = render(mood, b - a, seed=11 + i)
        m = int((b - a) * SR)
        x = x[:m]
        if len(x) < m:
            x = np.pad(x, (0, m - len(x)))
        tt = np.arange(m) / SR
        g = np.ones(m)
        if i:
            g *= np.sin(0.5 * np.pi * np.clip(tt / XF, 0, 1))              # fundido de igual potencia
        if i + 1 < len(segs):
            g *= np.cos(0.5 * np.pi * np.clip((tt - (b - a - XF)) / XF, 0, 1))
        put(out, x * g, a)
        print(f'{mood:>16}: {t0:6.1f} → {t1:6.1f} s')
    fi, fo = int(1.5 * SR), int(2.5 * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    out = out / (np.max(np.abs(out)) + 1e-9) * 0.6
    with wave.open(sys.argv[2], 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    main()
