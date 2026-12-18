// Canal de la Biblia · Short 1: «¿Cuánto medía Goliat?»
// Estilo: fondo negro, línea blanca hecha a mano, acento rojo. Los personajes son los dibujos del dueño
// (biblia/dibujos/personaje/*.png, línea blanca con transparencia); Goliat, David, la honda, el brazo, la mano y el
// rollo se dibujan aquí con trazos temblorosos para que combinen con el lápiz.
// «Boil» (hervor de línea): cada 1/8 s todo se mueve un poco, como animación dibujada cuadro por cuadro.
import * as hq from '../../engine2d/hq.js';

const BG = '#0b0b0d', INK = '#f3f0e8', RED = '#e3393c';
// Letra a mano: Permanent Marker (títulos y números, Apache 2.0) y Kalam Bold (subtítulos y rótulos, OFL).
const MARK = '"Marker", "DejaVu Sans", sans-serif', HAND = '"Kalam", "DejaVu Sans", sans-serif';
const FDIR = new URL('../../biblia/fuentes/', import.meta.url);
const DIR = new URL('../../biblia/dibujos/personaje/', import.meta.url);
const NAMES = ['01-neutral', '03-manos-en-la-cabeza', '04-asustado', '08-confundido-busto', '12-explicando',
  '13-leyendo', 'cara-sorpresa', 'extra-signos-pregunta', '15-busto-otro-angulo-sorpresa'];
const IMG = {};
// Fotos libres de Wikimedia Commons pasadas a línea blanca con biblia/foto_a_dibujo.py (fuentes en stock/FUENTES.md).
const SDIR = new URL('../../biblia/stock/', import.meta.url);
const STOCK = ['rollo-4q175', 'escamas-bronce', 'honda'];
let FACE;   // cara de sorpresa con halo negro (para la versión exagerada)

export async function setup() {
  for (const [fam, file, weight] of [['Marker', 'permanent-marker.woff2', '400'], ['Kalam', 'kalam-700.woff2', '700']]) {
    const f = new FontFace(fam, `url(${new URL(file, FDIR).href})`, { weight });
    await f.load(); document.fonts.add(f);
  }
  await Promise.all([...NAMES.map((n) => [n, DIR]), ...STOCK.map((n) => [n, SDIR])].map(([n, dir]) => new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; ok(); };
    im.onerror = () => ko(new Error('Falta el dibujo ' + n));
    im.src = new URL(n + '.png', dir).href;
  })));
  FACE = halo(IMG['cara-sorpresa'], 16);
}

// Copia del dibujo con un contorno negro alrededor (se dibuja la silueta en negro 32 veces en un círculo y encima el
// dibujo): así la cara exagerada tapa lo que queda debajo y se lee «encima» de la cabeza.
function halo(im, r) {
  const sil = document.createElement('canvas'); sil.width = im.width; sil.height = im.height;
  const s = sil.getContext('2d'); s.drawImage(im, 0, 0); s.globalCompositeOperation = 'source-in';
  s.fillStyle = BG; s.fillRect(0, 0, im.width, im.height);
  const c = document.createElement('canvas'); c.width = im.width + 2 * r; c.height = im.height + 2 * r;
  const g = c.getContext('2d');
  for (const k of [1, 0.5]) for (let a = 0; a < 32; a++) {
    const ang = (a / 32) * Math.PI * 2; g.drawImage(sil, r + Math.cos(ang) * r * k, r + Math.sin(ang) * r * k);
  }
  g.drawImage(im, r, r);
  return c;
}

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = (x) => Math.pow(clamp(x), 2);
const back = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const hz = (a) => { const s = Math.sin(a * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const boil = (t) => Math.floor(t * 8);

// Trazo tembloroso: parte cada tramo en pedazos de ~28 px y mueve cada punto un poco a los lados (cambia en cada
// «boil»). prog (0–1) dibuja solo la primera parte del trazo: el efecto de «se está dibujando».
function ln(ctx, pts, t, seed, { w = 7, col = INK, prog = 1, close = false, j = 2.4, dash = null, fill = null } = {}) {
  if (prog <= 0) return;
  const P = close ? [...pts, pts[0]] : pts, b = boil(t), out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 28));
    const nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
    for (let k = 0; k < n; k++) {
      const u = k / n, o = (hz(seed * 7.3 + i * 3.1 + k * 0.71 + b * 17.9) - 0.5) * 2 * j;
      out.push([x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o]);
    }
  }
  const [xl, yl] = P[P.length - 1], ol = (hz(seed * 7.3 + 99 + b * 17.9) - 0.5) * 2 * j;
  out.push([xl + ol, yl - ol]);
  let tot = 0; const cum = [0];
  for (let i = 1; i < out.length; i++) { tot += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); cum.push(tot); }
  const lim = tot * clamp(prog);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (fill) { ctx.fillStyle = fill; ctx.beginPath(); out.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); }
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(out[0][0], out[0][1]);
  for (let i = 1; i < out.length; i++) {
    if (cum[i] <= lim) { ctx.lineTo(out[i][0], out[i][1]); continue; }
    const f = (lim - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    ctx.lineTo(out[i - 1][0] + (out[i][0] - out[i - 1][0]) * f, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * f); break;
  }
  ctx.stroke(); ctx.restore();
}
const ring = (cx, cy, rx, ry = rx, a0 = 0, a1 = Math.PI * 2, n = 26) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

// Grupo de trazos que se dibujan uno tras otro con un solo prog (0–1).
function strokes(ctx, list, t, seed, prog = 1, base = {}) {
  const N = list.length;
  list.forEach((s, k) => {
    const [pts, o = {}] = Array.isArray(s[0]) && Array.isArray(s[0][0]) ? s : [s];
    ln(ctx, pts, t, seed + k * 13, { ...base, ...o, prog: clamp(prog * N - k) });
  });
}

