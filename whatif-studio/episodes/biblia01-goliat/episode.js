// Canal de la Biblia · Short 1: «¿Cuánto medía Goliat?»
// Estilo: fondo negro, línea blanca hecha a mano, acento rojo. Los personajes son los dibujos del dueño
// (biblia/dibujos/personaje/*.png, línea blanca con transparencia); Goliat, David, la honda, el brazo, la mano y el
// rollo se dibujan aquí con trazos temblorosos para que combinen con el lápiz.
// «Boil» (hervor de línea): cada 1/8 s todo se mueve un poco, como animación dibujada cuadro por cuadro.
import * as hq from '../../engine2d/hq.js';

const BG = '#0b0b0d', INK = '#f3f0e8', RED = '#e3393c';
const FONT = '"DejaVu Sans", Inter, sans-serif';
const DIR = new URL('../../biblia/dibujos/personaje/', import.meta.url);
const NAMES = ['01-neutral', '03-manos-en-la-cabeza', '04-asustado', '08-confundido-busto', '12-explicando',
  '13-leyendo', 'cara-sorpresa', 'extra-signos-pregunta'];
const IMG = {};
let FACE;   // cara de sorpresa con halo negro (para la versión exagerada)

export async function setup() {
  await Promise.all(NAMES.map((n) => new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; ok(); };
    im.onerror = () => ko(new Error('Falta el dibujo ' + n));
    im.src = new URL(n + '.png', DIR).href;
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
function ln(ctx, pts, t, seed, { w = 7, col = INK, prog = 1, close = false, j = 2.4, dash = null } = {}) {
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
  ctx.rotate(rot + (hz(seed + b * 7.7) - 0.5) * 0.012); ctx.scale(k, k);
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}

// Texto «a mano»: fuente gruesa, ligeramente torcida y con hervor; lo que va entre *asteriscos* sale en rojo.
// prog revela de izquierda a derecha (como si se escribiera).
function txt(ctx, str, x, y, size, t, seed, { col = INK, prog = 1, maxW = 960, align = 'center', weight = 900 } = {}) {
  if (prog <= 0) return;
  const segs = str.split('*').map((s, i) => ({ s, red: i % 2 === 1 })).filter((g) => g.s);
  ctx.save(); ctx.font = `${weight} ${size}px ${FONT}`;
  let W0 = segs.reduce((a, g) => a + ctx.measureText(g.s).width, 0);
  const k = W0 > maxW ? maxW / W0 : 1, b = boil(t);
  ctx.translate(x, y); ctx.rotate((hz(seed + b * 2.7) - 0.5) * 0.02); ctx.scale(k, k);
  const x0 = align === 'center' ? -W0 / 2 : align === 'right' ? -W0 : 0;
  ctx.beginPath(); ctx.rect(x0 - 20, -size, (W0 + 40) * clamp(prog), size * 2); ctx.clip();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let cx = x0;
  for (const g of segs) { ctx.fillStyle = g.red ? RED : col; ctx.fillText(g.s, cx, size * 0.04); cx += ctx.measureText(g.s).width; }
  ctx.restore();
}

// Subtítulo propio (blanco, palabras clave en rojo), debajo del dibujo y arriba de la zona que tapa YouTube.
function caption(ctx, s, local, t) {
  if (local < 0) return;
  let i = -1;
  for (let k = 0; k < s.cues.length; k++) if (local >= s.cueTimes[k][0]) i = k;
  if (i < 0) return;
  const age = local - s.cueTimes[i][0], text = s.cues[i];
  ctx.save(); ctx.font = `900 64px ${FONT}`;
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
  ctx.save(); ctx.translate(540, 1345); ctx.scale(k, k);
  lines.forEach((l, n) => txt(ctx, l, 0, (n - (lines.length - 1) / 2) * 78, 64, t, 500 + n));
  ctx.restore();
}

// ---------- Goliat (unidades: alto = 1, pie en 0, hacia arriba negativo) ----------
function goliath(ctx, x, footY, h, t, { prog = 1, fall = 0, seed = 40 } = {}) {
  const P = (u, v) => [u * h, v * h], L = (...a) => a.map(([u, v]) => P(u, v));
  const R = (cx, cy, r, a0, a1, n) => ring(cx * h, cy * h, r * h, r * h, a0, a1, n);
  const thin = { w: 5 };
  const scales = [];
  for (let r = 0; r < 5; r++) {
    const y = -0.72 + r * 0.05, hw = 0.15 - r * 0.004;
    for (let u = -hw + 0.02; u < hw - 0.01; u += 0.045) scales.push([R(u + 0.0225, y, 0.0225, 0, Math.PI, 6), thin]);
  }
  const list = [
    R(0, -0.865, 0.066, 0, Math.PI * 2, 24),                                   // cabeza
    R(0, -0.875, 0.078, Math.PI, Math.PI * 2, 14),                             // casco
    L([-0.09, -0.873], [0.09, -0.873]),
    L([0, -0.953], [0, -0.985]), L([-0.06, -0.975], [0, -1.0], [0.07, -0.978]), // cresta
    [L([-0.045, -0.866], [-0.012, -0.852]), thin], [L([0.045, -0.866], [0.012, -0.852]), thin], // cejas de enojo
    [R(-0.026, -0.84, 0.006, 0, Math.PI * 2, 6), thin], [R(0.026, -0.84, 0.006, 0, Math.PI * 2, 6), thin],
    L([-0.062, -0.84], [-0.045, -0.80], [-0.022, -0.818], [0, -0.775], [0.022, -0.818], [0.045, -0.80], [0.062, -0.84]), // barba
    L([-0.03, -0.77], [-0.16, -0.75], [-0.14, -0.47], [0.14, -0.47], [0.16, -0.75], [0.03, -0.77]),            // coraza
    ...scales,
    L([-0.14, -0.47], [-0.165, -0.355], [0.165, -0.355], [0.14, -0.47]),       // faldón
    ...[-0.1, -0.05, 0, 0.05, 0.1].map((u) => [L([u, -0.465], [u * 1.12, -0.36]), thin]),
    L([-0.105, -0.355], [-0.115, -0.025], [-0.16, 0], [-0.035, 0], [-0.04, -0.025], [-0.035, -0.355]),       // piernas
    L([0.105, -0.355], [0.115, -0.025], [0.16, 0], [0.035, 0], [0.04, -0.025], [0.035, -0.355]),
    [L([-0.11, -0.22], [-0.038, -0.22]), thin], [L([0.11, -0.22], [0.038, -0.22]), thin],                    // grebas
    L([-0.16, -0.75], [-0.225, -0.53], [-0.215, -0.44]), L([-0.14, -0.67], [-0.175, -0.53], [-0.165, -0.44]),  // brazo libre
    R(-0.19, -0.42, 0.03, 0, Math.PI * 2, 12),
    L([0.16, -0.75], [0.245, -0.63], [0.255, -0.56]), L([0.14, -0.67], [0.2, -0.61], [0.21, -0.56]),          // brazo de la lanza
    L([0.235, -1.13], [0.235, 0]),                                             // lanza
    [L([0.235, -1.22], [0.212, -1.13], [0.258, -1.13]), { close: true, col: RED }],
    R(0.233, -0.545, 0.033, 0, Math.PI * 2, 12),
  ];
  ctx.save(); ctx.translate(x, footY); ctx.rotate(fall * 1.48);
  strokes(ctx, list, t, seed, prog, { w: 7 });
  ctx.restore();
}

// Personaje de palitos para David, con la honda girando (ang) y la piedra en la bolsa (si stone).
function david(ctx, x, footY, h, t, { ang = 0, stone = true, released = false } = {}) {
  const P = (u, v) => [x + u * h, footY + v * h];
  ln(ctx, ring(x, footY - 0.86 * h, 0.1 * h, 0.1 * h, 0, Math.PI * 2, 18), t, 81);
  strokes(ctx, [
    [P(0, -0.76), P(0, -0.38)], [P(0, -0.38), P(-0.14, 0)], [P(0, -0.38), P(0.14, 0)],
    [P(0, -0.66), P(-0.18, -0.5), P(-0.2, -0.38)],
  ], t, 82);
  const hand = P(0.17, -0.98);
  ln(ctx, [P(0, -0.66), P(0.12, -0.82), hand], t, 86);
  if (released) { ln(ctx, [hand, [hand[0] + 0.3 * h, hand[1] + 0.05 * h]], t, 87, { w: 4 }); return; }
  const r = 0.32 * h, px = hand[0] + Math.cos(ang) * r, py = hand[1] + Math.sin(ang) * r * 0.35;
  ln(ctx, [hand, [px, py]], t, 88, { w: 4 });
  ln(ctx, ring(px, py, 14, 10, 0, Math.PI * 2, 10), t, 89, { w: 4 });
  if (stone) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill(); }
  ctx.save(); ctx.globalAlpha = 0.5; ln(ctx, ring(hand[0], hand[1], r, r * 0.35, ang - 1.4, ang - 0.25, 10), t, 90, { w: 3 }); ctx.restore();
}

// Corchete de medida con etiqueta (rojo).
function measure(ctx, a, b, label, t, seed, prog, { off = 0, size = 96, lx, ly } = {}) {
  ln(ctx, [a, b], t, seed, { col: RED, w: 6, prog });
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * 26, ny = dx / L * 26;
  if (prog > 0.05) ln(ctx, [[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]], t, seed + 1, { col: RED, w: 6 });
  if (prog > 0.98) ln(ctx, [[b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], t, seed + 2, { col: RED, w: 6 });
  txt(ctx, label, lx ?? (a[0] + b[0]) / 2, ly ?? (a[1] + b[1]) / 2 + off, size, t, seed + 3, { col: RED, prog: clamp((prog - 0.6) / 0.4) });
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
  txt(ctx, label, 300, y - 50, 60, t, 331, { col: RED, prog: clamp((prog - 0.5) / 0.5) });
}

function goal(ctx, t, prog) {
  const top = GY - 2.44 * PPM, xl = 820;
  const list = [[[xl, GY], [xl, top], [1100, top]], [[xl + 22, GY], [xl + 22, top + 22], [1100, top + 22]]];
  for (let k = 1; k < 7; k++) list.push([[[xl + 22 + k * 40, top + 22], [xl + 60 + k * 40, GY]], { w: 3, col: 'rgba(243,240,232,0.45)' }]);
  for (let k = 1; k < 10; k++) list.push([[[xl + 22, top + 22 + k * 72], [1100, top + 40 + k * 72]], { w: 3, col: 'rgba(243,240,232,0.45)' }]);
  strokes(ctx, list, t, 340, prog);
  txt(ctx, '2.44 m', 960, top - 40, 40, t, 360, { weight: 700, prog: clamp(prog * 2 - 1) });
}

// ---------- escenas ----------
const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local);
    goliath(ctx, 380, 1250, 760, t);
    pic(ctx, '03-manos-en-la-cabeza', 850, 1255, 560, t, 3, { pop: L - 0.3 });
    // Cara exagerada encima de la cabeza (1.7× el ancho de la cabeza).
    const k = L < 0.3 ? 0 : back((L - 0.3) / 0.3), im = IMG['03-manos-en-la-cabeza'];
    if (k > 0) {
      const bw = 560 * im.width / im.height, fx = 850 - bw / 2 + bw * 0.47, fy = 1255 - 560 + 560 * 0.205;
      const fw = bw * 0.26 * 1.7 * k, fh = fw * FACE.height / FACE.width;
      ctx.save(); ctx.fillStyle = BG; ctx.beginPath(); ctx.ellipse(fx, fy, fw * 0.4, fh * 0.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      pic(ctx, '', fx, fy + fh / 2, fh, t, 9, { img: FACE });
    }
    txt(ctx, '¿CUÁNTO MEDÍA', 540, 130, 92, t, 1);
    txt(ctx, '*GOLIAT?*', 540, 240, 118, t, 2);
    // Sacudida de piso al «pisar» Goliat (detrás de todo, líneas de polvo).
    const sh = clamp(1 - Math.abs(L - 0.35) / 0.25);
    if (sh > 0) for (let i = 0; i < 4; i++) ln(ctx, [[260 + i * 90, 1262], [230 + i * 90 - 30, 1290]], t, 20 + i, { w: 5, prog: sh });
  },

  verso(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '13-leyendo', 280, 1250, 500, t, 4, { pop: local });
    txt(ctx, '«…y tenía de altura', 540, 300, 62, t, 11, { prog: (local - 0.1) / 0.6 });
    txt(ctx, '*SEIS CODOS*', 540, 450, 132, t, 12, { prog: (local - c[1]) / 0.6 });
    txt(ctx, '*Y UN PALMO»*', 540, 590, 96, t, 13, { prog: (local - c[1] - 0.5) / 0.5 });
    txt(ctx, '1 Samuel 17:4 · RV 1909', 540, 720, 46, t, 14, { prog: (local - c[2]) / 0.5, weight: 700 });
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
    pic(ctx, '01-neutral', 255, GY + 6, 1.75 * PPM, t, 8, { pop: local - 0.1 });
    txt(ctx, '1.75 m', 255, GY - 1.75 * PPM - 40, 40, t, 61, { weight: 700, prog: (local - 0.4) / 0.3 });
    goliath(ctx, 590, GY, 2.92 * PPM, t, { prog: (local - 0.2) / 0.7 });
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
    pic(ctx, '08-confundido-busto', 540, 1240, 470, t, 9, { pop: local - 0.15 });
    pic(ctx, 'extra-signos-pregunta', 860, 900, 190, t, 10, { pop: local - c[1] });
  },

  dosmetros(ctx, { t, local }) {
    const g = 2.92 - 0.9 * easeOut((local - 0.5) / 0.9);
    tape(ctx, t, 1);
    goal(ctx, t, 1);
    pic(ctx, '01-neutral', 255, GY + 6, 1.75 * PPM, t, 8);
    txt(ctx, '1.75 m', 255, GY - 1.75 * PPM - 40, 40, t, 61, { weight: 700 });
    goliath(ctx, 590, GY, g * PPM, t);
    heightLine(ctx, g, `${g.toFixed(2)} m`, t, 1);
    txt(ctx, '4 × 45 + 22 = *202*', 540, 170, 92, t, 81, { prog: (local - 0.05) / 0.8 });
  },

  armadura(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, '5,000 siclos × 11.4 g', 540, 210, 74, t, 91, { prog: (local - 0.05) / 0.8 });
    txt(ctx, '= *57 kg*', 540, 340, 150, t, 92, { prog: (local - c[1]) / 0.5 });
    const d = local - c[2], land = easeIn(d / 0.35), sq = d > 0.35 ? 1 - 0.05 * Math.exp(-(d - 0.35) * 8) * Math.cos((d - 0.35) * 30) : 1;
    ctx.save(); ctx.translate(540, 1240); ctx.scale(1 / sq, sq); ctx.translate(-540, -1240);
    pic(ctx, '04-asustado', 540, 1240, 600, t, 11, { pop: local });
    ctx.restore();
    if (d > 0) {
      const y = -200 + (610 - -200) * land, im = IMG['01-neutral'], hh = 540, ww = hh * im.width / im.height;
      ctx.save(); ctx.translate(540, y); ctx.rotate(-Math.PI / 2 + (hz(boil(t)) - 0.5) * 0.01);
      ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh); ctx.restore();
    }
  },

  david(ctx, { t, local, s }) {
    const c1 = s.cueTimes[1][0], rel = c1 + 1.0, hit = rel + 0.6;
    const shake = clamp(1 - Math.abs(local - hit) / 0.25) * 10;
    ctx.save(); ctx.translate((hz(boil(t * 3)) - 0.5) * shake, (hz(boil(t * 3) + 5) - 0.5) * shake);
    ln(ctx, [[40, GY], [1040, GY]], t, 400);
    const fall = easeIn((local - hit - 0.12) / 0.7);
    goliath(ctx, 760, GY, 2.02 * PPM, t, { fall });
    const ang = local * 16;
    david(ctx, 240, GY, 380, t, { ang, stone: local < rel, released: local >= rel });
    if (local >= rel && local < hit) {
      const u = (local - rel) / (hit - rel), x0 = 240 + 0.17 * 380, y0 = GY - 0.98 * 380 - 40, x1 = 760, y1 = GY - 0.84 * 2.02 * PPM;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 120, 11, 0, Math.PI * 2); ctx.fill();
    }
    if (local >= hit && local < hit + 0.4) {
      const x1 = 760, y1 = GY - 0.84 * 2.02 * PPM, a = 1 - (local - hit) / 0.4;
      for (let i = 0; i < 8; i++) { const r = (i / 8) * Math.PI * 2; ln(ctx, [[x1 + Math.cos(r) * 30, y1 + Math.sin(r) * 30], [x1 + Math.cos(r) * (60 + 40 * (1 - a)), y1 + Math.sin(r) * (60 + 40 * (1 - a))]], t, 410 + i, { col: RED, w: 6 }); }
    }
    if (fall >= 1) for (let i = 0; i < 5; i++) ln(ctx, [[700 + i * 80, GY - 8], [680 + i * 80, GY - 40 - (i % 2) * 20]], t, 420 + i, { w: 5 });
    ctx.restore();
    txt(ctx, '1 Samuel 17:49', 540, 220, 50, t, 430, { prog: (local - c1) / 0.5, weight: 700 });
  },

  cierre(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '12-explicando', 320, 1240, 640, t, 12, { pop: local });
    pic(ctx, 'extra-signos-pregunta', 430, 560, 170, t, 13, { pop: local - 0.2 });
    txt(ctx, '2 m', 790, 470, 170, t, 101, { prog: (local - c[1]) / 0.4 });
    txt(ctx, 'o', 790, 610, 80, t, 102, { prog: (local - c[1] - 0.3) / 0.3 });
    txt(ctx, '*3 m*', 790, 750, 170, t, 103, { prog: (local - c[1] - 0.5) / 0.4 });
  },
};

export function draw(ctx, C, { t, scene: s, local }) {
  const { W, H } = C;
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  SCENES[s.id]?.(ctx, { ...C, t, local, s });
  caption(ctx, s, local, t);
  hq.finish(ctx, W, H, { paper: 0.035, vig: 0.4 });
  return { subtitle: null };
}
