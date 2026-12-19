// Canal Biblia a Lápiz · Short 2: «¿Para qué son las letritas de tu Biblia?» (idea del dueño).
// Las referencias (las letritas junto a los versículos) llevan a otro versículo que habla de lo mismo: Éxodo 12:46 →
// Juan 19:36, y la red de arcos entre los 1,189 capítulos (idea de la gráfica de Chris Harrison y Christoph Römhild,
// 2007: 63,779 referencias). Aquí los capítulos son los reales (cuántos tiene cada libro); los arcos son una
// ilustración dibujada a mano, salvo el arco rojo Éxodo 12 → Juan 19, que va en su lugar exacto.
// Mismo estilo que Goliat: fondo negro, línea blanca hecha a mano con «hervor», rojo solo para Jesús y para marcar.
import * as hq from '../../engine2d/hq.js';

const BG = '#0b0b0d', INK = '#f3f0e8', RED = '#e3393c';
const MARK = '"Marker", "DejaVu Sans", sans-serif', HAND = '"Kalam", "DejaVu Sans", sans-serif';
const FDIR = new URL('../../biblia/fuentes/', import.meta.url);
const DIR = new URL('../../biblia/dibujos/personaje/', import.meta.url);
const NAMES = ['12-explicando', '13-leyendo', '15-busto-otro-angulo-sorpresa', '08-confundido-busto', '16-festejando',
  'extra-signos-pregunta'];
const IMG = {};

// Capítulos de cada libro (66 libros: 929 del Antiguo Testamento + 260 del Nuevo = 1,189).
const CH = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12,
  14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4,
  28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
const START = CH.reduce((a, n) => [...a, a[a.length - 1] + n], [0]);   // capítulo global donde empieza cada libro
const NCH = START[66];                                                 // 1189
const chap = (book, c) => START[book] + c - 1;                         // book: 0 = Génesis … 65 = Apocalipsis
const X0 = 70, X1 = 1010, BASE = 1060;
const cx = (i) => X0 + (X1 - X0) * (i + 0.5) / NCH;
const EXO = chap(1, 12), JUAN = chap(42, 19), PS = chap(18, 1), ISA = chap(22, 1), MAT = chap(39, 1);

// Arcos: se dibujan una vez en 12 capas (blancas y rojas) y en cada cuadro solo se pegan las capas que tocan.
const NL = 12, LS = 2, LY0 = 300, LH = 820;   // capas a 2× de resolución, de y = 300 a 1120
let LAYERS = [], RLAYERS = [], BARS;
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function buildArcs() {
  const r = rng(12345), pick = () => {
    const u = r();   // más referencias desde Salmos, Isaías, los evangelios y las cartas (como en la gráfica real)
    if (u < 0.12) return PS + Math.floor(r() * 150);
    if (u < 0.2) return ISA + Math.floor(r() * 66);
    if (u < 0.36) return MAT + Math.floor(r() * 260);
    return Math.floor(r() * NCH);
  };
  for (let l = 0; l < NL; l++) {
    const c = document.createElement('canvas'); c.width = 1080 * LS; c.height = LH * LS;
    const g = c.getContext('2d'); g.scale(LS, LS); g.translate(0, -LY0);
    g.strokeStyle = 'rgba(243,240,232,0.30)'; g.lineWidth = 1.1;
    for (let k = 0; k < 260; k++) {
      const a = pick(); let b;
      if (r() < 0.55) b = Math.max(0, Math.min(NCH - 1, a + Math.round((r() - 0.5) * 2 * (5 + r() * 60))));
      else b = pick();
      if (a === b) continue;
      const xa = cx(a), xb = cx(b), m = (xa + xb) / 2, rad = Math.abs(xb - xa) / 2;
      g.beginPath(); g.ellipse(m, BASE, rad, rad * 0.92, 0, Math.PI, Math.PI * 2); g.stroke();
    }
    LAYERS.push(c);
    const rc = document.createElement('canvas'); rc.width = c.width; rc.height = c.height;
    const rg = rc.getContext('2d'); rg.drawImage(c, 0, 0); rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = RED; rg.fillRect(0, 0, rc.width, rc.height); RLAYERS.push(rc);
  }
  // barritas: una por capítulo (alto al azar suave; el Salmo 119, el capítulo más largo, sobresale)
  BARS = document.createElement('canvas'); BARS.width = 1080 * LS; BARS.height = 200 * LS;
  const g = BARS.getContext('2d'); g.scale(LS, LS); g.fillStyle = INK;
  const rb = rng(777);
  for (let i = 0; i < NCH; i++) {
    const h = i === chap(18, 119) ? 110 : 14 + rb() * 26 + (i >= MAT ? 0 : 4);
    g.fillRect(cx(i) - 0.32, 6, 0.64, h);
  }
}