// Dibujo del dueño: alto h, con el pie (abajo al centro) en (cx, footY). pop = segundos desde que aparece.
function pic(ctx, name, cx, footY, h, t, seed, { pop = 9, rot = 0, alpha = 1, img } = {}) {
  const im = img || IMG[name]; if (!im) return;
  const w = h * im.width / im.height, b = boil(t), k = pop < 9 ? back(pop / 0.3) : 1;
  if (k <= 0.001) return;
  ctx.save(); ctx.globalAlpha = alpha * clamp(pop / 0.08);
  ctx.translate(cx + (hz(seed + b * 3.3) - 0.5) * 4, footY + (hz(seed + b * 5.1) - 0.5) * 3);
  // respiración (sube y baja un poco) y vaivén lento: nunca se quedan quietos
  ctx.rotate(rot + (hz(seed + b * 7.7) - 0.5) * 0.012 + 0.03 * Math.sin(t * 1.5 + seed)); ctx.scale(k, k * (1 + 0.022 * Math.sin(t * 2.8 + seed * 1.7)));
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}

// Texto «a mano»: fuente gruesa, ligeramente torcida y con hervor. Todo el texto va en blanco; *asteriscos* = énfasis
// (sigue blanco) y ~tildes~ = rojo, reservado para cuando se habla de Jesús (como las Biblias de letra roja).
// prog revela de izquierda a derecha (como si se escribiera).
function txt(ctx, str, x, y, size, t, seed, { col = INK, prog = 1, maxW = 960, align = 'center', weight = 900, outline = 0 } = {}) {
  if (prog <= 0) return;
  const segs = str.split(/(~[^~]*~)/).filter(Boolean)
    .map((p) => (p[0] === '~' ? { s: p.slice(1, -1), red: true } : { s: p.replace(/\*/g, ''), red: false })).filter((g) => g.s);
  ctx.save(); ctx.font = weight >= 900 ? `400 ${size}px ${MARK}` : `700 ${size * 1.12}px ${HAND}`;
  let W0 = segs.reduce((a, g) => a + ctx.measureText(g.s).width, 0);
  const k = W0 > maxW ? maxW / W0 : 1, b = boil(t);
  const stamp = 1 + 0.22 * Math.pow(1 - clamp(prog / 0.6), 2);   // entra grande y se asienta (golpe de sello)
  ctx.translate(x, y); ctx.rotate((hz(seed + b * 2.7) - 0.5) * 0.02); ctx.scale(k * stamp, k * stamp);
  const x0 = align === 'center' ? -W0 / 2 : align === 'right' ? -W0 : 0;
  ctx.beginPath(); ctx.rect(x0 - 20, -size, (W0 + 40) * clamp(prog), size * 2); ctx.clip();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let cx = x0;
  if (outline) {
    ctx.strokeStyle = BG; ctx.lineWidth = size * outline; ctx.lineJoin = 'round';
    let ox = x0; for (const g of segs) { ctx.strokeText(g.s, ox, size * 0.04); ox += ctx.measureText(g.s).width; }
  }
  for (const g of segs) { ctx.fillStyle = g.red ? RED : col; ctx.fillText(g.s, cx, size * 0.04); cx += ctx.measureText(g.s).width; }
  ctx.restore();
}

// Subtítulo propio (blanco), debajo de los dibujos (y ≈ 1450) y arriba de la zona que tapa YouTube.
function caption(ctx, s, local, t) {
  if (local < 0) return;
  let i = -1;
  for (let k = 0; k < s.cues.length; k++) if (local >= s.cueTimes[k][0]) i = k;
  if (i < 0) return;
  const age = local - s.cueTimes[i][0], text = s.cues[i];
  ctx.save(); ctx.font = `700 ${68 * 1.12}px ${HAND}`;
  // Corte en líneas de ≤ 940 px (midiendo sin asteriscos).
  const words = text.split(' '), lines = []; let cur = '';
  for (const wd of words) {
    const tryL = cur ? cur + ' ' + wd : wd;
    if (ctx.measureText(tryL.replace(/\*/g, '')).width > 940 && cur) { lines.push(cur); cur = wd; } else cur = tryL;
  }
  lines.push(cur);
  // Si una palabra en rojo quedó partida entre dos líneas, se cierra y se vuelve a abrir el asterisco.
  for (let k = 0; k < lines.length - 1; k++) if ((lines[k].match(/\*/g) || []).length % 2) { lines[k] += '*'; lines[k + 1] = '*' + lines[k + 1]; }
  ctx.restore();
  const k = 1 + 0.08 * Math.pow(clamp(1 - age / 0.14), 2);
  ctx.save(); ctx.translate(540, 1450); ctx.scale(k, k);
  lines.forEach((l, n) => txt(ctx, l, 0, (n - (lines.length - 1) / 2) * 84, 68, t, 500 + n, { weight: 700, outline: 0.28 }));
  ctx.restore();
}

