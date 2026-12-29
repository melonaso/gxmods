// Canal Biblia a Lápiz · Historia larga (tipo «historias»): el significado de la Navidad, horizontal (1920×1080 lógicos).
// Mismo formato que Jonás v2: relato tranquilo sin gancho, una imagen por frase, versículo de cada frase arriba a la derecha
// (s.refs) y capítulo arriba a la izquierda. El dueño hace de narrador (siluetas rellenas teñidas de verde).
// Colores: María celeste, José naranja, magos como en el Short de los reyes, soldados de bronce, ángeles blancos con luz.
// Rojo solo para Jesús (el bebé, su nombre, la cruz) y para marcar; oro para corona, trono, monedas, lámparas y fuego.
// Fiel al texto: sin estrella en el pesebre (la estrella es de los magos, que llegan después a una casa: Mateo 2:11).
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, GOLD, MARK, IMG, cargar, tinta, clamp, easeOut, easeIn, easeIO, back, hz, lerp, ln, ring, pic, txt, caption, hatch,
  fillPoly, cruz, flecha, sol, rollo, biblia, serpiente, arbol, cordero, HAND } from '../../biblia/lapiz.js';
import { persona, manos, burro, camello, buey, oveja, perro, pajaros, gallina, casa, palmera, cerros, nubeSuave, enramada, trono,
  puesto, suelo } from '../../biblia/gente.js';
import { pesebre, estrella, cofre, incienso, mirra, corona, paloma } from '../../biblia/piezas.js';

const NAMES = ['01-neutral', '02-de-pie', '09-pensando', '10-senalando', '11-senalando-arriba', '12-explicando', '13-leyendo', '14-orando',
  '15-busto-otro-angulo-sorpresa', '16-festejando', '18-sentado', '21-busto-frente', 'extra-signos-pregunta',
  'jesus-brazos-abiertos', 'jesus-ensenando-sentado'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }

const W = 1920, CY = 944, TAU = Math.PI * 2;
const cueIdx = (s, local) => { let i = 0; for (let k = 0; k < s.cueTimes.length; k++) if (local >= s.cueTimes[k][0]) i = k; return i; };
const since = (s, local, k) => local - (s.cueTimes[k] ? s.cueTimes[k][0] : 1e9);
const cueLen = (s, k) => s.cueTimes[k][1] - s.cueTimes[k][0];

const NARR = '#8fd694', MARIA = '#8cc8ff', JOSE = '#ffb36b', BRONCE = '#e0a45c', ANGEL = '#fff6dc';
const COLM = ['#e9a23b', '#58b6c8', '#c86ab0'];
// El narrador (dibujo del dueño, teñido de verde) o Jesús (sus dibujos, en rojo). Respira un poco.
const N = (ctx, name, x, foot, h, t, seed, pop = 9, o = {}) => pic(ctx, name, x, foot + Math.sin(t * 1.3 + seed) * 3, h, t, seed,
  { pop, tinte: name.startsWith('extra') ? null : name.startsWith('jesus') ? RED : NARR, ...o });

