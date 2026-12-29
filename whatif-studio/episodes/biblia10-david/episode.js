// Canal Biblia a Lápiz · Historia larga: David y Goliat (1 Samuel 16–17), horizontal (1920×1080 lógicos).
// Mismo formato que Jonás y la Navidad: relato tranquilo sin gancho, una imagen por frase, versículo arriba a la derecha
// (s.refs) y capítulo arriba a la izquierda. El dueño hace de narrador (siluetas teñidas de verde).
// Colores: David amarillo, Saúl morado (rey), Samuel gris claro, Eliab turquesa, Isaí lila, filisteos y Goliat bronce.
// Rojo solo para Jesús y para marcar; oro para corona, aceite, sol y fuego. Dios no se dibuja (luz desde arriba).
// Fiel al texto y sin sangre: la piedra en la frente y el gigante cae; después David solo levanta la espada (17:51).
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, GOLD, MARK, HAND, cargar, tinta, clamp, easeOut, easeIn, easeIO, back, hz, lerp, ln, ring, strokes, pic, txt, caption,
  hatch, fillPoly, flecha, sol, biblia, cordero, rollo } from '../../biblia/lapiz.js';
import { persona, burro, oveja, perro, pajaros, cerros, nubeSuave, trono, suelo } from '../../biblia/gente.js';
import { corona } from '../../biblia/piezas.js';
// Piezas de luz y de Belén que ya tiene la historia de la Navidad.
import { brillo, rayos, estrellas, belen, luna, pesebreNino } from '../biblia09-navidad/episode.js';

const NAMES = ['01-neutral', '02-de-pie', '09-pensando', '11-senalando-arriba', '12-explicando', '13-leyendo', '14-orando',
  '15-busto-otro-angulo-sorpresa', '16-festejando', '21-busto-frente', 'extra-signos-pregunta', 'jesus-brazos-abiertos'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }

const W = 1920, CY = 944, TAU = Math.PI * 2;
const cueIdx = (s, local) => { let i = 0; for (let k = 0; k < s.cueTimes.length; k++) if (local >= s.cueTimes[k][0]) i = k; return i; };
const since = (s, local, k) => local - (s.cueTimes[k] ? s.cueTimes[k][0] : 1e9);
const cueLen = (s, k) => s.cueTimes[k][1] - s.cueTimes[k][0];

const NARR = '#8fd694', DAVID = '#ffe066', SAUL = '#c9a0ff', SAMUEL = '#e8d5a8', ELIAB = '#7fe0d0', ISAI = '#d9c9ff';
const BRONCE = '#e0a45c', FIL = '#d9965a', HIERRO = '#c9ced6';
const ISR = ['#b5e06b', '#7fe0d0', '#f2c46d', '#c9a7ff', '#ffb36b', '#ff9ec7', '#e8d5a8'];
const N = (ctx, name, x, foot, h, t, seed, pop = 9, o = {}) => pic(ctx, name, x, foot + Math.sin(t * 1.3 + seed) * 3, h, t, seed,
  { pop, tinte: name.startsWith('extra') ? null : name.startsWith('jesus') ? RED : NARR, ...o });
// Letrero a mano que aparece k segundos después de empezar la frase.
const rotulo = (ctx, str, x, y, size, t, seed, k, o = {}) => txt(ctx, str, x, y, size, t, seed, { prog: clamp((k - (o.d ?? 0.15)) / 0.55), outline: 0.28, ...o });

// ---------------------------------------------------------------- piezas
function corazon(ctx, x, y, r, t, seed, { col = INK, prog = 1, fill = false } = {}) {
  if (prog <= 0) return [];
  const pts = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return [x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  if (prog >= 1) fillPoly(ctx, pts, fill ? col : BG, fill ? 0.35 : 1);
  ln(ctx, pts, t, seed, { w: Math.max(4, r * 0.08), col, close: true, prog, sk: 0.5 });
  if (prog >= 1) hatch(ctx, pts, t, seed + 1, { gap: 10, a: 0.3, col });
  return pts;
}
function pensamiento(ctx, x, y, rx, ry, de, t, seed, a, fn) {
  if (a <= 0) return;
  const pts = Array.from({ length: 64 }, (_, i) => { const an = i / 64 * TAU, b = 1 + 0.07 * Math.abs(Math.sin(an * 6)); return [x + Math.cos(an) * rx * b, y + Math.sin(an) * ry * b]; });
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, r = 12 + i * 8; const c = ring(lerp(de[0], x - rx * 0.6, u), lerp(de[1], y + ry * 0.7, u), r, r, 0, TAU, 12); fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 3 }); }
  fillPoly(ctx, pts); ln(ctx, pts, t, seed + 5, { w: 4, close: true });
  ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip(); fn(); ctx.restore();
  ctx.restore();
}
// Ondas de un grito (arcos que salen de la boca hacia dir).
function grito(ctx, x, y, dir, t, seed, a = 1, s = 1, col = INK) {
  if (a <= 0) return;
  for (let i = 0; i < 4; i++) {
    const z = (t * 1.4 + i / 4) % 1, r = (30 + z * 230) * s;
    ln(ctx, ring(x, y, r, r * 1.15, dir > 0 ? -0.6 : Math.PI - 0.6, dir > 0 ? 0.6 : Math.PI + 0.6, 10), t, seed + i, { w: 5 * s, col, alpha: a * (1 - z) });
  }
}
// Temblor de miedo (rayitas a los lados de alguien).
function tiembla(ctx, x, y, h, t, seed, col = INK) {
  for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) {
    const yy = y - h * (0.55 + i * 0.12), xx = x + sg * h * (0.24 + i * 0.02) + Math.sin(t * 30 + i) * 3;
    ln(ctx, [[xx, yy], [xx + sg * h * 0.05, yy - h * 0.02]], t, seed + i * 2 + (sg > 0 ? 1 : 0), { w: 3, col, alpha: 0.8 });
  }
}