// ---------- Goliat (unidades: alto = 1, pie en 0, hacia arriba negativo) ----------
// fall: 0 de pie; −1 caído de cara hacia la izquierda (1 Samuel 17:49: «cayó sobre su rostro en tierra»).
// face: 'enojado' (cejas hacia abajo, ojos rojos), 'susto' (ve venir la piedra: cejas arriba, ojos grandes, boca en O),
// 'ko' (después del golpe: ojos en X, boca chueca).
function goliath(ctx, x, footY, h, t, { prog = 1, fall = 0, seed = 40, shadow = true, lance = true, face = 'enojado' } = {}) {
  const P = (u, v) => [u * h, v * h], L = (...a) => a.map(([u, v]) => P(u, v));
  const R = (cx, cy, rx, a0 = 0, a1 = Math.PI * 2, n = 16, ry = rx) => ring(cx * h, cy * h, rx * h, ry * h, a0, a1, n);
  const W = Math.max(7, h * 0.011), thin = { w: Math.max(4.5, W * 0.6) };
  const af = Math.abs(fall), SX = -0.235 + 0.17 * af;   // al caer, el escudo queda pegado al cuerpo (no atraviesa el piso)
  const scales = [];
  for (let r = 0; r < 6; r++) {
    const y = -0.73 + r * 0.045, hw = 0.185 - r * 0.008;
    for (let u = -hw + 0.02; u < hw - 0.01; u += 0.042) scales.push([R(u + 0.021, y, 0.021, 0, Math.PI, 6), thin]);
  }
  const fine = { w: Math.max(3.5, W * 0.45) };
  const brows = face === 'enojado'
    ? [[L([-0.055, -0.878], [-0.01, -0.852]), { w: W * 1.3 }], [L([0.055, -0.878], [0.01, -0.852]), { w: W * 1.3 }]]
    : [[L([-0.058, -0.884], [-0.035, -0.898], [-0.012, -0.889]), { w: W * 1.1 }], [L([0.058, -0.884], [0.035, -0.898], [0.012, -0.889]), { w: W * 1.1 }]];
  const eyes = face === 'susto'
    ? [-0.029, 0.029].flatMap((u) => [[R(u, -0.85, 0.017, 0, Math.PI * 2, 10), { ...fine, fill: BG }], [R(u, -0.848, 0.006, 0, Math.PI * 2, 6), { fill: RED, col: RED, w: 2 }]])
    : face === 'ko'
      ? [-0.029, 0.029].flatMap((u) => [[L([u - 0.014, -0.862], [u + 0.014, -0.836]), fine], [L([u - 0.014, -0.836], [u + 0.014, -0.862]), fine]])
      : [-0.027, 0.027].map((u) => [R(u, -0.843, 0.01, 0, Math.PI * 2, 8), { fill: RED, col: RED, w: 3 }]);
  const mouth = face === 'susto' ? [[R(0, -0.822, 0.012, 0, Math.PI * 2, 10, 0.015), { ...fine, fill: BG }]]
    : face === 'ko' ? [[L([-0.022, -0.821], [-0.01, -0.828], [0.002, -0.819], [0.013, -0.829], [0.024, -0.822]), fine]]
      : [[L([-0.02, -0.82], [0, -0.827], [0.02, -0.82]), fine]];
  const list = [
    L([-0.13, -0.36], [-0.14, -0.03], [-0.2, 0], [-0.03, 0], [-0.035, -0.03], [-0.03, -0.36]),          // piernas
    L([0.13, -0.36], [0.14, -0.03], [0.2, 0], [0.03, 0], [0.035, -0.03], [0.03, -0.36]),
    [L([-0.14, -0.25], [-0.032, -0.25]), thin], [L([-0.14, -0.08], [-0.034, -0.08]), thin],             // grebas de bronce
    [L([0.14, -0.25], [0.032, -0.25]), thin], [L([0.14, -0.08], [0.034, -0.08]), thin],
    L([-0.17, -0.47], [-0.2, -0.35], [0.2, -0.35], [0.17, -0.47]),                                       // faldón
    ...[-0.13, -0.065, 0, 0.065, 0.13].map((u) => [L([u, -0.465], [u * 1.15, -0.355]), thin]),
    L([-0.04, -0.775], [-0.21, -0.75], [-0.17, -0.47], [0.17, -0.47], [0.21, -0.75], [0.04, -0.775]),   // coraza
    ...scales,
    R(-0.215, -0.735, 0.065, Math.PI * 0.95, Math.PI * 2.05, 10, 0.045),                                 // hombreras
    R(0.215, -0.735, 0.065, Math.PI * 0.95, Math.PI * 2.05, 10, 0.045),
    L([0.275, -0.73], [0.305, -0.62], [0.31, -0.55]), L([0.2, -0.68], [0.235, -0.6], [0.245, -0.55]),    // brazo de la lanza
    [L([0.24, -0.61], [0.305, -0.61]), thin],
    L([-0.035, -0.8], [-0.04, -0.775]), L([0.035, -0.8], [0.04, -0.775]),                                // cuello
    R(0, -0.86, 0.07, 0, Math.PI * 2, 24),                                                               // cabeza
    L([-0.07, -0.85], [-0.05, -0.795], [-0.025, -0.815], [0, -0.76], [0.025, -0.815], [0.05, -0.795], [0.07, -0.85]), // barba
    ...brows, ...eyes, ...mouth,                                                                         // cara
    R(0, -0.875, 0.084, Math.PI, Math.PI * 2, 14),                                                       // casco
    L([-0.097, -0.872], [0.097, -0.872]),
    L([-0.084, -0.872], [-0.08, -0.818], [-0.058, -0.812]), L([0.084, -0.872], [0.08, -0.818], [0.058, -0.812]), // carrilleras
    [L([0, -0.872], [0, -0.832]), thin],                                                                 // nasal
    L([0, -0.959], [0, -0.99]), L([-0.08, -0.978], [0, -1.0], [0.09, -0.98]),                           // cresta
    ...(lance ? spearList(h) : []),
    [R(0.275, -0.53, 0.042, 0, Math.PI * 2, 12), { fill: BG }],                                         // puño
    L([-0.275, -0.73], [-0.3, -0.68]),
    [R(SX, -0.56, 0.15, 0, Math.PI * 2, 26), { fill: BG, w: W * 1.1 }],                                  // escudo
    [R(SX, -0.56, 0.117, 0, Math.PI * 2, 22), thin],
    [R(SX, -0.56, 0.032, 0, Math.PI * 2, 10), { fill: INK }],
  ];
  if (shadow && prog > 0) {
    ctx.save(); ctx.globalAlpha = 0.45 * clamp(prog * 2);
    for (let u = -0.34; u <= 0.34; u += 0.045) ln(ctx, [[x + u * h, footY + 8], [x + u * h - 22, footY + 30]], t, 600 + u * 50, { w: 3 });
    ctx.restore();
  }
  // Caído de lado, el ancho del cuerpo queda vertical: se sube medio ancho para que quede acostado sobre el piso.
  ctx.save(); ctx.translate(x, footY - 0.2 * h * af); ctx.rotate(fall * 1.48);
  strokes(ctx, list, t, seed, prog, { w: W });
  ctx.restore();
}