// ---------------------------------------------------------------- piezas
function estrellas(ctx, t, seed, { n = 80, y1 = 640, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.fillStyle = INK;
  for (let i = 0; i < n; i++) {
    const x = hz(seed + i) * W, y = hz(seed + i * 7.1) * y1, tw = 0.5 + 0.5 * Math.sin(t * (0.8 + hz(i) * 1.6) + i);
    ctx.globalAlpha = a * (0.2 + 0.6 * tw * hz(seed + i * 3));
    ctx.beginPath(); ctx.arc(x, y, 1.3 + hz(seed + i * 5) * 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// Luz que baja desde arriba (Dios no se dibuja). col = RED para Jesús.
function rayos(ctx, x, t, seed, a = 1, { y1 = 560, spread = 72, col = INK } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const g = ctx.createRadialGradient(x, -60, 10, x, -60, y1 * 1.15);
  g.addColorStop(0, col === RED ? 'rgba(227,57,60,0.24)' : 'rgba(243,240,232,0.15)'); g.addColorStop(1, 'rgba(11,11,13,0)');
  ctx.fillStyle = g; ctx.fillRect(x - y1 * 1.3, -60, y1 * 2.6, y1 * 1.3);
  for (let i = -5; i <= 5; i++) ln(ctx, [[x + i * 16, -20], [x + i * spread + Math.sin(t * 0.8 + i) * 8, y1 - Math.abs(i) * 30]], t, seed + i,
    { w: i % 2 ? 2.4 : 4, col, alpha: 0.75 - Math.abs(i) * 0.06, dash: [28, 20] });
  ctx.restore();
}
// Resplandor redondo (blanco, rojo o dorado).
function brillo(ctx, x, y, r, a = 1, col = INK) {
  if (a <= 0 || r <= 0) return;
  const c = col === RED ? '227,57,60' : col === GOLD ? '245,197,24' : '243,240,232';
  const g = ctx.createRadialGradient(x, y, r * 0.04, x, y, r);
  g.addColorStop(0, `rgba(${c},${0.34 * a})`); g.addColorStop(0.45, `rgba(${c},${0.12 * a})`); g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function luna(ctx, x, y, r, t, seed) {
  brillo(ctx, x, y, r * 3, 0.6);
  const out = ring(x, y, r, r, 0, TAU, 24);
  fillPoly(ctx, out, INK, 0.9);
  fillPoly(ctx, ring(x + r * 0.42, y - r * 0.18, r * 0.86, r * 0.86, 0, TAU, 24), BG, 1);
  ln(ctx, ring(x, y, r, r, 1.0, 5.3, 18), t, seed, { w: 3 });
}
// Ángel: figura de luz con alas (no se sabe cómo se ven; se dibuja como mensajero luminoso).
function angel(ctx, x, foot, h, t, seed, { a = 1, brazos = 'mano', dir = -1, cara = 'feliz', luz = 1 } = {}) {
  if (a <= 0) return {};
  const fy = foot + Math.sin(t * 1.2 + seed) * h * 0.015;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  brillo(ctx, x, fy - h * 0.55, h * 0.95, luz);
  const shY = fy - h * 0.8, flap = Math.sin(t * 1.5 + seed) * 0.07;
  // ala que sube por detrás del hombro y termina en punta arriba; el borde de abajo, en plumas
  const WG = [[0, 0], [0.05, -0.14], [0.13, -0.27], [0.23, -0.37], [0.33, -0.43], [0.41, -0.45], [0.43, -0.4], [0.37, -0.33], [0.4, -0.27], [0.32, -0.2],
    [0.35, -0.13], [0.26, -0.07], [0.28, 0], [0.18, 0.03], [0.19, 0.1], [0.1, 0.1], [0.08, 0.17], [0.02, 0.12]];
  for (const sg of [-1, 1]) {
    const bx = x + sg * h * 0.05, rot = sg * flap;
    const P = WG.map(([u, v]) => { const px = sg * u * h, py = v * h; return [bx + px * Math.cos(rot) - py * Math.sin(rot), shY + px * Math.sin(rot) + py * Math.cos(rot)]; });
    fillPoly(ctx, P); ln(ctx, P, t, seed + (sg > 0 ? 1 : 2), { w: Math.max(2.5, h * 0.007), close: true, sk: 0.4, col: ANGEL });
    for (const j of [7, 9, 11, 13, 15]) ln(ctx, [P[0], P[j]], t, seed + 3 + j, { w: Math.max(1.4, h * 0.0035), alpha: 0.55, col: ANGEL });
    hatch(ctx, P.slice(0, 8), t, seed + 20 + sg, { gap: Math.max(5, h * 0.016), a: 0.22, w: 1.3, col: ANGEL });
  }
  const r = persona(ctx, x, fy, h, t, seed + 30, { tipo: 'hombre', barba: false, col: ANGEL, brazos, dir, cara });
  ctx.restore();
  return r;
}
// El niño Jesús envuelto en pañales, acostado (cabeza a la izquierda). (x, y) = centro; s = largo. Contorno rojo y luz roja.
function bebe(ctx, x, y, s, t, seed, { a = 1, luz = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  brillo(ctx, x, y, s * 1.7 * (1 + 0.04 * Math.sin(t * 2)), luz, RED);
  const prev = tinta(RED), L = s, Hh = s * 0.36, lw = Math.max(3, s * 0.024);
  const body = ring(x + L * 0.1, y, L * 0.42, Hh * 0.5, 0, TAU, 22);
  fillPoly(ctx, body); ln(ctx, body, t, seed, { w: lw, close: true, sk: 0.4 });
  for (let i = 0; i < 4; i++) { const bx = x - L * 0.14 + i * L * 0.15; ln(ctx, [[bx, y - Hh * 0.44], [bx + L * 0.09, y + Hh * 0.44]], t, seed + 2 + i, { w: lw * 0.6, alpha: 0.8 }); }
  const hx = x - L * 0.36, hy = y - Hh * 0.04, hr = Hh * 0.44;
  const head = ring(hx, hy, hr, hr * 0.95, 0, TAU, 16); fillPoly(ctx, head); ln(ctx, head, t, seed + 8, { w: lw });
  const sl = Math.sin(t * 0.7 + seed) > -0.6;   // casi siempre dormido; a ratos abre los ojos
  for (const sg of [-1, 1]) {
    if (sl) ln(ctx, ring(hx + sg * hr * 0.36, hy - hr * 0.08, hr * 0.17, hr * 0.1, 0.2, Math.PI - 0.2, 5), t, seed + 10 + sg, { w: lw * 0.5 });
    else { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(hx + sg * hr * 0.36, hy - hr * 0.06, lw * 0.6, 0, TAU); ctx.fill(); }
  }
  ln(ctx, ring(hx, hy + hr * 0.34, hr * 0.2, hr * 0.1, 0.3, Math.PI - 0.3, 5), t, seed + 13, { w: lw * 0.45 });
  tinta(prev); ctx.restore();
}
// Pesebre con el niño adentro (footY = piso; w = ancho del pesebre).
function pesebreNino(ctx, x, footY, w, t, seed, { prog = 1, a = 1, luz = 1 } = {}) {
  pesebre(ctx, x, footY, w, t, seed, { prog });
  bebe(ctx, x, footY - w * 0.55 - w * 0.07, w * 0.56, t, seed + 50, { a: a * clamp((prog - 0.4) / 0.4), luz });
}
// Fogata de los pastores (fuego dorado).
function fogata(ctx, x, y, s, t, seed, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  brillo(ctx, x, y - s * 0.5, s * 3.4 * (1 + 0.05 * Math.sin(t * 7)), 0.9, GOLD);
  ln(ctx, [[x - s * 0.62, y], [x + s * 0.5, y - s * 0.2]], t, seed, { w: s * 0.11 });
  ln(ctx, [[x + s * 0.62, y], [x - s * 0.5, y - s * 0.2]], t, seed + 1, { w: s * 0.11 });
  for (let i = 0; i < 3; i++) {
    const fl = 0.8 + 0.22 * Math.sin(t * 9 + i * 2 + seed) + 0.1 * Math.sin(t * 17 + i), fx = x + (i - 1) * s * 0.22, fh = s * (i === 1 ? 1.15 : 0.75) * fl;
    const P = [[fx - s * 0.2, y - s * 0.12], [fx - s * 0.16, y - fh * 0.5], [fx + Math.sin(t * 6 + i) * s * 0.08, y - fh], [fx + s * 0.16, y - fh * 0.45], [fx + s * 0.2, y - s * 0.12]];
    fillPoly(ctx, P, GOLD, 0.3); ln(ctx, P, t, seed + 3 + i, { w: 3.5, col: GOLD, close: true, sk: 0.4 });
  }
  for (let i = 0; i < 6; i++) {   // chispas que suben
    const z = (t * 0.7 + i / 6) % 1;
    ctx.globalAlpha = a * (1 - z) * 0.9; ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.3 + t * 2) * s * 0.4, y - s * 0.6 - z * s * 2.2, 2.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// Lámpara de aceite (llama dorada).
function lampara(ctx, x, y, s, t, seed) {
  brillo(ctx, x + s * 0.4, y - s * 0.5, s * 3, 0.8, GOLD);
  const b = [[x - s * 0.5, y], [x - s * 0.55, y - s * 0.22], [x - s * 0.1, y - s * 0.35], [x + s * 0.5, y - s * 0.3], [x + s * 0.6, y - s * 0.2], [x + s * 0.2, y]];
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: 3.5, close: true, col: GOLD });
  const f = 1 + 0.15 * Math.sin(t * 11 + seed), F = [[x + s * 0.48, y - s * 0.32], [x + s * 0.5 + Math.sin(t * 7) * 3, y - s * 0.32 - s * 0.55 * f], [x + s * 0.62, y - s * 0.32]];
  fillPoly(ctx, F, GOLD, 0.5); ln(ctx, F, t, seed + 1, { w: 3, col: GOLD, close: true });
}
// Guirnalda de foquitos colgada de lado a lado (blancos y dorados que parpadean).
function guirnalda(ctx, x0, x1, y, sag, t, seed, n, prog = 1) {
  if (prog <= 0) return;
  const P = Array.from({ length: 31 }, (_, i) => { const u = i / 30; return [lerp(x0, x1, u), y + sag * 4 * u * (1 - u)]; });
  ln(ctx, P, t, seed, { w: 2.5, prog, alpha: 0.8 });
  for (let i = 1; i < n; i++) {
    const u = i / n; if (u > prog) break;
    const px = lerp(x0, x1, u), py = y + sag * 4 * u * (1 - u) + 14, on = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
    const col = i % 3 === 0 ? GOLD : INK;
    brillo(ctx, px, py, 34, on, col);
    ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * on; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(px, py, 6, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
}
// Caja de regalo con moño. cinta = color de la cinta (rojo = el regalo de Dios).
function regalo(ctx, x, foot, w, t, seed, { cinta = INK, a = 1, luz = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  if (luz > 0) brillo(ctx, x, foot - w * 0.5, w * 1.6, luz, cinta === RED ? RED : INK);
  const h = w * 0.78, lid = w * 0.2, lw = Math.max(3, w * 0.014);
  const box = [[x - w / 2, foot], [x - w / 2, foot - h + lid], [x + w / 2, foot - h + lid], [x + w / 2, foot]];
  const top = [[x - w * 0.56, foot - h + lid], [x - w * 0.56, foot - h], [x + w * 0.56, foot - h], [x + w * 0.56, foot - h + lid]];
  fillPoly(ctx, box); ln(ctx, box, t, seed, { w: lw, close: true, sk: 0.4 }); hatch(ctx, box, t, seed + 1, { gap: Math.max(6, w * 0.04), a: 0.3, w: 1.4 });
  fillPoly(ctx, top); ln(ctx, top, t, seed + 2, { w: lw, close: true });
  ln(ctx, [[x, foot], [x, foot - h]], t, seed + 3, { w: w * 0.07, col: cinta });
  ln(ctx, [[x - w * 0.56, foot - h + lid / 2], [x + w * 0.56, foot - h + lid / 2]], t, seed + 4, { w: w * 0.06, col: cinta });
  for (const sg of [-1, 1]) ln(ctx, ring(x + sg * w * 0.13, foot - h - w * 0.08, w * 0.14, w * 0.08, 0, TAU, 14), t, seed + 5 + sg, { w: lw * 1.2, col: cinta });
  ctx.restore();
}
// Hoja de calendario: argollas arriba, mes en la franja, día grande.
function calendario(ctx, x, y, w, h, t, seed, { mes = '', dia = '', prog = 1, diaCol = INK } = {}) {
  if (prog <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(prog / 0.3);
  const P = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 3], [x + w / 2 + 2, y + h / 2], [x - w / 2 - 2, y + h / 2 - 2]];
  fillPoly(ctx, P); ln(ctx, P, t, seed, { w: 5, close: true, sk: 0.4 });
  const band = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 3], [x + w / 2, y - h / 2 + h * 0.24], [x - w / 2, y - h / 2 + h * 0.24]];
  hatch(ctx, band, t, seed + 1, { gap: 9, a: 0.35, w: 1.4 }); ln(ctx, band.slice(2), t, seed + 2, { w: 4 });
  for (const u of [-0.3, 0.3]) ln(ctx, ring(x + u * w, y - h / 2, w * 0.035, h * 0.06, Math.PI * 0.9, Math.PI * 2.1, 10), t, seed + 3 + u, { w: 4 });
  if (mes) txt(ctx, mes, x, y - h / 2 + h * 0.13, h * 0.11, t, seed + 5, { outline: 0.3 });
  if (dia) txt(ctx, dia, x, y + h * 0.12, h * 0.42, t, seed + 6, { col: diaCol, prog: clamp((prog - 0.3) / 0.5) });
  ctx.restore();
}
// Columna romana (palacio de César).
function columna(ctx, x, foot, h, t, seed, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  const w = h * 0.1, P = [[x - w / 2, foot - h * 0.06], [x - w / 2, foot - h * 0.94], [x + w / 2, foot - h * 0.94], [x + w / 2, foot - h * 0.06]];
  fillPoly(ctx, P); ln(ctx, P, t, seed, { w: 4, close: true });
  for (let i = -1; i <= 1; i++) ln(ctx, [[x + i * w * 0.25, foot - h * 0.08], [x + i * w * 0.25, foot - h * 0.92]], t, seed + 2 + i, { w: 2, alpha: 0.6 });
  for (const [yy, ww] of [[foot, 0.8], [foot - h * 0.06, 0.65], [foot - h * 0.94, 0.65], [foot - h, 0.8]]) {
    const b = [[x - w * ww, yy], [x + w * ww, yy], [x + w * ww, yy - (yy === foot || yy === foot - h * 0.94 ? h * 0.06 : -h * 0.0)], [x - w * ww, yy - (yy === foot || yy === foot - h * 0.94 ? h * 0.06 : 0)]];
    ln(ctx, b, t, seed + 6 + yy, { w: 3.5 });
  }
  ctx.restore();
}
// Soldado romano: persona de bronce + casco con cresta, lanza y escudo largo.
function soldado(ctx, x, foot, h, t, seed, o = {}) {
  const r = persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: false, cara: 'serio', brazos: 'carga', col: BRONCE, ...o });
  if (!r.cabeza) return r;
  const prevInk = tinta(BRONCE), [hx, hy] = r.cabeza, rr = h * 0.085, dir = o.dir ?? 1;
  ctx.save(); ctx.globalAlpha *= clamp((o.prog ?? 1) / 0.25);
  const helm = ring(hx, hy + rr * 0.75, rr * 1.05, rr * 0.95, Math.PI, TAU, 14);
  fillPoly(ctx, helm); ln(ctx, helm, t, seed + 90, { w: 3.5 });
  const crest = ring(hx, hy + rr * 0.1, rr * 0.9, rr * 0.65, Math.PI * 1.05, Math.PI * 1.95, 10);
  ln(ctx, crest, t, seed + 91, { w: Math.max(4, h * 0.02) });
  const hand = r.manoAdelante, tip = [hand[0] + dir * h * 0.03, hand[1] - h * 0.6];
  ln(ctx, [[hand[0], hand[1] + h * 0.12], tip], t, seed + 92, { w: Math.max(3, h * 0.012) });
  ln(ctx, [[tip[0] - h * 0.02, tip[1] + h * 0.05], tip, [tip[0] + h * 0.02, tip[1] + h * 0.05]], t, seed + 93, { w: Math.max(3, h * 0.01) });
  const sx = x - dir * h * 0.09, sh = [[sx - h * 0.1, foot - h * 0.68], [sx + h * 0.1, foot - h * 0.68], [sx + h * 0.1, foot - h * 0.3], [sx - h * 0.1, foot - h * 0.3]];
  fillPoly(ctx, sh); ln(ctx, sh, t, seed + 94, { w: Math.max(3, h * 0.01), close: true }); hatch(ctx, sh, t, seed + 95, { gap: 7, a: 0.35, w: 1.3 });
  ctx.restore(); tinta(prevInk);
  return r;
}
// Belén de noche (o de día): un cerro con casitas. (x, footY) = pie del cerro; s = escala.
function belen(ctx, x, footY, s, t, seed, { luz = true, prog = 1 } = {}) {
  if (prog <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(prog / 0.4);
  const hill = [[x - 420 * s, footY], [x - 300 * s, footY - 80 * s], [x - 120 * s, footY - 140 * s], [x + 120 * s, footY - 150 * s], [x + 310 * s, footY - 90 * s], [x + 440 * s, footY]];
  fillPoly(ctx, hill); ln(ctx, hill, t, seed, { w: 4, sk: 0.4 }); hatch(ctx, hill, t, seed + 1, { gap: 12, a: 0.2, w: 1.4 });
  const HS = [[-230, 120, 90, 1, -95], [-90, 140, 110, -1, -138], [60, 130, 100, 1, -146], [200, 115, 85, -1, -122], [-10, 100, 150, 1, -150]];
  HS.forEach(([dx, w, h, side, dy], i) => casa(ctx, x + dx * s, footY + dy * s, w * s, h * s, t, seed + 3 + i, { side, luz, escalera: false, toldo: false }));
  ctx.restore();
}
function corazon(ctx, x, y, r, t, seed, { col = INK, prog = 1 } = {}) {
  if (prog <= 0) return [];
  const pts = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return [x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  if (prog >= 1) fillPoly(ctx, pts);
  ln(ctx, pts, t, seed, { w: 6, col, close: true, prog, sk: 0.5 });
  if (prog >= 1) hatch(ctx, pts, t, seed + 1, { gap: 10, a: 0.3, col });
  return pts;
}
// Globo de pensamiento (o sueño) con colita hacia «de»; fn dibuja lo de adentro.
function pensamiento(ctx, x, y, rx, ry, de, t, seed, a, fn) {
  if (a <= 0) return;
  const pts = Array.from({ length: 64 }, (_, i) => { const an = i / 64 * TAU, b = 1 + 0.07 * Math.abs(Math.sin(an * 6)); return [x + Math.cos(an) * rx * b, y + Math.sin(an) * ry * b]; });
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, r = 14 + i * 9; const c = ring(lerp(de[0], x - rx * 0.6, u), lerp(de[1], y + ry * 0.7, u), r, r, 0, TAU, 12); fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 3 }); }
  fillPoly(ctx, pts); ln(ctx, pts, t, seed + 5, { w: 4, close: true });
  ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip(); fn(); ctx.restore();
  ctx.restore();
}
// Alguien acostado durmiendo, tapado con una cobija («z» que suben). (x, y) = piso de la cama.
function durmiendo(ctx, x, y, s, t, seed, col = INK) {
  const prev = tinta(col), br = Math.sin(t * 1.4) * 7 * s;
  const bed = [[x - 470 * s, y], [x - 470 * s, y - 70 * s], [x + 470 * s, y - 70 * s], [x + 470 * s, y]];
  tinta(INK); fillPoly(ctx, bed); ln(ctx, bed, t, seed, { w: 4, close: true }); hatch(ctx, bed, t, seed + 1, { gap: 10, a: 0.3, w: 1.4 });
  tinta(col);
  const pil = ring(x - 360 * s, y - 100 * s, 110 * s, 40 * s, 0, TAU, 18);
  tinta(INK); fillPoly(ctx, pil); ln(ctx, pil, t, seed + 2, { w: 4 }); tinta(col);
  const hx = x - 330 * s, hy = y - 170 * s, hr = 62 * s;
  const head = ring(hx, hy, hr, hr * 1.05, 0, TAU, 16); fillPoly(ctx, head); ln(ctx, head, t, seed + 3, { w: 4.5 });
  ln(ctx, ring(hx - hr * 0.05, hy + hr * 0.45, hr * 0.8, hr * 0.55, 0.2, Math.PI - 0.2, 10), t, seed + 4, { w: 3, alpha: 0.8 });   // barba
  for (const sg of [-1, 1]) ln(ctx, ring(hx + sg * hr * 0.38, hy - hr * 0.15, hr * 0.2, hr * 0.1, 0.2, Math.PI - 0.2, 5), t, seed + 5 + sg, { w: 3 });
  const bl = [[x - 250 * s, y - 70 * s], [x - 260 * s, y - 150 * s - br], [x - 120 * s, y - 210 * s - br], [x + 120 * s, y - 200 * s - br], [x + 320 * s, y - 160 * s - br * 0.5], [x + 430 * s, y - 70 * s]];
  fillPoly(ctx, bl); ln(ctx, bl, t, seed + 8, { w: 5, sk: 0.5 }); hatch(ctx, bl, t, seed + 9, { gap: 12, a: 0.4, cross: true, w: 1.5 });
  tinta(prev);
  for (let i = 0; i < 3; i++) {
    const z = (t * 0.45 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = 1 - z;
    txt(ctx, 'z', hx + 60 * s + z * 160 * s + i * 22, hy - 110 * s - z * 180 * s, (40 + z * 36) * s, t, seed + 10 + i, { weight: 700 });
    ctx.restore();
  }
}
// Cuarto por dentro: pared, piso y una ventana (de día o de noche con luna).
function cuarto(ctx, t, seed, { noche = false, vx = 1450, lamp = true } = {}) {
  ln(ctx, [[-60, 820], [1980, 812]], t, seed, { w: 5 });
  hatch(ctx, [[-60, 820], [1980, 812], [1980, 1100], [-60, 1100]], t, seed + 1, { gap: 18, a: 0.16, ang: 0.08 });
  const win = [[vx - 150, 200], [vx + 150, 196], [vx + 152, 520], [vx - 148, 524]];
  fillPoly(ctx, win); ln(ctx, win, t, seed + 2, { w: 5, close: true });
  ln(ctx, [[vx, 198], [vx, 522]], t, seed + 3, { w: 3 }); ln(ctx, [[vx - 150, 360], [vx + 151, 358]], t, seed + 4, { w: 3 });
  ctx.save(); ctx.beginPath(); win.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip();
  if (noche) { estrellas(ctx, t, seed + 5, { n: 30, y1: 520 }); luna(ctx, vx + 60, 280, 36, t, seed + 6); }
  else { sol(ctx, vx - 50, 300, 40, t, seed + 6); nubeSuave(ctx, vx + 80, 420, 0.5, t, seed + 7); }
  ctx.restore();
  for (let i = 0; i < 7; i++) ln(ctx, [[-60, 120 + i * 110 + hz(seed + i) * 20], [vx - 220, 116 + i * 110 + hz(seed + i * 3) * 20]], t, seed + 10 + i, { w: 1.5, alpha: 0.18 });   // piedras de la pared
  if (lamp) { ln(ctx, [[220, 560], [420, 556]], t, seed + 20, { w: 5 }); lampara(ctx, 320, 552, 60, t, seed + 21); }
}
function cerrosNoche(ctx, t, seed, y = 700) {
  cerros(ctx, y - 60, t, seed, { amp: 110, alpha: 0.45, picos: 3 });
  cerros(ctx, y + 10, t, seed + 1, { amp: 60, alpha: 0.75, picos: 5 });
  suelo(ctx, y + 80, t, seed + 2, { n: 30 });
}
function fila(ctx, list, t, seed, k = 9) {
  list.forEach(([x, foot, h, o], i) => persona(ctx, x, foot, h, t, seed + i * 13, { prog: (k - i * 0.1) / 0.4, ...o }));
}
// Caravana de magos (gorro frigio, sin corona: Mateo dice «magos», no reyes).
function caravana(ctx, x0, G, k, t, seed, { dir = 1, n = 3, paso = 1.1 } = {}) {
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 - dir * i * 330 * k;
    camello(ctx, x - dir * 150 * k, G, 0.62 * k, t, seed + i * 10, { dir, paso, fase: i * 1.3 });
    persona(ctx, x + dir * 60 * k, G, 300 * k, t, seed + i * 10 + 5, { tipo: 'rey', dir, paso, fase: i * 1.3 + 0.5, col: COLM[i % 3], corona: false, gorro: true, brazos: i === 0 ? 'senalar' : 'normal' });
  }
}
function tumba(ctx, x, y, s, t, seed, abre = 0, col = RED) {
  const rock = [[x - 260 * s, y], [x - 230 * s, y - 180 * s], [x - 120 * s, y - 260 * s], [x + 60 * s, y - 270 * s], [x + 210 * s, y - 200 * s], [x + 270 * s, y]];
  fillPoly(ctx, rock); hatch(ctx, rock, t, seed + 1, { gap: 10, a: 0.35, w: 1.5 }); ln(ctx, rock, t, seed, { w: 5, sk: 0.5 });
  const door = ring(x - 20 * s, y, 85 * s, 120 * s, Math.PI, TAU, 14);
  fillPoly(ctx, door, BG);
  if (abre > 0) { brillo(ctx, x - 20 * s, y - 60 * s, 260 * s, abre, col); ctx.save(); ctx.globalAlpha = abre; for (let i = -3; i <= 3; i++) ln(ctx, [[x - 20 * s + i * 20 * s, y - 60 * s], [x - 20 * s + i * 80 * s, y + 60 * s]], t, seed + 20 + i, { col, w: 3, alpha: 0.8 }); ctx.restore(); }
  ln(ctx, door, t, seed + 2, { w: 4 });
  const sx = x - 20 * s + abre * 210 * s, stone = ring(sx, y - 95 * s, 95 * s, 95 * s, 0, TAU, 18);
  fillPoly(ctx, stone); ln(ctx, stone, t, seed + 3, { w: 5, sk: 0.5 }); hatch(ctx, stone, t, seed + 4, { gap: 8, a: 0.3, w: 1.4 });
  ln(ctx, [[x - 380 * s, y + 2], [x + 380 * s, y + 4]], t, seed + 6, { w: 3 });
}
// Mundo: círculo rayado con manchas de continentes.
function globo(ctx, x, y, r, t, seed, prog = 1) {
  if (prog <= 0) return;
  const c = ring(x, y, r, r, 0, TAU, 40);
  fillPoly(ctx, c); hatch(ctx, c, t, seed, { gap: 12, a: 0.18, w: 1.3 }); ln(ctx, c, t, seed + 1, { w: 5, prog, sk: 0.4 });
  if (prog < 1) return;
  const blobs = [[-0.35, -0.3, 0.32, 0.28], [-0.15, 0.35, 0.2, 0.35], [0.3, -0.25, 0.3, 0.22], [0.42, 0.15, 0.2, 0.25], [0.6, -0.5, 0.12, 0.1]];
  ctx.save(); ctx.beginPath(); c.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip();
  blobs.forEach(([u, v, a, b], i) => { const off = ((t * 0.04 + 1) % 1) * r * 0.3; const P = ring(x + u * r - off, y + v * r, a * r, b * r, 0, TAU, 14).map(([px, py], j) => [px + (hz(seed + i * 9 + j) - 0.5) * r * 0.08, py + (hz(seed + i * 7 + j) - 0.5) * r * 0.08]);
    fillPoly(ctx, P); ln(ctx, P, t, seed + 5 + i, { w: 3, close: true }); hatch(ctx, P, t, seed + 10 + i, { gap: 6, a: 0.5, w: 1.2, cross: true }); });
  ctx.restore();
  ln(ctx, ring(x, y, r * 0.45, r, 0, TAU, 30), t, seed + 20, { w: 1.5, alpha: 0.35 }); ln(ctx, [[x - r, y], [x + r, y]], t, seed + 21, { w: 1.5, alpha: 0.35 });
}
// Mapa a mano de Israel en tiempos de Jesús (aproximado): grados → pantalla.
const lonX = (g) => 760 + (g - 35.25) * 376, latY = (g) => 80 + (33.0 - g) * 444, PM = ([la, lo]) => [lonX(lo), latY(la)];
const COSTA_I = [[33.4, 35.22], [33.27, 35.2], [33.08, 35.1], [32.93, 35.07], [32.82, 34.98], [32.83, 34.95], [32.6, 34.92], [32.5, 34.89], [32.33, 34.85],
  [32.05, 34.75], [31.8, 34.64], [31.67, 34.55], [31.52, 34.43], [31.3, 34.25], [31.0, 34.2]];
const GALILEA = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [32.83 + Math.sin(a) * 0.095 * (1 + 0.15 * Math.cos(a)), 35.59 + Math.cos(a) * 0.065]; });
const MUERTO = [[31.77, 35.47], [31.76, 35.58], [31.5, 35.6], [31.25, 35.55], [31.05, 35.47], [31.1, 35.41], [31.4, 35.4], [31.6, 35.43]];
const JORDAN = [[32.71, 35.57], [32.6, 35.56], [32.48, 35.58], [32.35, 35.55], [32.2, 35.57], [32.05, 35.54], [31.92, 35.55], [31.77, 35.55]];
const NAZARET = [32.70, 35.30], BELEN = [31.70, 35.20], JERUSALEN = [31.78, 35.23], JERICO = [31.87, 35.44];
const RUTA = [NAZARET, [32.6, 35.42], [32.45, 35.53], [32.2, 35.52], [31.95, 35.47], JERICO, [31.82, 35.32], JERUSALEN, BELEN];
function mapaIsrael(ctx, t, seed, prog) {
  const C = COSTA_I.map(PM), sea = [...C, [-100, latY(31.0)], [-100, latY(33.4)]];
  hatch(ctx, sea, t, seed, { gap: 16, a: 0.16 * clamp(prog * 2), w: 1.4, ang: -0.08 });
  ln(ctx, C, t, seed + 1, { w: 4, prog, sk: 0.4 });
  const g = GALILEA.map(PM), m = MUERTO.map(PM);
  if (prog > 0.4) {
    fillPoly(ctx, g); ln(ctx, g, t, seed + 2, { w: 3.5, close: true }); hatch(ctx, g, t, seed + 3, { gap: 6, a: 0.4, w: 1.2 });
    fillPoly(ctx, m); ln(ctx, m, t, seed + 4, { w: 3.5, close: true }); hatch(ctx, m, t, seed + 5, { gap: 7, a: 0.4, w: 1.2 });
    ln(ctx, JORDAN.map(PM), t, seed + 6, { w: 2.6, alpha: 0.7 });
    txt(ctx, 'MAR', lonX(34.35), latY(32.55), 40, t, seed + 7, { weight: 700, outline: 0.3 });
    txt(ctx, 'MEDITERRÁNEO', lonX(34.35), latY(32.45), 40, t, seed + 8, { weight: 700, outline: 0.3 });
  }
}
function punto(ctx, p, nombre, t, seed, a = 1, { col = INK, dx = 0, dy = -44, align = 'center' } = {}) {
  if (a <= 0) return;
  const [x, y] = PM(p);
  ctx.save(); ctx.globalAlpha *= clamp(a);
  fillPoly(ctx, ring(x, y, 12, 12, 0, TAU, 10), col, 1);
  ln(ctx, ring(x, y, 20, 20, 0, TAU, 12), t, seed, { w: 3, col });
  txt(ctx, nombre, x + dx, y + dy, 44, t, seed + 1, { outline: 0.3, align });
  ctx.restore();
}
// Calle de Belén llena de gente (como la ciudad viva de Jonás). José y María llegan con su burro por la derecha.
function calle(ctx, t, seed, k) {
  nubeSuave(ctx, 420, 150, 0.9, t, seed); nubeSuave(ctx, 1250, 120, 0.7, t, seed + 1);
  pajaros(ctx, 760 + Math.sin(t * 0.3) * 80, 200, 5, t, seed + 2);
  const HS = [[150, 290, 230, 1], [460, 250, 190, -1], [760, 300, 250, 1], [1100, 260, 220, -1], [1420, 280, 240, 1], [1760, 290, 230, -1]];
  HS.forEach(([x, w, h, side], i) => casa(ctx, x, 645, w, h, t, seed + 10 + i, { side, toldo: i % 2 === 0, escalera: i % 3 === 1 }));
  palmera(ctx, 960, 655, 400, t, seed + 20); palmera(ctx, 1290, 660, 340, t, seed + 21, { lean: -0.15 });
  suelo(ctx, 655, t, seed + 22, { n: 34 });
  persona(ctx, 330, 790, 300, t, seed + 25, { tipo: 'mujer', brazos: 'mano', dir: 1 });
  puesto(ctx, 330, 790, 250, t, seed + 30);
  camello(ctx, 1240, 800, 0.42, t, seed + 32, { dir: -1 });
  persona(ctx, 1080, 800, 300, t, seed + 33, { tipo: 'hombre', dir: 1, paso: 0.9 });
  persona(ctx, 700, 805, 290, t, seed + 34, { tipo: 'anciano', baston: true, dir: -1, paso: 0.6 });
  gallina(ctx, 860, 815, 0.55, t, seed + 35);
  const ov = 1440 - k * 28;
  for (let i = 0; i < 3; i++) oveja(ctx, ov + i * 95, 852 + (i % 2) * 10, 0.4, t, seed + 40 + i, { dir: -1 });
  persona(ctx, ov + 330, 862, 330, t, seed + 44, { tipo: 'anciano', baston: true, paso: 0.8, dir: -1 });
  const jb = (ph) => Math.abs(Math.sin(t * 4 + ph)) * 26;
  persona(ctx, 820, 930 - jb(0), 270, t, seed + 50, { tipo: 'nino', brazos: 'arriba', cara: 'feliz', dir: 1 });
  persona(ctx, 990, 935 - jb(1.4), 250, t, seed + 51, { tipo: 'nina', brazos: 'arriba', cara: 'feliz', dir: -1 });
  const fx = 190 + k * 50;
  persona(ctx, fx - 150, 965, 450, t, seed + 60, { tipo: 'mujer', cantaro: true, paso: 1.1, dir: 1 });
  const pa = persona(ctx, fx, 970, 480, t, seed + 61, { tipo: 'hombre', paso: 1.1, dir: 1 });
  const hi = persona(ctx, fx + 125, 975, 290, t, seed + 62, { tipo: 'nino', paso: 1.1, dir: 1, cara: 'feliz', brazos: 'mano' });
  if (pa.manoD && hi.manoI) manos(ctx, pa.manoD, hi.manoI, t, seed + 63);
  const gx = 1640 - k * 40;   // José y María, cansados del camino
  burro(ctx, gx + 300, 985, 0.62, t, seed + 70, { dir: -1, paso: 0.8 });
  persona(ctx, gx + 150, 985, 520, t, seed + 71, { tipo: 'hombre', col: JOSE, paso: 0.8, dir: -1, cara: 'serio', brazos: 'jalar' });
  persona(ctx, gx - 60, 980, 490, t, seed + 72, { tipo: 'mujer', col: MARIA, paso: 0.8, dir: -1, cara: 'serio' });
}
// Texto grande que se escribe; devuelve nada. u0..u1 = tramo de la frase en que se escribe.
const escribe = (ctx, str, x, y, size, t, seed, u, u0, dur = 0.25, o = {}) => txt(ctx, str, x, y, size, t, seed, { prog: (u - u0) / dur, ...o });