export async function setup() {
  for (const [fam, file, weight] of [['Marker', 'permanent-marker.woff2', '400'], ['Kalam', 'kalam-700.woff2', '700']]) {
    const f = new FontFace(fam, `url(${new URL(file, FDIR).href})`, { weight });
    await f.load(); document.fonts.add(f);
  }
  await Promise.all(NAMES.map((n) => new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; ok(); };
    im.onerror = () => ko(new Error('Falta el dibujo ' + n));
    im.src = new URL(n + '.png', DIR).href;
  })));
  buildArcs();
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


// ---------- piezas ----------
// Hoja de Biblia: rectángulo con dos columnas de renglones (garabatos) y número de versículo. Devuelve dónde quedó la
// letrita de referencia (mark: renglón con la letrita roja).
function page(ctx, x, y, w, h, t, seed, prog = 1, { mark = 5, rows = 11, title = '' } = {}) {
  strokes(ctx, [[[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]], t, seed, clamp(prog * 2), { w: 6 });
  ln(ctx, [[x + w / 2, y + 30], [x + w / 2, y + h - 30]], t, seed + 1, { w: 3, prog: clamp(prog * 2 - 0.5) });
  if (title) txt(ctx, title, x + w / 2, y + 34, 30, t, seed + 2, { weight: 700, prog: clamp(prog * 2 - 0.6) });
  const top = y + (title ? 80 : 50), dy = (h - (title ? 110 : 80)) / rows;
  let m = null;
  for (let col = 0; col < 2; col++) for (let r = 0; r < rows; r++) {
    const x0 = x + 24 + col * (w / 2), x1 = x0 + w / 2 - 48 - (r % 4 === 3 ? w * 0.12 : 0), yy = top + r * dy;
    const pts = Array.from({ length: 9 }, (_, i) => [x0 + (x1 - x0) * i / 8, yy + Math.sin(i * 2.1 + r + col) * 2.5]);
    ln(ctx, pts, t, seed + 10 + r + col * 20, { w: 3.2, j: 1.4, prog: clamp(prog * 2 - 1 - (r + col * rows) * 0.02) });
    if (col === 0 && r === mark) m = [x1 + 14, yy - 10];
  }
  return m;
}
// Letrita roja (superíndice «a») con un círculo que late.
function letrita(ctx, p, t, seed, a = 1, size = 34) {
  if (!p || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  txt(ctx, '~a~', p[0], p[1], size, t, seed, { weight: 700 });
  const k = 1 + 0.12 * Math.sin(t * 7);
  ln(ctx, ring(p[0], p[1] + 2, size * 0.75 * k, size * 0.75 * k, 0, Math.PI * 2, 14), t, seed + 1, { col: RED, w: 4 });
  ctx.restore();
}
// Lupa a mano: aro, vidrio oscuro con el contenido ampliado (fn dibuja en coordenadas sin ampliar), mango.
function lupa(ctx, x, y, r, z, t, seed, fn) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = BG; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); fn(); ctx.restore();
  ln(ctx, ring(x, y, r, r, 0, Math.PI * 2, 28), t, seed, { w: 10 });
  ln(ctx, [[x + r * 0.72, y + r * 0.72], [x + r * 1.45, y + r * 1.45]], t, seed + 1, { w: 22 });
}
// Arco a mano entre dos puntos de la base (semicírculo hacia arriba).
function arc(ctx, xa, xb, y, t, seed, prog, o = {}) {
  const m = (xa + xb) / 2, rad = Math.abs(xb - xa) / 2, s = xa < xb ? 1 : -1;
  const pts = ring(m, y, rad, rad * 0.92, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : -Math.PI, 30);
  ln(ctx, pts, t, seed, { w: 6, ...o, prog });
}
// Gráfica: barritas de los capítulos + n capas de arcos (0–NL, con fracción), blancas o rojas (red 0–1).
function chart(ctx, t, n, { red = 0, bars = 1, labels = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = bars;
  ctx.drawImage(BARS, 0, BASE + 4, 1080, 200);
  ctx.restore();
  if (labels > 0) {
    ctx.save(); ctx.globalAlpha = labels;
    txt(ctx, 'Génesis', X0 + 40, BASE + 170, 32, t, 801, { weight: 700 });
    txt(ctx, 'Apocalipsis', X1 - 60, BASE + 170, 32, t, 802, { weight: 700 });
    ln(ctx, [[cx(MAT), BASE + 12], [cx(MAT), BASE + 120]], t, 803, { w: 3, dash: [8, 8] });
    txt(ctx, 'A. T.', (X0 + cx(MAT)) / 2, BASE + 105, 30, t, 804, { weight: 700 });
    txt(ctx, 'N. T.', (cx(MAT) + X1) / 2, BASE + 105, 30, t, 805, { weight: 700 });
    ctx.restore();
  }
  const b = boil(t);
  for (let l = 0; l < NL; l++) {
    const a = clamp(n - l); if (a <= 0) break;
    ctx.save(); ctx.globalAlpha = a;
    // hervor: cada capa se mueve medio píxel distinto en cada «boil»
    const dx = (hz(l * 3.1 + b) - 0.5) * 1.2, dy = (hz(l * 5.7 + b) - 0.5) * 1.2;
    ctx.drawImage(LAYERS[l], dx, LY0 + dy, 1080, LH);
    if (red > 0) { ctx.globalAlpha = a * clamp(red * NL - (NL - 1 - l) * 0.6); ctx.drawImage(RLAYERS[l], dx, LY0 + dy, 1080, LH); }
    ctx.restore();
  }
}
// Cordero a mano: cuerpo de nubecitas, cabeza, patas.
function lamb(ctx, x, y, s, t, seed, prog) {
  const bumps = [];
  for (let i = 0; i < 9; i++) { const a = Math.PI * 0.95 + (i / 8) * Math.PI * 1.1; bumps.push(ring(x + Math.cos(a) * 120 * s, y + Math.sin(a) * 70 * s, 34 * s, 30 * s, 0, Math.PI * 2, 10)); }
  const list = [
    ...bumps,
    ring(x, y + 30 * s, 125 * s, 50 * s, 0, Math.PI, 16),
    ring(x + 150 * s, y - 40 * s, 42 * s, 50 * s, 0, Math.PI * 2, 14),                 // cabeza
    [[x + 120 * s, y - 80 * s], [x + 100 * s, y - 50 * s], [x + 128 * s, y - 52 * s]],   // oreja
    [[x - 70 * s, y + 70 * s], [x - 70 * s, y + 160 * s]], [[x - 30 * s, y + 75 * s], [x - 30 * s, y + 160 * s]],
    [[x + 40 * s, y + 75 * s], [x + 40 * s, y + 160 * s]], [[x + 80 * s, y + 70 * s], [x + 80 * s, y + 160 * s]],
  ];
  strokes(ctx, list, t, seed, prog, { w: 6 });
  if (prog > 0.9) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 165 * s, y - 50 * s, 6 * s, 0, Math.PI * 2); ctx.fill(); }
}

