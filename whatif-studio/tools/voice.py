#!/usr/bin/env python3
"""Voz grabada por ti (o generada en otra app) para un episodio: la limpia, la acelera y la sincroniza.

Uso: python3 tools/voice.py <episodio>
Lee episodes/<ep>/script.json:
  "voice": {"file": "voice.mp3", "tempo": 1.15, "semitones": 2, "pause": 0.12, "comma": 0.05, "lead": 0.06}
  y en cada escena "say": [...] con el texto hablado de cada subtítulo (mismo orden que "caps").

Pasos:
 1. Detecta los tramos de voz (todo lo que pasa de -38 dB) y los silencios entre ellos.
 2. Agrupa en oraciones: un silencio de 0.6 s o más marca el final de una oración. El número de
    oraciones debe coincidir con el del texto "say" (así se sabe qué tramo es de qué escena).
 3. Quita el espacio muerto: entre oraciones deja "pause" s y en las comas "comma" s (más un margen
    fijo para no cortar consonantes).
 4. Acelera (tempo) y sube el tono (semitones, con los formantes intactos para que no suene a
    «ardilla»), ecualiza y comprime la voz.
 5. Calcula cuándo empieza cada subtítulo: reparte el tiempo de habla según los caracteres del texto
    hablado y lo ajusta a la pausa real más cercana.
Escribe episodes/<ep>/build/voice/NN-<id>.wav y build/timing.json (lo usan el motor y build.sh).

Voces de personajes (opcional): en cada escena "voces": [...] en el mismo orden que "say", con el nombre del
personaje que habla en esa frase (null = narrador). Si la frase tiene «comillas», solo lo que va entre comillas se
dice con la voz del personaje («Jonás respondió:» sigue siendo el narrador). Los personajes vienen de PERSONAJES
(abajo) o de "voice": {"personajes": {...}} en script.json: tono en semitonos (st), formantes («shifted» = voz más
grande o más chica; «preserved» = misma garganta), coro (varias voces a la vez), eco y filtros de ffmpeg.
"""
import itertools, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
PRE, POST = 0.03, 0.07          # margen alrededor de cada tramo de voz (s)
SENT_GAP = 0.6                  # silencio que separa oraciones (s)


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def segments(x, thr_db=-38, min_sil=0.12):
    """Tramos de voz [(inicio, fin)] en segundos: energía en ventanas de 10 ms."""
    hop = SR // 100
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    on = 20 * np.log10(rms) > thr_db
    segs, i = [], 0
    while i < n:
        if not on[i]:
            i += 1; continue
        j = i
        while j < n and on[j]:
            j += 1
        segs.append([i / 100, j / 100])
        i = j
    merged = []
    for s in segs:  # une tramos separados por silencios más cortos que min_sil
        if merged and s[0] - merged[-1][1] < min_sil:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    return [s for s in merged if s[1] - s[0] > 0.05]


# Voces de personajes (la voz original del narrador ronda los 110 Hz). st = semitonos; eco = [(ms, nivel)];
# coro = [(st, ms de retraso, nivel)]; cola = segundos de eco que se dejan sonar en la pausa que sigue.
PERSONAJES = {
    'dios':      {'st': -4, 'formant': 'shifted', 'filtro': 'bass=g=3:f=150,lowpass=f=7500',
                  'eco': [(60, .30), (130, .22), (220, .16), (340, .10), (480, .06)], 'cola': 0.7},
    'rey':       {'st': -3, 'formant': 'shifted', 'eco': [(40, .16), (90, .09)], 'cola': 0.25},
    'capitan':   {'st': -2, 'formant': 'shifted', 'filtro': 'equalizer=f=1500:t=q:w=1.3:g=4'},
    'marineros': {'coro': [(-2, 0, 1.0), (2.5, 27, .55), (-0.5, 51, .5)]},
    'jonas':     {'st': 2, 'formant': 'shifted'},
    'jonas-pez': {'st': 2, 'formant': 'shifted', 'filtro': 'lowpass=f=3200',
                  'eco': [(55, .34), (115, .24), (185, .15)], 'cola': 0.45},
    'jesus':     {'st': -1, 'formant': 'preserved', 'filtro': 'bass=g=2.5:f=180',
                  'eco': [(50, .13), (105, .07)], 'cola': 0.3},
}