// Goliat (adaptado del Short 1): coraza de escamas, casco con carrilleras, grebas, lanza «como rodillo de telar» y escudo.
// Contorno de bronce; la punta de la lanza, de hierro. face: 'enojado' | 'risa' | 'grito' | 'ko'. fall: 0 parado → 1 de cara al suelo.
function goliat(ctx, x, footY, h, t, seed, { prog = 1, fall = 0, face = 'enojado', lance = true, shadow = true, a = 1, paso = 0 } = {}) {
  if (a <= 0) return;
  const prev = tinta(BRONCE);
  const P = (u, v) => [u * h, v * h], L = (...q) => q.map(([u, v]) => P(u, v));
  const R = (cx, cy, rx, a0 = 0, a1 = TAU, n = 16, ry = rx) => ring(cx * h, cy * h, rx * h, ry * h, a0, a1, n);
  const Wd = Math.max(5, h * 0.009), thin = { w: Math.max(3.5, Wd * 0.6) }, fine = { w: Math.max(3, Wd * 0.45) };
  const scales = [];
  for (let r = 0; r < 6; r++) {
    const y = -0.73 + r * 0.045, hw = 0.185 - r * 0.008;
    for (let u = -hw + 0.02; u < hw - 0.01; u += 0.042) scales.push([R(u + 0.021, y, 0.021, 0, Math.PI, 6), thin]);
  }
  const step = paso ? Math.sin(t * paso * Math.PI) * 0.05 : 0;
  const brows = face === 'ko' ? [] : [[L([-0.055, -0.878], [-0.01, -0.852]), { w: Wd * 1.3 }], [L([0.055, -0.878], [0.01, -0.852]), { w: Wd * 1.3 }]];
  const eyes = face === 'ko'
    ? [-0.029, 0.029].flatMap((u) => [[L([u - 0.014, -0.862], [u + 0.014, -0.836]), fine], [L([u - 0.014, -0.836], [u + 0.014, -0.862]), fine]])
    : [-0.027, 0.027].map((u) => [R(u, -0.843, 0.01, 0, TAU, 8), { fill: INK, col: INK, w: 3 }]);
  const mouth = face === 'grito' ? [[R(0, -0.818, 0.022, 0, TAU, 12, 0.02 + 0.006 * Math.sin(t * 9)), { ...fine, fill: BG }]]
    : face === 'risa' ? [[R(0, -0.826, 0.026, 0.1, Math.PI - 0.1, 10, 0.02 + 0.008 * Math.abs(Math.sin(t * 8))), { ...fine, fill: BG, close: true }]]
      : face === 'ko' ? [[L([-0.022, -0.821], [-0.01, -0.828], [0.002, -0.819], [0.013, -0.829], [0.024, -0.822]), fine]]
        : [[L([-0.02, -0.82], [0, -0.827], [0.02, -0.82]), fine]];
  const spear = lance ? [L([0.255, -1.12], [0.255, 0]), L([0.287, -1.12], [0.287, 0]),
    [L([0.271, -1.27], [0.232, -1.12], [0.31, -1.12]), { close: true, col: HIERRO, fill: BG }]] : [];
  const af = Math.abs(fall), SX = -0.235 + 0.17 * af;
  const list = [
    L([-0.13 - step, -0.36], [-0.14 - step, -0.03], [-0.2 - step, 0], [-0.03 - step, 0], [-0.035 - step, -0.03], [-0.03, -0.36]),
    L([0.13 + step, -0.36], [0.14 + step, -0.03], [0.2 + step, 0], [0.03 + step, 0], [0.035 + step, -0.03], [0.03, -0.36]),
    [L([-0.14, -0.25], [-0.032, -0.25]), thin], [L([-0.14, -0.08], [-0.034, -0.08]), thin],
    [L([0.14, -0.25], [0.032, -0.25]), thin], [L([0.14, -0.08], [0.034, -0.08]), thin],
    L([-0.17, -0.47], [-0.2, -0.35], [0.2, -0.35], [0.17, -0.47]),
    ...[-0.13, -0.065, 0, 0.065, 0.13].map((u) => [L([u, -0.465], [u * 1.15, -0.355]), thin]),
    L([-0.04, -0.775], [-0.21, -0.75], [-0.17, -0.47], [0.17, -0.47], [0.21, -0.75], [0.04, -0.775]),
    ...scales,
    R(-0.215, -0.735, 0.065, Math.PI * 0.95, Math.PI * 2.05, 10, 0.045), R(0.215, -0.735, 0.065, Math.PI * 0.95, Math.PI * 2.05, 10, 0.045),
    L([0.275, -0.73], [0.305, -0.62], [0.31, -0.55]), L([0.2, -0.68], [0.235, -0.6], [0.245, -0.55]),
    [L([0.24, -0.61], [0.305, -0.61]), thin],
    L([-0.035, -0.8], [-0.04, -0.775]), L([0.035, -0.8], [0.04, -0.775]),
    [R(0, -0.86, 0.07, 0, TAU, 24), { fill: BG }],
    L([-0.07, -0.85], [-0.05, -0.795], [-0.025, -0.815], [0, -0.76], [0.025, -0.815], [0.05, -0.795], [0.07, -0.85]),
    ...brows, ...eyes, ...mouth,
    R(0, -0.875, 0.084, Math.PI, TAU, 14), L([-0.097, -0.872], [0.097, -0.872]),
    L([-0.084, -0.872], [-0.08, -0.818], [-0.058, -0.812]), L([0.084, -0.872], [0.08, -0.818], [0.058, -0.812]),
    [L([0, -0.872], [0, -0.832]), thin],
    L([0, -0.959], [0, -0.99]), L([-0.08, -0.978], [0, -1.0], [0.09, -0.98]),
    ...spear,
    [R(0.275, -0.53, 0.042, 0, TAU, 12), { fill: BG }],
    L([-0.275, -0.73], [-0.3, -0.68]),
    [R(SX, -0.56, 0.15, 0, TAU, 26), { fill: BG, w: Wd * 1.1 }], [R(SX, -0.56, 0.117, 0, TAU, 22), thin], [R(SX, -0.56, 0.032, 0, TAU, 10), { fill: BRONCE }],
  ];
  ctx.save(); ctx.globalAlpha *= clamp(a);
  if (shadow && prog > 0) {
    ctx.save(); ctx.globalAlpha *= 0.4 * clamp(prog * 2);
    for (let u = -0.34; u <= 0.34; u += 0.045) ln(ctx, [[x + u * h, footY + 8], [x + u * h - 22, footY + 30]], t, 600 + u * 50, { w: 3, col: INK });
    ctx.restore();
  }
  ctx.translate(x, footY - 0.2 * h * af); ctx.rotate(fall * 1.48);
  // relleno del cuerpo para que tape lo de atrás
  fillPoly(ctx, L([-0.21, -0.75], [0.21, -0.75], [0.2, -0.35], [0.14, -0.36], [0.2, 0], [-0.2, 0], [-0.14, -0.36], [-0.2, -0.35]));
  strokes(ctx, list, t, seed, prog, { w: Wd });
  ctx.restore(); tinta(prev);
}
// Honda girando sobre la mano. ang = ángulo de la bolsita; suelta = ya soltó una punta (cuerda colgando).
function honda(ctx, hand, ang, r, t, seed, { piedra = true, suelta = false, col = DAVID, estela = true } = {}) {
  const sq = 0.42, pos = (q) => [hand[0] + Math.cos(q) * r, hand[1] + Math.sin(q) * r * sq];
  if (suelta) { ln(ctx, [hand, [hand[0] + r * 0.5, hand[1] + r * 0.3], [hand[0] + r * 0.62, hand[1] + r * 0.62]], t, seed, { w: 3.5, col }); return null; }
  if (estela) for (let g = 1; g <= 3; g++) {
    ctx.save(); ctx.globalAlpha *= 0.5 - g * 0.13;
    ln(ctx, ring(hand[0], hand[1], r, r * sq, ang - 0.55 * g - 0.1, ang - 0.55 * (g - 1) - 0.12, 8), t, seed + g, { w: 5, col: INK });
    ctx.restore();
  }
  const [px, py] = pos(ang);
  ln(ctx, [hand, [px - 8, py]], t, seed + 5, { w: 3.5, col }); ln(ctx, [hand, [px + 8, py]], t, seed + 6, { w: 3.5, col });
  ln(ctx, ring(px, py, 17, 11, 0, TAU, 10), t, seed + 7, { w: 4, fill: BG, col });
  if (piedra) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(px, py - 2, 8, 0, TAU); ctx.fill(); }
  return [px, py];
}
// Piedra lisa del arroyo.
function piedra(ctx, x, y, r, t, seed, { a = 1, col = INK, num = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const p = ring(x, y, r, r * 0.72, 0, TAU, 16).map(([px, py], i) => [px + (hz(seed + i) - 0.5) * r * 0.12, py]);
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(3, r * 0.12), close: true, col, sk: 0.4 });
  hatch(ctx, p, t, seed + 1, { gap: Math.max(5, r * 0.22), a: 0.3, col, w: 1.4 });
  ln(ctx, ring(x - r * 0.3, y - r * 0.25, r * 0.28, r * 0.16, Math.PI * 1.1, Math.PI * 1.7, 5), t, seed + 2, { w: 2.5, col, alpha: 0.8 });
  ctx.restore();
  if (num) rotulo(ctx, String(num), x, y - r * 1.5, r * 0.9, t, seed + 3, 9);
}
// León y oso (de perfil, hacia dir). boca: 0 cerrada → 1 abierta. lleva: una oveja en la boca.
function leon(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, boca = 0, col = '#f2c46d', a = 1 } = {}) {
  if (a <= 0) return;
  const prev = tinta(col); ctx.save(); ctx.globalAlpha *= clamp(a);
  ctx.translate(x, footY); ctx.scale(dir, 1);
  const ph = t * paso * Math.PI, lw = Math.max(3, s * 0.02);
  for (const [lx, o] of [[-0.42, 0], [-0.3, Math.PI], [0.28, Math.PI * 0.5], [0.4, Math.PI * 1.5]]) {
    const sw = paso ? Math.sin(ph + o) * 0.12 : 0;
    ln(ctx, [[lx * s, -0.42 * s], [(lx + sw) * s, -0.03 * s], [(lx + sw + 0.07) * s, 0]], t, seed + lx * 10, { w: lw * 1.6 });
  }
  const body = ring(0, -0.5 * s, 0.52 * s, 0.2 * s, 0, TAU, 22);
  fillPoly(ctx, body); ln(ctx, body, t, seed, { w: lw, close: true, sk: 0.4 }); hatch(ctx, body, t, seed + 1, { gap: 10, a: 0.22 });
  ln(ctx, [[-0.5 * s, -0.55 * s], [-0.75 * s, -0.62 * s + Math.sin(t * 3) * 8], [-0.86 * s, -0.5 * s]], t, seed + 2, { w: lw });
  fillPoly(ctx, ring(-0.88 * s, -0.49 * s, 0.05 * s, 0.05 * s, 0, TAU, 8), col, 0.9);
  const mane = Array.from({ length: 26 }, (_, i) => { const q = i / 26 * TAU, rr = (i % 2 ? 0.24 : 0.3) * s; return [0.56 * s + Math.cos(q) * rr, -0.7 * s + Math.sin(q) * rr]; });
  fillPoly(ctx, mane); ln(ctx, mane, t, seed + 3, { w: lw, close: true }); hatch(ctx, mane, t, seed + 4, { gap: 8, a: 0.35, cross: true });
  const head = [[0.5 * s, -0.86 * s], [0.74 * s, -0.84 * s], [0.84 * s, -0.7 * s - boca * 0.03 * s], [0.84 * s, -0.66 * s], [0.66 * s, -0.6 * s], [0.5 * s, -0.62 * s]];
  fillPoly(ctx, head); ln(ctx, head, t, seed + 5, { w: lw, close: true });
  if (boca > 0) { const m = [[0.84 * s, -0.66 * s], [0.66 * s, -0.63 * s], [0.84 * s, -0.66 * s + boca * 0.14 * s]]; fillPoly(ctx, m); ln(ctx, m, t, seed + 6, { w: lw * 0.8, close: true }); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0.69 * s, -0.77 * s, Math.max(2.5, s * 0.022), 0, TAU); ctx.fill();
  ln(ctx, ring(0.56 * s, -0.86 * s, 0.05 * s, 0.05 * s, Math.PI, TAU, 6), t, seed + 7, { w: lw * 0.8 });
  ctx.restore(); tinta(prev);
}
function oso(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, boca = 0, col = '#c9a27a', a = 1 } = {}) {
  if (a <= 0) return;
  const prev = tinta(col); ctx.save(); ctx.globalAlpha *= clamp(a);
  ctx.translate(x, footY); ctx.scale(dir, 1);
  const ph = t * paso * Math.PI, lw = Math.max(3, s * 0.02);
  for (const [lx, o] of [[-0.4, 0], [-0.26, Math.PI], [0.26, Math.PI * 0.5], [0.4, Math.PI * 1.5]]) {
    const sw = paso ? Math.sin(ph + o) * 0.1 : 0;
    const leg = [[(lx - 0.07) * s, -0.4 * s], [(lx - 0.07 + sw) * s, 0], [(lx + 0.09 + sw) * s, 0], [(lx + 0.07) * s, -0.4 * s]];
    fillPoly(ctx, leg); ln(ctx, leg, t, seed + lx * 10, { w: lw });
  }
  const body = [[-0.55 * s, -0.42 * s], [-0.5 * s, -0.78 * s], [-0.1 * s, -0.86 * s], [0.38 * s, -0.78 * s], [0.5 * s, -0.5 * s], [0.42 * s, -0.36 * s], [-0.45 * s, -0.34 * s]];
  fillPoly(ctx, body); ln(ctx, body, t, seed, { w: lw, close: true, sk: 0.4 }); hatch(ctx, body, t, seed + 1, { gap: 8, a: 0.35, cross: true });
  const head = [[0.36 * s, -0.8 * s], [0.6 * s, -0.84 * s], [0.78 * s, -0.7 * s], [0.84 * s, -0.66 * s], [0.76 * s, -0.58 * s - boca * 0.08 * s], [0.5 * s, -0.56 * s]];
  fillPoly(ctx, head); ln(ctx, head, t, seed + 2, { w: lw, close: true });
  for (const ex of [0.44, 0.56]) { const e = ring(ex * s, -0.86 * s, 0.05 * s, 0.05 * s, 0, TAU, 8); fillPoly(ctx, e); ln(ctx, e, t, seed + ex * 10, { w: lw * 0.8 }); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0.64 * s, -0.74 * s, Math.max(2.5, s * 0.022), 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0.84 * s, -0.67 * s, Math.max(3, s * 0.03), 0, TAU); ctx.fill();
  ctx.restore(); tinta(prev);
}
// Guerreros: filisteo (penacho de plumas, escudo redondo y lanza, como en los relieves egipcios) e israelita (lanza y escudo chico).
function guerrero(ctx, x, foot, h, t, seed, o = {}) {
  const fil = o.fil ?? false, col = o.col ?? (fil ? FIL : ISR[Math.floor(hz(seed * 3.3) * ISR.length)]), dir = o.dir ?? 1;
  const r = persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', cara: o.cara ?? 'serio', brazos: o.brazos ?? 'carga', col, ...o });
  if (!r.cabeza) return r;
  const prev = tinta(col), [hx, hy] = r.cabeza, rr = h * 0.082;
  ctx.save(); ctx.globalAlpha *= clamp((o.prog ?? 1) / 0.25) * (o.alpha ?? 1);
  if (fil) {   // penacho: banda y plumas parado
    ln(ctx, [[hx - rr * 1.02, hy - rr * 0.35], [hx + rr * 1.02, hy - rr * 0.35]], t, seed + 80, { w: Math.max(3, h * 0.012) });
    for (let i = -4; i <= 4; i++) ln(ctx, [[hx + i * rr * 0.24, hy - rr * 0.4], [hx + i * rr * 0.3, hy - rr * 1.55 + Math.abs(i) * rr * 0.08]], t, seed + 81 + i, { w: Math.max(2, h * 0.007) });
  }
  if (o.lanza !== false && o.brazos !== 'arriba' && o.brazos !== 'cabeza') {
    const hand = r.manoAdelante, tip = [hand[0] + dir * h * 0.02, hand[1] - h * 0.62];
    ln(ctx, [[hand[0], hand[1] + h * 0.14], tip], t, seed + 92, { w: Math.max(2.5, h * 0.01) });
    ln(ctx, [[tip[0] - h * 0.022, tip[1] + h * 0.06], tip, [tip[0] + h * 0.022, tip[1] + h * 0.06]], t, seed + 93, { w: Math.max(2.5, h * 0.009), col: fil ? HIERRO : col });
  }
  if (o.escudo !== false) {
    const sx = x - dir * h * 0.1, sy = foot - h * 0.5, sr = h * (fil ? 0.13 : 0.1);
    const sh = ring(sx, sy, sr, sr, 0, TAU, 18);
    fillPoly(ctx, sh); ln(ctx, sh, t, seed + 94, { w: Math.max(2.5, h * 0.01), close: true });
    ln(ctx, ring(sx, sy, sr * 0.3, sr * 0.3, 0, TAU, 8), t, seed + 95, { w: 2 });
  }
  ctx.restore(); tinta(prev);
  return r;
}
// Tienda de campaña.
function tienda(ctx, x, footY, w, h, t, seed, { col = INK, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const p = [[x - w / 2, footY], [x, footY - h], [x + w / 2, footY]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(2.5, w * 0.02), col, close: true, sk: 0.4 });
  hatch(ctx, p, t, seed + 1, { gap: Math.max(6, w * 0.06), a: 0.25, col, w: 1.3 });
  const d = [[x - w * 0.1, footY], [x, footY - h * 0.55], [x + w * 0.1, footY]];
  fillPoly(ctx, d, '#000', 0.9); ln(ctx, d, t, seed + 2, { w: Math.max(2, w * 0.014), col });
  ln(ctx, [[x, footY - h], [x, footY - h * 1.12]], t, seed + 3, { w: Math.max(2, w * 0.014), col });
  ctx.restore();
}
function campamento(ctx, x, footY, n, s, t, seed, col) {
  for (let i = 0; i < n; i++) tienda(ctx, x + (i - (n - 1) / 2) * 120 * s + (hz(seed + i) - 0.5) * 30 * s, footY - (i % 2) * 22 * s, 110 * s, 90 * s, t, seed + i * 7, { col });
}
// Cuerno con aceite (para ungir): rot = inclinación; gotas doradas si vierte.
function cuerno(ctx, x, y, s, rot, t, seed, { vierte = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const p = [[-0.5 * s, -0.12 * s], [0.0, -0.18 * s], [0.4 * s, -0.12 * s], [0.6 * s, 0.02 * s], [0.55 * s, 0.1 * s], [0.38 * s, 0.02 * s], [0, 0.04 * s], [-0.5 * s, 0.1 * s]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(3, s * 0.03), close: true, col: GOLD }); hatch(ctx, p, t, seed + 1, { gap: 8, a: 0.35, col: GOLD });
  ctx.restore();
  if (vierte > 0) {
    const ox = x - Math.cos(rot) * 0.5 * s, oy = y - Math.sin(rot) * 0.5 * s;
    for (let i = 0; i < 5; i++) {
      const z = (t * 1.6 + i / 5) % 1;
      ctx.save(); ctx.globalAlpha *= vierte * (1 - z * 0.6); ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.ellipse(ox, oy + z * s * 1.3, 5, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}
// Armadura de Saúl: casco, coraza y espada (bronce).
function casco(ctx, x, y, s, t, seed, { col = BRONCE, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const p = [...ring(0, 0, s * 0.5, s * 0.46, Math.PI, TAU, 16), [s * 0.5, s * 0.12], [s * 0.36, s * 0.12], [s * 0.34, s * 0.02], [-s * 0.34, s * 0.02], [-s * 0.36, s * 0.12], [-s * 0.5, s * 0.12]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(3, s * 0.04), close: true, col }); hatch(ctx, p, t, seed + 1, { gap: 8, a: 0.3, col });
  ln(ctx, [[0, -s * 0.46], [0, -s * 0.62]], t, seed + 2, { w: Math.max(3, s * 0.05), col });
  ctx.restore();
}
function coraza(ctx, x, y, w, h, t, seed, { col = BRONCE, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const p = [[-w * 0.5, 0], [-w * 0.2, -h * 0.06], [w * 0.2, -h * 0.06], [w * 0.5, 0], [w * 0.42, h], [-w * 0.42, h]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(3, w * 0.025), close: true, col });
  for (let r = 1; r < 6; r++) ln(ctx, [[-w * 0.46 + r * 0.008 * w, h * r / 6], [w * 0.46 - r * 0.008 * w, h * r / 6]], t, seed + r, { w: 2, col, alpha: 0.7 });
  ctx.restore();
}
function espada(ctx, x, y, L, rot, t, seed, { col = HIERRO, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  const b = [[0, -L * 0.05], [L * 0.85, -L * 0.035], [L, 0], [L * 0.85, L * 0.035], [0, L * 0.05]];
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: Math.max(3, L * 0.018), close: true, col });
  ln(ctx, [[L * 0.05, 0], [L * 0.8, 0]], t, seed + 1, { w: 1.5, col, alpha: 0.7 });
  ln(ctx, [[0, -L * 0.13], [0, L * 0.13]], t, seed + 2, { w: Math.max(4, L * 0.03), col: BRONCE });
  ln(ctx, [[0, 0], [-L * 0.2, 0]], t, seed + 3, { w: Math.max(5, L * 0.04), col: BRONCE });
  ctx.restore();
}
// Comida para los hermanos: pan, queso y grano tostado.
function pan(ctx, x, y, s, t, seed) {
  const p = ring(x, y, s, s * 0.55, 0, TAU, 16); fillPoly(ctx, p); ln(ctx, p, t, seed, { w: 3.5, col: GOLD, close: true });
  for (let i = -1; i <= 1; i++) ln(ctx, [[x + i * s * 0.4 - s * 0.12, y - s * 0.28], [x + i * s * 0.4 + s * 0.12, y + s * 0.2]], t, seed + 2 + i, { w: 2.5, col: GOLD });
}
function queso(ctx, x, y, s, t, seed) {
  const top = ring(x, y - s * 0.3, s, s * 0.35, 0, TAU, 16);
  fillPoly(ctx, [[x - s, y - s * 0.3], [x - s, y + s * 0.2], [x + s, y + s * 0.2], [x + s, y - s * 0.3]]);
  fillPoly(ctx, ring(x, y + s * 0.2, s, s * 0.35, 0, Math.PI, 12));
  ln(ctx, [[x - s, y - s * 0.3], [x - s, y + s * 0.2]], t, seed, { w: 3.5 }); ln(ctx, [[x + s, y - s * 0.3], [x + s, y + s * 0.2]], t, seed + 1, { w: 3.5 });
  ln(ctx, ring(x, y + s * 0.2, s, s * 0.35, 0, Math.PI, 12), t, seed + 2, { w: 3.5 });
  fillPoly(ctx, top); ln(ctx, top, t, seed + 3, { w: 3.5, close: true });
}
function grano(ctx, x, y, s, t, seed) {
  const b = [[x - s, y - s * 0.3], ...ring(x, y - s * 0.3, s, s * 0.9, 0, Math.PI, 14).slice(1, -1), [x + s, y - s * 0.3]];
  for (let i = 0; i < 18; i++) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.ellipse(x + (hz(seed + i) - 0.5) * s * 1.6, y - s * 0.32 - hz(seed + i * 3) * s * 0.4, 6, 4, hz(i) * 3, 0, TAU); ctx.fill(); }
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: 3.5, close: true }); hatch(ctx, b, t, seed + 1, { gap: 9, a: 0.3 });
}
// Arroyo (franja con agua que corre).
function arroyo(ctx, y, t, seed, { x0 = -60, x1 = 1980, h = 70 } = {}) {
  const top = [], bot = [];
  for (let x = x0; x <= x1; x += 60) { top.push([x, y + Math.sin(x * 0.004 + seed) * 18]); bot.push([x, y + h + Math.sin(x * 0.004 + seed + 1) * 14]); }
  const p = [...top, ...bot.reverse()]; fillPoly(ctx, p, '#0f1418', 1);
  ln(ctx, top, t, seed, { w: 3.5, sk: 0.4 }); ln(ctx, bot.slice().reverse(), t, seed + 1, { w: 3.5, sk: 0.4 });
  for (let i = 0; i < 14; i++) {
    const z = ((t * 0.12 + hz(seed + i)) % 1), xx = x0 + z * (x1 - x0), yy = y + h * (0.3 + hz(i * 3) * 0.45);
    ln(ctx, [[xx, yy], [xx + 50, yy + 3]], t, seed + 5 + i, { w: 2.5, alpha: 0.6 });
  }
}
// Bolsa de pastor (zurrón) con correa.
function bolsa(ctx, x, y, s, t, seed, { col = DAVID } = {}) {
  const p = [[x - s * 0.5, y - s * 0.4], [x + s * 0.5, y - s * 0.4], [x + s * 0.55, y + s * 0.3], [x, y + s * 0.5], [x - s * 0.55, y + s * 0.3]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: 4, close: true, col }); hatch(ctx, p, t, seed + 1, { gap: 9, a: 0.3, col });
  ln(ctx, [[x - s * 0.5, y - s * 0.4], [x - s * 0.1, y - s * 0.05], [x + s * 0.5, y - s * 0.4]], t, seed + 2, { w: 3, col });
  ln(ctx, [[x - s * 0.45, y - s * 0.4], [x - s * 0.2, y - s * 1.3], [x + s * 0.2, y - s * 1.3], [x + s * 0.45, y - s * 0.4]], t, seed + 3, { w: 3.5, col });
}
// Resortera (lo que NO es una honda).
function resortera(ctx, x, y, s, t, seed) {
  ln(ctx, [[x, y + s * 0.6], [x, y], [x - s * 0.35, y - s * 0.55]], t, seed, { w: Math.max(5, s * 0.07) });
  ln(ctx, [[x, y], [x + s * 0.35, y - s * 0.55]], t, seed + 1, { w: Math.max(5, s * 0.07) });
  ln(ctx, [[x - s * 0.35, y - s * 0.55], [x, y - s * 0.2], [x + s * 0.35, y - s * 0.55]], t, seed + 2, { w: 3 });
}
// Valle de Ela: dos cerros con campamentos y el valle con el arroyo en medio.
function valle(ctx, t, seed, { tiendas = true, ink = 1 } = {}) {
  const L = [[-80, 760], [-80, 470], [180, 420], [430, 440], [640, 560], [800, 760]];
  const Rr = [[2000, 760], [2000, 450], [1740, 410], [1480, 440], [1270, 560], [1110, 760]];
  for (const [p, sd] of [[L, 0], [Rr, 1]]) { fillPoly(ctx, p); ln(ctx, p.slice(1, -1), t, seed + sd, { w: 4, sk: 0.4, alpha: ink }); hatch(ctx, p, t, seed + 2 + sd, { gap: 14, a: 0.18 * ink, w: 1.4 }); }
  ln(ctx, [[640, 760], [960, 790], [1280, 760]], t, seed + 4, { w: 3, alpha: 0.7 * ink });
  ln(ctx, [[760, 800], [900, 812], [1040, 806], [1180, 812]], t, seed + 5, { w: 3, alpha: 0.6 * ink, dash: [30, 16] });
  if (tiendas) { campamento(ctx, 260, 440, 4, 0.9, t, seed + 10, '#b5e06b'); campamento(ctx, 1640, 430, 4, 0.9, t, seed + 20, FIL); }
}
// Mapa de la Sefela (de la costa a Belén): x = longitud, y = latitud.
const lonX = (g) => 160 + (g - 34.52) * 2000, latY = (g) => 480 + (31.72 - g) * 2340;
const PM = ([la, lo]) => [lonX(lo), latY(la)];
const COSTA = [[32.05, 34.76], [31.95, 34.72], [31.88, 34.68], [31.8, 34.63], [31.72, 34.58], [31.67, 34.555], [31.58, 34.5], [31.5, 34.44], [31.4, 34.38]];
const BELEN = [31.705, 35.2], JERUSALEN = [31.778, 35.235], ELA = [31.69, 34.96], GAT = [31.70, 34.846];
function mapa(ctx, t, seed, prog, k) {
  const C = COSTA.map(PM), sea = [...C, [-100, 900], [-100, -100]];
  fillPoly(ctx, sea, '#0e1620', 1);
  ln(ctx, C, t, seed, { w: 4, prog: clamp(prog * 2) });
  for (let i = 0; i < 6; i++) { const y = 200 + i * 110; ln(ctx, [[20, y], [60, y + 4], [100, y]], t, seed + 1 + i, { w: 2, alpha: 0.5 }); }
  rotulo(ctx, 'MAR', 130, 380, 44, t, seed + 9, k + 1, { weight: 700 });
  // montes de Judá: sombreado suave a la derecha
  const hills = [[1150, -20], [1980, -20], [1980, 900], [1100, 900], [1180, 600], [1120, 300]];
  hatch(ctx, hills, t, seed + 10, { gap: 16, a: 0.16, w: 1.5 });
  const pts = [[BELEN, 'BELÉN', 50], [JERUSALEN, 'JERUSALÉN', -44], [ELA, 'VALLE DE ELA', -46], [GAT, 'GAT', 50]];
  pts.forEach(([p, nombre, dy], i) => {
    const a = clamp((prog - 0.25 - i * 0.12) / 0.15); if (a <= 0) return;
    const [x, y] = PM(p);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = i === 2 ? GOLD : INK; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill();
    txt(ctx, nombre, x, y + dy, i === 1 ? 34 : 44, t, seed + 20 + i, { outline: 0.3, weight: 700, col: i === 3 ? FIL : INK });
    ctx.restore();
  });
  const [bx, by] = PM(BELEN), [ex, ey] = PM(ELA), u = clamp((prog - 0.7) / 0.3);
  if (u > 0) {
    flecha(ctx, [bx - 18, by], [ex + 18, ey], -0.12, t, seed + 30, u, { col: RED, w: 6 });
    rotulo(ctx, '≈ 23 km', (bx + ex) / 2, by - 100, 58, t, seed + 31, (prog - 0.85) * 4, { col: RED });
  }
}
// Sol o luna que cruzan el cielo (día y noche), z = 0–1 de la vuelta.
function cielo(ctx, z, t, seed) {
  const day = z < 0.5, q = day ? z * 2 : (z - 0.5) * 2, x = lerp(160, 1760, q), y = 520 - Math.sin(q * Math.PI) * 360;
  if (day) sol(ctx, x, y, 48, t, seed, { col: GOLD }); else { estrellas(ctx, t, seed, { n: 70, y1: 620, a: Math.sin(q * Math.PI) }); luna(ctx, x, y, 36, t, seed + 1); }
}