// ---------- escenas ----------
const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local);
    const pg = () => page(ctx, 170, 360, 740, 760, t, 1, 1, { mark: 4, title: 'ÉXODO 12' });
    const m = pg();
    letrita(ctx, m, t, 5, 1);
    // la lupa llega desde abajo a la derecha y se queda sobre la letrita (ya se mueve en el cuadro 1)
    const e = easeOut(L / 0.7), lx = m[0] + 260 * (1 - e) + 8 * Math.sin(t * 2), ly = m[1] + 330 * (1 - e) + 6 * Math.sin(t * 2.6);
    lupa(ctx, lx, ly, 130, 2.2, t, 7, () => { pg(); letrita(ctx, m, t, 5, 1); });
    pic(ctx, '15-busto-otro-angulo-sorpresa', 230, 1300, 420, t, 3, { pop: L - 0.15 });
    txt(ctx, '¿PARA QUÉ SON', 540, 175, 80, t, 1, { outline: 0.25, maxW: 800 });
    txt(ctx, '*ESTAS LETRITAS?*', 540, 285, 96, t, 2, { outline: 0.25, maxW: 860 });
  },

  salto(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    const m1 = page(ctx, 60, 330, 440, 600, t, 20, local / 0.6, { mark: 3, rows: 8, title: 'Éxodo' });
    const pr = (local - c[1]) / 0.6;
    page(ctx, 580, 430, 440, 600, t, 40, pr, { mark: 5, rows: 8, title: 'Juan' });
    letrita(ctx, m1, t, 25, clamp(local / 0.3), 30);
    if (pr > 0) {
      const to = [700, 690];
      const pts = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [m1[0] + (to[0] - m1[0]) * u, m1[1] + (to[1] - m1[1]) * u - Math.sin(u * Math.PI) * 260]; });
      ln(ctx, pts, t, 60, { col: RED, w: 7, prog: pr * 1.2 });
      if (pr > 0.8) {
        ln(ctx, [[to[0] - 30, to[1] - 34], to, [to[0] - 40, to[1] + 10]], t, 61, { col: RED, w: 7 });
        ln(ctx, [[650, to[1] + 22], [960, to[1] + 22]], t, 62, { col: RED, w: 5, prog: (pr - 0.8) / 0.4 });
      }
    }
    txt(ctx, 'REFERENCIA', 540, 220, 92, t, 63, { prog: local / 0.5 });
    pic(ctx, '12-explicando', 840, 1300, 300, t, 5, { pop: local - 0.2 });
  },

  exodo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, 'ÉXODO 12:46', 540, 230, 104, t, 70, { prog: local / 0.5 });
    lamb(ctx, 470, 640, 1.25, t, 71, (local - 0.15) / 1.0);
    txt(ctx, '«ni quebraréis', 540, 950, 76, t, 72, { prog: (local - c[1]) / 0.5, weight: 700 });
    txt(ctx, '*hueso* suyo»', 540, 1050, 76, t, 73, { prog: (local - c[1] - 0.4) / 0.5, weight: 700 });
    if (local > c[1] + 0.9) ln(ctx, [[380, 1095], [600, 1088]], t, 74, { col: RED, w: 7, prog: (local - c[1] - 0.9) / 0.3 });
  },

  tiempo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), pr = (local - 0.05) / 0.9;
    ln(ctx, [[90, 700], [990, 700]], t, 80, { w: 7, prog: pr });
    ln(ctx, [[110, 670], [110, 730]], t, 81, { w: 7, prog: pr * 4 });
    txt(ctx, '≈ 1450 a. C.', 200, 790, 50, t, 82, { prog: local / 0.4, weight: 700 });
    txt(ctx, 'Éxodo', 200, 610, 56, t, 83, { prog: local / 0.4 });
    const head = 110 + 860 * easeOut(pr);
    lamb(ctx, 110, 470, 0.45, t, 84, 1);
    if (pr > 0.1) arc(ctx, 110, head, 650, t, 85, 1, { w: 5, dash: [16, 14] });
    txt(ctx, '*1,500 AÑOS*', 540, 380, 104, t, 86, { prog: (local - 0.5) / 0.6 });
    const pc = (local - c[1]) / 0.6;
    if (pc > 0) {
      ln(ctx, [[970, 670], [970, 730]], t, 87, { w: 7 });
      strokes(ctx, [[[900, 420], [900, 640]], [[850, 480], [950, 480]]], t, 88, pc, { col: RED, w: 14 });
      txt(ctx, '~30 d. C.~', 880, 790, 50, t, 89, { prog: pc, weight: 700 });
    }
    pic(ctx, '08-confundido-busto', 540, 1300, 380, t, 9, { pop: local - c[1] - 0.2 });
  },

  juan(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, 'JUAN 19:36', 540, 230, 104, t, 90, { prog: local / 0.5 });
    txt(ctx, '«para que se cumpliese', 540, 380, 64, t, 91, { prog: (local - c[1]) / 0.5, weight: 700 });
    txt(ctx, '*la Escritura*»', 540, 470, 76, t, 92, { prog: (local - c[1] - 0.4) / 0.5, weight: 700 });
    chart(ctx, t, 0, { bars: clamp(local / 0.4), labels: clamp((local - 0.2) / 0.4) });
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, (local - 0.3) / 1.0, { col: RED, w: 8 });
    txt(ctx, 'Éx 12', cx(EXO), BASE + 50, 38, t, 94, { weight: 700, prog: (local - 0.2) / 0.3 });
    txt(ctx, 'Jn 19', cx(JUAN), BASE + 50, 38, t, 95, { weight: 700, prog: (local - 1.1) / 0.3 });
  },

  arcos(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), end = (s.dur || 6) - 0.4;
    const n = NL * easeIn(clamp((local - c[1]) / Math.max(0.8, end - c[1])) ** 0.8);
    chart(ctx, t, n);
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, 1, { col: RED, w: 8 });
    const k = Math.round(63779 * clamp(n / NL));
    txt(ctx, `*${k.toLocaleString('en-US')}*`, 540, 230, 150, t, 100, { prog: (local - c[1]) / 0.3 });
    txt(ctx, 'referencias', 540, 350, 60, t, 101, { prog: (local - c[1] - 0.2) / 0.4, weight: 700 });
  },

  autores(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    // libro abierto al centro
    strokes(ctx, [
      [[340, 760], [540, 800], [740, 760], [740, 600], [540, 640], [340, 600], [340, 760]],
      [[540, 640], [540, 800]],
    ], t, 110, local / 0.5, { w: 7 });
    // 40 caritas alrededor (cada una con su ojo y boca), van apareciendo
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 - Math.PI / 2, R = 330 + (i % 2) * 40, x = 540 + Math.cos(a) * R * 1.25, y = 700 + Math.sin(a) * R;
      const p = clamp((local - 0.2 - i * 0.03) / 0.2); if (p <= 0) continue;
      ln(ctx, ring(x, y, 24 * back(p), 24 * back(p), 0, Math.PI * 2, 10), t, 120 + i, { w: 4 });
      if (p > 0.6) { ctx.fillStyle = INK; ctx.fillRect(x - 9, y - 6, 4, 5); ctx.fillRect(x + 5, y - 6, 4, 5); ln(ctx, [[x - 7, y + 9], [x + 7, y + 9]], t, 170 + i, { w: 3 }); }
    }
    txt(ctx, '*40 AUTORES*', 540, 150, 104, t, 111, { prog: local / 0.4 });
    txt(ctx, '1,500 años', 540, 680, 56, t, 112, { prog: (local - 0.9) / 0.4, weight: 700 });
    txt(ctx, 'hebreo · arameo · griego', 540, 1160, 56, t, 113, { prog: (local - 1.4) / 0.5, weight: 700 });
    if (local > c[1]) pic(ctx, 'extra-signos-pregunta', 540, 1290, 120, t, 13, { pop: local - c[1] });
  },

  jesus(ctx, { t, local }) {
    chart(ctx, t, NL, { red: clamp((local - 0.4) / 1.4) });
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, 1, { col: RED, w: 8 });
    txt(ctx, 'LUCAS 24:27', 540, 190, 96, t, 130, { prog: local / 0.5 });
    txt(ctx, '«…les declaraba en todas', 540, 300, 54, t, 131, { prog: (local - 0.4) / 0.5, weight: 700 });
    txt(ctx, 'las Escrituras lo que de ~él~ decían»', 540, 370, 54, t, 132, { prog: (local - 0.8) / 0.5, weight: 700 });
  },

  cierre(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '13-leyendo', 330, 1300, 640, t, 12, { pop: local });
    txt(ctx, 'SIGUE UNA', 760, 420, 78, t, 140, { prog: local / 0.4 });
    txt(ctx, 'LETRITA', 760, 520, 96, t, 141, { prog: (local - 0.2) / 0.4 });
    letrita(ctx, [760, 640], t, 142, clamp((local - 0.4) / 0.3), 60);
    txt(ctx, '¿A dónde', 760, 800, 70, t, 143, { prog: (local - c[1]) / 0.4, weight: 700 });
    txt(ctx, 'te llevó?', 760, 890, 70, t, 144, { prog: (local - c[1] - 0.3) / 0.4, weight: 700 });
  },
};

const FOCUS = { hook: [540, 820], salto: [540, 760], exodo: [540, 760], tiempo: [540, 760], juan: [540, 820],
  arcos: [540, 860], autores: [540, 720], jesus: [540, 820], cierre: [540, 860] };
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