def _letras(s):
    return len(re.sub(r'[^\wáéíóúñü]', '', s, flags=re.I))


def asignar_voces(sc, speech):
    """Personaje de cada tramo de voz de la escena (None = narrador).

    Reparte el tiempo de habla según las letras del texto y lleva el inicio y el final de cada cita a la pausa real
    más cercana (las voces de texto hacen pausa en «:» y entre oraciones)."""
    voces = sc.get('voces') or []
    roles = [None] * len(speech)
    if not any(voces):
        return roles
    total = sum(_letras(c) for c in sc['say'])
    T = sum(speech)
    B = np.concatenate([[0.0], np.cumsum(speech)]) / T
    off = 0
    for c, v in itertools.zip_longest(sc['say'], voces):
        if c is None:
            break
        if v:
            i, j = c.find('«'), c.rfind('»')
            a, b = (0, _letras(c)) if i < 0 else (_letras(c[:i]), _letras(c[:j]) if j > i else _letras(c))
            p0, p1 = (off + a) / total, (off + b) / total
            i0, i1 = int(np.argmin(abs(B - p0))), int(np.argmin(abs(B - p1)))
            i1 = max(i1, i0 + 1)
            for q in range(i0, min(i1, len(speech))):
                roles[q] = v
            e0, e1 = (B[i0] - p0) * T, (B[i1] - p1) * T
            aviso = '  <- revisar' if max(abs(e0), abs(e1)) > 0.6 else ''
            print(f'      {v:<10} «{c[:38]}…» tramos {i0}–{i1 - 1} (desvío {e0:+.2f} / {e1:+.2f} s){aviso}')
        off += _letras(c)
    return roles


def voz_personaje(chunk, c):
    """Pasa un trozo de voz por la voz del personaje. Devuelve len(chunk) + cola muestras, alineado con el original."""
    pad, cola = int(0.25 * SR), int(c.get('cola', 0) * SR)
    inp = np.concatenate([np.zeros(pad, np.float32), chunk, np.zeros(cola + pad, np.float32)])
    def shift(st, fm='shifted'):
        r = 2 ** (st / 12)
        if fm == 'shifted':
            # Tono y «garganta» juntos (como una voz más grande o más chica): se cambia la velocidad de muestreo y
            # atempo devuelve la duración. Es exacto; rubberband se queda corto al bajar el tono.
            sr2 = int(round(SR * r))
            return f'asetrate={sr2},aresample={SR},atempo={SR / sr2:.6f}'
        return f'rubberband=pitch={r:.5f}:formant=preserved:pitchq=quality:transients=mixed'
    if c.get('coro'):
        n = len(c['coro'])
        graph = f'[0:a]asplit={n}' + ''.join(f'[s{i}]' for i in range(n)) + ';'
        for i, (st, ms, g) in enumerate(c['coro']):
            graph += f'[s{i}]{shift(st)},adelay={ms}:all=1,volume={g}[v{i}];'
        graph += ''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0:duration=first'
    else:
        graph = '[0:a]' + shift(c.get('st', 0), c.get('formant', 'shifted'))
    if c.get('filtro'):
        graph += ',' + c['filtro']
    if c.get('eco'):
        ds, gs = zip(*c['eco'])
        graph += f",aecho=1.0:1.0:{'|'.join(str(d) for d in ds)}:{'|'.join(f'{g:.2f}' for g in gs)}"
    graph += '[out]'
    tmp_in, tmp_out = Path('/tmp/_voz_in.wav'), Path('/tmp/_voz_out.wav')
    write_wav(tmp_in, inp)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp_in), '-filter_complex', graph, '-map', '[out]',
                    '-ar', str(SR), '-ac', '1', str(tmp_out)], check=True)
    y = read_wav(tmp_out)
    tmp_in.unlink(); tmp_out.unlink()
    y = np.concatenate([y, np.zeros(max(0, len(inp) - len(y)), np.float32)])[:len(inp)]
    # Alinea por la envolvente (por si el cambio de tono retrasa unos milisegundos la voz).
    env = lambda z: np.convolve(np.abs(z), np.ones(480) / 480, 'same')[::48]
    ea, eb = env(inp), env(y)
    lags = range(-15, 16)
    best = max(lags, key=lambda L: float(np.dot(ea[max(0, -L): len(ea) - max(0, L)], eb[max(0, L): len(eb) - max(0, -L)])))
    y = np.roll(y, -best * 48)
    y = y[pad: pad + len(chunk) + cola]
    # Mismo volumen que el original (el eco y el coro suman energía).
    r0, r1 = np.sqrt(np.mean(chunk ** 2)) + 1e-9, np.sqrt(np.mean(y[:len(chunk)] ** 2)) + 1e-9
    return (y * (r0 / r1) * c.get('gain', 1.0)).astype(np.float32)