// Lanza «como un rodillo de telar» (1 Samuel 17:7): asta doble y punta roja. Pivote en el pie del asta.
function spearList(h) {
  const L = (...a) => a.map(([u, v]) => [u * h, v * h]);
  return [L([0.255, -1.12], [0.255, 0]), L([0.287, -1.12], [0.287, 0]),
    [L([0.271, -1.25], [0.232, -1.12], [0.31, -1.12]), { close: true, col: RED, fill: RED }]];
}
function spear(ctx, x, footY, h, t, rot) {
  ctx.save(); ctx.translate(x + 0.271 * h, footY); ctx.rotate(rot); ctx.translate(-0.271 * h, 0);
  strokes(ctx, spearList(h), t, 700, 1, { w: Math.max(7, h * 0.011) });
  ctx.restore();
}

// David (palitos), con la honda girando: ang = ángulo de la bolsa; pouch=false → ya soltó la piedra.
// mood: 'firme' (cejas hacia abajo, boca recta: mira a Goliat) o 'feliz' (después del golpe).
function david(ctx, x, footY, h, t, { ang = 0, pouch = true, stone = true, mood = 'firme' } = {}) {
  const P = (u, v) => [x + u * h, footY + v * h];
  ln(ctx, ring(x, footY - 0.86 * h, 0.1 * h, 0.1 * h, 0, Math.PI * 2, 18), t, 81, { w: 7 });
  // Cara mirando a la derecha (hacia Goliat): todo cargado a ese lado del círculo.
  for (const u of [0.012, 0.058]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(...P(u, -0.872), 0.013 * h, 0, Math.PI * 2); ctx.fill(); }
  const fw = { w: 4.5 };
  if (mood === 'firme') {
    strokes(ctx, [[P(-0.016, -0.918), P(0.03, -0.9)], [P(0.042, -0.9), P(0.084, -0.918)], [P(0.012, -0.812), P(0.066, -0.818)]], t, 83, 1, fw);
  } else {
    strokes(ctx, [[P(-0.016, -0.912), P(0.012, -0.922), P(0.03, -0.914)], [P(0.042, -0.914), P(0.062, -0.922), P(0.086, -0.912)],
      ring(x + 0.038 * h, footY - 0.84 * h, 0.036 * h, 0.03 * h, Math.PI * 0.1, Math.PI * 0.9, 8)], t, 83, 1, fw);
  }
  strokes(ctx, [
    [P(0, -0.76), P(0, -0.38)], [P(0, -0.38), P(-0.16, 0)], [P(0, -0.38), P(0.16, 0)],
    [P(0, -0.66), P(-0.2, -0.52), P(-0.24, -0.4)],
  ], t, 82, 1, { w: 7 });
  const hand = P(0.15, -1.02);
  ln(ctx, [P(0, -0.66), P(0.1, -0.84), hand], t, 86, { w: 7 });
  if (!pouch) { ln(ctx, [hand, [hand[0] + 0.32 * h, hand[1] + 0.16 * h]], t, 87, { w: 4 }); return; }
  const r = 0.44 * h, sq = 0.38, pos = (a) => [hand[0] + Math.cos(a) * r, hand[1] + Math.sin(a) * r * sq];
  for (let g = 1; g <= 3; g++) {                                     // estela del giro
    ctx.save(); ctx.globalAlpha = 0.5 - g * 0.13;
    ln(ctx, ring(hand[0], hand[1], r, r * sq, ang - 0.55 * g - 0.1, ang - 0.55 * (g - 1) - 0.12, 8), t, 90 + g, { w: 6 });
    ctx.restore();
  }
  const [px, py] = pos(ang);
  ln(ctx, [hand, [px - 9, py]], t, 88, { w: 4 }); ln(ctx, [hand, [px + 9, py]], t, 89, { w: 4 });
  ln(ctx, ring(px, py, 19, 12, 0, Math.PI * 2, 10), t, 95, { w: 5, fill: BG });
  if (stone) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py - 2, 9, 0, Math.PI * 2); ctx.fill(); }
}
const slingPos = (x, footY, h, a) => [x + 0.15 * h + Math.cos(a) * 0.44 * h, footY - 1.02 * h + Math.sin(a) * 0.44 * h * 0.38];