// Muralla de una ciudad filistea (Gat) con almenas y puerta en arco.
function muralla(ctx, y0, y1, t, seed, { gateX = 520, x0 = -40, x1 = 1960, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const top = [];
  for (let x = x0, k = 0; x <= x1; x += 55, k++) top.push([x, k % 2 ? y0 + 34 : y0], [x + 55, k % 2 ? y0 + 34 : y0]);
  const p = [...top, [x1 + 55, y1], [x0, y1]];
  fillPoly(ctx, p); ln(ctx, top, t, seed, { w: 4, col: FIL, sk: 0.4 }); ln(ctx, [[x0, y1], [x1 + 55, y1]], t, seed + 1, { w: 4, col: FIL });
  for (let r = 1; r < 6; r++) { const y = lerp(y0 + 40, y1, r / 6); ln(ctx, [[x0, y], [x1 + 55, y]], t, seed + 2 + r, { w: 2, col: FIL, alpha: 0.35 }); }
  for (let r = 0; r < 6; r++) for (let x = x0 + (r % 2) * 60; x < x1; x += 120) { const y = lerp(y0 + 40, y1, r / 6); ln(ctx, [[x, y], [x, lerp(y0 + 40, y1, (r + 1) / 6)]], t, seed + 10 + r * 40 + x, { w: 2, col: FIL, alpha: 0.3 }); }
  const g = [[gateX - 95, y1], [gateX - 95, y1 - 190], ...ring(gateX, y1 - 190, 95, 90, Math.PI, TAU, 14), [gateX + 95, y1]];
  fillPoly(ctx, g, '#000', 1); ln(ctx, g, t, seed + 8, { w: 5, col: FIL });
  ctx.restore();
}
// Papiro con signos egipcios (pájaro, ojo, agua, caña, hombre sentado…), en columnas.
function papiro(ctx, x, y, w, h, t, seed, prog = 1) {
  const prev = tinta(SAMUEL); rollo(ctx, x, y, w, h, t, seed, clamp(prog * 1.6), { lineas: false }); tinta(prev);
  if (prog < 0.5) return;
  const S = h * 0.12, G = [
    (cx, cy, k) => { ln(ctx, [[cx - S * 0.5, cy + S * 0.1], [cx - S * 0.2, cy - S * 0.2], [cx + S * 0.2, cy - S * 0.05], [cx + S * 0.55, cy - S * 0.25]], t, k, { w: 3, col: SAMUEL }); ln(ctx, [[cx, cy], [cx + S * 0.05, cy + S * 0.4]], t, k + 1, { w: 3, col: SAMUEL }); },
    (cx, cy, k) => { ln(ctx, ring(cx, cy, S * 0.45, S * 0.2, 0, TAU, 14), t, k, { w: 3, col: SAMUEL }); ctx.fillStyle = SAMUEL; ctx.beginPath(); ctx.arc(cx, cy, S * 0.11, 0, TAU); ctx.fill(); },
    (cx, cy, k) => { for (const dy of [-0.15, 0.15]) ln(ctx, Array.from({ length: 7 }, (_, i) => [cx - S * 0.5 + i * S / 6, cy + dy * S + (i % 2 ? -S * 0.12 : 0)]), t, k + dy * 10, { w: 3, col: SAMUEL }); },
    (cx, cy, k) => { ln(ctx, [[cx, cy + S * 0.5], [cx, cy - S * 0.5]], t, k, { w: 3, col: SAMUEL }); ln(ctx, [[cx, cy - S * 0.45], [cx + S * 0.25, cy - S * 0.2], [cx, cy - S * 0.1]], t, k + 1, { w: 3, col: SAMUEL }); },
    (cx, cy, k) => { ln(ctx, ring(cx, cy - S * 0.3, S * 0.13, S * 0.13, 0, TAU, 8), t, k, { w: 3, col: SAMUEL }); ln(ctx, [[cx, cy - S * 0.16], [cx, cy + S * 0.2], [cx + S * 0.35, cy + S * 0.2], [cx + S * 0.35, cy + S * 0.45]], t, k + 1, { w: 3, col: SAMUEL }); },
    (cx, cy, k) => { ln(ctx, ring(cx, cy + S * 0.15, S * 0.4, S * 0.35, Math.PI, TAU, 10), t, k, { w: 3, col: SAMUEL }); ln(ctx, [[cx - S * 0.4, cy + S * 0.15], [cx + S * 0.4, cy + S * 0.15]], t, k + 1, { w: 3, col: SAMUEL }); },
  ];
  const cols = 6, rows = 4, tot = cols * rows, shown = Math.floor(clamp((prog - 0.5) / 0.5) * tot);
  for (let i = 0; i < shown; i++) { const c = cols - 1 - Math.floor(i / rows), r = i % rows; G[Math.floor(hz(seed + i * 7) * G.length)](x - w * 0.42 + (c + 0.5) * w * 0.84 / cols, y - h * 0.38 + (r + 0.5) * h * 0.76 / rows, seed + 100 + i * 3); }
}
// Regla vertical en metros (m: hasta dónde), con marcas y letreros a la derecha.
function regla(ctx, x, gy, px, m, t, seed, { col = INK } = {}) {
  ln(ctx, [[x, gy], [x, gy - m * px]], t, seed, { w: 3, col });
  for (let i = 0; i <= m; i++) { ln(ctx, [[x - 20, gy - i * px], [x + 20, gy - i * px]], t, seed + 1 + i, { w: 3, col }); txt(ctx, `${i} m`, x + 70, gy - i * px, 32, t, seed + 10 + i, { weight: 700, col }); }
}

// ---------------------------------------------------------------- escenas (una imagen por frase: ci = número de frase)
const david = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'nino', col: DAVID, barba: false, ...o });
const saulP = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'rey', col: SAUL, ...o });
const samuel = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'anciano', col: SAMUEL, baston: true, barbaL: 2, ...o });
const campo = (ctx, t, seed, { y = 640, g = 780, dia = true } = {}) => {
  if (!dia) estrellas(ctx, t, seed, { n: 90, y1: 600 });
  cerros(ctx, y, t, seed + 1, { amp: 80, alpha: 0.55, picos: 4 }); suelo(ctx, g, t, seed + 2);
};
const SCENES = {
  inicio(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      brillo(ctx, 1560, 300, 560, 0.7, GOLD); sol(ctx, 1560, 330 - u * 40, 58, t, 1, { col: GOLD });
      campo(ctx, t, 2, { y: 620, g: 760 });
      [[200, 880], [360, 930], [520, 870], [690, 950], [860, 890], [1010, 960]].forEach(([x, y], i) => oveja(ctx, x, y, 0.5 + (i % 2) * 0.06, t, 10 + i, { dir: i % 3 ? 1 : -1 }));
      david(ctx, 1340, 1110, 860, t, 20, { baston: true, dir: -1, cara: 'feliz' });
      rotulo(ctx, 'BELÉN', 600, 560, 64, t, 21, k - 0.6);
    } else if (ci === 1) {
      campo(ctx, t, 30, { y: 640, g: 780 });
      const H = [900, 870, 850, 830, 810, 790, 770, 640];
      H.forEach((h, i) => {
        const x = 170 + i * 225, last = i === 7, a = clamp((k - i * 0.12) / 0.25);
        if (last) david(ctx, x, 1100, h, t, 40, { dir: -1, cara: 'feliz', alpha: a });
        else persona(ctx, x, 1100, h, t, 31 + i * 3, { tipo: 'hombre', col: ISR[i % ISR.length], dir: 1, cara: 'serio', alpha: a });
        rotulo(ctx, String(i + 1), x, 1100 - h - 46, 46, t, 50 + i, k - i * 0.12, { col: last ? RED : INK });
      });
      rotulo(ctx, 'DAVID', 1760, 310, 70, t, 61, k - 1.3, { col: DAVID });
    } else {
      estrellas(ctx, t, 70, { n: 110, y1: 640 });
      luna(ctx, 300, 160, 40, t, 71);
      belen(ctx, 760, 820, 1.25, t, 72, { luz: true });
      brillo(ctx, 1460, 640, 520, clamp((k - 0.6) / 0.6), RED);
      pesebreNino(ctx, 1460, 860, 340, t, 73, { prog: clamp((k - 0.5) / 0.9), luz: 1.2 });
      rotulo(ctx, '+ 1,000 AÑOS', 1460, 300, 64, t, 74, k - 0.3);
      rotulo(ctx, '~JESÚS~', 1460, 400, 84, t, 75, k - 1.0);
    }
  },
  saul(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      campo(ctx, t, 100, { y: 640, g: 780 });
      [[260, 760], [470, 790], [1500, 770], [1720, 800]].forEach(([x, h], i) => persona(ctx, x, 1100, h, t, 101 + i * 5, { tipo: i === 2 ? 'mujer' : 'hombre', dir: x < 960 ? 1 : -1 }));
      saulP(ctx, 980, 1110, 1010, t, 110, { dir: 1, cara: 'serio' });
      ln(ctx, [[760, 1100 - 790], [1200, 1100 - 790]], t, 111, { w: 3, dash: [16, 12], alpha: 0.7 });
      flecha(ctx, [1250, 1100 - 790], [1250, 1100 - 1000], 0, t, 112, clamp((k - 0.8) / 0.4), { col: RED, w: 5 });
      rotulo(ctx, 'SAÚL', 1390, 240, 72, t, 113, k - 0.3, { col: SAUL });
    } else if (ci === 1) {
      rayos(ctx, 1480, t, 120, 1, { y1: 700 });
      campo(ctx, t, 121, { y: 660, g: 800 });
      saulP(ctx, 820 - k * 40, 1110, 980, t, 122, { dir: -1, cara: 'serio', paso: 0.7 });
      rollo(ctx, 1440, 640, 300, 200, t, 123, 1);
      ln(ctx, [[1320, 560], [1560, 720]], t, 124, { w: 8, col: RED, prog: clamp((k - 0.6) / 0.4) });
      ln(ctx, [[1560, 560], [1320, 720]], t, 125, { w: 8, col: RED, prog: clamp((k - 0.9) / 0.4) });
    } else {
      campo(ctx, t, 130, { y: 600, g: 760 });
      belen(ctx, 1500, 700, 0.75, t, 131, { luz: false });
      rotulo(ctx, 'BELÉN', 1500, 420, 56, t, 132, k - 0.4);
      ln(ctx, [[-40, 1000], [600, 900], [1100, 800], [1400, 720]], t, 133, { w: 3, dash: [26, 16], alpha: 0.6 });
      const r = samuel(ctx, 520 + k * 60, 1110, 900, t, 134, { dir: 1, paso: 0.8, cara: 'serio' });
      if (r.manoAtras) cuerno(ctx, r.manoAtras[0] - 10, r.manoAtras[1] - 20, 90, -0.4, t, 135);
      rotulo(ctx, 'SAMUEL', 520, 200, 60, t, 136, k - 0.3, { col: SAMUEL });
    }
  },
  eliab(ctx, { t, ci, k, u }) {
    campo(ctx, t, 200, { y: 640, g: 780 });
    if (ci === 0) {
      samuel(ctx, 420, 1110, 880, t, 201, { dir: 1, cara: 'feliz' });
      persona(ctx, 1240, 1110, 1010, t, 202, { tipo: 'hombre', col: ELIAB, dir: -1, cara: 'serio', brazos: 'carga' });
      rotulo(ctx, 'ELIAB', 1240, 120, 60, t, 203, k - 0.2, { col: ELIAB });
      pensamiento(ctx, 700, 260, 170, 100, [470, 380], t, 204, clamp((k - 0.8) / 0.4), () => txt(ctx, '¡ESTE ES!', 700, 262, 56, t, 205));
    } else if (ci === 1) {
      rayos(ctx, 960, t, 210, 1, { y1: 740 });
      persona(ctx, 1240, 1110, 1010, t, 202, { tipo: 'hombre', col: ELIAB, dir: -1, cara: 'serio', brazos: 'carga' });
      samuel(ctx, 420, 1110, 880, t, 201, { dir: 1, cara: 'serio' });
      const top = 1110 - 1010;
      ln(ctx, [[1520, 1100], [1520, top]], t, 211, { w: 4 });
      for (let i = 0; i <= 10; i++) ln(ctx, [[1520, 1100 - i * 100], [1550, 1100 - i * 100]], t, 212 + i, { w: 3 });
      ln(ctx, [[1440, top + 60], [1640, top + 340]], t, 230, { w: 9, col: RED, prog: clamp((k - 1.2) / 0.4) });
      ln(ctx, [[1640, top + 60], [1440, top + 340]], t, 231, { w: 9, col: RED, prog: clamp((k - 1.5) / 0.4) });
    } else {
      // izquierda: lo que se ve (la silueta); derecha: el corazón.
      const a = clamp(k / 0.4);
      ctx.save(); ctx.globalAlpha *= a;
      ln(ctx, [[960, 140], [960, 760]], t, 240, { w: 3, dash: [20, 14], alpha: 0.6 });
      rotulo(ctx, 'EL HOMBRE MIRA', 480, 170, 52, t, 241, k);
      persona(ctx, 480, 1060, 760, t, 242, { tipo: 'hombre', col: ELIAB, cara: 'serio', brazos: 'carga' });
      rotulo(ctx, 'DIOS MIRA', 1440, 170, 52, t, 243, k - 0.6);
      rayos(ctx, 1440, t, 244, clamp((k - 0.6) / 0.5), { y1: 560 });
      david(ctx, 1440, 1060, 620, t, 245, { cara: 'feliz', alpha: clamp((k - 0.6) / 0.4) });
      const hp = clamp((k - 1.0) / 0.6);
      brillo(ctx, 1440, 660, 200 * hp, 1, RED);
      corazon(ctx, 1440, 650, 66, t, 246, { col: RED, prog: hp, fill: true });
      ctx.restore();
    }
  },
  ungido(ctx, { t, ci, k, u }) {
    campo(ctx, t, 300, { y: 640, g: 780 });
    if (ci === 0) {
      samuel(ctx, 260, 1110, 880, t, 301, { dir: 1, cara: 'serio' });
      for (let i = 0; i < 7; i++) {
        const x = 540 + i * 200, a = clamp((k - i * 0.22) / 0.2);
        persona(ctx, x, 1100, 900 - i * 25, t, 31 + i * 3, { tipo: 'hombre', col: ISR[i % ISR.length], dir: -1, cara: 'serio', alpha: a });
        const xa = clamp((k - 0.25 - i * 0.22) / 0.2);
        if (xa > 0) { ln(ctx, [[x - 50, 150], [x + 50, 250]], t, 310 + i, { w: 7, col: RED, prog: xa }); ln(ctx, [[x + 50, 150], [x - 50, 250]], t, 320 + i, { w: 7, col: RED, prog: xa }); }
      }
    } else if (ci === 1) {
      samuel(ctx, 360, 1110, 880, t, 301, { dir: 1, cara: 'serio' });
      persona(ctx, 820, 1110, 880, t, 330, { tipo: 'anciano', col: ISAI, dir: 1, brazos: 'senalar', cara: 'feliz' });
      rotulo(ctx, 'ISAÍ', 820, 170, 56, t, 331, k - 0.2, { col: ISAI });
      cerros(ctx, 560, t, 332, { x0: 1100, x1: 2000, amp: 60, alpha: 0.7, picos: 2 });
      [[1380, 600], [1480, 610], [1600, 596], [1700, 606]].forEach(([x, y], i) => oveja(ctx, x, y, 0.22, t, 333 + i, { dir: -1 }));
      david(ctx, 1540, 620, 200, t, 340, { baston: true, dir: -1, alpha: clamp((k - 0.8) / 0.4) });
      ln(ctx, ring(1540, 520, 110, 110, 0, TAU, 20), t, 341, { w: 5, col: RED, prog: clamp((k - 1.2) / 0.5) });
    } else {
      brillo(ctx, 1000, 480, 560 * clamp(k / 1.2), 0.9, GOLD);
      samuel(ctx, 1290, 1110, 960, t, 350, { dir: -1, brazos: 'arriba', cara: 'feliz', baston: false });
      const r = david(ctx, 860, 1110, 760, t, 351, { dir: 1, cara: 'feliz', brazos: 'orar' });
      const hx = r.cabeza ? r.cabeza[0] : 860, hy = r.cabeza ? r.cabeza[1] : 400;
      cuerno(ctx, hx + 150, hy - 200, 150, -0.75, t, 352, { vierte: clamp((k - 0.4) / 0.4) });
      ctx.save(); ctx.globalAlpha *= clamp((k - 1.4) / 0.6) * 0.55;
      corona(ctx, hx, hy - 130, 150, t, 353, { a: 1 }); ctx.restore();
    }
  },
  regreso(ctx, { t, k }) {
    brillo(ctx, 1540, 440, 620, 0.7, GOLD); sol(ctx, 1540, 470 + k * 12, 70, t, 400, { col: GOLD });
    campo(ctx, t, 401, { y: 640, g: 780 });
    const x = 820 + k * 34;
    [[-260, 960], [-420, 920], [-570, 980], [-720, 930]].forEach(([dx, y], i) => oveja(ctx, x + dx + Math.sin(t * 2 + i) * 6, y, 0.48, t, 402 + i, { dir: 1 }));
    david(ctx, x, 1110, 820, t, 410, { baston: true, dir: 1, paso: 0.9, cara: 'feliz' });
    ctx.save(); ctx.globalAlpha *= clamp(1 - k / 2.2) * 0.8; corona(ctx, x - 20, 300 - k * 30, 130, t, 411, { a: 1 }); ctx.restore();
  },
  valle(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      campo(ctx, t, 500, { y: 620, g: 760 });
      for (let i = 0; i < 7; i++) guerrero(ctx, -120 + ((i * 260 + k * 70) % 2100), 1050 + (i % 2) * 40, 600 + (i % 3) * 30, t, 501 + i * 7, { fil: true, dir: 1, paso: 0.9 });
      rotulo(ctx, 'FILISTEOS', 960, 140, 76, t, 520, k - 0.3, { col: FIL });
    } else if (ci === 1) {
      valle(ctx, t, 530);
      rotulo(ctx, 'ISRAEL', 280, 230, 60, t, 531, k - 0.1, { col: '#b5e06b' });
      rotulo(ctx, 'FILISTEOS', 1640, 220, 60, t, 532, k - 0.5, { col: FIL });
      rotulo(ctx, 'VALLE DE ELA', 960, 690, 60, t, 533, k - 1.0);
    } else mapa(ctx, t, 540, clamp(k / 1.6), k);
  },
  goliat(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      valle(ctx, t, 600, { ink: 0.5 });
      const ent = easeOut(clamp(k / 1.6));
      brillo(ctx, 1180, 700, 600, 0.3, GOLD);
      goliat(ctx, lerp(1700, 1180, ent), 1120, 1020, t, 601, { paso: ent < 1 ? 1 : 0, face: 'enojado' });
      for (let i = 0; i < 4; i++) persona(ctx, 140 + i * 110, 1090, 360, t, 610 + i * 3, { tipo: 'hombre', col: ISR[i], dir: 1, cara: 'miedo', brazos: 'cabeza' });
      rotulo(ctx, 'GOLIAT', 560, 260, 96, t, 620, k - 0.8, { col: BRONCE });
    } else if (ci === 1) {
      suelo(ctx, 1080, t, 630);
      const GY = 1060, PX = 300;   // 300 px por metro
      goliat(ctx, 1260, GY, 2.92 * PX, t, 631, { face: 'enojado', shadow: false, lance: false });
      N(ctx, '02-de-pie', 760, GY, 1.7 * PX, t, 632);
      for (let m = 0; m <= 3; m++) { ln(ctx, [[1620, GY - m * PX], [1660, GY - m * PX]], t, 633 + m, { w: 3 }); txt(ctx, `${m} m`, 1720, GY - m * PX, 34, t, 640 + m, { weight: 700 }); }
      ln(ctx, [[1640, GY], [1640, GY - 3 * PX]], t, 645, { w: 3 });
      const top = GY - 2.92 * PX;
      ln(ctx, [[1480, top], [1640, top]], t, 646, { w: 5, col: RED, prog: clamp((k - 0.5) / 0.4) });
      rotulo(ctx, '≈ 2.9 m', 1260, top - 70, 72, t, 647, k - 0.8, { col: RED });
      rotulo(ctx, '6 codos + 1 palmo', 520, 180, 52, t, 648, k - 0.2, { weight: 700 });
      rotulo(ctx, '1.70 m', 760, GY - 1.7 * PX - 50, 40, t, 649, k - 1.2, { col: NARR, weight: 700 });
    } else if (ci === 2) {
      valle(ctx, t, 650, { ink: 0.4, tiendas: false });
      goliat(ctx, 640, 1120, 1020, t, 651, { face: 'enojado' });
      brillo(ctx, 640, 520, 300, 0.7 * clamp(k / 0.5), GOLD);
      ln(ctx, [[860, 470], [1180, 420]], t, 652, { w: 4, col: GOLD, prog: clamp((k - 0.3) / 0.4) });
      // balanza: la coraza contra una persona
      const bx = 1480, by = 720, tilt = 0.06 * Math.sin(t * 1.2);
      ln(ctx, [[bx, by + 260], [bx, by]], t, 653, { w: 6 }); ln(ctx, [[bx - 90, by + 260], [bx + 90, by + 260]], t, 654, { w: 6 });
      const l = [bx - 240, by + 240 * Math.sin(-tilt) * 0.2 - 20], r2 = [bx + 240, by - 20 + 240 * Math.sin(tilt) * 0.2];
      ln(ctx, [l, r2], t, 655, { w: 6 });
      coraza(ctx, l[0], l[1] - 150, 150, 140, t, 656);
      persona(ctx, r2[0], r2[1], 170, t, 657, { tipo: 'hombre', col: INK, cara: 'feliz' });
      rotulo(ctx, '≈ 57 kg', 1480, 380, 84, t, 658, k - 0.7, { col: GOLD });
      rotulo(ctx, '= OTRA PERSONA ENCIMA', 1480, 480, 46, t, 659, k - 1.3, { weight: 700 });
    } else {
      suelo(ctx, 1000, t, 660);
      ctx.save(); ctx.translate(1050, 560); ctx.rotate(-0.12);
      const Lh = 760;
      ln(ctx, [[-Lh, 0], [Lh * 0.15, 0]], t, 661, { w: 22, col: BRONCE }); ln(ctx, [[-Lh, 26], [Lh * 0.15, 26]], t, 662, { w: 6, col: BRONCE, alpha: 0.5 });
      const tip = [[Lh * 0.12, -70], [Lh * 0.62, 13], [Lh * 0.12, 96]];
      fillPoly(ctx, tip); ln(ctx, tip, t, 663, { w: 8, col: HIERRO, close: true }); hatch(ctx, tip, t, 664, { gap: 10, a: 0.4, col: HIERRO });
      ctx.restore();
      rotulo(ctx, '≈ 7 kg', 1320, 280, 96, t, 665, k - 0.6, { col: HIERRO });
      rotulo(ctx, 'DE HIERRO', 1320, 390, 50, t, 666, k - 1.0, { weight: 700 });
    }
  },
  reto(ctx, { t, ci, k }) {
    if (ci === 0) {
      valle(ctx, t, 700, { ink: 0.45 });
      goliat(ctx, 1160, 1120, 1000, t, 701, { face: 'grito' });
      grito(ctx, 1040, 1120 - 0.82 * 1000, -1, t, 702, 1, 1.2, BRONCE);
    } else if (ci === 1) {
      valle(ctx, t, 710, { ink: 0.35 });
      persona(ctx, 520, 1080, 520, t, 711, { tipo: 'hombre', col: '#b5e06b', dir: 1, cara: 'serio', brazos: 'carga' });
      goliat(ctx, 1400, 1100, 700, t, 712, { face: 'risa' });
      rotulo(ctx, '1  VS  1', 960, 300, 120, t, 713, k - 0.2);
      rotulo(ctx, 'EL QUE PIERDA, SIRVE AL OTRO', 960, 430, 50, t, 714, k - 1.0, { weight: 700 });
    } else {
      campo(ctx, t, 720, { y: 600, g: 760 });
      tienda(ctx, 1790, 770, 300, 250, t, 721, { col: SAUL });
      for (let i = 0; i < 5; i++) { const x = 180 + i * 230, h = 760 - (i % 2) * 40; persona(ctx, x, 1100, h, t, 722 + i * 4, { tipo: 'hombre', col: ISR[i], dir: 1, cara: 'miedo', brazos: i % 2 ? 'cabeza' : 'normal' }); tiembla(ctx, x, 1100, h, t, 740 + i * 5); }
      saulP(ctx, 1440, 1110, 940, t, 760, { dir: -1, cara: 'miedo' }); tiembla(ctx, 1440, 1110, 940, t, 761, SAUL);
    }
  },
  cuarenta(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      const z = (L * 0.28) % 1;
      cielo(ctx, z, t, 800);
      valle(ctx, t, 801, { ink: 0.6 });
      goliat(ctx, 960, 800, 300, t, 802, { face: 'grito', shadow: false });
      grito(ctx, 925, 800 - 0.82 * 300, -1, t, 803, 0.8, 0.4, BRONCE);
      const d = Math.min(40, 1 + Math.floor(L * 6.2));
      rotulo(ctx, `DÍA ${d}`, 960, 130, 84, t, 804, 9, { col: d >= 40 ? RED : INK });
    } else {
      campo(ctx, t, 810, { y: 600, g: 760 });
      tienda(ctx, 1520, 790, 640, 520, t, 811, { col: SAUL });
      saulP(ctx, 960, 1110, 980, t, 812, { dir: 1, cara: 'miedo' }); tiembla(ctx, 960, 1110, 980, t, 813, SAUL);
      rotulo(ctx, 'EL MÁS ALTO', 400, 280, 70, t, 814, k - 0.4, { col: SAUL });
      rotulo(ctx, '…Y NO SALIÓ', 400, 380, 60, t, 815, k - 1.2);
    }
  },
  comida(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      campo(ctx, t, 900, { y: 620, g: 760 });
      ln(ctx, [[-40, 980], [700, 880], [1300, 800], [2000, 760]], t, 901, { w: 3, dash: [26, 16], alpha: 0.6 });
      persona(ctx, 360, 1110, 860, t, 902, { tipo: 'anciano', col: ISAI, dir: 1, brazos: 'mano', cara: 'feliz' });
      david(ctx, 900 + k * 60, 1110, 820, t, 903, { dir: 1, paso: k > 0.8 ? 0.9 : 0, canasta: true, cara: 'feliz' });
      burro(ctx, 1380 + k * 60, 1080, 0.9, t, 904, { dir: 1, paso: k > 0.8 ? 0.9 : 0, carga: true });
    } else if (ci === 1) {
      const a = (i) => clamp((k - i * 0.35) / 0.3);
      ctx.save(); ctx.globalAlpha *= a(0); grano(ctx, 400, 520, 150, t, 910); rotulo(ctx, 'GRANO TOSTADO', 400, 300, 46, t, 911, k, { weight: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(1);
      for (let i = 0; i < 10; i++) pan(ctx, 860 + (i % 5) * 90, 460 + Math.floor(i / 5) * 90, 40, t, 920 + i);
      rotulo(ctx, '10 PANES', 1040, 300, 52, t, 935, k - 0.35); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(2);
      for (let i = 0; i < 10; i++) queso(ctx, 1460 + (i % 5) * 80 - 160 + 160, 470 + Math.floor(i / 5) * 90, 34, t, 940 + i);
      rotulo(ctx, '10 QUESOS', 1620, 300, 52, t, 955, k - 0.7); rotulo(ctx, '(para el jefe)', 1620, 680, 40, t, 956, k - 1.3, { weight: 700 }); ctx.restore();
    } else {
      valle(ctx, t, 960, { ink: 0.6 });
      david(ctx, 420, 1110, 760, t, 961, { dir: 1, canasta: true, cara: 'serio' });
      goliat(ctx, 1240, 900, 560, t, 962, { face: 'grito' });
      grito(ctx, 1170, 900 - 0.82 * 560, -1, t, 963, clamp((k - 0.5) / 0.3), 0.7, BRONCE);
      tiembla(ctx, 420, 1110, 760, t, 964, DAVID);
    }
  },
  pregunta(ctx, { t, ci, k }) {
    valle(ctx, t, 1000, { ink: 0.45 });
    if (ci === 0) {
      for (let i = 0; i < 5; i++) guerrero(ctx, 1300 - ((i * 320 + k * 240) % 1600), 950 + (i % 2) * 20, 440, t, 1001 + i * 7, { dir: -1, paso: 2, cara: 'miedo', brazos: 'cabeza', lanza: false });
      goliat(ctx, 1560, 860, 420, t, 1010, { face: 'grito', shadow: false });
      david(ctx, 820, 1110, 820, t, 1011, { dir: 1, cara: 'serio', canasta: true });
      rotulo(ctx, '¿QUIÉN ES ESTE?', 820, 200, 70, t, 1012, k - 1.0, { col: DAVID });
    } else if (ci === 1) {
      persona(ctx, 1180, 1110, 980, t, 1020, { tipo: 'hombre', col: ELIAB, dir: -1, brazos: 'senalar', cara: 'grito' });
      david(ctx, 620, 1110, 740, t, 1021, { dir: 1, cara: 'triste' });
      for (let i = 0; i < 3; i++) { const x = 1240 + i * 40, y = 200 - i * 10; ln(ctx, [[x, y], [x + 14, y - 30], [x - 6, y - 60]], t, 1022 + i, { w: 6, col: ELIAB }); }
      rotulo(ctx, 'ELIAB', 1500, 260, 56, t, 1026, k - 0.2, { col: ELIAB });
    } else {
      tienda(ctx, 1560, 920, 560, 470, t, 1030, { col: SAUL });
      corona(ctx, 1560, 380, 110, t, 1031, { a: 1 });
      guerrero(ctx, 700 + k * 50, 1100, 760, t, 1032, { dir: 1, paso: 0.8 });
      david(ctx, 980 + k * 50, 1110, 720, t, 1033, { dir: 1, paso: 0.8, cara: 'serio' });
    }
  },
  ante(ctx, { t, ci, k }) {
    fillPoly(ctx, [[0, 0], [1920, 0], [1920, 1080], [0, 1080]], '#0d0c10', 1);
    ln(ctx, [[120, 760], [1800, 770]], t, 1100, { w: 3, alpha: 0.6 });
    for (let i = 0; i < 6; i++) ln(ctx, [[160 + i * 320, 100], [180 + i * 320, 760]], t, 1101 + i, { w: 2, alpha: 0.25 });
    if (ci === 0) {
      trono(ctx, 1560, 1080, 1.4, t, 1110);
      saulP(ctx, 1260, 1100, 900, t, 1111, { dir: -1, cara: 'serio' });
      david(ctx, 640, 1110, 700, t, 1112, { dir: 1, cara: 'serio', brazos: 'mano' });
      rotulo(ctx, '¡YO PELEARÉ!', 640, 220, 72, t, 1113, k - 0.3, { col: DAVID });
    } else {
      ctx.save(); ctx.globalAlpha *= 0.28 * clamp(k / 0.6); goliat(ctx, 1000, 1110, 1060, t, 1120, { shadow: false }); ctx.restore();
      saulP(ctx, 1460, 1110, 900, t, 1121, { dir: -1, cara: 'serio', brazos: 'senalar' });
      david(ctx, 560, 1110, 640, t, 1122, { dir: 1, cara: 'serio' });
      rotulo(ctx, 'MUCHACHO', 560, 330, 56, t, 1123, k - 0.4, { col: DAVID });
      rotulo(ctx, 'GUERRERO', 1000, 140, 56, t, 1124, k - 1.0, { col: BRONCE });
    }
  },
  leon(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 1200, { n: 80, y1: 560 }); luna(ctx, 1700, 140, 38, t, 1201);
    cerros(ctx, 620, t, 1202, { amp: 70, alpha: 0.5, picos: 4 }); suelo(ctx, 780, t, 1203);
    if (ci === 0) {
      const lx = 1100 + k * 60, S = 420;
      leon(ctx, lx, 1020, S, t, 1210, { dir: 1, paso: 1.6, boca: 0.6 });
      oveja(ctx, lx + 0.8 * S, 1020 - 0.5 * S, 0.3, t, 1211, { dir: 1 });
      david(ctx, 330 + k * 80, 1110, 760, t, 1212, { dir: 1, paso: 1.6, baston: true, cara: 'serio' });
      oso(ctx, 220, 900, 260, t, 1213, { dir: 1, a: 0.5 });
    } else if (ci === 1) {
      const tug = Math.sin(t * 5) * 14;
      leon(ctx, 1260 + tug, 1040, 520, t, 1220, { dir: -1, boca: 0.8 });
      oveja(ctx, 790 - tug * 0.5, 800, 0.42, t, 1221, { dir: -1 });
      const r = david(ctx, 480, 1110, 780, t, 1222, { dir: 1, brazos: 'jalar', cara: 'grito' });
      void r;
      rotulo(ctx, '¡SUÉLTALA!', 480, 210, 64, t, 1223, k - 0.4, { col: DAVID });
    } else {
      rayos(ctx, 960, t, 1230, 1, { y1: 700 });
      david(ctx, 1000, 1110, 760, t, 1231, { dir: 1, brazos: 'arriba', cara: 'feliz' });
      leon(ctx, 290, 760, 260, t, 1232, { dir: 1 }); rotulo(ctx, '✓', 290, 420, 90, t, 1233, k - 0.3, { col: '#8fd694' });
      oso(ctx, 650, 760, 200, t, 1234, { dir: 1 }); rotulo(ctx, '✓', 650, 490, 90, t, 1235, k - 0.6, { col: '#8fd694' });
      ctx.save(); ctx.globalAlpha *= 0.85; goliat(ctx, 1560, 900, 560, t, 1236, { shadow: false, face: 'enojado' }); ctx.restore();
      rotulo(ctx, '?', 1560, 250, 120, t, 1237, k - 1.2, { col: RED });
    }
  },
  armadura(ctx, { t, ci, k, u }) {
    fillPoly(ctx, [[0, 0], [1920, 0], [1920, 1080], [0, 1080]], '#0d0c10', 1);
    ln(ctx, [[0, 800], [1920, 810]], t, 1300, { w: 3, alpha: 0.6 });
    if (ci === 0) {
      saulP(ctx, 380, 1110, 920, t, 1301, { dir: 1, brazos: 'mano', cara: 'serio' });
      const a = (i) => clamp((k - 0.2 - i * 0.4) / 0.3);
      ctx.save(); ctx.globalAlpha *= a(0); casco(ctx, 900, 420, 220, t, 1302); rotulo(ctx, 'CASCO', 900, 610, 46, t, 1303, k - 0.3, { weight: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(1); coraza(ctx, 1260, 320, 260, 300, t, 1304); rotulo(ctx, 'CORAZA', 1260, 700, 46, t, 1305, k - 0.7, { weight: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(2); espada(ctx, 1520, 640, 330, -1.2, t, 1306); rotulo(ctx, 'ESPADA', 1680, 700, 46, t, 1307, k - 1.1, { weight: 700 }); ctx.restore();
    } else if (ci === 1) {
      const wob = Math.sin(t * 3) * 0.06;
      ctx.save(); ctx.translate(960, 1110); ctx.rotate(wob); ctx.translate(-960, -1110);
      const r = david(ctx, 960, 1110, 760, t, 1310, { dir: 1, cara: 'miedo' });
      const [hx, hy] = r.cabeza || [960, 430];
      coraza(ctx, 960, hy + 178, 400, 560, t, 1311);
      casco(ctx, hx + 8, hy + 46, 270, t, 1312, { rot: 0.18 });
      espada(ctx, 1080, 960, 420, 0.25, t, 1313);
      ctx.restore();
      for (let i = 0; i < 3; i++) ln(ctx, [[700 - i * 30, 300 + i * 70], [740 - i * 30, 330 + i * 70]], t, 1320 + i, { w: 4, alpha: 0.7 });
    } else {
      casco(ctx, 1240, 790, 180, t, 1330, { rot: 1.4 });
      coraza(ctx, 1460, 700, 240, 110, t, 1331, { rot: 1.5 });
      espada(ctx, 1160, 790, 300, 0.03, t, 1332);
      david(ctx, 700, 1110, 760, t, 1333, { dir: 1, cara: 'feliz', brazos: 'arriba' });
    }
  },
  piedras(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      cerros(ctx, 520, t, 1400, { amp: 60, alpha: 0.5, picos: 3 }); suelo(ctx, 640, t, 1401);
      arroyo(ctx, 780, t, 1402, { h: 130 });
      david(ctx, 360, 1110, 820, t, 1403, { dir: 1, baston: true, cara: 'serio' });
      for (let i = 0; i < 5; i++) piedra(ctx, 860 + i * 200, 860 + (i % 2) * 20, 46, t, 1410 + i, { a: clamp((k - 0.4 - i * 0.25) / 0.2), num: k > 0.5 + i * 0.25 ? i + 1 : 0 });
      rotulo(ctx, 'CINCO PIEDRAS LISAS', 1260, 230, 64, t, 1420, k - 1.3);
    } else if (ci === 1) {
      bolsa(ctx, 700, 560, 300, t, 1430);
      for (let i = 0; i < 5; i++) { const z = clamp((k - i * 0.3) / 0.35); piedra(ctx, 700 + (i - 2) * 50 * (1 - z), lerp(160, 560, easeIn(z)), 26, t, 1431 + i, { a: 1 - clamp((z - 0.9) / 0.1) * 0.6 }); }
      const hp = clamp((k - 0.8) / 0.6);
      ln(ctx, ring(1130, 470, 22, 22, 0, TAU, 10), t, 1440, { w: 5, col: DAVID, prog: hp });
      ln(ctx, [[1150, 476], [1250, 540], [1330, 560]], t, 1441, { w: 5, col: DAVID, prog: hp });
      ln(ctx, [[1430, 560], [1510, 540], [1620, 470]], t, 1445, { w: 5, col: DAVID, prog: hp });
      ln(ctx, ring(1380, 562, 54, 30, 0, TAU, 14), t, 1442, { w: 5, col: DAVID, fill: BG, prog: hp });
      if (hp >= 1) { ln(ctx, [[1620, 470], [1640, 452]], t, 1446, { w: 7, col: DAVID }); }
      rotulo(ctx, 'BOLSA DE PASTOR', 700, 180, 52, t, 1443, k - 0.2, { weight: 700 });
      rotulo(ctx, 'HONDA', 1380, 330, 64, t, 1444, k - 1.0, { col: DAVID });
    } else if (ci === 2) {
      resortera(ctx, 480, 520, 300, t, 1450);
      ln(ctx, [[320, 340], [640, 700]], t, 1451, { w: 9, col: RED, prog: clamp((k - 0.4) / 0.3) }); ln(ctx, [[640, 340], [320, 700]], t, 1452, { w: 9, col: RED, prog: clamp((k - 0.6) / 0.3) });
      rotulo(ctx, 'RESORTERA: NO', 480, 200, 52, t, 1453, k - 0.2, { weight: 700 });
      const hand = [1300, 560], ang = t * 9;
      ctx.save(); ctx.globalAlpha *= clamp((k - 0.8) / 0.3);
      ctx.fillStyle = DAVID; ctx.beginPath(); ctx.arc(hand[0], hand[1], 16, 0, TAU); ctx.fill();
      honda(ctx, hand, ang, 220, t, 1454);
      rotulo(ctx, 'HONDA: SÍ', 1300, 200, 60, t, 1455, k - 1.0, { col: DAVID });
      ctx.restore();
      flecha(ctx, [1520, 720], [1820, 640], -0.1, t, 1456, clamp((k - 1.8) / 0.4), { col: RED });
    } else {
      cerros(ctx, 620, t, 1460, { amp: 60, alpha: 0.4 }); suelo(ctx, 760, t, 1461);
      guerrero(ctx, 360, 1100, 760, t, 1462, { dir: 1, brazos: 'arriba', lanza: false, escudo: false, col: '#b5e06b' });
      // un cabello colgado y la piedra que le atina
      ln(ctx, [[1500, 120], [1500 + Math.sin(t * 2) * 6, 600]], t, 1463, { w: 2.2 });
      const z = clamp((k - 0.3) / 0.9), sx = lerp(540, 1490, z), sy = lerp(460, 420, z) - Math.sin(z * Math.PI) * 120;
      if (z < 1) { piedra(ctx, sx, sy, 16, t, 1464); for (let i = 1; i <= 4; i++) ln(ctx, [[sx - i * 30, sy + i * 2], [sx - i * 30 - 20, sy + i * 2]], t, 1465 + i, { w: 3, alpha: 0.6 - i * 0.12 }); }
      else { brillo(ctx, 1500, 420, 140, clamp(1.6 - (k - 1.2)), GOLD); piedra(ctx, 1560, 470, 16, t, 1464); }
      ln(ctx, ring(1500, 420, 60, 60, 0, TAU, 14), t, 1470, { w: 5, col: RED, prog: clamp((k - 1.3) / 0.4) });
      rotulo(ctx, '¡A UN CABELLO!', 1180, 760, 64, t, 1471, k - 1.4);
    }
  },
  burla(ctx, { t, ci, k }) {
    valle(ctx, t, 1500, { ink: 0.4 });
    if (ci === 0) {
      david(ctx, 330, 1110, 680, t, 1501, { dir: 1, baston: true, cara: 'serio' });
      guerrero(ctx, 790, 1100, 560, t, 1502, { fil: true, dir: -1, lanza: false });
      goliat(ctx, 1420, 1120, 1020, t, 1503, { face: 'risa' });
      for (let i = 0; i < 3; i++) rotulo(ctx, 'JA', 1150 - i * 110, 150 + i * 70, 64 - i * 6, t, 1504 + i, k - 0.5 - i * 0.2, { col: BRONCE });
      rotulo(ctx, 'ESCUDERO', 790, 450, 40, t, 1508, k - 1.2, { weight: 700, col: FIL });
    } else if (ci === 1) {
      const r = david(ctx, 520, 1110, 700, t, 1510, { dir: 1, baston: true, cara: 'serio' });
      goliat(ctx, 1300, 1120, 1040, t, 1511, { face: 'grito' });
      if (r.manoAdelante) ln(ctx, ring(r.manoAdelante[0], r.manoAdelante[1] - 120, 70, 200, 0, TAU, 16), t, 1512, { w: 5, col: RED, prog: clamp((k - 0.8) / 0.4) });
      pensamiento(ctx, 960, 220, 150, 100, [1180, 300], t, 1513, clamp((k - 1.2) / 0.4), () => { perro(ctx, 960, 290, 0.9, t, 1514, { dir: 1 }); });
    } else {
      for (let i = 0; i < 7; i++) { const q = t * 0.5 + i * TAU / 7; pajaros(ctx, 1000 + Math.cos(q) * 260, 240 + Math.sin(q) * 70, 1, t, 1520 + i * 3, { s: 1.6, vx: 0 }); }
      goliat(ctx, 1300, 1120, 1040, t, 1521, { face: 'grito' });
      david(ctx, 520, 1110, 700, t, 1522, { dir: 1, baston: true, cara: 'serio' });
      grito(ctx, 1190, 1120 - 0.82 * 1040, -1, t, 1523, 0.8, 1, BRONCE);
    }
  },
  respuesta(ctx, { t, ci, k }) {
    valle(ctx, t, 1600, { ink: 0.35 });
    if (ci === 0) {
      david(ctx, 540, 1110, 760, t, 1601, { dir: 1, brazos: 'senalar', cara: 'serio' });
      const a = (i) => clamp((k - 0.4 - i * 0.4) / 0.3);
      ctx.save(); ctx.globalAlpha *= a(0); espada(ctx, 1100, 360, 380, 0, t, 1602); rotulo(ctx, 'ESPADA', 1300, 290, 44, t, 1603, k - 0.4, { weight: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(1); ln(ctx, [[1000, 520], [1640, 520]], t, 1604, { w: 14, col: BRONCE }); fillPoly(ctx, [[1640, 490], [1740, 520], [1640, 550]], HIERRO, 1); rotulo(ctx, 'LANZA', 1320, 460, 44, t, 1605, k - 0.8, { weight: 700 }); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a(2); ln(ctx, [[1100, 680], [1560, 680]], t, 1606, { w: 8, col: BRONCE }); fillPoly(ctx, [[1560, 660], [1630, 680], [1560, 700]], HIERRO, 1); rotulo(ctx, 'JABALINA', 1330, 630, 44, t, 1607, k - 1.2, { weight: 700 }); ctx.restore();
    } else if (ci === 1) {
      rayos(ctx, 760, t, 1610, 1, { y1: 760 });
      ctx.save(); ctx.globalAlpha *= 0.35; goliat(ctx, 1460, 1120, 1000, t, 1611, { shadow: false }); ctx.restore();
      david(ctx, 760, 1110, 800, t, 1612, { dir: 1, brazos: 'arriba', cara: 'feliz' });
      rotulo(ctx, 'EN EL NOMBRE DEL SEÑOR', 760, 140, 60, t, 1613, k - 0.8);
    } else {
      brillo(ctx, 960, 340, 700, 0.8);
      rayos(ctx, 960, t, 1620, 1, { y1: 700 });
      rotulo(ctx, 'LA BATALLA', 960, 280, 110, t, 1621, k - 0.6);
      rotulo(ctx, 'ES DEL SEÑOR', 960, 420, 110, t, 1622, k - 1.2, { col: GOLD });
      david(ctx, 960, 1110, 420, t, 1623, { dir: 1, cara: 'feliz', brazos: 'orar' });
    }
  },
  honda(ctx, { t, ci, k, u, s }) {
    valle(ctx, t, 1700, { ink: 0.35, tiendas: false });
    if (ci === 0) {
      const z = clamp(k / 2.6);
      goliat(ctx, lerp(1760, 1560, z), 900, 820, t, 1701, { face: 'enojado', paso: 1.2 });
      david(ctx, lerp(140, 420, z), 1110, 720, t, 1702, { dir: 1, paso: 2.2, cara: 'serio' });
      for (let i = 0; i < 6; i++) { const x = lerp(140, 420, z) - 80 - i * 40, y = 1100 - hz(i) * 40; ln(ctx, ring(x, y, 20 + i * 4, 10 + i * 2, 0, TAU, 8), t, 1703 + i, { w: 2.5, alpha: 0.4 }); }
    } else if (ci === 1) {
      const len = Math.max(1.5, cueLen(s, 1)), rel = len * 0.8, gone = k > rel;
      goliat(ctx, 1560, 900, 820, t, 1710, { face: 'enojado' });
      const r = david(ctx, 420, 1110, 720, t, 1711, { dir: 1, brazos: 'arriba', cara: 'serio' });
      const hand = r.manoAdelante || [480, 400], ang = k * (6 + k * 5);
      if (!gone) honda(ctx, hand, ang, 180, t, 1712);
      else {
        honda(ctx, hand, 0, 180, t, 1712, { suelta: true });
        const z = clamp((k - rel) / 0.35), tx = 1560, ty = 900 - 0.87 * 820;
        const sx = lerp(hand[0] + 150, tx, z), sy = lerp(hand[1], ty, z);
        piedra(ctx, sx, sy, 14, t, 1713);
        for (let i = 1; i <= 5; i++) ln(ctx, [[sx - i * 40, sy + (ty - hand[1]) * -0.02 * i], [sx - i * 40 - 26, sy]], t, 1714 + i, { w: 3, alpha: 0.6 - i * 0.1 });
      }
    } else {
      const fall = easeIn(clamp((k - 0.5) / 0.9));
      if (k < 0.5) brillo(ctx, 1560, 900 - 0.87 * 820, 260, 1 - k * 2, INK);
      goliat(ctx, 1560, 900, 820, t, 1720, { face: k < 0.4 ? 'enojado' : 'ko', fall: -fall, lance: fall < 0.3 });
      if (k < 0.6) { ln(ctx, ring(1560, 900 - 0.87 * 820, 40, 40, 0, TAU, 12), t, 1721, { w: 6, col: RED }); }
      const dz = clamp((k - 1.3) / 0.5);
      for (let i = 0; i < 10; i++) { const x = 760 + i * 90, y = 880 - dz * (40 + hz(i) * 90); ln(ctx, ring(x, y, 30 + hz(i) * 30, 16, 0, TAU, 8), t, 1730 + i, { w: 3, alpha: 0.6 * dz * (1 - clamp((k - 2.2) / 1)) }); }
      david(ctx, 420, 1110, 720, t, 1740, { dir: 1, cara: k > 1.4 ? 'feliz' : 'serio' });
    }
  },
  victoria(ctx, { t, ci, k }) {
    if (ci === 0) {
      valle(ctx, t, 1800, { ink: 0.4, tiendas: false });
      rayos(ctx, 460, t, 1801, 1, { y1: 700 });
      goliat(ctx, 1640, 900, 820, t, 1802, { face: 'ko', fall: -1, lance: false });
      piedra(ctx, 760, 860, 16, t, 1803);
      david(ctx, 460, 1110, 780, t, 1804, { dir: 1, brazos: 'arriba', cara: 'feliz' });
    } else if (ci === 1) {
      valle(ctx, t, 1810, { ink: 0.4, tiendas: false });
      const r = david(ctx, 560, 1110, 780, t, 1811, { dir: 1, brazos: 'arriba', cara: 'feliz' });
      if (r.manoAdelante) espada(ctx, r.manoAdelante[0], r.manoAdelante[1], 300, -1.45, t, 1812);
      for (let i = 0; i < 6; i++) guerrero(ctx, 1000 + ((i * 220 + k * 260) % 1100), 900 + (i % 2) * 30, 360, t, 1813 + i * 5, { fil: true, dir: 1, paso: 2, cara: 'miedo', lanza: false });
    } else {
      campo(ctx, t, 1830, { y: 600, g: 760 });
      for (let i = 0; i < 7; i++) guerrero(ctx, -100 + ((i * 290 + k * 220) % 2100), 1070 + (i % 2) * 40, 680, t, 1831 + i * 6, { dir: 1, paso: 1.8, brazos: 'arriba', cara: 'grito', lanza: false });
      rotulo(ctx, '¡VICTORIA!', 960, 220, 100, t, 1850, k - 0.4, { col: GOLD });
    }
  },
  cinco(ctx, { t, ci, k }) {
    suelo(ctx, 820, t, 1900);
    if (ci === 0) {
      for (let i = 0; i < 5; i++) piedra(ctx, 300 + i * 180, 760, 56, t, 1901 + i, { a: i === 0 ? 0.25 : 1 });
      ln(ctx, ring(300, 760, 80, 80, 0, TAU, 14), t, 1910, { w: 5, col: RED, dash: [14, 10], prog: clamp((k - 0.6) / 0.4) });
      N(ctx, '09-pensando', 1600, 1100, 820, t, 1911);
      pic(ctx, 'extra-signos-pregunta', 1240, 400, 240, t, 1912, { pop: k - 1.0 });
    } else if (ci === 1) {
      for (let i = 0; i < 4; i++) {
        const x = 420 + i * 360, a = clamp((k - 0.3 - i * 0.3) / 0.3);
        ctx.save(); ctx.globalAlpha *= a; goliat(ctx, x, 700, 520, t, 1920 + i * 9, { face: 'enojado', shadow: false, lance: false }); ctx.restore();
        piedra(ctx, x, 800, 34, t, 1960 + i, { a });
      }
      rotulo(ctx, '4 GIGANTES DE GAT', 900, 110, 60, t, 1970, k - 1.6, { col: BRONCE });
    }
  },
  anac(ctx, { t, ci, k }) {
    if (ci === 0) {
      estrellas(ctx, t, 2300, { n: 60, y1: 420 });
      muralla(ctx, 470, 800, t, 2301, { gateX: 420 });
      rotulo(ctx, 'GAT', 420, 440, 64, t, 2302, k - 0.2, { col: FIL });
      persona(ctx, 300, 1060, 420, t, 2303, { tipo: 'hombre', col: '#b5e06b', dir: 1, cara: 'miedo', brazos: 'cabeza' });
      [[860, 720], [1220, 780], [1580, 750]].forEach(([x, h], i) => {
        const a = clamp((k - 0.4 - i * 0.35) / 0.3);
        ctx.save(); ctx.globalAlpha *= a; goliat(ctx, x, 1040, h, t, 2310 + i * 9, { face: i === 1 ? 'risa' : 'enojado', lance: false }); ctx.restore();
      });
      rotulo(ctx, 'HIJOS DE ANAC', 1220, 150, 72, t, 2320, k - 1.0, { col: BRONCE });
    } else if (ci === 1) {
      brillo(ctx, 480, 470, 420, 0.35, GOLD);
      papiro(ctx, 480, 470, 720, 480, t, 2330, clamp(k / 1.8));
      rotulo(ctx, 'PAPIRO EGIPCIO', 480, 160, 52, t, 2331, k - 0.4, { col: SAMUEL });
      rotulo(ctx, '≈ 200 años antes de David', 480, 780, 40, t, 2332, k - 1.0, { weight: 700 });
      const GY = 1040, PX = 300;
      N(ctx, '02-de-pie', 1060, GY, 1.7 * PX, t, 2333);
      guerrero(ctx, 1380, GY, 2.35 * PX, t, 2334, { col: '#f2c46d', dir: -1, cara: 'serio', escudo: false });
      const a = clamp((k - 1.4) / 0.5);
      ctx.save(); ctx.globalAlpha *= a * 0.25; fillPoly(ctx, [[1560, GY - 2.62 * PX], [1640, GY - 2.62 * PX], [1640, GY - 2.1 * PX], [1560, GY - 2.1 * PX]], RED, 1); ctx.restore();
      ln(ctx, [[1540, GY - 2.62 * PX], [1660, GY - 2.62 * PX]], t, 2340, { w: 5, col: RED, prog: a });
      ln(ctx, [[1540, GY - 2.1 * PX], [1660, GY - 2.1 * PX]], t, 2341, { w: 5, col: RED, prog: a });
      ln(ctx, [[1600, GY], [1600, GY - 2.8 * PX]], t, 2342, { w: 3 });
      for (let i = 0; i <= 2; i++) ln(ctx, [[1582, GY - i * PX], [1618, GY - i * PX]], t, 2343 + i, { w: 3 });
      rotulo(ctx, '5 codos', 1770, GY - 2.62 * PX, 40, t, 2350, k - 1.7, { col: RED, weight: 700 });
      rotulo(ctx, '4 codos', 1770, GY - 2.1 * PX, 40, t, 2351, k - 1.7, { col: RED, weight: 700 });
    } else if (ci === 2) {
      suelo(ctx, 1060, t, 2360);
      const GY = 1050, PX = 268;
      N(ctx, '02-de-pie', 460, GY, 1.7 * PX, t, 2361);
      persona(ctx, 860, GY, 2.72 * PX, t, 2362, { tipo: 'hombre', barba: false, col: HIERRO, dir: 1, cara: 'feliz' });
      goliat(ctx, 1330, GY, 2.92 * PX, t, 2363, { face: 'enojado', shadow: false, lance: false });
      regla(ctx, 1690, GY, PX, 3, t, 2370);
      rotulo(ctx, '1.70 m', 460, GY - 1.7 * PX - 50, 44, t, 2380, k - 0.3, { col: NARR, weight: 700 });
      rotulo(ctx, '2.72 m', 860, GY - 2.72 * PX - 60, 60, t, 2381, k - 0.9, { col: HIERRO, weight: 700 });
      rotulo(ctx, 'EL MÁS ALTO MEDIDO', 860, GY - 2.72 * PX - 118, 36, t, 2382, k - 1.2, { col: HIERRO, weight: 700 });
      rotulo(ctx, '≈ 2.9 m', 1330, GY - 2.92 * PX - 66, 60, t, 2383, k - 1.5, { col: BRONCE });
    } else {
      rayos(ctx, 960, t, 1980, 1, { y1: 720 });
      suelo(ctx, 820, t, 2385);
      for (let i = 0; i < 4; i++) piedra(ctx, 300 + i * 120, 780, 34, t, 1981 + i, { a: 1 - clamp((k - 0.4) / 0.8) * 0.7 });
      david(ctx, 960, 1110, 820, t, 1990, { dir: 1, brazos: 'orar', cara: 'feliz' });
      corazon(ctx, 1400, 420, 60, t, 1991, { col: GOLD, prog: clamp((k - 0.9) / 0.6) });
    }
  },
  rey(ctx, { t, ci, k }) {
    if (ci === 0) {
      fillPoly(ctx, [[0, 0], [1920, 0], [1920, 1080], [0, 1080]], '#0d0c10', 1);
      brillo(ctx, 960, 420, 640, 0.6, GOLD);
      trono(ctx, 1000, 1080, 1.6, t, 2000);
      persona(ctx, 900, 1100, 860, t, 2001, { tipo: 'rey', col: DAVID, cara: 'feliz' });
      rotulo(ctx, 'EL REY DAVID', 1480, 330, 72, t, 2002, k - 0.5, { col: GOLD });
    } else if (ci === 1) {
      suelo(ctx, 800, t, 2010);
      persona(ctx, 300, 1100, 720, t, 2011, { tipo: 'rey', col: DAVID, cara: 'feliz' });
      const n = 10;
      for (let i = 0; i < n; i++) { const x = 540 + i * 75, a = clamp((k - 0.2 - i * 0.08) / 0.2); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, 640, 10, 0, TAU); ctx.fill(); ctx.restore(); if (i) ln(ctx, [[x - 70, 640], [x - 10, 640]], t, 2012 + i, { w: 3, alpha: a * 0.7 }); }
      rotulo(ctx, '1,000 AÑOS', 880, 540, 56, t, 2030, k - 0.8);
      N(ctx, 'jesus-brazos-abiertos', 1530, 1100, 640, t, 2031, k - 1.3);
      rotulo(ctx, '~JESÚS~ = «HIJO DE DAVID»', 1500, 200, 56, t, 2032, k - 1.8);
    } else {
      campo(ctx, t, 2040, { y: 620, g: 760 });
      brillo(ctx, 960, 560, 640, 0.8, RED);
      [[480, 960], [640, 1010], [1300, 990], [1460, 950], [1600, 1000]].forEach(([x, y], i) => oveja(ctx, x, y, 0.55, t, 2041 + i, { dir: x < 960 ? 1 : -1 }));
      N(ctx, 'jesus-brazos-abiertos', 960, 1100, 900, t, 2050);
      rotulo(ctx, 'EL BUEN PASTOR', 960, 120, 72, t, 2051, k - 0.8, { col: RED });
    }
  },
  gigantes(ctx, { t, ci, k }) {
    suelo(ctx, 900, t, 2100);
    const sombra = (x, h, str, i, a, sc = 1) => {
      ctx.save(); ctx.globalAlpha *= a * 0.75; ctx.setLineDash([18, 12]);
      goliat(ctx, x, 1060, h * sc, t, 2110 + i * 9, { shadow: false, face: 'enojado', lance: false }); ctx.restore();
      rotulo(ctx, str, x, 1060 - h * sc - 50, 52 * Math.max(0.6, sc), t, 2140 + i, 9, { col: RED });
    };
    if (ci === 0) {
      N(ctx, '12-explicando', 520, 1100, 820, t, 2101);
      ctx.save(); ctx.globalAlpha *= 0.4 * clamp(k / 0.6); ctx.setLineDash([18, 12]); goliat(ctx, 1300, 1100, 980, t, 2102, { shadow: false }); ctx.restore();
      rotulo(ctx, '?', 1300, 120, 120, t, 2103, k - 1.0, { col: RED });
    } else if (ci === 1) {
      N(ctx, '09-pensando', 360, 1100, 640, t, 2104);
      [['MIEDO', 820], ['ENFERMEDAD', 1230], ['PROBLEMA', 1640]].forEach(([str, x], i) => sombra(x, 620 + i * 25, str, i, clamp((k - i * 0.5) / 0.4)));
    } else {
      const sc = 1 - 0.55 * easeIO(clamp((k - 0.5) / 1.4));
      rayos(ctx, 360, t, 2120, 1, { y1: 820 });
      brillo(ctx, 360, 400, 700, clamp(k / 0.6), INK);
      [['MIEDO', 820], ['ENFERMEDAD', 1230], ['PROBLEMA', 1640]].forEach(([str, x], i) => sombra(x, 620 + i * 25, str, i, 1, sc));
      N(ctx, '14-orando', 360, 1100, 760, t, 2105);
      rotulo(ctx, 'DIOS ES MÁS GRANDE', 1260, 160, 72, t, 2106, k - 1.4, { col: GOLD });
    }
  },
  cierre(ctx, { t, ci, k }) {
    if (ci === 0) {
      biblia(ctx, 1260, 500, 700, t, 2200, clamp((k - 0.1) / 1.0));
      rotulo(ctx, '1 SAMUEL 17', 1260, 140, 72, t, 2201, k - 0.8);
      N(ctx, '13-leyendo', 460, 1100, 860, t, 2202);
    } else {
      brillo(ctx, 1500, 440, 620, 0.7, GOLD); sol(ctx, 1500, 470, 70, t, 2210, { col: GOLD });
      valle(ctx, t, 2211, { ink: 0.6, tiendas: false });
      rayos(ctx, 760, t, 2212, 1, { y1: 760 });
      N(ctx, '11-senalando-arriba', 760, 1100, 900, t, 2213);
      piedra(ctx, 1120, 1040, 18, t, 2214);
      rotulo(ctx, 'LA BATALLA ES DEL SEÑOR', 1260, 230, 60, t, 2215, k - 1.2, { col: GOLD });
    }
  },
};

// ---------------------------------------------------------------- cámara, versículo, capítulo y armado
function camera(ctx, s, local, t) {
  const fx = 960, fy = 470, dir = s.index % 2 ? 1 : -1;
  const e = Math.pow(1 - clamp(local / 1.1), 3);
  const ci = cueIdx(s, local), c0 = s.cueTimes[ci][0], c1 = s.cueTimes[ci][1];
  const k = (1 + 0.02 * e) * (1 + 0.035 * easeIO(clamp((local - c0) / (c1 - c0 + 0.6))));
  const sx = 10 * Math.sin(t * 0.4) + 4 * Math.sin(t * 1.1 + 1), sy = 6 * Math.sin(t * 0.5 + 1);
  ctx.translate(fx + sx + dir * 60 * e, fy + sy);
  ctx.rotate(0.004 * Math.sin(t * 0.5));
  ctx.scale(k, k);
  ctx.translate(-fx, -fy);
}
function drawScene(ctx, C, s, local, t) {
  ctx.fillStyle = BG; ctx.fillRect(-C.W, -C.H, 3 * C.W, 3 * C.H);
  ctx.save(); camera(ctx, s, local, t);
  const ci = cueIdx(s, local), k = since(s, local, ci);
  SCENES[s.id]?.(ctx, { t, local, s, ci, k, u: clamp(k / Math.max(0.5, cueLen(s, ci))), L: Math.max(0, local) });
  ctx.restore();
}
// Versículo de la frase, arriba a la derecha (con un librito). Brinca un poco solo cuando cambia.
function versiculo(ctx, C, s, local, t) {
  const refs = s.refs; if (!refs) return;
  const ci = cueIdx(s, local), ref = refs[ci]; if (!ref) return;
  let st = ci; while (st > 0 && refs[st - 1] === ref) st--;
  let age = local - s.cueTimes[st][0];
  const prev = C.scenes[s.index - 1];
  if (st === 0 && prev?.refs && prev.refs[prev.refs.length - 1] === ref) age = 9;
  const size = 44;
  ctx.save(); ctx.font = `700 ${size * 1.12}px ${HAND}`;
  const tw = ctx.measureText(ref).width; ctx.restore();
  const x1 = 1872, y = 74, x0 = x1 - tw - 96, k = age < 0.5 ? back(age / 0.35) : 1;
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x1, y); ctx.scale(k, k); ctx.translate(-x1, -y);
  const box = [[x0, y - 38], [x1, y - 40], [x1 + 2, y + 38], [x0 - 2, y + 40]];
  fillPoly(ctx, box, BG, 0.82); ln(ctx, box, t, 870, { w: 3, close: true, alpha: 0.85, j: 1.2 });
  const bx = x0 + 40;
  ln(ctx, [[bx, y - 12], [bx - 22, y - 18], [bx - 22, y + 16], [bx, y + 22], [bx + 22, y + 16], [bx + 22, y - 18], [bx, y - 12], [bx, y + 22]], t, 871, { w: 3, j: 0.6 });
  txt(ctx, ref, x0 + 72 + tw / 2, y + 2, size, t, 872, { weight: 700 });
  ctx.restore();
}
function capitulo(ctx, s, local, t) {
  if (!s.chapter || local > 4.4) return;
  const a = clamp(local / 0.4) * clamp((4.4 - local) / 0.6);
  if (a <= 0) return;
  const str = s.chapter.toUpperCase(), size = 50;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = `400 ${size}px "Marker", sans-serif`;
  const bw = Math.min(960, ctx.measureText(str).width);
  ctx.fillStyle = 'rgba(11,11,13,0.82)'; ctx.fillRect(40, 30, bw + 48, 106);
  txt(ctx, str, 64, 76, size, t, 880, { align: 'left', prog: (local - 0.2) / 0.6, outline: 0.3 });
  ctx.font = `400 ${size}px "Marker", sans-serif`;
  const w = Math.min(960, ctx.measureText(str).width);
  ln(ctx, [[64, 118], [64 + w, 121]], t, 881, { w: 4, prog: (local - 0.5) / 0.5 });
  ctx.restore();
}
function franja(ctx) {
  const g = ctx.createLinearGradient(0, 790, 0, 1080);
  g.addColorStop(0, 'rgba(11,11,13,0)'); g.addColorStop(0.4, 'rgba(11,11,13,0.6)'); g.addColorStop(1, 'rgba(11,11,13,0.88)');
  ctx.fillStyle = g; ctx.fillRect(-20, 790, W + 40, 300);
}

let OC = null;
const DIS_CUE = 0.45, DIS_SCENE = 0.6;
export function draw(ctx, C, { t, scene: s, local }) {
  const { W: Wc, H } = C;
  drawScene(ctx, C, s, local, t);
  const ci = cueIdx(s, local), ks = since(s, local, ci);
  let prev = null, u = 1;
  if (ci > 0 && ks >= 0 && ks < DIS_CUE) { prev = [s, s.cueTimes[ci][0] - 1e-3]; u = ks / DIS_CUE; }
  else if (ci === 0 && s.index > 0 && local >= 0 && local < DIS_SCENE) { const p = C.scenes[s.index - 1]; prev = [p, p.dur - 1e-3]; u = local / DIS_SCENE; }
  if (prev && u < 1) {
    const cv = ctx.canvas;
    if (!OC || OC.width !== cv.width || OC.height !== cv.height) { OC = document.createElement('canvas'); OC.width = cv.width; OC.height = cv.height; }
    const o = OC.getContext('2d');
    o.setTransform(ctx.getTransform());
    drawScene(o, C, prev[0], prev[1], t);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - easeIO(u); ctx.drawImage(OC, 0, 0); ctx.restore();
  }
  franja(ctx);
  versiculo(ctx, C, s, local, t);
  capitulo(ctx, s, local, t);
  caption(ctx, s, local, t, { x: Wc / 2, y: CY, size: 54, maxW: 1540 });
  hq.finish(ctx, Wc, H, { paper: 0.035, vig: 0.22 });
  return { subtitle: null };
}


// Piezas que usan también las miniaturas (biblia/canal/miniatura-david.html).
export { goliat, honda, piedra, leon, oso, valle, guerrero, NAMES, DAVID,
  corazon, pensamiento, grito, tiembla, tienda, pan, queso, arroyo, bolsa, muralla, espada, casco, FIL, BRONCE, HIERRO, SAUL };