def aplicar_voces(clip, spans, roles, cfg):
    """Cambia la voz de los tramos con personaje; los tramos seguidos del mismo personaje van juntos."""
    i = 0
    while i < len(roles):
        if not roles[i]:
            i += 1; continue
        j = i
        while j + 1 < len(roles) and roles[j + 1] == roles[i]:
            j += 1
        a, b = spans[i][0], spans[j][1]
        y = voz_personaje(clip[a:b].astype(np.float32), cfg[roles[i]])
        if a + len(y) > len(clip):
            clip = np.concatenate([clip, np.zeros(a + len(y) - len(clip), np.float32)])
        clip[a:b] = y[: b - a]
        clip[b: b + len(y) - (b - a)] += y[b - a:]
        i = j + 1
    return clip


def sentences(text):
    # «…» no corta oración aunque siga «¡» o mayúscula: a veces se lee de corrido (pausa opcional, ver abajo).
    # También corta tras una cita que termina oración («…señor.» «¡Ven!»): antes se tomaban como una sola.
    # Y tras las marcas de énfasis (*Fruto.* No dice cuál.): el punto queda antes del asterisco o la tilde.
    return [s for s in re.split(r'(?:(?<=[.!?])|(?<=[.!?][»”"*~]))\s+(?=[¿¡«"*~A-ZÁÉÍÓÚÑ])', text.strip()) if s]


def match_sentences(scenes, groups, lineas=False):
    """Cuántos grupos de audio (separados por silencios largos) le tocan a cada escena.

    Las oraciones (. ? !) siempre llevan pausa larga. Los puntos suspensivos («…») y los dos puntos
    («:», «;») a veces sí y a veces no, según la voz. Se alinea grupo por grupo (programación dinámica) con un
    costo que mira tres cosas: que cada grupo dure lo que sus letras a la velocidad media de la voz, que tenga
    tantas pausas cortas como comas su texto, y que el texto acumulado no se aleje del tiempo acumulado.
    """
    units = []  # (escena, letras, ¿la pausa siguiente es opcional?, comas)
    for k, sc in enumerate(scenes):
        # "lineas": true en "voice" → el fin de cada línea de "say" también puede llevar pausa larga (la voz lee línea
        # por línea, aunque la oración siga en la siguiente: «trescientos codos de largo,» ↵ «cincuenta de ancho…»).
        textos = sc['say'] if lineas else [' '.join(sc['say'])]
        for linea in textos:
            sents = sentences(linea)
            for si, sent in enumerate(sents):
                parts = re.split(r'(?<=[…:;])\s+', sent)
                for j, part in enumerate(parts):
                    opt = j < len(parts) - 1
                    if lineas and si == len(sents) - 1 and j == len(parts) - 1 and not re.search(r'[.!?][»”"]?$', part.strip()):
                        opt = True
                    units.append((k, _letras(part), opt, part.count(',')))
    strong = sum(1 for u in units if not u[2])
    n_opt = sum(1 for u in units if u[2])
    G, m = len(groups), len(units)
    if G < strong or G > strong + n_opt:
        sys.exit(f'El audio tiene {G} pausas largas y el texto {strong} oraciones: revisa "say" o el audio.')
    durs = [sum(b - a for a, b in g) for g in groups]
    cum_d = np.cumsum(durs) / sum(durs)
    tot = sum(u[1] for u in units)
    rate = tot / sum(durs)                       # letras por segundo de habla
    cum_u = np.cumsum([u[1] for u in units])
    ends = {-1: (0.0, None)}                     # último unidad cerrada → (costo, de dónde viene)
    back = []
    for k in range(G):
        nxt = {}
        for e, (c0, _) in ends.items():
            letras = comas = 0
            for j in range(e + 1, m):
                letras += units[j][1]; comas += units[j][3]
                local = np.log(max(durs[k], 0.2) / max(letras / rate, 0.2)) ** 2
                pausas = 0.03 * abs(len(groups[k]) - 1 - comas)
                deriva = 30 * (cum_u[j] / tot - cum_d[k]) ** 2
                c = c0 + local + pausas + deriva
                if j not in nxt or c < nxt[j][0]:
                    nxt[j] = (c, e)
                if not units[j][2]:
                    break                         # una oración (. ? !) siempre cierra grupo
        back.append(nxt); ends = nxt
    if m - 1 not in ends:
        sys.exit(f'El audio tiene {G} pausas largas y no cuadran con el texto: revisa "say" o el audio.')
    per_scene, e = [0] * len(scenes), m - 1
    for k in range(G - 1, -1, -1):
        per_scene[units[e][0]] += 1
        e = back[k][e][1]
    if G > strong:
        print(f'  ({G - strong} pausa(s) larga(s) en «…», «:» o fin de línea: se reparten por escena {per_scene})')
    return per_scene