// Corchete de medida con etiqueta (rojo).
function measure(ctx, a, b, label, t, seed, prog, { off = 0, size = 96, lx, ly } = {}) {
  ln(ctx, [a, b], t, seed, { col: RED, w: 6, prog });
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 26, ny = dx / L * 26;
  if (prog > 0.05) ln(ctx, [[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]], t, seed + 1, { col: RED, w: 6 });
  if (prog > 0.98) ln(ctx, [[b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], t, seed + 2, { col: RED, w: 6 });
  txt(ctx, label, lx ?? (a[0] + b[0]) / 2, ly ?? (a[1] + b[1]) / 2 + off, size, t, seed + 3, { prog: clamp((prog - 0.6) / 0.4) });
}

// Cinta métrica vertical + piso, para comparar alturas. PPM = píxeles por metro.
const GY = 1200, PPM = 300;
function tape(ctx, t, prog) {
  ln(ctx, [[40, GY], [1040, GY]], t, 300, { prog });
  ln(ctx, [[110, GY], [110, GY - 3.15 * PPM]], t, 301, { prog });
  for (let m = 0.5; m <= 3.01; m += 0.5) {
    const y = GY - m * PPM, big = Math.abs(m - Math.round(m)) < 0.01;
    if (prog < m / 3.2) continue;
    ln(ctx, [[110, y], [big ? 150 : 135, y]], t, 302 + m * 4, { w: 5 });
    if (big) txt(ctx, `${m} m`, 60, y, 34, t, 310 + m, { weight: 700 });
  }
}
function heightLine(ctx, m, label, t, prog) {
  const y = GY - m * PPM;
  ln(ctx, [[150, y], [990, y]], t, 330, { col: RED, w: 4, prog, dash: [18, 16] });
  txt(ctx, label, 300, y - 50, 60, t, 331, { prog: clamp((prog - 0.5) / 0.5) });
}

function goal(ctx, t, prog) {
  const top = GY - 2.44 * PPM, xl = 930;
  const list = [[[xl, GY], [xl, top], [1100, top]], [[xl + 22, GY], [xl + 22, top + 22], [1100, top + 22]]];
  for (let k = 1; k < 7; k++) list.push([[[xl + 22 + k * 40, top + 22], [xl + 60 + k * 40, GY]], { w: 3, col: 'rgba(243,240,232,0.45)' }]);
  for (let k = 1; k < 10; k++) list.push([[[xl + 22, top + 22 + k * 72], [1100, top + 40 + k * 72]], { w: 3, col: 'rgba(243,240,232,0.45)' }]);
  strokes(ctx, list, t, 340, prog);
  txt(ctx, '2.44 m', 1000, top - 40, 40, t, 360, { weight: 700, prog: clamp(prog * 2 - 1) });
}

// ---------- escenas ----------
const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local), NX = 200, NF = 1268, NH = 620;
    goliath(ctx, 750, 1268, 900, t);
    pic(ctx, '03-manos-en-la-cabeza', NX, NF, NH, t, 3, { pop: L - 0.3 });
    // Cara exagerada encima de la cabeza (1.7× el ancho de la cabeza).
    const k = L < 0.3 ? 0 : back((L - 0.3) / 0.3), im = IMG['03-manos-en-la-cabeza'];
    if (k > 0) {
      const bw = NH * im.width / im.height, fx = NX - bw / 2 + bw * 0.482, fy = NF - NH + NH * 0.138;   // hueco de la cara (dibujo v2)
      const fw = bw * 0.2 * 1.5 * k, fh = fw * FACE.height / FACE.width;
      ctx.save(); ctx.fillStyle = BG; ctx.beginPath(); ctx.ellipse(fx, fy + fh * 0.14, fw * 0.4, fh * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      pic(ctx, '', fx, fy + fh * 0.64, fh, t, 9, { img: FACE });   // un poco abajo: no tapa el copete
    }
    txt(ctx, '¿CUÁNTO MEDÍA', 500, 120, 88, t, 1, { outline: 0.25 });
    txt(ctx, '*GOLIAT?*', 500, 235, 128, t, 2, { outline: 0.25 });
    // Polvo al «pisar» Goliat.
    const sh = clamp(1 - Math.abs(L - 0.35) / 0.25);
    if (sh > 0) for (let i = 0; i < 5; i++) ln(ctx, [[480 + i * 100, 1275], [450 + i * 100 - 30, 1305]], t, 20 + i, { w: 5, prog: sh });
  },

  verso(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '13-leyendo', 300, 1250, 560, t, 4, { pop: local });
    txt(ctx, '«…y tenía de altura', 540, 230, 62, t, 11, { prog: (local - 0.1) / 0.6 });
    txt(ctx, 'SEIS CODOS', 540, 365, 132, t, 12, { prog: (local - c[1]) / 0.6 });
    txt(ctx, 'Y UN PALMO»', 540, 495, 96, t, 13, { prog: (local - c[1] - 0.5) / 0.5 });
    txt(ctx, '1 Samuel 17:4 · RV 1909', 760, 800, 42, t, 14, { prog: (local - c[2]) / 0.5, weight: 700, maxW: 560 });
  },

  codo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), pr = (local - 0.05) / 0.9;
    txt(ctx, '1 CODO', 540, 430, 86, t, 21, { prog: local / 0.4 });
    strokes(ctx, [
      [[170, 600], [560, 585], [640, 576], [705, 562], [800, 575], [895, 588], [912, 612], [898, 640], [800, 646], [700, 655], [560, 670], [170, 692]],
      ring(170, 646, 46, 46, Math.PI * 0.5, Math.PI * 1.5, 10),
      [[640, 578], [690, 515], [726, 524], [712, 572]],
      [[[770, 603], [890, 610]], { w: 4 }], [[[770, 626], [885, 632]], { w: 4 }],
    ], t, 22, pr);
    measure(ctx, [150, 770], [915, 770], '45 cm', t, 25, (local - c[1]) / 0.6, { off: 110, size: 120 });
    pic(ctx, '12-explicando', 860, 1240, 340, t, 5, { pop: local - 0.2 });
  },

  palmo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    const fingers = [[425, 770, -70, 165], [470, 625, -22, 225], [535, 607, -3, 245], [600, 618, 15, 225], [655, 652, 35, 175]];
    const list = [[[455, 645], [425, 770], [440, 905], [560, 935], [660, 900], [690, 660]]];
    const tips = [];
    for (const [bx, by, a, len] of fingers) {
      const r = (a * Math.PI) / 180, dx = Math.sin(r), dy = -Math.cos(r), nx = -dy * 28, ny = dx * 28;
      const tx = bx + dx * len, ty = by + dy * len; tips.push([tx + dx * 28, ty + dy * 28]);
      list.push([[bx + nx, by + ny], [tx + nx, ty + ny], ...ring(tx, ty, 28, 28, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, 7), [bx - nx, by - ny]]);
    }
    strokes(ctx, list, t, 40, (local - 0.05) / 0.9);
    txt(ctx, '1 PALMO', 540, 250, 86, t, 41, { prog: local / 0.4 });
    measure(ctx, tips[0], tips[4], '22 cm', t, 45, (local - c[1]) / 0.6, { lx: 240, ly: 420, size: 100 });
    pic(ctx, '12-explicando', 870, 1240, 320, t, 6, { pop: local - 0.2 });
  },

  cuenta(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, '6 × 45 = *270*', 540, 380, 124, t, 51, { prog: (local - 0.05) / 0.8 });
    txt(ctx, '270 + 22 = *292 cm*', 540, 580, 110, t, 52, { prog: (local - c[1]) / 0.9 });
    if (local > c[1] + 0.9) ln(ctx, [[560, 660], [1000, 650]], t, 53, { col: RED, w: 8, prog: (local - c[1] - 0.9) / 0.3 });
    if (local > c[1] + 1.2) txt(ctx, '≈ 2.9 m', 540, 770, 80, t, 54, { prog: (local - c[1] - 1.2) / 0.4 });
    pic(ctx, '12-explicando', 540, 1240, 380, t, 7, { pop: local - 0.1 });
  },

  escala(ctx, { t, local }) {
    tape(ctx, t, local / 0.5);
    goal(ctx, t, (local - 0.25) / 0.6);
    pic(ctx, '01-neutral', 225, GY + 6, 1.75 * PPM, t, 8, { pop: local - 0.1 });
    txt(ctx, '1.75 m', 225, GY - 1.75 * PPM - 40, 40, t, 61, { weight: 700, prog: (local - 0.4) / 0.3 });
    goliath(ctx, 640, GY, 2.92 * PPM, t, { prog: (local - 0.2) / 0.7 });
    heightLine(ctx, 2.92, '2.92 m', t, (local - 0.9) / 0.5);
  },

  rollo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), pr = (local - 0.05) / 0.8;
    strokes(ctx, [
      [[230, 285], [850, 285]], [[230, 685], [850, 685]],
      ring(215, 485, 34, 200, 0, Math.PI * 2, 20), ring(865, 485, 34, 200, 0, Math.PI * 2, 20),
    ], t, 70, pr);
    for (let k = 0; k < 4; k++) {
      const y = 350 + k * 38;
      ln(ctx, Array.from({ length: 12 }, (_, i) => [290 + i * 46, y + Math.sin(i * 1.7 + k) * 5]), t, 72 + k, { w: 4, prog: (local - 0.5 - k * 0.1) / 0.5 });
    }
    txt(ctx, 'ROLLOS DEL MAR MUERTO', 540, 230, 48, t, 76, { prog: (local - c[1]) / 0.6, weight: 800 });
    txt(ctx, 'seis codos', 540, 510, 72, t, 77, { prog: (local - 0.6) / 0.5 });
    if (local > c[2]) ln(ctx, [[350, 520], [730, 502]], t, 78, { col: RED, w: 9, prog: (local - c[2]) / 0.3 });
    txt(ctx, '*CUATRO*', 540, 615, 80, t, 79, { prog: (local - c[2] - 0.35) / 0.5 });
    // Confundido mientras lee; al aparecer «CUATRO», cambia al otro ángulo con cara de sorpresa.
    if (local < c[2] + 0.35) pic(ctx, '08-confundido-busto', 540, 1240, 470, t, 9, { pop: local - 0.15 });
    else pic(ctx, '15-busto-otro-angulo-sorpresa', 540, 1250, 500, t, 14, { pop: local - c[2] - 0.35 });
    pic(ctx, 'extra-signos-pregunta', 860, 900, 190, t, 10, { pop: local - c[1] });
    // Un rollo real de Qumrán (foto pasada a línea blanca), de lado, cuando se nombran los rollos del mar Muerto.
    pic(ctx, '', 175, 1010, 300, t, 17, { img: IMG['rollo-4q175'], pop: local - c[1] - 0.15, rot: -0.07 });
    txt(ctx, 'rollo de Qumrán', 178, 1050, 34, t, 18, { weight: 700, prog: (local - c[1] - 0.4) / 0.4 });
  },

  dosmetros(ctx, { t, local }) {
    const g = 2.92 - 0.9 * easeOut((local - 0.5) / 0.9);
    tape(ctx, t, 1);
    goal(ctx, t, 1);
    pic(ctx, '01-neutral', 225, GY + 6, 1.75 * PPM, t, 8);
    txt(ctx, '1.75 m', 225, GY - 1.75 * PPM - 40, 40, t, 61, { weight: 700 });
    goliath(ctx, 640, GY, g * PPM, t);
    heightLine(ctx, g, `${g.toFixed(2)} m`, t, 1);
    txt(ctx, '4 × 45 + 22 = *202*', 540, 170, 92, t, 81, { prog: (local - 0.05) / 0.8 });
  },

  armadura(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, '5,000 siclos × 11.4 g', 540, 210, 74, t, 91, { prog: (local - 0.05) / 0.8 });
    txt(ctx, '= *57 kg*', 540, 340, 150, t, 92, { prog: (local - c[1]) / 0.5 });
    const d = local - c[2], land = easeIn(d / 0.35), sq = d > 0.35 ? 1 - 0.05 * Math.exp(-(d - 0.35) * 8) * Math.cos((d - 0.35) * 30) : 1;
    // Inserto: escamas de bronce de una armadura antigua (foto real pasada a dibujo); «cota de escamas», 1 Samuel 17:5.
    pic(ctx, '', 870, 800, 290, t, 19, { img: IMG['escamas-bronce'], pop: local - 0.3 });
    txt(ctx, 'escamas de bronce', 870, 838, 36, t, 93, { weight: 700, prog: (local - 0.55) / 0.4 });
    ctx.save(); ctx.translate(450, 1240); ctx.scale(1 / sq, sq); ctx.translate(-450, -1240);
    pic(ctx, '04-asustado', 450, 1240, 600, t, 11, { pop: local });
    ctx.restore();
    if (d > 0) {
      const y = -200 + (610 - -200) * land, im = IMG['01-neutral'], hh = 540, ww = hh * im.width / im.height;
      ctx.save(); ctx.translate(450, y); ctx.rotate(-Math.PI / 2 + (hz(boil(t)) - 0.5) * 0.01);
      ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh); ctx.restore();
    }
  },

  david(ctx, { t, local, s }) {
    const c1 = s.cueTimes[1][0], rel = c1 + 1.0, hit = rel + 0.6, land = hit + 0.12 + 0.7;
    const GX = 880, gh = 2.02 * PPM, DX = 130, DH = 440, head = [GX, GY - 0.86 * gh];
    const ang = 5 * local + 2.5 * local * local;                      // la honda gira cada vez más rápido
    const angRel = 5 * rel + 2.5 * rel * rel, from = slingPos(DX, GY, DH, angRel);
    // Cámara: se acerca a la cabeza de Goliat mientras vuela la piedra y se aleja cuando cae.
    const zin = easeOut((local - rel) / 0.55) * (1 - easeOut((local - hit - 0.3) / 0.6));
    const bump = (a) => clamp(1 - Math.abs(local - a) / 0.25);
    const sh = Math.max(bump(hit), bump(land)) * 16, b = boil(t * 3);
    ctx.save();
    // (acercamiento ×1.35 y la cabeza sube a y ≈ 600: así el piso no baja hasta los subtítulos)
    ctx.translate((hz(b) - 0.5) * sh + (540 - head[0]) * 0.6 * zin, (hz(b + 5) - 0.5) * sh + (600 - head[1]) * 0.6 * zin);
    ctx.translate(head[0], head[1]); ctx.scale(1 + 0.35 * zin, 1 + 0.35 * zin); ctx.translate(-head[0], -head[1]);
    ln(ctx, [[-200, GY], [1280, GY]], t, 400);
    let fall = easeIn((local - hit - 0.12) / 0.7);
    if (local > land) fall = 1 - 0.035 * Math.exp(-(local - land) * 7) * Math.abs(Math.sin((local - land) * 16));
    const sfall = easeIn((local - hit - 0.25) / 0.65);               // la lanza cae después, junto a él
    spear(ctx, GX, GY, gh, t, -sfall * 1.5 * (local > hit + 0.9 ? 1 - 0.03 * Math.exp(-(local - hit - 0.9) * 7) * Math.abs(Math.sin((local - hit) * 16)) : 1));
    goliath(ctx, GX, GY, gh, t, { fall: -fall, shadow: fall < 0.05, lance: false, face: local < rel + 0.08 ? 'enojado' : local < hit ? 'susto' : 'ko' });
    david(ctx, DX, GY, DH, t, { ang, pouch: local < rel, mood: local < hit + 0.5 ? 'firme' : 'feliz' });
    if (local >= rel && local < hit) {                                // piedra con estela
      const pt = (u) => [from[0] + (head[0] - from[0]) * u, from[1] + (head[1] - from[1]) * u - Math.sin(u * Math.PI) * 140];
      const u = (local - rel) / (hit - rel);
      for (let g = 6; g >= 0; g--) {
        const [x, y] = pt(Math.max(0, u - g * 0.035));
        ctx.fillStyle = g ? `rgba(227,57,60,${0.5 - g * 0.06})` : INK;
        ctx.beginPath(); ctx.arc(x, y, 11 - g * 1.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (local >= hit && local < hit + 0.45) {                         // golpe
      const a = (local - hit) / 0.45;
      for (let i = 0; i < 10; i++) {
        const r = (i / 10) * Math.PI * 2 + 0.2, r0 = 26 + 30 * a, r1 = 70 + 70 * a;
        ln(ctx, [[head[0] + Math.cos(r) * r0, head[1] + Math.sin(r) * r0], [head[0] + Math.cos(r) * r1, head[1] + Math.sin(r) * r1]], t, 410 + i, { col: i % 2 ? INK : RED, w: 7 });
      }
      txt(ctx, '*¡TOC!*', head[0] + 40, head[1] - 150, 110, t, 419, { outline: 0.2 });
    }
    if (local > land - 0.05) {                                        // nube de polvo al caer
      const a = clamp((local - land + 0.05) / 1.0);
      ctx.save(); ctx.globalAlpha = 1 - a;
      for (let i = 0; i < 9; i++) {
        const cx = 260 + i * 70, r = 16 + 46 * easeOut(a) * (0.7 + 0.3 * hz(i));
        ln(ctx, ring(cx + (i - 4) * 18 * a, GY - r * 0.6, r, r * 0.65, 0, Math.PI * 2, 12), t, 430 + i, { w: 5 });
      }
      ctx.restore();
    }
    ctx.restore();
    // Inserto: una honda real (ilustración libre pasada a línea blanca) mientras se dice «con una honda»; se va al soltar.
    const ho = clamp((rel - 0.05 - local) / 0.2);
    if (ho > 0) {
      pic(ctx, '', 500, 680, 350, t, 20, { img: IMG.honda, pop: local - c1 + 0.1, alpha: ho, rot: 0.06 });
      txt(ctx, '*HONDA*', 500, 725, 52, t, 21, { prog: (local - c1) / 0.35 });
    }
    txt(ctx, '1 Samuel 17:49', 540, 220, 50, t, 430, { prog: (local - c1) / 0.5, weight: 700 });
  },

  cierre(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '12-explicando', 320, 1240, 640, t, 12, { pop: local });
    pic(ctx, 'extra-signos-pregunta', 430, 560, 170, t, 13, { pop: local - 0.2 });
    txt(ctx, '2 m', 770, 470, 150, t, 101, { prog: (local - c[1]) / 0.4 });
    txt(ctx, 'o', 770, 610, 80, t, 102, { prog: (local - c[1] - 0.3) / 0.3 });
    txt(ctx, '*3 m*', 770, 750, 150, t, 103, { prog: (local - c[1] - 0.5) / 0.4 });
  },
};

// Cámara de cada escena (lo que hace la edición «movida»):
// - entrada: cada corte llega acercado (×1.26), girado y de lado, y se asienta en 0.3 s (golpe de cámara), con rayas
//   de velocidad dibujadas a mano;
// - en cada frase nueva, un golpe (×1.08 que se suelta en 0.28 s) con temblor corto;
// - durante la escena, acercamiento (+10 %) hacia el punto que importa y vaivén de cámara en mano.
// Los subtítulos y el acabado de papel quedan fijos (fuera de la cámara).
// Punto hacia donde se acerca la cámara: a la altura de los personajes (y ≈ 900), para que al acercarse los pies no
// bajen hasta los subtítulos ni los títulos de arriba se salgan del cuadro.
const FOCUS = { hook: [620, 880], verso: [520, 900], codo: [540, 820], palmo: [540, 820], cuenta: [540, 860],
  escala: [560, 950], rollo: [540, 900], dosmetros: [600, 950], armadura: [540, 900], david: [540, 950], cierre: [540, 900] };
function camera(ctx, W, H, s, local, t) {
  const [fx, fy] = FOCUS[s.id] || [W / 2, H * 0.4];
  const e = Math.pow(1 - clamp(local / 0.3), 3), dir = s.index % 2 ? 1 : -1;
  const ent = s.index ? 1 : 0.3;   // el gancho entra más suave: desde el cuadro 1 se ve todo (título y los dos personajes)
  let k = (1 + 0.26 * ent * e) * (1 + 0.1 * clamp(local / (s.dur || 5))), kick = 0;
  for (let i = 1; i < s.cueTimes.length; i++) {
    const a = local - s.cueTimes[i][0];
    if (a >= 0 && a < 0.28) { const q = Math.pow(1 - a / 0.28, 2); k *= 1 + 0.08 * q; kick = Math.max(kick, q); }
  }
  // cámara en mano: vaivén más amplio + temblor corto en cada golpe
  const sx = 22 * Math.sin(t * 0.9) + 9 * Math.sin(t * 2.3 + 1) + kick * 14 * (hz(boil(t * 3)) - 0.5);
  const sy = 16 * Math.sin(t * 1.1 + 1) + kick * 14 * (hz(boil(t * 3) + 7) - 0.5);
  ctx.translate(fx + sx + dir * 150 * ent * e, fy + sy);
  ctx.rotate(dir * 0.07 * ent * e + 0.01 * Math.sin(t * 0.8) + kick * 0.012 * (hz(boil(t * 3) + 3) - 0.5));
  ctx.scale(k, k);
  ctx.translate(-fx, -fy);
}

export function draw(ctx, C, { t, scene: s, local }) {
  const { W, H } = C;
  ctx.fillStyle = BG; ctx.fillRect(-W, -H, 3 * W, 3 * H);
  ctx.save(); camera(ctx, W, H, s, local, t);
  SCENES[s.id]?.(ctx, { ...C, t, local, s });
  ctx.restore();
  if (s.index > 0 && local >= 0 && local < 0.22) {             // rayas de velocidad a mano en el corte
    const a = 1 - local / 0.22, dir = s.index % 2 ? 1 : -1;
    ctx.save(); ctx.globalAlpha = 0.8 * a;
    for (let i = 0; i < 14; i++) {
      const y = 80 + hz(s.index * 13 + i) * 1500, x0 = (hz(i * 7 + s.index) * 1400 - 200) + dir * 900 * (1 - a), L = 180 + hz(i + 3) * 320;
      ln(ctx, [[x0, y], [x0 + dir * L, y + (hz(i + 9) - 0.5) * 20]], t, 900 + i, { w: 5 + hz(i) * 5 });
    }
    ctx.restore();
  }
  caption(ctx, s, local, t);
  hq.finish(ctx, W, H, { paper: 0.035, vig: 0.4 });
  return { subtitle: null };
}