// ---------------------------------------------------------------- escenas (una composición por frase)
// ci = frase actual, k = segundos desde que empezó la frase, u = k / duración de la frase, L = segundos de la escena.
const SCENES = {
  // ---------- ¿Qué es la Navidad? ----------
  inicio(ctx, { t, ci, k, u, L }) {
    if (ci === 0) {
      estrellas(ctx, t, 10, { y1: 430 }); luna(ctx, 1720, 120, 44, t, 11);
      guirnalda(ctx, -40, 1960, 150, 80, t, 20, 26, clamp(L / 1.4));
      const HS = [[150, 300, 240, 1], [470, 260, 200, -1], [790, 320, 270, 1], [1130, 280, 230, -1], [1460, 300, 250, 1], [1790, 280, 220, -1]];
      HS.forEach(([x, w, h, side], i) => casa(ctx, x, 700, w, h, t, 12 + i, { side, luz: true, escalera: false, toldo: i % 2 === 0 }));
      guirnalda(ctx, -40, 1960, 300, 50, t, 21, 22, clamp((L - 0.6) / 1.4));
      suelo(ctx, 700, t, 22, { n: 34 });
      const fx = 420 + k * 34;
      persona(ctx, fx - 230, 1080, 640, t, 23, { tipo: 'mujer', paso: 0.9, dir: 1, cara: 'feliz', canasta: true });
      const pa = persona(ctx, fx, 1090, 690, t, 24, { tipo: 'hombre', paso: 0.9, dir: 1, cara: 'feliz' });
      const hi = persona(ctx, fx + 190, 1095, 400, t, 25, { tipo: 'nino', paso: 0.9, dir: 1, cara: 'feliz', brazos: 'mano' });
      if (pa.manoD && hi.manoI) manos(ctx, pa.manoD, hi.manoI, t, 26);
      persona(ctx, 1500, 1090, 660, t, 27, { tipo: 'anciano', dir: -1, cara: 'feliz', baston: true });
      persona(ctx, 1700, 1095, 420, t, 28, { tipo: 'nina', dir: -1, cara: 'feliz', brazos: 'arriba' });
    } else if (ci === 1) {
      estrellas(ctx, t, 30, { a: 0.5, y1: 520 });
      guirnalda(ctx, 760, 1960, 110, 40, t, 36, 14);
      N(ctx, '12-explicando', 420, 1150, 990, t, 31, k);
      escribe(ctx, 'NAVIDAD', 1260, 300, 150, t, 32, u, 0.05);
      flecha(ctx, [1260, 390], [1260, 490], 0, t, 33, (u - 0.3) / 0.12, { col: INK });
      escribe(ctx, '«natividad»', 1260, 570, 100, t, 34, u, 0.35, 0.2, { weight: 700 });
      escribe(ctx, '= nacimiento', 1260, 700, 96, t, 35, u, 0.62, 0.2, { weight: 700 });
      ln(ctx, [[1080, 760], [1480, 764]], t, 37, { w: 6, col: RED, prog: (u - 0.78) / 0.12 });
    } else {
      estrellas(ctx, t, 40, { y1: 600 });
      rayos(ctx, 720, t, 41, clamp(k / 0.6), { y1: 600, col: RED });
      suelo(ctx, 800, t, 42, { x0: 300, x1: 1150, n: 14 });
      pesebreNino(ctx, 720, 800, 460, t, 43, { prog: clamp(k / 0.7) });
      N(ctx, '11-senalando-arriba', 1460, 1150, 990, t, 44, k - 0.2);
    }
  },

  // ---------- Una promesa antigua ----------
  promesa(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      rayos(ctx, 960, t, 50, clamp(k / 0.6), { y1: 520 });
      nubeSuave(ctx, 300, 180, 1, t, 51); nubeSuave(ctx, 1600, 220, 0.8, t, 52);
      cerros(ctx, 640, t, 53, { amp: 70, alpha: 0.5, picos: 4 }); suelo(ctx, 740, t, 54);
      palmera(ctx, 250, 760, 420, t, 55); palmera(ctx, 1700, 760, 380, t, 56, { lean: -0.12 });
      arbol(ctx, 960, 770, 640, t, 57, clamp(k / 0.6), { nFrutas: 0 });
      persona(ctx, 560, 1120, 860, t, 58, { tipo: 'hombre', col: '#b5e06b', dir: 1, cara: 'triste', barba: true });
      persona(ctx, 1380, 1120, 820, t, 59, { tipo: 'mujer', col: '#ff9ec7', dir: -1, cara: 'triste' });
    } else if (ci === 1) {
      cerros(ctx, 560, t, 60, { amp: 60, alpha: 0.4, picos: 4 }); suelo(ctx, 760, t, 61, { n: 30 });
      serpiente(ctx, 1000, 720, 1000, t, 62, clamp(k / 0.5), { amp: 40, w: 80, dir: 1 });
      // el talón del descendiente (rojo: Jesús) baja sobre la cabeza de la serpiente
      const d = easeIn(clamp((u - 0.35) / 0.35)), fy = lerp(260, 690, d), fx = 1080;
      const prev = tinta(RED);
      brillo(ctx, fx + 60, fy - 80, 360, clamp(u / 0.4), RED);
      const leg = [[fx - 70, -40], [fx - 60, fy - 150], [fx - 80, fy - 10], [fx + 200, fy], [fx + 210, fy - 50], [fx + 60, fy - 120], [fx + 60, -40]];
      fillPoly(ctx, leg); ln(ctx, leg, t, 63, { w: 6, sk: 0.4 });
      ln(ctx, [[fx - 70, fy - 70], [fx + 120, fy - 70]], t, 64, { w: 4 }); ln(ctx, [[fx + 40, fy - 110], [fx + 70, fy - 30]], t, 65, { w: 4 });   // correas de la sandalia
      tinta(prev);
      if (d >= 1) for (let i = 0; i < 6; i++) { const a = -Math.PI + i * Math.PI / 5; ln(ctx, [[fx - 40 + Math.cos(a) * 60, 720 + Math.sin(a) * 30], [fx - 40 + Math.cos(a) * 110, 720 + Math.sin(a) * 60]], t, 66 + i, { w: 4, col: RED, prog: (u - 0.7) / 0.1 }); }
    } else {
      estrellas(ctx, t, 70, { a: 0.4, y1: 500 });
      N(ctx, '01-neutral', 430, 1150, 990, t, 71, k);
      const c = 1300, cy = 470, j = easeIO(clamp((u - 0.25) / 0.45));
      const pts = corazon(ctx, c, cy, 300, t, 72, { prog: clamp(k / 0.6) });
      if (pts.length && j < 1) ln(ctx, [[c - 30, cy - 200], [c + 20, cy - 110], [c - 40, cy - 20], [c + 30, cy + 70], [c - 10, cy + 160], [c + 10, cy + 260]], t, 73, { w: 26 * (1 - j), col: BG, j: 0.5 });
      if (j > 0.3) for (let i = 0; i < 5; i++) { const y = cy - 170 + i * 85; ln(ctx, [[c - 34, y - 14], [c + 34, y + 14]], t, 74 + i, { w: 5, col: RED, prog: (j - 0.3 - i * 0.1) / 0.2 }); ln(ctx, [[c - 34, y + 14], [c + 34, y - 14]], t, 80 + i, { w: 5, col: RED, prog: (j - 0.35 - i * 0.1) / 0.2 }); }
    }
  },

  // ---------- profetas ----------
  profetas(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      flecha(ctx, [160, 150], [1760, 150], 0, t, 90, k / 1.2, { col: INK, w: 5 });
      txt(ctx, 'siglos', 960, 110, 46, t, 91, { weight: 700, prog: (k - 0.8) / 0.4 });
      [[330, 700], [750, 760], [1170, 740], [1590, 780]].forEach(([x, h], i) => {
        persona(ctx, x, 1060, h, t, 92 + i * 7, { tipo: 'anciano', barbaL: 1.6, brazos: 'carga', dir: 1, cara: 'serio', prog: (k - i * 0.45) / 0.4 });
        rollo(ctx, x + 40, 250, 150, 80, t, 120 + i, (k - i * 0.45 - 0.3) / 0.5);
      });
    } else if (ci === 1) {
      persona(ctx, 480, 1150, 1000, t, 130, { tipo: 'anciano', barbaL: 1.8, brazos: 'carga', dir: 1, cara: 'feliz' });
      txt(ctx, 'ISAÍAS', 480, 120, 60, t, 131, { weight: 700, outline: 0.3 });
      rollo(ctx, 1250, 460, 760, 420, t, 132, clamp(k / 0.7), { lineas: false });
      escribe(ctx, '«La virgen dará', 1250, 360, 58, t, 133, u, 0.15, 0.25, { weight: 700 });
      escribe(ctx, 'a luz un hijo…»', 1250, 440, 58, t, 134, u, 0.35, 0.25, { weight: 700 });
      escribe(ctx, '~EMANUEL~', 1250, 560, 110, t, 135, u, 0.7, 0.2);
    } else {
      cerros(ctx, 600, t, 140, { amp: 60, alpha: 0.4, picos: 4 });
      belen(ctx, 640, 760, 1.15, t, 141, { luz: false, prog: clamp(k / 0.6) });
      txt(ctx, 'BELÉN', 640, 360, 90, t, 142, { prog: (k - 0.5) / 0.5 });
      ln(ctx, ring(640, 600, 520, 300, 0, TAU, 40), t, 143, { w: 6, col: RED, prog: (u - 0.45) / 0.3 });
      persona(ctx, 1460, 1150, 1000, t, 144, { tipo: 'anciano', barbaL: 1.4, brazos: 'senalar', dir: -1, cara: 'feliz' });
      txt(ctx, 'MIQUEAS', 1180, 190, 60, t, 145, { weight: 700, outline: 0.3 });
    }
  },

  // ---------- la espera ----------
  espera(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      for (let i = 0; i < 14; i++) {   // hojas del calendario que caen
        const z = (t * 0.22 + i / 14) % 1, x = 900 + hz(i) * 900 + Math.sin(t + i) * 40, y = -60 + z * 900;
        ctx.save(); ctx.globalAlpha = 0.55 * Math.sin(z * Math.PI); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3 + i) * 0.6);
        const p = [[-34, -42], [34, -42], [34, 42], [-34, 42]]; fillPoly(ctx, p); ln(ctx, p, t, 150 + i, { w: 3, close: true }); ln(ctx, [[-34, -22], [34, -22]], t, 170 + i, { w: 2 });
        ctx.restore();
      }
      const rock = [[180, 1100], [200, 930], [330, 880], [640, 890], [720, 960], [730, 1100]];
      fillPoly(ctx, rock); ln(ctx, rock, t, 151, { w: 5, sk: 0.5 }); hatch(ctx, rock, t, 152, { gap: 11, a: 0.3, w: 1.4 });
      N(ctx, '18-sentado', 460, 1110, 880, t, 153, k);
      const n = Math.round(400 * easeIO(clamp((u - 0.1) / 0.6)));
      txt(ctx, String(n), 1330, 380, 250, t, 154, { prog: k / 0.3 });
      txt(ctx, 'años', 1330, 590, 96, t, 155, { weight: 700, prog: (k - 0.3) / 0.3 });
    } else {
      estrellas(ctx, t, 160, { n: 150, y1: 640 }); luna(ctx, 1640, 150, 40, t, 161);
      cerrosNoche(ctx, t, 162, 680);
      persona(ctx, 520, 1150, 960, t, 163, { tipo: 'anciano', barbaL: 1.6, dir: 1, cara: 'serio', baston: true });
      persona(ctx, 900, 1130, 820, t, 164, { tipo: 'mujer', dir: 1, cara: 'serio', brazos: 'orar' });
      persona(ctx, 1170, 1110, 500, t, 165, { tipo: 'nino', dir: -1, cara: 'serio', brazos: 'senalar' });
      persona(ctx, 1470, 1150, 900, t, 166, { tipo: 'hombre', dir: -1, cara: 'serio' });
    }
  },

  // ---------- El anuncio ----------
  nazaret(ctx, { t, ci, k }) {
    sol(ctx, 1620, 160, 52, t, 200);
    nubeSuave(ctx, 380, 200, 1, t, 201); nubeSuave(ctx, 1180, 150, 0.7, t, 202);
    pajaros(ctx, 900 + Math.sin(t * 0.3) * 80, 240, 4, t, 203);
    cerros(ctx, 600, t, 204, { amp: 100, alpha: 0.5, picos: 3 });
    if (ci === 0) {
      [[230, 230, 180, 1], [480, 200, 150, -1], [1300, 250, 190, 1], [1580, 210, 160, -1]].forEach(([x, w, h, side], i) => casa(ctx, x, 700, w, h, t, 205 + i, { side, toldo: i % 2 === 0 }));
      palmera(ctx, 760, 710, 380, t, 210); palmera(ctx, 1800, 710, 330, t, 211, { lean: -0.15 });
      suelo(ctx, 700, t, 212, { n: 30 });
      txt(ctx, 'NAZARET', 1450, 330, 70, t, 213, { weight: 700, outline: 0.3, prog: (k - 0.3) / 0.5 });
      gallina(ctx, 1500, 860, 0.6, t, 214, { dir: -1 });
      persona(ctx, 820 + k * 30, 1140, 960, t, 215, { tipo: 'mujer', col: MARIA, cantaro: true, paso: 0.6, dir: 1, cara: 'feliz' });
    } else {
      casa(ctx, 260, 700, 300, 220, t, 220, { side: 1, toldo: true });
      suelo(ctx, 700, t, 221, { n: 30 });
      persona(ctx, 480, 1140, 900, t, 222, { tipo: 'mujer', col: MARIA, dir: 1, cara: 'feliz' });
      const jo = persona(ctx, 1080, 1140, 960, t, 223, { tipo: 'hombre', col: JOSE, dir: 1, cara: 'feliz', brazos: 'jalar', barba: true });
      if (jo.manoAdelante) {   // martillo (golpea las tablas del banco)
        const [hx, hy] = jo.manoAdelante, a = 0.9 + Math.max(0, Math.sin(t * 3 + 1)) * 0.7;
        const head = [hx + Math.sin(a) * 110, hy - Math.cos(a) * 110];
        ln(ctx, [[hx, hy], head], t, 224, { w: 8 });
        const ux = Math.cos(a), uy = Math.sin(a), hp = [[head[0] - ux * 40 - uy * 16, head[1] - uy * 40 + ux * 16], [head[0] + ux * 34 - uy * 16, head[1] + uy * 34 + ux * 16],
          [head[0] + ux * 34 + uy * 16, head[1] + uy * 34 - ux * 16], [head[0] - ux * 40 + uy * 16, head[1] - uy * 40 - ux * 16]];
        fillPoly(ctx, hp); ln(ctx, hp, t, 225, { w: 4, close: true });
      }
      const top = 760, bench = [[1180, top], [1780, top - 6], [1780, top + 40], [1180, top + 46]];   // banco de carpintero con tablas
      fillPoly(ctx, bench); ln(ctx, bench, t, 226, { w: 5, close: true }); hatch(ctx, bench, t, 227, { gap: 10, a: 0.3, w: 1.4 });
      for (const lx of [1220, 1740]) ln(ctx, [[lx, top + 40], [lx + 6, 1100]], t, 228 + lx, { w: 7 });
      for (let i = 0; i < 3; i++) { const b = [[1300 + i * 14, top - 20 - i * 18], [1720 - i * 30, top - 24 - i * 18], [1720 - i * 30, top - 4 - i * 18], [1300 + i * 14, top - i * 18]]; fillPoly(ctx, b); ln(ctx, b, t, 230 + i, { w: 3, close: true }); }
      corazon(ctx, 780, 230, 60, t, 235, { prog: clamp((k - 0.6) / 0.6) });
    }
  },

  gabriel(ctx, { t, ci, k, u }) {
    cuarto(ctx, t, 240, { vx: 1480 });
    if (ci === 0) {
      angel(ctx, 600, 1120, 900, t, 241, { a: clamp(k / 1.0), brazos: 'mano', dir: 1 });
      persona(ctx, 1380, 1150, 920, t, 242, { tipo: 'mujer', col: MARIA, dir: -1, cara: k > 0.8 ? 'miedo' : 'feliz' });
    } else if (ci === 1) {
      angel(ctx, 740, 1150, 1000, t, 243, { brazos: 'mano', dir: 1 });
      persona(ctx, 1560, 1130, 760, t, 244, { tipo: 'mujer', col: MARIA, dir: -1, cara: 'serio' });
      escribe(ctx, '~JESÚS~', 1360, 260, 120, t, 245, u, 0.72, 0.15);
    } else {
      angel(ctx, 640, 1150, 1000, t, 246, { brazos: 'arriba', dir: 1 });
      rayos(ctx, 1130, t, 247, clamp(k / 0.6), { y1: 520 });
      brillo(ctx, 1130, 330, 240, clamp(k / 0.6), GOLD);
      corona(ctx, 1130, 380, 240, t, 248, { a: clamp((k - 0.2) / 0.5) });
      persona(ctx, 1640, 1130, 720, t, 249, { tipo: 'mujer', col: MARIA, dir: -1, cara: 'feliz', brazos: 'orar' });
    }
  },

  maria(ctx, { t, ci, k, u }) {
    cuarto(ctx, t, 250, { vx: 330, lamp: false });
    if (ci === 0) {
      angel(ctx, 460, 1110, 720, t, 251, { brazos: 'normal', dir: 1 });
      persona(ctx, 1180, 1150, 990, t, 252, { tipo: 'mujer', col: MARIA, dir: -1, cara: 'serio' });
      N(ctx, 'extra-signos-pregunta', 1420, 400, 230, t, 253, k - 0.5);
    } else if (ci === 1) {
      angel(ctx, 500, 1150, 990, t, 254, { brazos: 'arriba', dir: 1 });
      const sz = 150, x0 = 1430;
      txt(ctx, 'IMPOSIBLE', x0, 420, sz, t, 255, { prog: (u - 0.15) / 0.25 });
      ctx.save(); ctx.font = `400 ${sz}px ${MARK}`; const wAll = ctx.measureText('IMPOSIBLE').width, wIm = ctx.measureText('IM').width; ctx.restore();
      const xl = x0 - wAll / 2;
      ln(ctx, [[xl - 10, 440], [xl + wIm + 10, 400]], t, 256, { w: 12, col: RED, prog: (u - 0.55) / 0.15 });
      txt(ctx, 'para Dios', x0, 600, 80, t, 257, { weight: 700, prog: (u - 0.6) / 0.2 });
    } else {
      rayos(ctx, 960, t, 258, 0.9, { y1: 600 });
      angel(ctx, 1500, 900 - 260 * easeIn(clamp(u / 0.9)), 640, t, 259, { a: 1 - clamp((u - 0.4) / 0.5), brazos: 'arriba', dir: -1 });
      persona(ctx, 900, 1150, 1000, t, 260, { tipo: 'mujer', col: MARIA, dir: 1, cara: 'feliz', brazos: 'orar' });
    }
  },

  jose(ctx, { t, ci, k, u }) {
    if (ci < 2) { cuarto(ctx, t, 270, { noche: true, vx: 1600, lamp: false }); ctx.fillStyle = 'rgba(11,11,13,0.35)'; ctx.fillRect(-60, -60, 2040, 1200); }
    else estrellas(ctx, t, 269, { a: 0.5, y1: 500 });
    if (ci === 0) {
      durmiendo(ctx, 760, 900, 1.15, t, 271, JOSE);
      pensamiento(ctx, 1250, 330, 330, 220, [520, 620], t, 272, clamp((u - 0.55) / 0.25), () => {
        angel(ctx, 1250, 560, 400, t, 273, { brazos: 'mano', dir: -1 });
      });
    } else if (ci === 1) {
      durmiendo(ctx, 420, 1000, 0.75, t, 274, JOSE);
      pensamiento(ctx, 1150, 420, 600, 340, [300, 820], t, 275, 1, () => {
        angel(ctx, 900, 820, 640, t, 276, { brazos: 'mano', dir: 1 });
        persona(ctx, 1450, 800, 520, t, 277, { tipo: 'mujer', col: MARIA, dir: -1, cara: 'feliz' });
        escribe(ctx, '~JESÚS~', 1300, 230, 90, t, 278, u, 0.55, 0.15);
      });
    } else {
      N(ctx, '10-senalando', 560, 1130, 760, t, 279, k);
      escribe(ctx, '~JESÚS~', 1360, 300, 160, t, 280, u, 0.1, 0.2);
      flecha(ctx, [1360, 400], [1360, 500], 0, t, 281, (u - 0.4) / 0.1, { col: INK });
      escribe(ctx, '«Dios salva»', 1360, 600, 110, t, 282, u, 0.5, 0.25, { weight: 700 });
    }
  },

  // ---------- El viaje a Belén ----------
  censo(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      for (const [x, a] of [[180, 1], [1240, 0.6], [1780, 1]]) columna(ctx, x, 880, 760, t, 300 + x, a);
      ln(ctx, [[60, 120], [1860, 116]], t, 301, { w: 8 }); ln(ctx, [[60, 150], [1860, 146]], t, 302, { w: 3 });
      ln(ctx, [[-60, 880], [1980, 876]], t, 303, { w: 5 });
      trono(ctx, 640, 900, 1.5, t, 304);
      const au = persona(ctx, 640, 1100, 900, t, 305, { tipo: 'rey', corona: true, dir: 1, cara: 'serio', brazos: 'senalar' });
      txt(ctx, 'CÉSAR AUGUSTO', 1240, 230, 64, t, 306, { weight: 700, outline: 0.3, prog: (k - 0.4) / 0.5 });
      soldado(ctx, 1560, 1120, 860, t, 307, { dir: -1 });
      if (au.manoAdelante) rollo(ctx, au.manoAdelante[0] + 170, au.manoAdelante[1] - 30, 220, 150, t, 309, (u - 0.45) / 0.3);
    } else {
      ciudadFondo(ctx, t, 310);
      const tb = [[1150, 760], [1650, 756], [1650, 800], [1150, 804]];   // mesa del registro
      persona(ctx, 1420, 800, 520, t, 311, { tipo: 'anciano', dir: -1, cara: 'serio', brazos: 'carga' });
      fillPoly(ctx, tb); ln(ctx, tb, t, 312, { w: 5, close: true }); for (const lx of [1180, 1620]) ln(ctx, [[lx, 800], [lx, 980]], t, 313 + lx, { w: 6 });
      rollo(ctx, 1330, 730, 200, 70, t, 314, 1);
      soldado(ctx, 1760, 1060, 700, t, 315, { dir: -1 });
      fila(ctx, [[1000, 1090, 660, { tipo: 'hombre', dir: 1, cara: 'serio' }], [790, 1095, 620, { tipo: 'mujer', dir: 1, cara: 'serio', canasta: true }],
        [620, 1100, 380, { tipo: 'nino', dir: 1, cara: 'feliz' }], [430, 1095, 660, { tipo: 'anciano', dir: 1, cara: 'serio', baston: true }],
        [200, 1100, 640, { tipo: 'hombre', dir: 1, cara: 'serio', paso: 0.6 }]], t, 316, k);
    }
  },

  camino(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      persona(ctx, 480, 1150, 1000, t, 320, { tipo: 'hombre', col: JOSE, dir: 1, cara: 'feliz', barba: true });
      const X = 1350, gen = 6;
      brillo(ctx, X, 210, 200, 0.8, GOLD);
      corona(ctx, X, 250, 170, t, 321, { a: clamp(k / 0.4) });
      txt(ctx, 'DAVID', X, 330, 56, t, 322, { weight: 700, outline: 0.3, prog: (k - 0.2) / 0.4 });
      for (let i = 1; i <= gen; i++) {
        const y = 330 + i * 60, p = (u - 0.1 - i * 0.07) / 0.1;
        if (i < gen) ln(ctx, ring(X, y + 16, 12, 12, 0, TAU, 10), t, 323 + i, { w: 3, prog: p });
      }
      ln(ctx, [[X, 360], [X, 690]], t, 330, { w: 2.5, dash: [10, 12], prog: (u - 0.15) / 0.45 });
      txt(ctx, 'JOSÉ', X, 730, 60, t, 331, { weight: 700, col: JOSE, outline: 0.3, prog: (u - 0.6) / 0.15 });
      txt(ctx, '≈ 1,000 años', X + 230, 520, 44, t, 332, { weight: 700, prog: (u - 0.5) / 0.2 });
      casa(ctx, X - 280, 360, 110, 80, t, 333, { escalera: false, prog: (u - 0.7) / 0.15 });
      txt(ctx, 'Belén', X - 280, 395, 40, t, 334, { weight: 700, outline: 0.3, prog: (u - 0.75) / 0.15 });
    } else if (ci === 1) {
      mapaIsrael(ctx, t, 340, clamp(k / 0.8));
      punto(ctx, NAZARET, 'Nazaret', t, 341, (k - 0.4) / 0.3, { dx: 30, dy: -40, align: 'left' });
      punto(ctx, JERUSALEN, 'Jerusalén', t, 342, (k - 0.6) / 0.3, { dx: -30, dy: -36, align: 'right' });
      punto(ctx, BELEN, 'Belén', t, 343, (k - 0.8) / 0.3, { dx: -30, dy: 36, align: 'right', col: RED });
      const R = RUTA.map(PM), pr = clamp((u - 0.15) / 0.65);
      ln(ctx, R, t, 344, { w: 6, col: RED, dash: [18, 14], prog: pr });
      txt(ctx, '≈ 150 km', 1420, 420, 90, t, 345, { prog: (u - 0.55) / 0.2 });
      txt(ctx, 'varios días a pie', 1420, 520, 54, t, 346, { weight: 700, prog: (u - 0.7) / 0.2 });
      if (pr > 0 && pr < 1) {   // los viajeros: un puntito que avanza
        let tot = 0; const seg = []; for (let i = 1; i < R.length; i++) { const d = Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); seg.push(d); tot += d; }
        let d = pr * tot, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const q = d / seg[i], px = lerp(R[i][0], R[i + 1][0], q), py = lerp(R[i][1], R[i + 1][1], q);
        persona(ctx, px - 14, py, 100, t, 347, { tipo: 'hombre', col: JOSE, dir: 1, paso: 2 }); persona(ctx, px + 18, py, 92, t, 348, { tipo: 'mujer', col: MARIA, dir: 1, paso: 2 });
      }
    } else {
      sol(ctx, 1600, 520, 70, t, 350);
      brillo(ctx, 1600, 520, 420, 0.6, GOLD);
      cerros(ctx, 640, t, 351, { amp: 80, alpha: 0.5, picos: 3 });
      belen(ctx, 1500, 720, 0.75, t, 352, { luz: true });
      suelo(ctx, 760, t, 353, { n: 30 });
      palmera(ctx, 260, 780, 380, t, 354);
      const gx = 520 + k * 38;
      burro(ctx, gx - 290, 1110, 0.95, t, 355, { dir: 1, paso: 0.8 });
      persona(ctx, gx, 1130, 900, t, 356, { tipo: 'hombre', col: JOSE, dir: 1, paso: 0.8, cara: 'feliz', baston: true, barba: true });
      persona(ctx, gx + 300, 1125, 850, t, 357, { tipo: 'mujer', col: MARIA, dir: 1, paso: 0.8, cara: 'feliz' });
    }
  },

  meson(ctx, { t, ci, k }) {
    if (ci === 0) {
      calle(ctx, t, 360, k);
    } else {
      estrellas(ctx, t, 370, { y1: 420 }); luna(ctx, 1700, 130, 40, t, 371);
      casa(ctx, 700, 860, 900, 560, t, 372, { side: 1, luz: true, toldo: true, escalera: false });
      for (let i = 0; i < 4; i++) persona(ctx, 520 + i * 100, 720, 150, t, 373 + i, { tipo: i % 2 ? 'mujer' : 'hombre', alpha: 0.5 });   // gente adentro, por la ventana
      persona(ctx, 980, 1060, 640, t, 378, { tipo: 'hombre', dir: 1, cara: 'serio', brazos: 'mano' });
      persona(ctx, 1380, 1130, 860, t, 379, { tipo: 'hombre', col: JOSE, dir: -1, cara: 'triste', barba: true });
      persona(ctx, 1650, 1130, 820, t, 380, { tipo: 'mujer', col: MARIA, dir: -1, cara: 'triste' });
    }
  },

  // ---------- En un pesebre ----------
  nacimiento(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 400, { y1: 460, a: 0.8 });
    if (ci === 0) {
      cerrosNoche(ctx, t, 401, 640);
      enramada(ctx, 960, 860, 1000, 560, t, 402, clamp(k / 0.6));
      pesebreNino(ctx, 960, 860, 380, t, 403, { prog: clamp((k - 0.3) / 0.6) });
      persona(ctx, 620, 1060, 720, t, 404, { tipo: 'mujer', col: MARIA, dir: 1, cara: 'feliz', brazos: 'orar' });
      persona(ctx, 1320, 1060, 780, t, 405, { tipo: 'hombre', col: JOSE, dir: -1, cara: 'feliz', baston: true, barba: true });
      burro(ctx, 1640, 900, 0.7, t, 406, { dir: -1, carga: false });
      oveja(ctx, 300, 900, 0.6, t, 407);
    } else if (ci === 1) {
      enramada(ctx, 1150, 1000, 1500, 860, t, 410);
      pesebreNino(ctx, 1180, 1000, 760, t, 411);
      persona(ctx, 470, 1150, 990, t, 412, { tipo: 'mujer', col: MARIA, dir: 1, cara: 'feliz', brazos: 'carga' });
    } else {
      cerrosNoche(ctx, t, 420, 640);
      pesebre(ctx, 760, 860, 620, t, 421);
      buey(ctx, 1150, 870, 0.85, t, 422, { dir: -1 });
      escribe(ctx, 'PESEBRE', 640, 300, 80, t, 423, u, 0.15, 0.2);
      flecha(ctx, [640, 360], [720, 480], 0.2, t, 424, (u - 0.3) / 0.15);
      N(ctx, '12-explicando', 1580, 1150, 960, t, 425, k);
    }
  },

  humilde(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      columna(ctx, 160, 820, 640, t, 430, 0.8); columna(ctx, 760, 820, 640, t, 431, 0.8);
      ln(ctx, [[80, 170], [840, 166]], t, 432, { w: 6 });
      trono(ctx, 460, 820, 1.0, t, 433); corona(ctx, 460, 330, 120, t, 434);
      const x1 = clamp((u - 0.4) / 0.12), x2 = clamp((u - 0.5) / 0.12);
      ln(ctx, [[180, 200], [740, 780]], t, 435, { w: 12, col: RED, prog: x1 }); ln(ctx, [[740, 200], [180, 780]], t, 436, { w: 12, col: RED, prog: x2 });
      ln(ctx, [[960, 120], [960, 820]], t, 437, { w: 3, dash: [16, 14], alpha: 0.6 });
      estrellas(ctx, t, 438, { n: 30, y1: 300, a: 0.7 });
      enramada(ctx, 1440, 820, 760, 520, t, 439);
      pesebreNino(ctx, 1440, 820, 330, t, 440, { prog: clamp((u - 0.55) / 0.2) });
    } else if (ci === 1) {
      brillo(ctx, 330, 220, 260, 0.8, GOLD); corona(ctx, 330, 260, 170, t, 450);
      txt(ctx, 'siendo Dios', 330, 120, 54, t, 451, { weight: 700, outline: 0.3 });
      const steps = 7, sx = 470, sy = 320, ex = 1480, ey = 800, sw = (ex - sx) / steps, sh = (ey - sy) / steps, st = [[sx, sy]];
      for (let i = 0; i < steps; i++) { st.push([sx + (i + 1) * sw, sy + i * sh]); st.push([sx + (i + 1) * sw, sy + (i + 1) * sh]); }
      ln(ctx, st, t, 452, { w: 5, prog: clamp(k / 0.8) });
      hatch(ctx, [...st, [ex, ey + 60], [sx, ey + 60]], t, 453, { gap: 14, a: 0.15 });
      const p = easeIO(clamp((u - 0.15) / 0.65)), lx = lerp(sx + 40, ex - 40, p), ly = lerp(sy - 60, ey - 80, p);
      brillo(ctx, lx, ly, 180, 1, RED);
      fillPoly(ctx, ring(lx, ly, 18, 18, 0, TAU, 12), RED, 0.9);
      pesebreNino(ctx, 1640, 860, 300, t, 454, { prog: clamp((u - 0.6) / 0.2), luz: 1 });
      txt(ctx, 'se hizo hombre', 1640, 460, 54, t, 455, { weight: 700, outline: 0.3, prog: (u - 0.65) / 0.2 });
    } else {
      estrellas(ctx, t, 460, { y1: 500 });
      enramada(ctx, 1260, 860, 860, 580, t, 461);
      pesebreNino(ctx, 1260, 860, 420, t, 462, { luz: 1.3 });
      N(ctx, '14-orando', 560, 1100, 760, t, 463, k);
      persona(ctx, 1760, 1060, 620, t, 464, { tipo: 'nino', dir: -1, cara: 'feliz', prog: (k - 0.8) / 0.5 });
    }
  },

  // ---------- Los pastores ----------
  pastores(ctx, { t, ci, k }) {
    estrellas(ctx, t, 500, { n: 120, y1: 560 }); luna(ctx, 1680, 130, 40, t, 501);
    cerrosNoche(ctx, t, 502, 640);
    if (ci === 0) {
      [[300, 820, 0.5], [420, 840, 0.45, -1], [1600, 830, 0.5, -1], [1720, 850, 0.45], [520, 860, 0.42]].forEach(([x, y, s, d], i) => oveja(ctx, x, y, s, t, 503 + i, { dir: d || 1 }));
      fogata(ctx, 960, 900, 110, t, 510);
      persona(ctx, 650, 1100, 700, t, 511, { tipo: 'anciano', baston: true, dir: 1, cara: 'feliz', luto: true });
      persona(ctx, 1280, 1100, 720, t, 512, { tipo: 'hombre', baston: true, dir: -1, cara: 'feliz', luto: true });
      persona(ctx, 1490, 1100, 460, t, 513, { tipo: 'nino', dir: -1, cara: 'feliz' });
    } else {
      fogata(ctx, 960, 860, 100, t, 520);
      persona(ctx, 560, 1150, 1000, t, 521, { tipo: 'anciano', baston: true, dir: 1, cara: 'serio', luto: true, barbaL: 1.4 });
      const jo = persona(ctx, 1380, 1150, 960, t, 522, { tipo: 'hombre', dir: -1, cara: 'feliz', luto: true, brazos: 'carga' });
      if (jo.manoAdelante) cordero(ctx, jo.manoAdelante[0] - 40, jo.manoAdelante[1] - 30, 0.55, t, 523);
      oveja(ctx, 1760, 880, 0.55, t, 524, { dir: -1 });
    }
  },

  angel(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 530, { n: 120, y1: 560 });
    if (ci === 0) {
      const g = clamp(k / 0.8);
      brillo(ctx, 960, 300, 1300 * g, 1);
      cerrosNoche(ctx, t, 531, 700);
      angel(ctx, 960, 700, 560, t, 532, { a: g, brazos: 'arriba', dir: 1, luz: 1.4 });
      fila(ctx, [[520, 1000, 380, { tipo: 'anciano', baston: true, dir: 1, luto: true, cara: 'miedo' }], [1380, 1000, 390, { tipo: 'hombre', baston: true, dir: -1, luto: true, cara: 'miedo' }],
        [1540, 1000, 250, { tipo: 'nino', dir: -1, cara: 'miedo' }]], t, 533);
      for (let i = 0; i < 4; i++) oveja(ctx, 260 + i * 140 + (i > 1 ? 900 : 0), 960, 0.42, t, 540 + i, { dir: i % 2 ? -1 : 1 });
    } else if (ci === 1) {
      brillo(ctx, 1600, 0, 1200, 1);
      cerrosNoche(ctx, t, 545, 700);
      for (let i = 0; i < 4; i++) oveja(ctx, ((t * 260 + i * 480) % 2300) - 200, 930 + (i % 2) * 20, 0.5, t, 546 + i, { dir: 1 });
      persona(ctx, 600, 1150, 1000, t, 550, { tipo: 'anciano', dir: 1, cara: 'miedo', brazos: 'cabeza', luto: true });
      persona(ctx, 1300, 1150, 960, t, 551, { tipo: 'hombre', dir: 1, cara: 'grito', brazos: 'cabeza', luto: true });
    } else if (ci === 2) {
      cerrosNoche(ctx, t, 555, 720);
      angel(ctx, 900, 1150, 1000, t, 556, { brazos: 'arriba', dir: 1 });
      persona(ctx, 1620, 1080, 600, t, 557, { tipo: 'anciano', dir: -1, cara: u > 0.5 ? 'feliz' : 'miedo', luto: true, baston: true });
    } else if (ci === 3) {
      cerrosNoche(ctx, t, 560, 700);
      belen(ctx, 480, 760, 1.0, t, 561, { luz: true });
      brillo(ctx, 480, 560, 300, clamp((u - 0.4) / 0.3), RED);
      txt(ctx, 'BELÉN', 480, 380, 70, t, 562, { weight: 700, outline: 0.3, prog: (u - 0.25) / 0.2 });
      angel(ctx, 1380, 1150, 990, t, 563, { brazos: 'senalar', dir: -1 });
      escribe(ctx, 'SALVADOR', 480, 260, 90, t, 564, u, 0.65, 0.2, { col: RED });
    } else {
      cerrosNoche(ctx, t, 570, 720);
      const an = angel(ctx, 500, 1150, 990, t, 571, { brazos: 'mano', dir: 1 });
      pensamiento(ctx, 1320, 430, 480, 300, an.cabeza ? [an.cabeza[0] + 160, an.cabeza[1] + 40] : [760, 300], t, 572, clamp(k / 0.5), () => {
        estrellas(ctx, t, 573, { n: 20, y1: 300, a: 0.6 });
        pesebreNino(ctx, 1320, 640, 420, t, 574);
      });
    }
  },

  coro(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 600, { n: 120, y1: 560 });
    brillo(ctx, 960, 260, 1400, ci === 0 ? clamp(k / 1.2) : 1);
    cerrosNoche(ctx, t, 601, 760);
    const pos = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) pos.push([200 + r * 150 + i * (1520 - r * 300) / (5 - r), 360 + r * 250 + Math.sin(i * 1.7) * 30, 280 + r * 60]);
    pos.forEach(([x, y, h], i) => angel(ctx, x, y + h * 0.5, h, t, 610 + i * 7, { a: ci === 0 ? clamp((k - i * 0.1) / 0.5) : 1, brazos: ci === 1 ? 'arriba' : (i % 2 ? 'orar' : 'arriba'), dir: x < 960 ? 1 : -1, luz: 0.5 }));
    fila(ctx, [[780, 1000, 300, { tipo: 'anciano', baston: true, dir: 1, luto: true }], [1150, 1000, 310, { tipo: 'hombre', baston: true, dir: -1, luto: true }]], t, 690);
    if (ci === 1) paloma(ctx, -200 + u * 2300, 300 + Math.sin(u * 6) * 40, 0.9, t, 695, { dir: 1, vuela: true });
  },

  visita(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 700, { n: 100, y1: 520 });
      cerros(ctx, 600, t, 701, { amp: 80, alpha: 0.5, picos: 3 });
      belen(ctx, 1520, 720, 0.85, t, 702, { luz: true });
      brillo(ctx, 1520, 570, 220, 0.8, RED);
      suelo(ctx, 760, t, 703, { n: 30 });
      const x0 = 300 + k * 90;
      [[0, 900, 'anciano'], [300, 940, 'hombre'], [560, 560, 'nino']].forEach(([dx, h, tipo], i) =>
        persona(ctx, x0 + dx, 1130 - (i === 2 ? 20 : 0), h, t, 704 + i * 5, { tipo, dir: 1, paso: 2.4, fase: i * 1.1, cara: 'feliz', luto: tipo !== 'nino', baston: tipo === 'anciano' }));
    } else if (ci === 1) {
      sol(ctx, 1500, 640, 80, t, 720); brillo(ctx, 1500, 640, 520, 0.7, GOLD);
      [[200, 240, 190, 1], [470, 210, 160, -1], [1700, 240, 180, -1]].forEach(([x, w, h, side], i) => casa(ctx, x, 700, w, h, t, 721 + i, { side }));
      suelo(ctx, 700, t, 725, { n: 30 });
      persona(ctx, 560, 1150, 960, t, 726, { tipo: 'anciano', dir: 1, cara: 'feliz', brazos: 'arriba', luto: true });
      persona(ctx, 900, 1140, 900, t, 727, { tipo: 'hombre', dir: 1, cara: 'feliz', brazos: 'senalar', luto: true });
      persona(ctx, 1320, 1120, 760, t, 728, { tipo: 'mujer', dir: -1, cara: 'feliz', cantaro: true });
      persona(ctx, 1600, 1120, 800, t, 729, { tipo: 'hombre', dir: -1, cara: 'feliz' });
    } else {
      estrellas(ctx, t, 730, { a: 0.5, y1: 500 });
      const jo = persona(ctx, 620, 1150, 960, t, 731, { tipo: 'hombre', dir: 1, cara: 'feliz', luto: true, brazos: 'carga' });
      if (jo.manoAdelante) cordero(ctx, jo.manoAdelante[0] + 40, jo.manoAdelante[1] - 30, 0.55, t, 732);
      N(ctx, '12-explicando', 1440, 1150, 990, t, 733, k);
    }
  },

  // ---------- Los sabios de oriente ----------
  magos(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 750, { n: 130, y1: 600 });
      estrella(ctx, 400, 170, 52, t, 751, { cola: 0.8, prog: clamp(k / 0.5) });
      cerros(ctx, 700, t, 752, { amp: 50, alpha: 0.5, picos: 6 });
      suelo(ctx, 760, t, 753, { n: 24 });
      caravana(ctx, 700 - k * 30, 1080, 1.6, t, 754, { dir: -1, n: 3, paso: 0.9 });
    } else if (ci === 1) {
      cuarto(ctx, t, 760, { noche: true, vx: 960, lamp: true });
      estrella(ctx, 980, 290, 30, t, 761);
      persona(ctx, 520, 1150, 940, t, 762, { tipo: 'mujer', col: MARIA, dir: 1, cara: 'feliz' });
      persona(ctx, 820, 1120, 420, t, 763, { tipo: 'nino', col: RED, dir: 1, cara: 'feliz' });
      brillo(ctx, 820, 900, 300, 0.8, RED);
      [[1220, 820], [1500, 860], [1780, 800]].forEach(([x, h], i) => persona(ctx, x, 1150, h, t, 764 + i * 4, { tipo: 'rey', corona: false, gorro: true, col: COLM[i], dir: -1, cara: 'feliz', brazos: 'orar' }));
    } else {
      estrellas(ctx, t, 780, { a: 0.5, y1: 400 });
      const G = 760;
      brillo(ctx, 480, 620, 260, 0.8, GOLD);
      cofre(ctx, 480, G, 330, t, 781, { prog: clamp(k / 0.5) });
      incienso(ctx, 960, G, 300, t, 782, { prog: clamp((k - 0.4) / 0.5) });
      mirra(ctx, 1440, G, 380, t, 783, { prog: clamp((k - 0.8) / 0.5) });
      txt(ctx, 'ORO', 480, 230, 72, t, 784, { prog: (k - 0.3) / 0.4 });
      txt(ctx, 'INCIENSO', 960, 230, 72, t, 785, { prog: (k - 0.7) / 0.4 });
      txt(ctx, 'MIRRA', 1440, 230, 72, t, 786, { prog: (k - 1.1) / 0.4 });
    }
  },

  todos(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 800, { n: 90, y1: 520 });
    if (ci === 0) {
      cerrosNoche(ctx, t, 801, 700);
      pesebreNino(ctx, 960, 820, 300, t, 802, { luz: 1.4 });
      persona(ctx, 260 + k * 30, 1080, 640, t, 803, { tipo: 'anciano', baston: true, dir: 1, paso: 0.8, luto: true, cara: 'feliz' });
      persona(ctx, 470 + k * 30, 1080, 660, t, 804, { tipo: 'hombre', baston: true, dir: 1, paso: 0.8, luto: true, cara: 'feliz' });
      txt(ctx, 'DE CERCA', 380, 260, 66, t, 805, { prog: (u - 0.05) / 0.2 });
      camello(ctx, 1760 - k * 30, 1060, 0.9, t, 806, { dir: -1, paso: 0.8 });
      persona(ctx, 1480 - k * 30, 1080, 660, t, 807, { tipo: 'rey', gorro: true, corona: false, col: COLM[1], dir: -1, paso: 0.8, cara: 'feliz' });
      txt(ctx, 'DE LEJOS', 1560, 260, 66, t, 808, { prog: (u - 0.5) / 0.2 });
    } else {
      rayos(ctx, 960, t, 810, clamp(k / 0.6), { y1: 560, col: RED });
      fila(ctx, [[180, 1100, 640, { tipo: 'anciano', dir: 1, cara: 'feliz', baston: true }], [400, 1100, 620, { tipo: 'mujer', dir: 1, cara: 'feliz' }],
        [580, 1100, 400, { tipo: 'nino', dir: 1, cara: 'feliz', brazos: 'arriba' }], [760, 1100, 660, { tipo: 'rey', gorro: true, corona: false, col: COLM[0], dir: 1, cara: 'feliz' }],
        [1180, 1100, 660, { tipo: 'hombre', dir: -1, cara: 'feliz', luto: true, baston: true }], [1370, 1100, 400, { tipo: 'nina', dir: -1, cara: 'feliz', brazos: 'arriba' }],
        [1560, 1100, 640, { tipo: 'marinero', dir: -1, cara: 'feliz' }], [1760, 1100, 620, { tipo: 'mujer', dir: -1, cara: 'feliz', cantaro: true }]], t, 811, k);
      N(ctx, '16-festejando', 970, 1150, 900, t, 812, k - 0.3);
    }
  },

  // ---------- ¿Y el 25 de diciembre? ----------
  fecha(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      N(ctx, '09-pensando', 500, 1140, 760, t, 820, k);
      calendario(ctx, 1320, 440, 520, 560, t, 821, { mes: '¿ ?', dia: '?', prog: clamp(k / 0.6) });
      biblia(ctx, 1320, 830, 380, t, 822, clamp((k - 0.4) / 0.5));
    } else if (ci === 1) {
      columna(ctx, 260, 880, 760, t, 830, 0.45); columna(ctx, 1660, 880, 760, t, 831, 0.45);
      calendario(ctx, 960, 400, 540, 560, t, 832, { mes: 'DICIEMBRE', dia: '25', prog: clamp(k / 0.6) });
      txt(ctx, 'Roma · año 336', 960, 780, 60, t, 833, { weight: 700, outline: 0.3, prog: (u - 0.5) / 0.25 });
    } else {
      estrellas(ctx, t, 840, { y1: 500 });
      ctx.save(); ctx.globalAlpha = 0.35 * clamp((u - 0.45) / 0.3); cruz(ctx, 1260, 860, 760, t, 841, 1, { monte: false }); ctx.restore();
      pesebreNino(ctx, 1260, 860, 420, t, 842, { luz: 1.2 });
      N(ctx, '10-senalando', 520, 1130, 760, t, 843, k);
    }
  },

  // ---------- Dios con nosotros ----------
  emanuel(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 850, { a: 0.6, y1: 500 });
      N(ctx, '11-senalando-arriba', 420, 1150, 990, t, 851, k);
      escribe(ctx, '~EMANUEL~', 1250, 300, 170, t, 852, u, 0.2, 0.2);
      escribe(ctx, 'Dios', 980, 560, 110, t, 853, u, 0.55, 0.1, { weight: 700 });
      escribe(ctx, 'con', 1250, 560, 110, t, 854, u, 0.65, 0.1, { weight: 700 });
      escribe(ctx, 'nosotros', 1560, 560, 110, t, 855, u, 0.75, 0.12, { weight: 700 });
    } else {
      estrellas(ctx, t, 860, { y1: 360 }); luna(ctx, 1720, 120, 38, t, 861);
      const HS = [[150, 280, 220, 1], [470, 250, 190, -1], [1450, 260, 200, 1], [1780, 280, 220, -1]];
      HS.forEach(([x, w, h, side], i) => casa(ctx, x, 720, w, h, t, 862 + i, { side, luz: true, escalera: false }));
      brillo(ctx, 960, 560, 520 * (1 + 0.04 * Math.sin(t * 2)), 1, RED);
      casa(ctx, 960, 740, 380, 300, t, 867, { side: 1, escalera: false });
      const prev = tinta(RED); fillPoly(ctx, [[900, 600], [1010, 598], [1010, 670], [900, 672]], RED, 0.45); tinta(prev);
      suelo(ctx, 740, t, 868, { n: 30 });
      fila(ctx, [[300, 1100, 640, { tipo: 'mujer', dir: 1, cara: 'feliz', paso: 0.6 }], [520, 1100, 400, { tipo: 'nino', dir: 1, cara: 'feliz' }],
        [1400, 1100, 660, { tipo: 'hombre', dir: -1, cara: 'feliz' }], [1640, 1100, 640, { tipo: 'anciano', dir: -1, cara: 'feliz', baston: true }]], t, 869, k);
    }
  },

  juan316(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 900, { a: 0.5, y1: 500 });
      N(ctx, '13-leyendo', 460, 1150, 990, t, 901, k);
      biblia(ctx, 1300, 470, 760, t, 902, clamp(k / 0.6), { rows: 0 });
      txt(ctx, 'Juan', 1120, 440, 70, t, 903, { weight: 700, prog: (k - 0.5) / 0.3 });
      txt(ctx, '3:16', 1480, 440, 80, t, 904, { col: RED, prog: (k - 0.8) / 0.3 });
    } else if (ci === 1) {
      estrellas(ctx, t, 910, { y1: 600 });
      rayos(ctx, 1320, t, 911, 1, { y1: 640, col: RED });
      globo(ctx, 560, 520, 300, t, 912, clamp(k / 0.6));
      corazon(ctx, 560, 500, 110, t, 913, { prog: clamp((u - 0.25) / 0.3), col: INK });
      N(ctx, 'jesus-brazos-abiertos', 1320, 1150, 980, t, 914, k - 0.4 - 0.3 * clamp(u));
    } else {
      sol(ctx, 960, 470, 90, t, 920); brillo(ctx, 960, 470, 700, 0.9, GOLD);
      cerros(ctx, 560, t, 921, { amp: 60, alpha: 0.5, picos: 4 });
      const road = [[880, 560], [1040, 560], [1700, 1100], [220, 1100]];
      hatch(ctx, road, t, 922, { gap: 16, a: 0.15 }); ln(ctx, [road[0], road[3]], t, 923, { w: 4 }); ln(ctx, [road[1], road[2]], t, 924, { w: 4 });
      for (let i = 0; i < 5; i++) {
        const z = ((t * 0.07 + i / 5) % 1), y = lerp(1100, 600, z), s = lerp(1, 0.15, z), x = 960 + (i % 2 ? 1 : -1) * lerp(260, 30, z);
        persona(ctx, x, y, 520 * s, t, 925 + i, { tipo: ['hombre', 'mujer', 'nino', 'anciano', 'nina'][i], dir: 1, paso: 1, alpha: clamp(z / 0.1) * clamp((1 - z) / 0.2) });
      }
    }
  },

  cruz(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 940, { a: 0.4, y1: 500 });
      const P = [[380, 1], [960, 2], [1540, 3]];
      P.forEach(([x, n], i) => {
        const a = clamp((u - i * 0.28) / 0.15);
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha *= a;
        const fr = [[x - 240, 200], [x + 240, 196], [x + 242, 760], [x - 238, 764]];
        fillPoly(ctx, fr); ln(ctx, fr, t, 941 + i, { w: 5, close: true });
        ctx.save(); ctx.beginPath(); fr.forEach(([px, py], j) => (j ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip();
        if (n === 1) pesebreNino(ctx, x, 700, 300, t, 944);
        if (n === 2) N(ctx, 'jesus-ensenando-sentado', x, 760, 520, t, 945, 9);
        if (n === 3) { brillo(ctx, x, 460, 300, 0.8, RED); cruz(ctx, x, 740, 500, t, 946, 1); }
        ctx.restore(); ctx.restore();
        if (i < 2) flecha(ctx, [x + 255, 480], [x + 325, 480], 0, t, 947 + i, (u - i * 0.28 - 0.18) / 0.08, { col: INK, w: 5 });
      });
    } else if (ci === 1) {
      sol(ctx, 1500, 420, 70, t, 950); brillo(ctx, 1500, 420, 520, 0.7, GOLD);
      cerros(ctx, 640, t, 951, { amp: 70, alpha: 0.5, picos: 3 }); suelo(ctx, 840, t, 952);
      tumba(ctx, 860, 840, 1.6, t, 953, easeIO(clamp((u - 0.1) / 0.5)));
      escribe(ctx, '¡Resucitó!', 1460, 220, 90, t, 954, u, 0.55, 0.2);
    } else {
      rayos(ctx, 960, t, 960, clamp(k / 0.8), { y1: 700, col: RED, spread: 110 });
      const op = easeOut(clamp(k / 2.5));
      nubeSuave(ctx, 760 - op * 300, 170, 1.6, t, 961); nubeSuave(ctx, 1160 + op * 300, 160, 1.5, t, 962);
      nubeSuave(ctx, 420 - op * 200, 290, 1.1, t, 963); nubeSuave(ctx, 1500 + op * 200, 300, 1.1, t, 964);
      cerros(ctx, 700, t, 965, { amp: 50, alpha: 0.5, picos: 4 }); suelo(ctx, 780, t, 966);
      fila(ctx, [[360, 1110, 700, { tipo: 'mujer', dir: 1, cara: 'feliz', brazos: 'arriba' }], [620, 1110, 440, { tipo: 'nino', dir: 1, cara: 'feliz' }],
        [1300, 1110, 720, { tipo: 'hombre', dir: -1, cara: 'feliz', brazos: 'orar' }], [1560, 1110, 680, { tipo: 'anciano', dir: -1, cara: 'feliz', baston: true }]], t, 967, k);
    }
  },

  // ---------- El regalo ----------
  regalo(ctx, { t, ci, k, u }) {
    estrellas(ctx, t, 1000, { a: 0.6, y1: 500 });
    if (ci === 0) {
      guirnalda(ctx, -40, 1960, 110, 60, t, 1001, 24);
      const mu = persona(ctx, 300, 1120, 820, t, 1002, { tipo: 'mujer', dir: 1, cara: 'feliz', brazos: 'carga' });
      if (mu.manoAdelante) regalo(ctx, mu.manoAdelante[0] + 50, mu.manoAdelante[1] + 40, 110, t, 1003);
      persona(ctx, 560, 1120, 460, t, 1004, { tipo: 'nina', dir: -1, cara: 'feliz', brazos: 'arriba' });
      regalo(ctx, 760, 880, 120, t, 1005);
      regalo(ctx, 1320, 860, 420, t, 1006, { cinta: RED, luz: clamp((u - 0.4) / 0.3), a: clamp((u - 0.35) / 0.2) });
    } else if (ci === 1) {
      N(ctx, '15-busto-otro-angulo-sorpresa', 470, 1140, 820, t, 1010, k);
      escribe(ctx, 'INEFABLE', 1300, 330, 150, t, 1011, u, 0.35, 0.2);
      escribe(ctx, 'tan grande, que', 1300, 520, 70, t, 1012, u, 0.62, 0.15, { weight: 700 });
      escribe(ctx, 'no hay palabras', 1300, 610, 70, t, 1013, u, 0.75, 0.15, { weight: 700 });
    } else {
      const M = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
      M.forEach((m, i) => {
        const x = 300 + (i % 6) * 264, y = 260 + Math.floor(i / 6) * 330, on = clamp((u - 0.1 - i * 0.05) / 0.08);
        if (on > 0) brillo(ctx, x, y, 170, on * 0.8, RED);
        calendario(ctx, x, y, 190, 220, t, 1020 + i, { mes: m, prog: 1 });
        if (on > 0) { const prev = tinta(RED); ctx.save(); ctx.globalAlpha *= on; corazon(ctx, x, y + 20, 34, t, 1040 + i, { col: RED }); ctx.restore(); tinta(prev); }
      });
    }
  },

  cierre(ctx, { t, ci, k, u }) {
    if (ci === 0) {
      estrellas(ctx, t, 1100, { a: 0.5, y1: 500 });
      N(ctx, '10-senalando', 540, 1130, 760, t, 1101, k);
      biblia(ctx, 1380, 480, 720, t, 1102, clamp(k / 0.6), { rows: 0 });
      txt(ctx, 'Lucas', 1210, 450, 70, t, 1103, { weight: 700, prog: (k - 0.5) / 0.3 });
      txt(ctx, '2', 1550, 450, 90, t, 1104, { prog: (k - 0.8) / 0.3 });
    } else {
      estrellas(ctx, t, 1110, { n: 130, y1: 600 });
      guirnalda(ctx, -40, 1960, 120, 70, t, 1111, 26);
      cerros(ctx, 700, t, 1112, { amp: 70, alpha: 0.5, picos: 4 });
      belen(ctx, 1500, 780, 0.7, t, 1113, { luz: true });
      belen(ctx, 380, 790, 0.6, t, 1114, { luz: true });
      suelo(ctx, 790, t, 1115);
      rayos(ctx, 960, t, 1116, 0.6, { y1: 600 });
      N(ctx, '02-de-pie', 960, 1150, 1000, t, 1117, k);
    }
  },
};
// Ciudad al fondo (para el registro del censo): casas en fila y un muro.
function ciudadFondo(ctx, t, seed) {
  nubeSuave(ctx, 380, 160, 0.9, t, seed); nubeSuave(ctx, 1400, 130, 0.7, t, seed + 1);
  [[160, 260, 200, 1], [430, 220, 170, -1], [700, 260, 210, 1], [980, 230, 180, -1], [1700, 250, 200, 1]].forEach(([x, w, h, side], i) => casa(ctx, x, 640, w, h, t, seed + 2 + i, { side, escalera: false }));
  suelo(ctx, 640, t, seed + 10, { n: 30 });
}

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

// Piezas que usan también las miniaturas (biblia/canal/miniatura-navidad.html).
export { bebe, pesebreNino, brillo, regalo, angel, estrellas, guirnalda, calendario, rayos, belen, luna, NAMES,
  columna, tumba, globo, lampara, cuarto };