def process(clip, tempo, semis, out):
    """Acelera + sube el tono + ecualiza/comprime. Devuelve la duración real de salida."""
    pitch = 2 ** (semis / 12)
    # Con tempo 1 y 0 semitonos (velocidad y tono ya puestos en la app de voz) no se pasa por
    # rubberband: la voz queda tal cual la generó la app, que suena más natural.
    stretch = [] if abs(tempo - 1) < 1e-6 and semis == 0 else [
        f'rubberband=tempo={tempo}:pitch={pitch:.5f}:formant=preserved:pitchq=quality:transients=mixed']
    chain = ','.join(stretch + [
        'highpass=f=90',
        'equalizer=f=280:t=q:w=1.0:g=-2.5',    # menos «caja» en los medios graves
        'equalizer=f=3200:t=q:w=1.2:g=3.5',    # presencia: la voz se entiende sobre la música
        'treble=g=2:f=9000',                   # aire
        'acompressor=threshold=-22dB:ratio=3.5:attack=4:release=90:makeup=3',
        'deesser=i=0.35',
        'alimiter=limit=0.89:level=false',
    ])
    tmp = out.with_suffix('.in.wav')
    write_wav(tmp, clip)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-af', chain, '-ar', str(SR), '-ac', '1', str(out)], check=True)
    tmp.unlink()
    with wave.open(str(out)) as w:
        return w.getnframes() / w.getframerate()


def read_wav(path):
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767


def write_wav(path, x):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def main():
    ep = sys.argv[1]
    root = Path(__file__).resolve().parent.parent / 'episodes' / ep
    script = json.loads((root / 'script.json').read_text())
    cfg = script['voice']
    tempo, semis = cfg.get('tempo', 1.0), cfg.get('semitones', 0)
    pause, comma, lead = cfg.get('pause', 0.12), cfg.get('comma', 0.05), cfg.get('lead', 0.06)
    personajes = {**PERSONAJES, **cfg.get('personajes', {})}
    x = decode(root / cfg.get('file', 'voice.mp3'))
    segs = segments(x)

    # Oraciones del audio (por silencios largos) y del texto (por puntuación).
    groups = [[segs[0]]]
    for a, b in zip(segs, segs[1:]):
        (groups.append([b]) if b[0] - a[1] >= SENT_GAP else groups[-1].append(b))
    per_scene = match_sentences(script['scenes'], groups, cfg.get('lineas', False))

    out_dir = root / 'build' / 'voice'
    out_dir.mkdir(parents=True, exist_ok=True)
    timing, gi = [], 0
    fade = int(0.006 * SR)
    for k, (sc, ns) in enumerate(zip(script['scenes'], per_scene)):
        sgroups = groups[gi: gi + ns]; gi += ns
        parts, starts, speech, sent, spans = [np.zeros(int(lead * SR))], [], [], [], []
        pos = lead
        for gj, g in enumerate(sgroups):
            for si, (a, b) in enumerate(g):
                piece = x[int(max(0, a - PRE) * SR): int((b + POST) * SR)].copy()
                piece[:fade] *= np.linspace(0, 1, fade); piece[-fade:] *= np.linspace(1, 0, fade)
                starts.append(pos + PRE); speech.append(b - a); sent.append(si == 0)
                n0 = sum(len(q) for q in parts)   # muestra exacta donde empieza el tramo en el clip
                spans.append((n0, n0 + len(piece)))
                parts.append(piece); pos += len(piece) / SR
                last = gj == len(sgroups) - 1 and si == len(g) - 1
                if not last:
                    gap = comma if si < len(g) - 1 else pause
                    parts.append(np.zeros(int(gap * SR))); pos += gap
        parts.append(np.zeros(int(0.05 * SR)))
        clip = np.concatenate(parts).astype(np.float32)
        if any(sc.get('voces') or []):
            print(f'  {sc["id"]}: voces de personajes')
            clip = aplicar_voces(clip, spans, asignar_voces(sc, speech), personajes)
        name = f'{k + 1:02d}-{sc["id"]}.wav'
        dur_in = len(clip) / SR
        dur = process(clip, tempo, semis, out_dir / name)
        f = dur / dur_in  # factor de tiempo real (≈ 1/tempo)
        starts_out = [s * f for s in starts]
        # Inicio de cada subtítulo: proporción de caracteres hablados → tiempo de habla → pausa real.
        # Si la frase anterior termina oración (. ? !), el subtítulo empieza en la oración siguiente;
        # si termina en coma, dos puntos o «…», en la pausa más cercana; si no, donde caiga la proporción.
        chars = [len(re.sub(r'[^\wáéíóúñü]', '', s, flags=re.I)) for s in sc['say']]
        total_sp = sum(speech)
        cue_starts = [0.0]
        for i in range(1, len(chars)):
            target = sum(chars[:i]) / sum(chars) * total_sp
            acc, est = 0.0, None
            for st, sp in zip(starts_out, speech):
                if acc + sp >= target:
                    est = st + (target - acc) * f; break
                acc += sp
            est = est if est is not None else starts_out[-1]
            prev = sc['say'][i - 1].rstrip()
            if re.search(r'[.!?]»?$', prev) and not prev.endswith('…'):
                cand = [st for st, sn in zip(starts_out, sent) if sn and st > 0.2]
                t0 = min(cand, key=lambda s: abs(s - est)) if cand else est
            elif re.search(r'[,;:…]$', prev):
                near = min(starts_out, key=lambda s: abs(s - est))
                t0 = near if abs(near - est) < 0.45 else est
            else:
                t0 = est
            # "inicios": [segundo de la frase 2, de la 3…] en la escena → corrige a mano (null = automático). Sirve cuando
            # la cita leída con comas («Isaías cuarenta y uno, diez, dice:») engaña a la cuenta de letras.
            fijo = (sc.get('inicios') or [])[i - 1:i]
            if fijo and fijo[0] is not None:
                t0 = fijo[0]
            cue_starts.append(max(t0, cue_starts[-1] + 0.35))
        # "holds": silencio extra después de una frase (para leer los subtítulos largos). Se mete en la pausa
        # justo antes de la frase siguiente (o al final de la escena) y se recorren los inicios que siguen.
        holds = sc.get('holds') or []
        if any(holds):
            y = read_wav(out_dir / name)
            for i in range(len(cue_starts) - 1, -1, -1):
                h = holds[i] if i < len(holds) else 0
                if not h:
                    continue
                at = cue_starts[i + 1] - 0.04 if i + 1 < len(cue_starts) else dur
                k0 = int(min(max(at, 0), len(y) / SR) * SR)
                y = np.concatenate([y[:k0], np.zeros(int(h * SR), np.float32), y[k0:]])
                for j in range(i + 1, len(cue_starts)):
                    cue_starts[j] += h
            write_wav(out_dir / name, y)
            dur = len(y) / SR
        cues = [[round(a, 3), round(b, 3)] for a, b in zip(cue_starts, cue_starts[1:] + [dur])]
        timing.append({'id': sc['id'], 'file': f'voice/{name}', 'dur': round(dur, 3), 'cues': cues})
        print(f'{sc["id"]:>8}: {dur_in:5.2f} s → {dur:5.2f} s  subtítulos en {[c[0] for c in cues]}')
    (root / 'build' / 'timing.json').write_text(json.dumps(timing, ensure_ascii=False, indent=1))
    print(f'Voz total: {len(x) / SR:.1f} s originales → {sum(t["dur"] for t in timing):.1f} s')


if __name__ == '__main__':
    main()
