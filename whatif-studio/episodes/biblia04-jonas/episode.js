// Canal Biblia a Lápiz · Historia larga (tipo «historias»): Jonás completo, horizontal (1920×1080 lógicos). Versión 2.
// Relato tranquilo para niños y gente mayor: sin gancho, una imagen por frase, el versículo de cada frase en la esquina
// de arriba a la derecha (s.refs) y el nombre del capítulo arriba a la izquierda al empezar cada uno.
// El personaje del dueño hace de Jonás, con las siluetas rellenas (biblia/rellenar.py) para que no se vea a través de él,
// grande (planos medios, los pies salen del cuadro). Dios no se dibuja: su voz son rayos de luz desde arriba.
// Rojo solo para Jesús y para marcar. Entre frases, fundido cruzado corto (sin latigazos: ritmo de cuento).
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, GOLD, IMG, cargar, tinta, tenida, clamp, easeOut, easeIn, easeIO, back, hz, lerp, ln, ring, pic, txt, caption, hatch,
  fillPoly, cruz, flecha, olas, olaY, barco, pez, sol, ciudad, planta, gusano, rollo, biblia, HAND } from '../../biblia/lapiz.js';
import { persona, manos, burro, camello, buey, oveja, perro, pajaros, gallina, casa, palmera, cerros, nubeSuave, enramada, altar, trono,
  puesto, suelo, cantaro } from '../../biblia/gente.js';

const NAMES = ['01-neutral', '03-manos-en-la-cabeza', '04-asustado', '06-llorando-perfil', '07-preocupado-perfil', '08-confundido-busto',
  '10-senalando', '11-senalando-arriba', '12-explicando', '13-leyendo', '14-orando', '15-brazos-cruzados', '15-busto-otro-angulo-sorpresa',
  '16-festejando', '17-cansado', '18-sentado', '20-de-espaldas', '21-busto-frente', 'extra-signos-pregunta'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }

const W = 1920, CY = 944, TAU = Math.PI * 2;
const cueIdx = (s, local) => { let i = 0; for (let k = 0; k < s.cueTimes.length; k++) if (local >= s.cueTimes[k][0]) i = k; return i; };
const since = (s, local, k) => local - (s.cueTimes[k] ? s.cueTimes[k][0] : 1e9);
const cueLen = (s, k) => s.cueTimes[k][1] - s.cueTimes[k][0];
// Jonás (dibujo del dueño): respira un poco.
// Contorno de Jonás (las siluetas del dueño, teñidas): celeste, como el mar de la historia. Asirios: bronce.
const JONAS = '#8cc8ff', BRONCE = '#e0a45c';
const J = (ctx, name, x, foot, h, t, seed, pop = 9, o = {}) => pic(ctx, name, x, foot + Math.sin(t * 1.3 + seed) * 3, h, t, seed, { pop, tinte: name.startsWith('extra') ? null : JONAS, ...o });

// ---------------------------------------------------------------- fondos y piezas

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
// Voz de Dios: rayos de luz que bajan desde arriba (sin figura). col = RED para Jesús.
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
function lluvia(ctx, t, seed, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const x = (hz(seed + i) * 2400 + t * 900) % 2400 - 240, y = (hz(seed + i * 3) * 1100 + t * 1500) % 1100 - 60;
    ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 50);
  }
  ctx.stroke(); ctx.restore();
}
// Relámpago (a ratos) con destello en todo el cuadro.
function rayo(ctx, x, t, seed) {
  if (Math.sin(t * 2.7 + seed) < 0.94) return;
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = INK; ctx.fillRect(-200, -200, W + 400, 1500); ctx.restore();
  ln(ctx, [[x, 0], [x - 30, 120], [x + 20, 140], [x - 40, 300], [x + 10, 310], [x - 30, 430]], t, seed, { w: 7, sk: 0.5 });
}
function nube(ctx, x, y, s, t, seed, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const c = [];
  for (let i = 0; i < 7; i++) c.push(...ring(x + (i - 3) * 55 * s, y - (i % 2) * 22 * s - Math.sin(i) * 10 * s, 52 * s, 44 * s, Math.PI * 0.85, Math.PI * 2.15, 9));
  fillPoly(ctx, c); hatch(ctx, c, t, seed + 1, { gap: 9, a: 0.45, cross: true, w: 1.5 }); ln(ctx, c, t, seed, { w: 4, sk: 0.4 });
  ctx.restore();
}
function tormentaCielo(ctx, t, seed, a = 1) {
  nube(ctx, 360 + Math.sin(t * 0.2) * 30, 110, 1.7, t, seed, a); nube(ctx, 1000, 70, 1.5, t, seed + 1, a); nube(ctx, 1560, 120, 1.9, t, seed + 2, a);
}
// Viento: rayas que cruzan el cuadro.
function viento(ctx, t, seed, { a = 0.7, dir = -1, n = 7, y0 = 180, y1 = 700 } = {}) {
  for (let i = 0; i < n; i++) {
    const y = y0 + hz(seed + i) * (y1 - y0), sp = 700 + hz(i) * 500, x = dir < 0 ? 2200 - ((t * sp + i * 400) % 2600) : ((t * sp + i * 400) % 2600) - 300;
    ln(ctx, [[x, y], [x - dir * 140, y - 8], [x - dir * 240, y + 6]], t, seed + 10 + i, { w: 3, alpha: a });
  }
}
// Paisaje de Israel de día: sol, nubes, cerros, una aldea y palmeras.
function paisaje(ctx, t, seed, { aldea = true, y = 640, conSol = true } = {}) {
  if (conSol) sol(ctx, 760, 200, 54, t, seed);
  nubeSuave(ctx, 330, 240, 1.1, t, seed + 1); nubeSuave(ctx, 1180, 170, 0.8, t, seed + 2);
  pajaros(ctx, 1000 + Math.sin(t * 0.3) * 60, 260, 4, t, seed + 9, { s: 0.9 });
  cerros(ctx, y - 40, t, seed + 3, { amp: 110, alpha: 0.5, picos: 3 });
  cerros(ctx, y + 30, t, seed + 4, { amp: 60, alpha: 0.8, picos: 5 });
  if (aldea) {
    casa(ctx, 230, y + 72, 190, 140, t, seed + 5, { toldo: true });
    casa(ctx, 455, y + 82, 160, 120, t, seed + 6, { side: -1, escalera: false });
    palmera(ctx, 640, y + 92, 330, t, seed + 7);
  }
  suelo(ctx, y + 100, t, seed + 8);
}
// Cubierta del barco en primer plano: mar detrás de la borda, tablas del piso.
function cubierta(ctx, t, seed, { amp = 18, horizon = 560 } = {}) {
  olas(ctx, -320, 2240, horizon, t, seed, { amp, len: 340, rows: 2 });
  const ry = 650;
  fillPoly(ctx, [[-320, ry], [2240, ry], [2240, 1300], [-320, 1300]]);
  hatch(ctx, [[-320, ry], [2240, ry], [2240, ry + 70], [-320, ry + 70]], t, seed + 1, { gap: 11, a: 0.3, w: 1.5 });
  ln(ctx, [[-320, ry], [2240, ry]], t, seed + 2, { w: 9, sk: 0.5 });
  ln(ctx, [[-320, ry + 70], [2240, ry + 70]], t, seed + 3, { w: 5 });
  for (let x = -280; x < 2240; x += 170) ln(ctx, [[x, ry], [x + 4, ry + 70]], t, seed + 4 + x, { w: 4 });
  for (let i = -9; i <= 9; i++) ln(ctx, [[960 + i * 95, ry + 70], [960 + i * 280, 1300]], t, seed + 40 + i, { w: 2.4, alpha: 0.45 });
  for (const r of [ry + 160, ry + 290, ry + 460]) ln(ctx, [[-320, r], [2240, r]], t, seed + r, { w: 1.6, alpha: 0.25 });
}
const inclinar = (ctx, a, cx = 960, cy = 700) => { ctx.translate(cx, cy); ctx.rotate(a); ctx.translate(-cx, -cy); };
// Marineros en el barco: se dibujan con la misma inclinación que el casco (el casco les tapa las piernas).
function barcoCon(ctx, x, y, s, t, seed, o = {}, gente = []) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt ?? 0); ctx.scale(s, s);
  gente.forEach(([lx, h, op], i) => persona(ctx, lx, -10, h, t, seed + 300 + i * 11, { tipo: 'marinero', ...op }));
  ctx.restore();
  barco(ctx, x, y, s, t, seed, o);
}
// Bodega del barco por dentro: costillas, tablas, jarras y un farol que se mece.
function bodega(ctx, t, seed, { sway = 0.04 } = {}) {
  ctx.save(); inclinar(ctx, Math.sin(t * 1.2) * sway, 960, 420);
  for (let r = 0; r < 7; r++) ln(ctx, [[-120, 220 + r * 100], [2040, 214 + r * 102]], t, seed + 30 + r, { w: 2, alpha: 0.3 });
  for (let i = 0; i < 9; i++) { const x = -40 + i * 250, c = i < 4 ? -1 : 1; ln(ctx, [[x, 140], [x + c * 50, 520], [x - c * 20, 880]], t, seed + 10 + i, { w: 6, alpha: 0.85, sk: 0.4 }); }
  ln(ctx, [[-120, 120], [2040, 112]], t, seed, { w: 9, sk: 0.4 }); ln(ctx, [[-120, 156], [2040, 150]], t, seed + 1, { w: 4 });
  ln(ctx, [[-120, 880], [2040, 874]], t, seed + 40, { w: 5 });
  hatch(ctx, [[-120, 880], [2040, 874], [2040, 1200], [-120, 1200]], t, seed + 41, { gap: 16, a: 0.2, ang: 0.05 });
  for (let i = 0; i < 6; i++) {   // jarras de carga a los lados
    const jx = i < 3 ? 110 + i * 120 : 1520 + (i - 3) * 125, jy = 880, sc = i % 2 ? 0.85 : 1;
    const jar = [[jx - 30 * sc, jy], [jx - 46 * sc, jy - 72 * sc], [jx - 20 * sc, jy - 122 * sc], [jx - 14 * sc, jy - 142 * sc], [jx + 14 * sc, jy - 142 * sc], [jx + 20 * sc, jy - 122 * sc], [jx + 46 * sc, jy - 72 * sc], [jx + 30 * sc, jy]];
    fillPoly(ctx, jar); ln(ctx, jar, t, seed + 60 + i, { w: 4, close: true }); hatch(ctx, jar.slice(4).concat([[jx, jy], [jx, jy - 142 * sc]]), t, seed + 70 + i, { gap: 7, a: 0.4, w: 1.4 });
  }
  const sw = Math.sin(t * 1.5) * 0.35, lx = 1240 + Math.sin(sw) * 170, ly = 150 + Math.cos(sw) * 170;   // farol
  ln(ctx, [[1240, 150], [lx, ly]], t, seed + 80, { w: 2.5 });
  const g = ctx.createRadialGradient(lx, ly + 30, 5, lx, ly + 30, 360);
  g.addColorStop(0, 'rgba(245,197,24,0.20)'); g.addColorStop(1, 'rgba(11,11,13,0)');
  ctx.fillStyle = g; ctx.fillRect(lx - 360, ly - 330, 720, 720);
  const lamp = [[lx - 24, ly + 10], [lx + 24, ly + 10], [lx + 30, ly + 60], [lx - 30, ly + 60]];
  fillPoly(ctx, lamp, GOLD, 0.3); ln(ctx, lamp, t, seed + 81, { w: 4, close: true, col: GOLD });
  ln(ctx, [[lx - 30, ly + 8], [lx, ly - 8], [lx + 30, ly + 8]], t, seed + 82, { w: 4, col: GOLD });
  ctx.restore();
}
// Jonás dormido de espaldas, tapado con una manta (la cabeza sale del dibujo de espaldas del dueño, acostada).
function dormido(ctx, x, y, s, t, seed) {
  const br = Math.sin(t * 1.4) * 7 * s;
  const pil = ring(x - 400 * s, y - 42 * s, 140 * s, 50 * s, 0, TAU, 18);
  fillPoly(ctx, pil); ln(ctx, pil, t, seed, { w: 5, sk: 0.4 }); hatch(ctx, pil, t, seed + 1, { gap: 8, a: 0.35, w: 1.4 });
  const im = IMG['01-neutral'];
  if (im) {   // cabeza de frente (de la pose neutral), acostada sobre la almohada, con los ojos cerrados
    const fx = im.width / 1186, fy = im.height / 2075, X0 = 670, Y0 = 10, CW = 370, CH = 410;
    const hh = 330 * s, hw = hh * CW / CH, px = (u) => -hw / 2 + (u - X0) / CW * hw, py = (v) => -hh / 2 + (v - Y0) / CH * hh;
    ctx.save(); ctx.translate(x - 400 * s, y - 112 * s); ctx.rotate(-Math.PI / 2 + 0.1);
    ctx.drawImage(tenida(im, JONAS), X0 * fx, Y0 * fy, CW * fx, CH * fy, -hw / 2, -hh / 2, hw, hh);
    for (const ex of [795, 915]) {
      ctx.fillStyle = BG; ctx.beginPath(); ctx.ellipse(px(ex), py(272), 50 / CW * hw, 34 / CH * hh, 0, 0, TAU); ctx.fill();
      ln(ctx, [[px(ex - 36), py(266)], [px(ex - 12), py(282)], [px(ex + 12), py(283)], [px(ex + 36), py(268)]], t, seed + 20 + ex, { w: 4.5 * s, col: JONAS });
      for (let j = -1; j <= 1; j++) ln(ctx, [[px(ex + j * 18), py(282)], [px(ex + j * 22), py(296)]], t, seed + 40 + ex + j, { w: 2.5 * s, col: JONAS });   // pestañas
    }
    ctx.restore();
  }
  const bl = [[x - 230 * s, y], [x - 250 * s, y - 120 * s - br], [x - 130 * s, y - 178 * s - br], [x + 80 * s, y - 168 * s - br], [x + 260 * s, y - 130 * s - br * 0.5],
    [x + 390 * s, y - 72 * s], [x + 420 * s, y]];
  fillPoly(ctx, bl); ln(ctx, bl, t, seed + 2, { w: 6, sk: 0.5 });
  hatch(ctx, bl, t, seed + 3, { gap: 13, a: 0.4, cross: true, w: 1.6 });
  for (let i = 0; i < 3; i++) ln(ctx, [[x - 120 * s + i * 170 * s, y - 165 * s - br], [x - 90 * s + i * 160 * s, y - 20 * s]], t, seed + 4 + i, { w: 2.5, alpha: 0.6 });
  for (let i = 0; i < 3; i++) {   // «z» que suben
    const z = (t * 0.45 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = 1 - z;
    txt(ctx, 'z', x - 400 * s + z * 180 * s + i * 24, y - 290 * s - z * 200 * s, (46 + z * 40) * s, t, seed + 10 + i, { weight: 700 });
    ctx.restore();
  }
}
// Interior del gran pez: costillas en arco, paredes húmedas y agua abajo.
function dentroPez(ctx, t, seed, { luz = 0 } = {}) {
  if (luz > 0) {
    const g = ctx.createRadialGradient(780, 380, 20, 780, 380, 700);
    g.addColorStop(0, `rgba(243,240,232,${0.12 * luz})`); g.addColorStop(1, 'rgba(11,11,13,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1080);
  }
  for (let i = 0; i < 9; i++) {
    const x = 80 + i * 225, sq = Math.sin(t * 0.9 + i * 0.4) * 10;
    ln(ctx, ring(x, 1040, 130 + sq, 980, Math.PI * 1.06, Math.PI * 1.44, 14), t, seed + i, { w: 7, alpha: 0.8, sk: 0.4 });
  }
  ln(ctx, Array.from({ length: 40 }, (_, k) => [k * 52 - 60, 70 + Math.sin(t * 0.8 + k * 0.5) * 16]), t, seed + 20, { w: 5, alpha: 0.7 });
  const wy = 880, top = Array.from({ length: 40 }, (_, k) => [k * 52 - 60, wy + Math.sin(t * 1.2 + k * 0.7) * 12]);
  fillPoly(ctx, [...top, [2020, 1200], [-60, 1200]]); ln(ctx, top, t, seed + 21, { w: 4 });
  hatch(ctx, [...top.map(([px, py]) => [px, py + 10]), [2020, 1200], [-60, 1200]], t, seed + 22, { gap: 12, a: 0.25 });
  for (let i = 0; i < 8; i++) { const u = (t * 0.25 + hz(seed + i)) % 1; ln(ctx, ring(hz(seed + i * 3) * W, 860 - u * 600, 6 + hz(i) * 8, 6 + hz(i) * 8, 0, TAU, 8), t, seed + 30 + i, { w: 2, alpha: 0.6 * (1 - u) }); }
}
// Burbujas, rayos de luz y algas bajo el mar.
function fondoMar(ctx, t, seed) {
  for (let i = 0; i < 4; i++) ln(ctx, [[300 + i * 420, -20], [200 + i * 460 + Math.sin(t * 0.4 + i) * 30, 760]], t, seed + 40 + i, { w: 26, alpha: 0.05 });
  for (let i = 0; i < 14; i++) { const y = (hz(seed + i) * 900 - t * 60 * (1 + hz(i))) % 900; ln(ctx, ring(hz(seed + 10 + i) * W, y < 0 ? y + 900 : y, 8 + hz(i) * 8, 8 + hz(i) * 8, 0, TAU, 8), t, seed + 20 + i, { w: 2.4, alpha: 0.6 }); }
  for (let i = 0; i < 8; i++) { const x = 60 + i * 260; ln(ctx, Array.from({ length: 9 }, (_, k) => [x + Math.sin(t * 1.3 + k * 0.8 + i) * 20, 1000 - k * 52]), t, seed + 50 + i, { w: 4, alpha: 0.7 }); }
}
// Ballena (para decir que NO dice ballena): lomo, aletas de cola horizontales y chorro.
function ballena(ctx, x, y, L, t, seed) {
  const s = L / 760;
  const b = [[x + 360 * s, y], [x + 330 * s, y - 90 * s], [x + 120 * s, y - 145 * s], [x - 120 * s, y - 120 * s], [x - 300 * s, y - 45 * s], [x - 360 * s, y - 34 * s],
    [x - 430 * s, y - 115 * s], [x - 405 * s, y - 22 * s], [x - 440 * s, y + 45 * s], [x - 350 * s, y + 6 * s], [x - 200 * s, y + 40 * s], [x + 60 * s, y + 92 * s],
    [x + 270 * s, y + 72 * s]];
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: 6, close: true, sk: 0.5 });
  for (let i = 0; i < 6; i++) ln(ctx, [[x + 260 * s - i * 50 * s, y + 52 * s - i * 4 * s], [x + 320 * s - i * 30 * s, y + 14 * s]], t, seed + 1 + i, { w: 2.4, alpha: 0.6 });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + 230 * s, y - 14 * s, 8 * s, 0, TAU); ctx.fill();
  ln(ctx, [[x + 80 * s, y + 30 * s], [x + 10 * s, y + 120 * s], [x + 140 * s, y + 60 * s]], t, seed + 8, { w: 4 });
  for (let i = -2; i <= 2; i++) ln(ctx, [[x + 170 * s, y - 145 * s], [x + 170 * s + i * 40 * s, y - 260 * s + Math.abs(i) * 20 * s]], t, seed + 10 + i, { w: 3, dash: [12, 10] });
}
function corazon(ctx, x, y, r, t, seed, { col = INK, prog = 1 } = {}) {
  if (prog <= 0) return;
  const pts = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU; return [x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  if (prog >= 1) fillPoly(ctx, pts);
  ln(ctx, pts, t, seed, { w: 6, col, close: true, prog, sk: 0.5 });
  if (prog >= 1) hatch(ctx, pts, t, seed + 1, { gap: 10, a: 0.3, col });
}
// Globo de pensamiento con colita hacia «de» ([x, y]); fn dibuja lo de adentro.
function pensamiento(ctx, x, y, rx, ry, de, t, seed, a, fn) {
  if (a <= 0) return;
  const pts = Array.from({ length: 64 }, (_, i) => { const an = i / 64 * TAU, b = 1 + 0.07 * Math.abs(Math.sin(an * 6)); return [x + Math.cos(an) * rx * b, y + Math.sin(an) * ry * b]; });
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, r = 14 + i * 9; const c = ring(lerp(de[0], x - rx * 0.6, u), lerp(de[1], y + ry * 0.7, u), r, r, 0, TAU, 12); fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 3 }); }
  fillPoly(ctx, pts); ln(ctx, pts, t, seed + 5, { w: 4, close: true });
  ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip(); fn(); ctx.restore();
  ctx.restore();
}
// Soldado asirio: persona + casco en punta, lanza y escudo redondo.
function soldado(ctx, x, foot, h, t, seed, o = {}) {
  const r = persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: true, cara: 'serio', brazos: 'carga', col: BRONCE, ...o });
  if (!r.cabeza) return r;
  const prevInk = tinta(BRONCE);
  const [hx, hy] = r.cabeza, rr = h * 0.09, dir = o.dir ?? 1;
  ctx.save(); ctx.globalAlpha *= clamp((o.prog ?? 1) / 0.25);
  const helm = [[hx - rr, hy + rr * 0.7], [hx - rr * 0.8, hy + rr * 0.1], [hx, hy - rr * 0.75], [hx + rr * 0.8, hy + rr * 0.1], [hx + rr, hy + rr * 0.7]];
  fillPoly(ctx, helm); ln(ctx, helm, t, seed + 90, { w: 3.5 }); hatch(ctx, helm, t, seed + 91, { gap: 5, a: 0.5, w: 1.2 });
  const hand = r.manoAdelante, tip = [hand[0] + dir * h * 0.03, hand[1] - h * 0.6];
  ln(ctx, [[hand[0], hand[1] + h * 0.12], tip], t, seed + 92, { w: Math.max(3, h * 0.012) });
  ln(ctx, [[tip[0] - h * 0.02, tip[1] + h * 0.04], tip, [tip[0] + h * 0.02, tip[1] + h * 0.04]], t, seed + 93, { w: Math.max(3, h * 0.01) });
  const sh = ring(x - dir * h * 0.08, foot - h * 0.5, h * 0.13, h * 0.15, 0, TAU, 16);
  fillPoly(ctx, sh); ln(ctx, sh, t, seed + 94, { w: Math.max(3, h * 0.01) });
  ln(ctx, ring(x - dir * h * 0.08, foot - h * 0.5, h * 0.06, h * 0.07, 0, TAU, 10), t, seed + 95, { w: 2.5, alpha: 0.7 });
  ctx.restore();
  tinta(prevInk);
  return r;
}
// Pez «con rayos X»: se ve a Jonás sentado dentro de la panza.
function pezConJonas(ctx, x, y, L, t, seed, o = {}) {
  pez(ctx, x, y, L, t, seed, { boca: 0.15, ...o });
  const cx = x - L * 0.05, cy = y + L * 0.03, r = L * 0.16;
  const c = ring(cx, cy, r, r * 0.92, 0, TAU, 24);
  fillPoly(ctx, c);
  ctx.save(); ctx.beginPath(); c.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.clip();
  J(ctx, '18-sentado', cx, cy + r * 0.95, r * 1.75, t, seed + 5);
  ctx.restore();
  ln(ctx, c, t, seed + 6, { w: 3, dash: [14, 10] });
}
// Sol y luna que pasan por arriba (días y noches). u = 0–1 recorre «n» días completos. Devuelve los días que ya pasaron.
function diasNoches(ctx, u, n, t, seed, { y = 230, x0 = 160, x1 = 1760, r = 46 } = {}) {
  const f = u * n * 2, i = Math.min(n * 2 - 1, Math.floor(f)), p = Math.min(1, f - i);
  const x = lerp(x0, x1, p), yy = y - Math.sin(p * Math.PI) * 120;
  if (i % 2 === 0) sol(ctx, x, yy, r, t, seed + i);
  else {
    estrellas(ctx, t, seed + 30, { n: 30, y1: 380, a: Math.sin(p * Math.PI) });
    const m = [...ring(x, yy, r, r, -Math.PI / 2, Math.PI / 2, 12), ...ring(x - r * 0.4, yy, r * 0.78, r * 0.9, Math.PI / 2, -Math.PI / 2, 12)];
    fillPoly(ctx, m, INK, 0.9); ln(ctx, m, t, seed + 20 + i, { w: 4 });
  }
  return Math.floor(f / 2);
}
// Tumba excavada en la roca con piedra redonda (abre 0–1) y luz roja.
function tumba(ctx, x, y, s, t, seed, abre = 0, { luz = 0 } = {}) {
  const rock = [[x - 260 * s, y], [x - 230 * s, y - 180 * s], [x - 120 * s, y - 260 * s], [x + 60 * s, y - 270 * s], [x + 210 * s, y - 200 * s], [x + 270 * s, y]];
  fillPoly(ctx, rock); hatch(ctx, rock, t, seed + 1, { gap: 10, a: 0.35, w: 1.5 }); ln(ctx, rock, t, seed, { w: 5, sk: 0.5 });
  const door = ring(x - 20 * s, y, 85 * s, 120 * s, Math.PI, TAU, 14);
  fillPoly(ctx, door, BG);
  const la = Math.max(abre, luz);
  if (la > 0) { ctx.save(); ctx.globalAlpha = la; for (let i = -3; i <= 3; i++) ln(ctx, [[x - 20 * s + i * 20 * s, y - 60 * s], [x - 20 * s + i * 80 * s, y + 60 * s]], t, seed + 20 + i, { col: RED, w: 3, alpha: 0.8 }); ctx.restore(); }
  ln(ctx, door, t, seed + 2, { w: 4 });
  const sx = x - 20 * s + abre * 210 * s, stone = ring(sx, y - 95 * s, 95 * s, 95 * s, 0, TAU, 18);
  fillPoly(ctx, stone); ln(ctx, stone, t, seed + 3, { w: 5, sk: 0.5 }); hatch(ctx, stone, t, seed + 4, { gap: 8, a: 0.3, w: 1.4 });
  ln(ctx, ring(sx, y - 95 * s, 45 * s, 45 * s, abre * 6, abre * 6 + 4, 8), t, seed + 5, { w: 2.5, alpha: 0.6 });
  ln(ctx, [[x - 380 * s, y + 2], [x + 380 * s, y + 4]], t, seed + 6, { w: 3 });
}
// Moneditas que van de una mano a otra.
function monedas(ctx, a, b, k, t, seed) {
  for (let i = 0; i < 3; i++) {
    const u = clamp((k - i * 0.25) / 0.7); if (u <= 0) continue;
    const x = lerp(a[0], b[0], easeIO(u)), y = lerp(a[1], b[1], easeIO(u)) - Math.sin(u * Math.PI) * 120, c = ring(x, y, 16, 16 * Math.abs(Math.cos(t * 6 + i)) + 3, 0, TAU, 12);
    fillPoly(ctx, c, GOLD, 0.35); ln(ctx, c, t, seed + i, { w: 3, col: GOLD });
  }
}
// Grupo de personas con entrada escalonada: [x, pie, alto, opciones].
function fila(ctx, list, t, seed, k = 9) {
  list.forEach(([x, foot, h, o], i) => persona(ctx, x, foot, h, t, seed + i * 13, { prog: (k - i * 0.1) / 0.4, ...o }));
}
const cerroLargo = (ctx, pts, t, seed) => { fillPoly(ctx, pts); ln(ctx, pts.slice(0, -2), t, seed, { w: 4 }); hatch(ctx, pts, t, seed + 1, { gap: 14, a: 0.22 }); };

// ---------------------------------------------------------------- mapa
// Mapa a mano del Mediterráneo y el Oriente (aproximado): grados → pantalla (−8°…52° E, 30°…44° N).
const lon = (g) => 120 + (g + 8) * 30, lat = (g) => 700 - (g - 30) * 30;
const COSTA = [[-6, 36.4], [-5.6, 36.0], [-4.4, 36.7], [-1.6, 37.3], [-0.6, 38.3], [0.2, 38.9], [-0.3, 39.6], [0.9, 41.0], [3.2, 41.9], [3.1, 43.0],
  [4.5, 43.4], [6.0, 43.1], [7.5, 43.8], [8.9, 44.4], [10.2, 43.9], [10.5, 42.9], [12.3, 41.7], [13.6, 41.2], [15.6, 40.0], [16.0, 38.9], [15.7, 38.0],
  [16.6, 38.4], [17.1, 39.0], [16.5, 39.7], [17.2, 40.4], [18.5, 40.1], [18.0, 40.6], [16.0, 41.4], [14.2, 42.4], [13.6, 43.6], [12.4, 44.2], [12.3, 45.4],
  [13.7, 45.6], [14.5, 45.2], [15.2, 44.2], [16.4, 43.5], [17.6, 43.0], [18.5, 42.4], [19.4, 41.8], [19.5, 40.5], [20.2, 39.6], [20.7, 38.8], [21.3, 38.3],
  [21.1, 37.8], [21.7, 36.8], [22.4, 36.4], [23.0, 36.5], [22.8, 37.6], [23.2, 38.0], [24.0, 37.7], [24.0, 38.2], [22.9, 39.4], [22.6, 40.3], [23.6, 40.2],
  [24.0, 40.7], [25.9, 40.8], [26.6, 40.6], [26.2, 40.0], [26.8, 39.2], [26.4, 38.4], [27.2, 37.9], [27.4, 37.0], [28.2, 36.7], [29.6, 36.2], [30.6, 36.8],
  [32.0, 36.5], [33.0, 36.1], [34.6, 36.8], [36.0, 36.9], [36.2, 36.4], [35.8, 35.8], [35.9, 35.2], [35.6, 34.3], [35.1, 33.1], [34.8, 32.1], [34.5, 31.5],
  [33.0, 31.1], [32.3, 31.3], [31.0, 31.6], [30.0, 31.3], [29.0, 30.9], [25.2, 31.6], [23.0, 32.6], [21.0, 32.8], [20.0, 32.0], [20.0, 31.0], [19.0, 30.3],
  [17.0, 31.0], [15.3, 32.2], [13.0, 32.9], [11.5, 33.1], [10.3, 33.7], [11.1, 35.2], [10.5, 36.0], [11.0, 37.1], [9.8, 37.3], [8.6, 36.9], [6.5, 37.1],
  [4.0, 36.9], [1.0, 36.5], [-1.0, 35.7], [-2.2, 35.1], [-4.4, 35.2], [-5.4, 35.9], [-6, 35.8]];
const ISLAS = [[[12.4, 37.9], [13.3, 38.2], [15.6, 38.3], [15.1, 36.7], [12.4, 37.8]], [[23.5, 35.3], [26.3, 35.2], [24.0, 34.9]],
  [[32.3, 35.1], [34.6, 35.7], [33.9, 34.6], [32.5, 34.7]], [[8.4, 41.0], [9.7, 40.9], [9.6, 39.1], [8.4, 39.0]], [[8.6, 42.9], [9.4, 43.0], [9.5, 41.4], [8.8, 41.6]]];
const JOPE = [34.75, 32.05], NINIVE = [43.15, 36.36], TARSIS = [-6.3, 37.2];
const P = (p) => [lon(p[0]), lat(p[1])];
function mapa(ctx, t, seed, prog) {
  ln(ctx, COSTA.map(P), t, seed, { w: 4, prog, sk: 0.4 });
  if (prog < 1) return;
  hatch(ctx, COSTA.map(P), t, seed + 2, { gap: 16, a: 0.16, w: 1.4, ang: -0.08 });   // el agua, rayada
  ISLAS.forEach((isla, i) => { fillPoly(ctx, isla.map(P)); ln(ctx, isla.map(P), t, seed + 5 + i, { w: 3, close: true }); });
  ln(ctx, [[39, 39], [41, 37.5], [43, 36.4], [44.5, 34], [46.5, 31.5], [48, 30]].map(P), t, seed + 3, { w: 2.4, alpha: 0.6 });   // Tigris
  ln(ctx, [[38.5, 38.5], [38.8, 36.5], [41, 34.5], [44, 32.5], [46.5, 31]].map(P), t, seed + 4, { w: 2.4, alpha: 0.6 });         // Éufrates
  for (let i = 0; i < 9; i++) { const x = lon(37.5 + hz(i) * 5), y = lat(30.8 + hz(i + 4) * 2.4); ln(ctx, ring(x, y, 26, 10, Math.PI, TAU, 6), t, seed + 30 + i, { w: 2, alpha: 0.45 }); }   // dunas
  txt(ctx, 'MAR MEDITERRÁNEO', lon(18), lat(34.0), 34, t, seed + 20, { weight: 700, outline: 0.3 });
}
function punto(ctx, p, nombre, t, seed, a = 1, { col = INK, dy = -44 } = {}) {
  if (a <= 0) return;
  const [x, y] = P(p);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
  ln(ctx, ring(x, y, 20, 20, 0, TAU, 12), t, seed, { w: 3, col });
  txt(ctx, nombre, x, y + dy, 44, t, seed + 1, { outline: 0.3 });
  ctx.restore();
}
// Rosa de los vientos (N, E, S, O).
function rosa(ctx, x, y, r, t, seed) {
  for (const [dx, dy, l] of [[0, -1, 'N'], [1, 0, 'E'], [0, 1, 'S'], [-1, 0, 'O']]) {
    ln(ctx, [[x, y], [x + dx * r, y + dy * r]], t, seed + dx * 3 + dy, { w: 3 });
    txt(ctx, l, x + dx * (r + 30), y + dy * (r + 30), 34, t, seed + 10 + dx + dy * 2, { weight: 700 });
  }
  ln(ctx, ring(x, y, r * 0.3, r * 0.3, 0, TAU, 12), t, seed + 20, { w: 2.5 });
}

// ---------------------------------------------------------------- la ciudad viva (calles de Nínive)
// Casas, puestos del mercado, palmeras, un camello descansando; familias que caminan de la mano, niños que juegan
// con un perro, un burro con carga, ovejas con su pastor y gallinas. Todos contentos. k = segundos desde que empieza.
function calle(ctx, t, seed, k, { gente = true, cara = 'feliz', fiesta = false } = {}) {
  nubeSuave(ctx, 420, 150, 0.9, t, seed); nubeSuave(ctx, 1250, 120, 0.7, t, seed + 1);
  pajaros(ctx, 760 + Math.sin(t * 0.3) * 80, 200, 5, t, seed + 2);
  for (let i = 0; i < 4; i++) {   // zigurat a lo lejos
    const zw = 420 - i * 90, zy = 470 - i * 50, z = [[1000 - zw / 2, zy], [1000 - zw / 2 + 10, zy - 50], [1000 + zw / 2 - 10, zy - 50], [1000 + zw / 2, zy]];
    fillPoly(ctx, z); ln(ctx, z, t, seed + 3 + i, { w: 3, alpha: 0.7 });
  }
  const HS = [[150, 290, 230, 1], [460, 250, 190, -1], [760, 300, 250, 1], [1250, 270, 210, -1], [1540, 300, 240, 1], [1830, 280, 220, -1]];
  HS.forEach(([x, w, h, side], i) => casa(ctx, x, 645, w, h, t, seed + 10 + i, { side, toldo: i % 2 === 0, escalera: i % 3 === 1 }));
  palmera(ctx, 1000, 655, 400, t, seed + 20); palmera(ctx, 1395, 660, 340, t, seed + 21, { lean: -0.15 });
  suelo(ctx, 655, t, seed + 22, { n: 34 });
  // mercado: vendedores detrás de sus puestos
  persona(ctx, 330, 790, 300, t, seed + 25, { tipo: 'mujer', cara, brazos: 'mano', dir: 1 });
  puesto(ctx, 330, 790, 250, t, seed + 30);
  persona(ctx, 1640, 800, 310, t, seed + 26, { tipo: 'hombre', cara, brazos: 'mano', dir: -1 });
  puesto(ctx, 1640, 800, 270, t, seed + 31);
  camello(ctx, 1240, 800, 0.42, t, seed + 32, { dir: -1 });
  gallina(ctx, 860, 815, 0.55, t, seed + 33); gallina(ctx, 930, 825, 0.5, t, seed + 34, { dir: -1 });
  if (!gente) return;
  // ovejas con su pastor (fondo medio, van a la izquierda)
  const ov = 1440 - k * 28;
  for (let i = 0; i < 3; i++) oveja(ctx, ov + i * 95, 852 + (i % 2) * 10, 0.4, t, seed + 40 + i, { dir: -1 });
  persona(ctx, ov + 330, 862, 330, t, seed + 44, { tipo: 'anciano', baston: true, paso: 0.8, dir: -1, cara });
  // niños que juegan con el perro (al centro)
  const jb = (ph) => Math.abs(Math.sin(t * 4 + ph)) * 26;
  persona(ctx, 820, 930 - jb(0), 270, t, seed + 50, { tipo: 'nino', brazos: 'arriba', cara: 'feliz', dir: 1 });
  persona(ctx, 990, 935 - jb(1.4), 250, t, seed + 51, { tipo: 'nina', brazos: 'arriba', cara: 'feliz', dir: -1 });
  perro(ctx, 905 + Math.sin(t * 1.6) * 150, 950, 0.55, t, seed + 52, { dir: Math.cos(t * 1.6) > 0 ? 1 : -1, paso: 1.4 });
  // familia que va a la derecha: mamá con cántaro, papá con el niño de la mano
  const fx = 190 + k * 50;
  persona(ctx, fx - 150, 965, 450, t, seed + 60, { tipo: 'mujer', cantaro: true, paso: 1.1, dir: 1, cara, brazos: fiesta ? 'arriba' : 'normal' });
  const pa = persona(ctx, fx, 970, 480, t, seed + 61, { tipo: 'hombre', paso: 1.1, dir: 1, cara });
  const hi = persona(ctx, fx + 125, 975, 290, t, seed + 62, { tipo: 'nino', paso: 1.1, dir: 1, cara: 'feliz', brazos: 'mano' });
  if (pa.manoD && hi.manoI) manos(ctx, pa.manoD, hi.manoI, t, seed + 63);
  // familia que va a la izquierda: mamá con su niña y el papá que lleva al burro
  const gx = 1600 - k * 46;
  burro(ctx, gx + 300, 975, 0.62, t, seed + 70, { dir: -1, paso: 1.0 });
  persona(ctx, gx + 160, 975, 470, t, seed + 71, { tipo: 'hombre', paso: 1.0, dir: -1, cara, brazos: 'jalar' });
  const ma = persona(ctx, gx - 60, 970, 440, t, seed + 72, { tipo: 'mujer', paso: 1.0, dir: -1, cara, canasta: true });
  const ni = persona(ctx, gx - 180, 975, 260, t, seed + 73, { tipo: 'nina', paso: 1.0, dir: -1, cara: 'feliz', brazos: 'mano' });
  if (ma.manoI && ni.manoD) manos(ctx, ma.manoI, ni.manoD, t, seed + 74);
}

// ---------------------------------------------------------------- escenas (una composición por frase)
// Cada escena recibe ci (frase actual), k (segundos desde que empezó la frase), L (segundos desde que empezó la escena) y s.
const SCENES = {
  // ---------- El profeta Jonás ----------
  inicio(ctx, { t, ci, k, L }) {
    if (ci < 2) paisaje(ctx, t, 10);
    if (ci === 0) {
      oveja(ctx, 360, 860, 0.55, t, 11); oveja(ctx, 520, 875, 0.5, t, 12, { dir: -1 }); oveja(ctx, 700, 865, 0.45, t, 13);
      J(ctx, '01-neutral', 1400, 1150, 1000, t, 14, L - 0.6);
    } else if (ci === 1) {
      J(ctx, '12-explicando', 540, 1160, 990, t, 15, k);
      fila(ctx, [[1150, 925, 470, { tipo: 'hombre', dir: -1, cara: 'feliz' }], [1320, 935, 440, { tipo: 'mujer', dir: -1, cara: 'feliz' }],
        [1455, 945, 290, { tipo: 'nino', dir: -1, cara: 'feliz' }], [1600, 930, 460, { tipo: 'anciano', dir: -1, cara: 'serio', baston: true }],
        [1770, 940, 420, { tipo: 'mujer', dir: -1, cara: 'feliz', cantaro: true }]], t, 16, k);
    } else {
      estrellas(ctx, t, 17, { a: clamp(k / 0.8) });
      rayos(ctx, 700, t, 18, clamp(k / 0.6), { y1: 700 });
      J(ctx, '15-busto-otro-angulo-sorpresa', 1300, 1130, 980, t, 19, k - 0.2);
    }
  },

  // ---------- La orden ----------
  orden(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      estrellas(ctx, t, 20, { a: 0.6 });
      rayos(ctx, 640, t, 21, clamp(L / 0.6), { y1: 760 });
      ctx.save(); ctx.globalAlpha = 0.5 * clamp((k - 0.6) / 1.0); ciudad(ctx, 620, 760, 820, t, 22, (k - 0.6) / 1.4); ctx.restore();
      J(ctx, '08-confundido-busto', 1450, 1130, 860, t, 23, L - 0.2);
    } else if (ci === 1) {
      nubeSuave(ctx, 300, 150, 1, t, 24); nubeSuave(ctx, 1500, 230, 0.8, t, 25);
      pajaros(ctx, 960 + Math.sin(t * 0.4) * 200, 170, 6, t, 26, { s: 1.1 });
      ciudad(ctx, 960, 820, 1560, t, 27, k / 1.3);
      for (let i = 0; i < 10; i++) {   // lanzas y cascos de los guardias sobre la muralla
        const x = 300 + i * 146, y = 554, p = clamp((k - 1.2 - i * 0.05) / 0.3);
        if (p <= 0) continue;
        const hy = y - 18 * easeOut(p), prevInk = tinta(BRONCE);   // el guardia se asoma por encima de las almenas
        const head = ring(x, hy, 16, 17, 0, TAU, 14);
        fillPoly(ctx, head); ln(ctx, head, t, 28 + i, { w: 3 });
        const helm = [[x - 19, hy - 6], [x, hy - 40], [x + 19, hy - 6]];
        fillPoly(ctx, helm); ln(ctx, [...helm, helm[0]], t, 64 + i, { w: 3 }); hatch(ctx, helm, t, 76 + i, { gap: 6, a: 0.5, w: 1.3 });
        ln(ctx, [[x + 28, y + 6], [x + 34, y - 120]], t, 40 + i, { w: 3.5, prog: p });
        ln(ctx, [[x + 24, y - 100], [x + 34, y - 128], [x + 44, y - 100]], t, 52 + i, { w: 3, prog: p * 2 - 1 });
        tinta(prevInk);
      }
    } else {
      ctx.save(); ctx.globalAlpha = 0.35; ciudad(ctx, 760, 700, 1300, t, 60, 1); ctx.restore();
      suelo(ctx, 880, t, 61);
      for (let i = 0; i < 6; i++) soldado(ctx, -120 + i * 190 + k * 55, 905 + (i % 2) * 10, 440, t, 62 + i * 17, { paso: 1.3, dir: 1, prog: (k - i * 0.08) / 0.3 });
      J(ctx, '04-asustado', 1590, 1110, 780, t, 64, k - 0.4);
    }
  },

  // ---------- La huida ----------
  huida(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      nubeSuave(ctx, 300, 180, 1, t, 70);
      cerros(ctx, 600, t, 71, { amp: 90, alpha: 0.6, picos: 3 });
      const cx = (y) => 613 + (y - 610) * 0.667, hw = (y) => 30 + (y - 610) / 470 * 680;   // centro y medio ancho del camino
      const road = [[cx(610) - hw(610), 610], [cx(610) + hw(610), 610], [cx(1100) + hw(1100), 1100], [cx(1100) - hw(1100), 1100]];
      hatch(ctx, road, t, 75, { gap: 16, a: 0.16, w: 1.5 });
      ln(ctx, [road[3], road[0]], t, 72, { w: 4 }); ln(ctx, [road[2], road[1]], t, 73, { w: 4 });   // camino
      for (let i = 0; i < 10; i++) { const v = (i + 0.5) / 10, y = lerp(640, 1060, v * v), sd = i % 2 ? 1 : -1, r = 4 + 14 * v * v;   // piedras a la orilla
        const st = ring(cx(y) + sd * (hw(y) + 18 + 30 * v), y, r * 1.4, r, 0, TAU, 10); fillPoly(ctx, st); ln(ctx, st, t, 300 + i, { w: 2 + 2 * v }); }
      for (let i = 0; i < 6; i++) { const u = ((i / 6) + t * 0.05) % 1, y = lerp(615, 1080, u * u), y2 = y + 6 + 40 * u * u; ln(ctx, [[cx(y), y], [cx(y2), y2]], t, 74 + i, { w: 2 + 3 * u, alpha: 0.5 }); }
      rayos(ctx, 1560, t, 80, 1 - clamp(k / 3));
      const u = easeIO(clamp(k / 6)), step = Math.abs(Math.sin(t * 5)) * 10 * (1 - u);
      J(ctx, '20-de-espaldas', lerp(1000, 860, u), lerp(1190, 980, u) - step, lerp(1050, 640, u), t, 81, L - 0.1, { rot: Math.sin(t * 5) * 0.02 });
    } else if (ci === 1) {
      nubeSuave(ctx, 380, 170, 1, t, 82); pajaros(ctx, 700, 240, 3, t, 83);
      olas(ctx, -80, 1180, 640, t, 84, { amp: 9, rows: 3 });
      const land = [[1120, 700], [1180, 660], [2040, 650], [2040, 1200], [1120, 1200]];
      fillPoly(ctx, land); ln(ctx, land.slice(0, 3), t, 85, { w: 4 }); hatch(ctx, land, t, 86, { gap: 14, a: 0.22 });
      casa(ctx, 1330, 662, 220, 170, t, 87, { toldo: true }); casa(ctx, 1560, 655, 200, 150, t, 88, { side: -1 }); palmera(ctx, 1210, 670, 360, t, 89);
      for (let i = 0; i < 5; i++) ln(ctx, [[760 + i * 85, 696], [764 + i * 85, 760]], t, 90 + i, { w: 4 });   // muelle
      ln(ctx, [[740, 696], [1160, 690]], t, 96, { w: 6, sk: 0.4 }); ln(ctx, [[740, 712], [1160, 706]], t, 97, { w: 3 });
      const by = olaY(560, 640, t, 9, 260, 84);
      barcoCon(ctx, 540, by + 6, 0.95, t, 98, { remos: false, vela: 0.25, tilt: Math.sin(t * 1.1) * 0.02 }, [[-120, 210, { brazos: 'jalar', cara: 'feliz' }], [150, 200, { cara: 'serio', dir: -1 }]]);
      persona(ctx, 1040 - k * 30, 694, 260, t, 99, { tipo: 'marinero', brazos: 'carga', paso: 1, dir: -1, cara: 'serio' });
      J(ctx, '07-preocupado-perfil', 1700, 1170, 1000, t, 100, k);
    } else {
      olas(ctx, -80, 2000, 700, t, 101, { amp: 8, rows: 2 });
      barco(ctx, 760, olaY(760, 700, t, 8, 260, 101), 1.3, t, 102, { remos: false, vela: 0.3 });
      const cap = persona(ctx, 1240, 1120, 860, t, 103, { tipo: 'capitan', dir: -1, brazos: 'mano', cara: 'serio', prog: k / 0.3 });
      J(ctx, '12-explicando', 520, 1160, 960, t, 104, k - 0.1);
      if (cap.manoAdelante) monedas(ctx, [800, 640], cap.manoAdelante, k - 0.8, t, 105);
    }
  },

  mapa(ctx, { t, ci, L, s }) {
    mapa(ctx, t, 110, L / 1.0);
    rosa(ctx, 250, 170, 52, t, 111);
    punto(ctx, JOPE, 'Jope', t, 112, clamp((L - 0.7) / 0.3), { dy: 48 });
    const kE = L - 0.9, k1 = since(s, L, 1), k2 = since(s, L, 2);
    ctx.save(); ctx.globalAlpha = ci === 2 ? 1 - 0.55 * clamp(k2 / 0.6) : 1;
    flecha(ctx, [lon(JOPE[0]) + 24, lat(JOPE[1]) - 14], [lon(NINIVE[0]) - 22, lat(NINIVE[1]) + 12], 70, t, 113, kE / 0.9, { col: INK, w: 6 });
    ctx.restore();
    punto(ctx, NINIVE, 'Nínive', t, 114, clamp((kE - 0.7) / 0.3), { dy: -46 });
    if (k1 > 0) {
      const pulse = ci === 2 ? 1 + 0.35 * Math.max(0, Math.sin(k2 * 5)) : 1;
      flecha(ctx, [lon(JOPE[0]) - 24, lat(JOPE[1]) - 6], [lon(TARSIS[0]) + 30, lat(TARSIS[1]) + 8], 40, t, 115, k1 / 1.4, { col: RED, w: 8 * pulse });
      punto(ctx, TARSIS, 'Tarsis', t, 116, clamp((k1 - 1.2) / 0.3), { col: RED, dy: -48 });
      const u = clamp(k1 / 1.6) * 0.72;   // el barquito va por la flecha y se queda antes de Tarsis (no lo tapa)
      const bx = lerp(lon(JOPE[0]) - 24, lon(TARSIS[0]) + 30, u), by = lerp(lat(JOPE[1]) - 6, lat(TARSIS[1]) + 8, u) - Math.sin(u * Math.PI) * 40;
      barco(ctx, bx, by + 34, 0.11, t, 117, { remos: false });
    }
  },

  zarpa(ctx, { t, ci, k }) {
    if (ci === 0) {
      sol(ctx, 420, 220, 58, t, 120); nubeSuave(ctx, 900, 170, 1, t, 121);
      pajaros(ctx, 1100 - k * 20, 260, 4, t, 122);
      const off = k * 36;
      const land = [[1500 + off, 660], [1560 + off, 630], [2400, 620], [2400, 700]];
      fillPoly(ctx, land); ln(ctx, land.slice(0, 3), t, 123, { w: 4 });
      casa(ctx, 1700 + off, 640, 170, 120, t, 124, { toldo: true }); palmera(ctx, 1600 + off, 650, 260, t, 125);
      olas(ctx, -80, 2000, 650, t, 126, { amp: 12, rows: 3 });
      const bx = 820 - k * 14, by = olaY(bx, 650, t, 12, 260, 126), tilt = Math.atan2(olaY(bx + 60, 650, t, 12, 260, 126) - olaY(bx - 60, 650, t, 12, 260, 126), 120) * 0.4;
      barcoCon(ctx, bx, by, 1.05, t, 127, { vela: 1.2, tilt }, [[-150, 200, { brazos: 'jalar', cara: 'feliz' }], [120, 190, { cara: 'feliz', dir: -1 }]]);
    } else {
      bodega(ctx, t, 128);
      dormido(ctx, 980, 870, 1.15, t, 129);
    }
  },

  // ---------- La tormenta ----------
  tormenta(ctx, { t, ci, k }) {
    const amp = ci === 0 ? lerp(12, 55, easeIn(clamp(k / 3))) : ci === 1 ? 66 : 55;
    if (ci !== 2) {
      const a0 = ci === 0 ? clamp(k / 1.5) : 1;
      tormentaCielo(ctx, t, 130, a0);
      viento(ctx, t, 131, { a: 0.6 * a0 });
      lluvia(ctx, t, 132, 0.7 * a0); rayo(ctx, 1500, t, 133); rayo(ctx, 420, t + 1.3, 134);
      const s = ci === 1 ? 1.35 : ci === 3 ? 1.15 : 0.95, bx = (ci === 3 ? 760 : 960) + Math.sin(t * 0.7) * 40, by = olaY(bx, 640, t, amp, 420, 2);
      const tilt = Math.atan2(olaY(bx + 60, 640, t, amp, 420, 2) - olaY(bx - 60, 640, t, amp, 420, 2), 120) * 0.45 + Math.sin(t * 1.9) * 0.06;
      barcoCon(ctx, bx, by - 20 * s, s, t, 135, { tilt, vela: 1.6 }, [[-160, 200, { brazos: 'arriba', cara: 'grito' }], [40, 190, { brazos: 'cabeza', cara: 'miedo', dir: -1 }], [190, 200, { brazos: 'jalar', cara: 'miedo' }]]);
      if (ci === 1) {   // el casco cruje: grietas
        ctx.save(); ctx.translate(bx, by - 20 * s); ctx.rotate(tilt); ctx.scale(s, s);
        ln(ctx, [[-60, -30], [-40, 0], [-70, 20], [-50, 40]], t, 136, { w: 5, prog: (k - 0.8) / 0.4 });
        ln(ctx, [[120, -40], [100, -10], [130, 15]], t, 137, { w: 5, prog: (k - 1.4) / 0.4 });
        ctx.restore();
      }
      if (ci === 3) {   // tiran la carga: cajas y jarras que vuelan por la borda y salpican al caer
        const kk = k - 0.3, n = Math.floor(kk / 0.55);
        for (let j = Math.max(0, n - 2); j <= n; j++) {
          const u = (kk - j * 0.55) / 1.3; if (u <= 0 || u >= 1.15) continue;
          const x = bx + 150 * s + (j % 3) * 30 + Math.min(u, 1) * 300, wy = olaY(x, 640, t, amp, 420, 2);
          if (u < 1) {
            const y = lerp(by - 150 * s, wy + 10, easeIn(u)) - Math.sin(u * Math.PI) * 120, r = 44, sp = u * 5 + j;
            ctx.save(); ctx.translate(x, y); ctx.rotate(sp);
            if (j % 2 === 0) {
              const box = [[-r, -r * 0.8], [r, -r * 0.8], [r, r * 0.8], [-r, r * 0.8]];
              fillPoly(ctx, box); ln(ctx, box, t, 140 + j, { w: 4, close: true }); ln(ctx, [box[0], box[2]], t, 160 + j, { w: 2.2, alpha: 0.7 }); ln(ctx, [box[1], box[3]], t, 180 + j, { w: 2.2, alpha: 0.7 });
            } else cantaro(ctx, 0, 48, 0.72, t, 200 + j);
            ctx.restore();
          } else {   // salpicadura
            const q = (u - 1) / 0.15;
            for (let m = -2; m <= 2; m++) ln(ctx, [[x + m * 14, wy - 6], [x + m * 34 * (0.4 + q), wy - 70 * Math.sin(q * Math.PI) - 10]], t, 220 + j * 5 + m, { w: 3.5, alpha: 1 - q });
          }
        }
      }
      olas(ctx, -60, W + 60, 640, t, 2, { amp, len: 420 });
    } else {   // en la cubierta: los marineros clamando a sus dioses
      tormentaCielo(ctx, t, 150);
      ctx.save(); inclinar(ctx, Math.sin(t * 1.1) * 0.05);
      cubierta(ctx, t, 151, { amp: 44 });
      fila(ctx, [[400, 1000, 600, { tipo: 'marinero', brazos: 'arriba', cara: 'grito' }], [930, 985, 560, { tipo: 'marinero', brazos: 'orar', cara: 'miedo', dir: -1 }],
        [1450, 1010, 620, { tipo: 'marinero', brazos: 'arriba', cara: 'miedo', dir: -1 }]], t, 152, k);
      ctx.restore();
      lluvia(ctx, t, 153, 0.8); rayo(ctx, 1300, t, 154);
    }
  },

  dormido(ctx, { t, ci, k }) {
    bodega(ctx, t, 160, { sway: 0.08 });
    for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; ln(ctx, [[400 + i * 380, 160 + u * 700], [400 + i * 380, 175 + u * 700]], t, 161 + i, { w: 4, alpha: 1 - u }); }   // goteras
    if (ci === 0) dormido(ctx, 980, 870, 1.15, t, 165);
    else if (ci === 1) {
      dormido(ctx, 640, 880, 0.85, t, 166);
      persona(ctx, 1380, 1110, 880, t, 167, { tipo: 'capitan', dir: -1, brazos: 'senalar', cara: 'grito', prog: k / 0.3 });
    } else {
      J(ctx, '08-confundido-busto', 600, 1130, 860, t, 168, k);
      persona(ctx, 1400, 1110, 880, t, 169, { tipo: 'capitan', dir: -1, brazos: 'orar', cara: 'miedo' });
    }
  },

  suertes(ctx, { t, ci, k, L }) {
    tormentaCielo(ctx, t, 170);
    ctx.save(); inclinar(ctx, Math.sin(t * 1.1) * 0.04);
    cubierta(ctx, t, 171, { amp: 38 });
    const mat = [[600, 690], [1240, 690], [1320, 800], [520, 800]];
    fillPoly(ctx, mat); ln(ctx, mat, t, 172, { w: 4, close: true }); hatch(ctx, mat, t, 173, { gap: 9, a: 0.35 });
    if (ci === 0) {
      fila(ctx, [[470, 760, 400, { tipo: 'marinero', cara: 'miedo' }], [1400, 760, 400, { tipo: 'marinero', cara: 'serio', dir: -1 }],
        [340, 1000, 580, { tipo: 'marinero', cara: 'serio', brazos: 'senalar' }], [1600, 1000, 580, { tipo: 'marinero', cara: 'miedo', dir: -1, brazos: 'orar' }]], t, 174, L);
      for (let i = 0; i < 6; i++) {   // piedritas que caen sobre la tela
        const u = clamp((k - 1.0 - i * 0.12) / 0.6), x = 680 + i * 95, y = lerp(420, 748, easeIn(u)) - Math.abs(Math.sin(u * Math.PI * 3)) * 50 * (1 - u);
        if (u <= 0) continue;
        const st = ring(x, y, 26, 19, 0, TAU, 12); fillPoly(ctx, st); ln(ctx, st, t, 180 + i, { w: 3.5 }); hatch(ctx, st, t, 186 + i, { gap: 6, a: 0.35, w: 1.3 });
      }
    } else {
      for (let i = 0; i < 6; i++) { const x = 680 + i * 80, st = ring(x, 748, 26, 19, 0, TAU, 12); fillPoly(ctx, st); ln(ctx, st, t, 180 + i, { w: 3.5, col: i === 4 ? RED : INK }); }
      ln(ctx, ring(1000, 748, 52, 40, 0, TAU, 16), t, 192, { col: RED, w: 5, prog: (k - 0.6) / 0.4 });
      fila(ctx, [[170, 1000, 580, { tipo: 'marinero', cara: 'serio', brazos: 'senalar' }], [400, 980, 520, { tipo: 'marinero', cara: 'miedo', brazos: 'senalar' }],
        [610, 990, 500, { tipo: 'capitan', cara: 'serio', brazos: 'senalar' }]], t, 193, L);
      J(ctx, '15-busto-otro-angulo-sorpresa', 1540, 1130, 960, t, 196, k - 0.3);
    }
    ctx.restore();
    lluvia(ctx, t, 197, 0.6);
  },

  preguntas(ctx, { t, ci, k, L }) {
    if (ci === 1) {   // «el Dios que hizo el mar y la tierra»: el mar a un lado, la tierra al otro y la luz de arriba
      olas(ctx, -80, 1290, 640, t, 207, { amp: 14, rows: 3 });
      const land = [[1290, 640], [1340, 600], [1500, 560], [1700, 590], [2040, 570], [2040, 1200], [1290, 1200]];
      fillPoly(ctx, land); ln(ctx, land.slice(0, 5), t, 208, { w: 4 }); hatch(ctx, land, t, 209, { gap: 14, a: 0.2 });
      palmera(ctx, 1520, 580, 300, t, 210); palmera(ctx, 1760, 600, 240, t, 211, { lean: -0.2 });
      rayos(ctx, 1280, t, 212, clamp(k / 0.6), { y1: 620 });
      J(ctx, '12-explicando', 640, 1160, 1000, t, 213, k);
      return;
    }
    tormentaCielo(ctx, t, 200);
    ctx.save(); inclinar(ctx, Math.sin(t * 1.1) * 0.04);
    cubierta(ctx, t, 201, { amp: 40 });
    if (ci === 0) {
      fila(ctx, [[300, 1000, 580, { tipo: 'marinero', cara: 'serio', brazos: 'senalar' }], [560, 980, 540, { tipo: 'capitan', cara: 'serio' }],
        [800, 990, 520, { tipo: 'marinero', cara: 'miedo' }]], t, 202, L);
      pic(ctx, 'extra-signos-pregunta', 560, 330 + Math.sin(t * 2) * 8, 170, t, 205, { pop: k - 0.5 });
      J(ctx, '03-manos-en-la-cabeza', 1450, 1170, 980, t, 206, L);
    } else {
      fila(ctx, [[330, 1000, 580, { tipo: 'marinero', cara: 'miedo', brazos: 'cabeza' }], [760, 985, 540, { tipo: 'marinero', cara: 'grito', brazos: 'cabeza', dir: -1 }],
        [1150, 995, 560, { tipo: 'capitan', cara: 'miedo', brazos: 'cabeza', dir: -1 }]], t, 214, k);
      J(ctx, '07-preocupado-perfil', 1660, 1170, 980, t, 217, k);
    }
    ctx.restore();
    lluvia(ctx, t, 218, 0.6); rayo(ctx, 900, t, 219);
  },

  echenme(ctx, { t, ci, k, L }) {
    tormentaCielo(ctx, t, 220);
    if (ci === 0) {
      ctx.save(); inclinar(ctx, Math.sin(t * 1.2) * 0.06);
      cubierta(ctx, t, 221, { amp: 52 });
      fila(ctx, [[330, 1000, 580, { tipo: 'marinero', cara: 'miedo', brazos: 'orar' }], [700, 985, 560, { tipo: 'capitan', cara: 'miedo', brazos: 'senalar' }]], t, 222, L);
      J(ctx, '01-neutral', 1440, 1170, 1020, t, 224, L);
      ctx.restore();
    } else if (ci === 1) {
      olas(ctx, 700, 2040, 560, t, 225, { amp: 62, len: 420 });
      const deck = [[-80, 760], [1100, 790], [1100, 1200], [-80, 1200]];
      fillPoly(ctx, deck); ln(ctx, deck.slice(0, 2), t, 226, { w: 7 }); hatch(ctx, deck, t, 227, { gap: 15, a: 0.2, ang: 0.1 });
      J(ctx, '10-senalando', 600, 1150, 880, t, 228, k);
    } else {
      const amp = 50, bx = 900 - clamp(k / 4) * 60, by = olaY(bx, 660, t, amp, 420, 3), tilt = Math.sin(t * 1.4) * 0.08;
      cerros(ctx, 620, t, 229, { x0: 1500, x1: 2100, amp: 80, alpha: 0.7, picos: 2 });
      barcoCon(ctx, bx, by - 20, 1.3, t, 230, { tilt, vela: 0.4, remos: true },
        [[-190, 190, { brazos: 'remar', cara: 'miedo' }], [-60, 185, { brazos: 'remar', cara: 'grito' }], [70, 190, { brazos: 'remar', cara: 'miedo' }], [200, 185, { brazos: 'remar', cara: 'miedo' }]]);
      olas(ctx, -60, W + 60, 660, t, 3, { amp, len: 420 });
    }
    lluvia(ctx, t, 231, 0.75); rayo(ctx, 1600, t, 232);
  },

  almar(ctx, { t, ci, k, L }) {
    tormentaCielo(ctx, t, 240);
    if (ci === 0) {
      rayos(ctx, 1500, t, 241, 0.5 * clamp(k / 1), { y1: 520 });
      ctx.save(); inclinar(ctx, Math.sin(t * 1.1) * 0.04);
      cubierta(ctx, t, 242, { amp: 46 });
      fila(ctx, [[380, 1000, 620, { tipo: 'marinero', brazos: 'orar', cara: 'triste' }], [800, 990, 600, { tipo: 'capitan', brazos: 'orar', cara: 'triste' }],
        [1220, 1000, 620, { tipo: 'marinero', brazos: 'orar', cara: 'triste' }]], t, 243, L);
      ctx.restore();
    } else {
      const bx = 640, by = olaY(bx, 660, t, 50, 420, 4), tilt = Math.sin(t * 1.3) * 0.07;
      barcoCon(ctx, bx, by - 20, 1.05, t, 246, { tilt, vela: 1.4, remos: false }, [[90, 200, { brazos: 'senalar', cara: 'triste' }], [210, 195, { brazos: 'orar', cara: 'triste' }]]);
      const u = clamp((k - 0.6) / 0.9);
      if (u > 0 && u < 1) J(ctx, '04-asustado', lerp(900, 1320, u), lerp(by + 40, 900, easeIn(u)) - Math.sin(u * Math.PI) * 220, 400, t, 247, 9, { rot: u * 2.2 });
      if (u >= 1) for (let i = 0; i < 11; i++) { const a = Math.PI * (1.05 + i * 0.09), q = clamp((k - 1.5) / 0.6); ln(ctx, [[1320 + Math.cos(a) * 40, 660 + Math.sin(a) * 20], [1320 + Math.cos(a) * (40 + 150 * q), 660 + Math.sin(a) * (20 + 170 * q)]], t, 248 + i, { w: 5, alpha: 1 - q }); }
      olas(ctx, -60, W + 60, 660, t, 4, { amp: 50, len: 420 });
    }
    lluvia(ctx, t, 260, 0.75);
  },

  calma(ctx, { t, ci, k }) {
    if (ci === 0) {
      const c = easeOut(clamp(k / 2.6)), amp = lerp(48, 5, c);
      tormentaCielo(ctx, t, 270, 1 - c);
      sol(ctx, 1180, 230, 64, t, 271, { prog: (k - 1.2) / 1.0 });
      if (c > 0.6) pajaros(ctx, 500 + k * 30, 260, 4, t, 272);
      lluvia(ctx, t, 273, 0.7 * (1 - c * 1.5));
      const bx = 820, by = olaY(bx, 650, t, amp, 420, 5);
      barcoCon(ctx, bx, by - 10, 1.1, t, 274, { tilt: Math.sin(t * 1.5) * 0.08 * (1 - c), vela: 1.4 - c }, [[-120, 200, { brazos: 'arriba', cara: 'feliz' }], [120, 195, { cara: 'feliz', dir: -1 }]]);
      olas(ctx, -60, W + 60, 650, t, 5, { amp, len: 420 });
    } else {
      sol(ctx, 1500, 210, 60, t, 275); pajaros(ctx, 600, 230, 5, t, 276);
      cubierta(ctx, t, 277, { amp: 6 });
      altar(ctx, 960, 905, 1.15, t, 278);
      fila(ctx, [[360, 1005, 580, { tipo: 'marinero', brazos: 'orar', cara: 'feliz' }], [640, 990, 520, { tipo: 'marinero', brazos: 'arriba', cara: 'feliz' }],
        [1280, 990, 520, { tipo: 'capitan', brazos: 'orar', cara: 'feliz', dir: -1 }], [1560, 1005, 580, { tipo: 'marinero', brazos: 'arriba', cara: 'feliz', dir: -1 }]], t, 279, k);
    }
  },

  // ---------- El gran pez ----------
  pez(ctx, { t, ci, k, L, s }) {
    fondoMar(ctx, t, 290);
    if (ci === 0) {
      const u = clamp(L / 2.4), fx = lerp(-520, 1000, easeOut(u));
      const mouth = pez(ctx, fx, 520, 1150, t, 291, { boca: u < 0.85 ? 0.9 : 0.15 });
      const jx = 1240, jy = 330 + Math.min(L, 3) * 40;
      if (!mouth || mouth[0] < jx - 60) J(ctx, '04-asustado', jx, jy + 180, 340, t, 292, 9, { rot: Math.sin(t * 1.5) * 0.3 + 0.4 });
    } else if (ci === 1) {
      pez(ctx, 560, 470, 820, t, 293, { boca: 0.2 + 0.1 * Math.sin(t * 2) });
      txt(ctx, '«un gran pez»', 560, 760, 60, t, 294, { weight: 700, prog: (k - 0.2) / 0.5, outline: 0.3 });
      ballena(ctx, 1440, 500, 640, t, 295);
      ln(ctx, [[1150, 300], [1730, 700]], t, 296, { col: RED, w: 10, prog: (k - 0.9) / 0.3, sk: 0.4 });
      ln(ctx, [[1150, 700], [1730, 300]], t, 297, { col: RED, w: 10, prog: (k - 1.1) / 0.3, sk: 0.4 });
    } else {
      const u = clamp(k / Math.max(2, cueLen(s, 2) - 0.3));
      olas(ctx, -80, 2000, 330, t, 298, { amp: 8, rows: 0, bottom: 345 });
      const d = diasNoches(ctx, u, 3, t, 300, { y: 220, x0: 300, x1: 1500 });
      for (let i = 0; i < Math.min(3, d); i++) sol(ctx, 1640 + i * 80, 440, 18, t, 310 + i);   // días que ya pasaron (soles chiquitos)
      pezConJonas(ctx, 960 + Math.sin(t * 0.6) * 40, 650, 980, t, 315);
    }
  },

  oracion(ctx, { t, ci, k, L }) {
    if (ci < 2) {
      dentroPez(ctx, t, 320, { luz: ci === 0 ? 0.25 : 0.8 });
      if (ci === 1) {
        rayos(ctx, 840, t, 321, clamp(k / 0.8), { y1: 700, spread: 50 });
        for (let i = 0; i < 4; i++) {   // su voz sube hasta Dios: arcos que suben hacia la luz
          if (k < 0.6) break;
          const u = (k * 0.4 + i / 4) % 1, y = lerp(330, 30, u), r = lerp(70, 230, u);
          ln(ctx, ring(840, y, r, r * 0.32, Math.PI * 1.12, Math.PI * 1.88, 14), t, 324 + i, { w: 4, alpha: (1 - u) * 0.85 });
        }
      }
      J(ctx, '14-orando', ci === 0 ? 760 : 700, 990, ci === 0 ? 660 : 760, t, 322, L);
    } else {   // lo que recuerda: hundiéndose, el agua alrededor y las algas que se le enredan
      olas(ctx, -80, 2000, 80, t, 330, { amp: 10, rows: 1 });
      fondoMar(ctx, t, 331);
      const sink = easeOut(clamp(k / 4)), hx = 960, foot = 820 + sink * 120;
      const alga = (i, x0, reach, lean) => {   // alga que sube desde el fondo y se curva hacia Jonás
        const g = clamp((k - 0.4 - i * 0.25) / 1.8);
        if (g <= 0) return;
        const pts = Array.from({ length: 16 }, (_, q) => { const v = q / 15 * g; return [x0 + Math.sin(t * 1.5 + q * 0.7 + i) * 22 + (hx - x0) * lean * v * v, 1090 - v * reach]; });
        ln(ctx, pts, t, 340 + i, { w: 6 });
        for (let q = 3; q < 15; q += 3) {
          if (q / 15 > g + 0.02) break;
          const [lx, ly] = pts[q], sd = q % 2 ? 1 : -1, lf = ring(lx + sd * 20, ly, 20, 8, 0, TAU, 10);
          fillPoly(ctx, lf); ln(ctx, lf, t, 360 + i * 7 + q, { w: 2.5 });
        }
      };
      alga(0, 560, 700, 0.5); alga(1, 1380, 720, 0.5); alga(4, 420, 520, 0.2); alga(5, 1520, 560, 0.2);   // detrás
      J(ctx, '03-manos-en-la-cabeza', hx, foot, 680, t, 332, 9, { rot: 0.18 + Math.sin(t * 0.8) * 0.1 });
      alga(2, 780, 640, 0.75); alga(3, 1160, 600, 0.75);   // delante, enroscándose a los lados
      for (let i = 0; i < 7; i++) {   // burbujas que suben
        const u = (t * 0.5 + i / 7) % 1, r = 6 + u * 12;
        ln(ctx, ring(hx + 30 + Math.sin(u * 9 + i) * 26, 300 - u * 260, r, r, 0, TAU, 10), t, 420 + i, { w: 2.5, alpha: 1 - u * 0.7 });
      }
    }
  },

  salvacion(ctx, { t, ci, k }) {
    if (ci < 2) {
      dentroPez(ctx, t, 340, { luz: ci === 0 ? 1 : 1.5 });
      rayos(ctx, 820, t, 341, 1, { y1: 760, spread: 60 });
      if (ci === 0) J(ctx, '11-senalando-arriba', 800, 1150, 980, t, 342, k);
      else {
        J(ctx, '16-festejando', 800, 1150, 1000, t, 343, k);
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.4, r0 = 520, r1 = 560 + Math.sin(t * 4 + i) * 20; ln(ctx, [[800 + Math.cos(a) * r0, 560 + Math.sin(a) * r0 * 0.7], [800 + Math.cos(a) * r1, 560 + Math.sin(a) * r1 * 0.7]], t, 344 + i, { w: 4, alpha: clamp(k / 0.5) }); }
      }
    } else {   // el pez lo deja en la playa
      sol(ctx, 1500, 200, 56, t, 360); nubeSuave(ctx, 700, 160, 0.9, t, 361);
      olas(ctx, -60, 1100, 700, t, 362, { amp: 10, rows: 3 });
      const beach = [[1000, 730], [1300, 660], [2040, 650], [2040, 1200], [1000, 1200]];
      fillPoly(ctx, beach); ln(ctx, beach.slice(0, 3), t, 363, { w: 5, sk: 0.4 }); hatch(ctx, beach, t, 364, { gap: 14, a: 0.25, w: 1.5 });
      palmera(ctx, 1780, 670, 380, t, 365, { lean: -0.2 });
      const spit = clamp((k - 1.2) / 0.7);
      pez(ctx, 560, 690, 820, t, 366, { boca: spit > 0 ? 0.9 : 0.2, rot: -0.12 });
      if (spit > 0 && spit < 1) J(ctx, '04-asustado', lerp(980, 1360, spit), lerp(620, 760, spit) - Math.sin(spit * Math.PI) * 300 + 120, 300, t, 367, 9, { rot: (1 - spit) * 5 });
      if (spit >= 1) J(ctx, '01-neutral', 1380, 1150, 860, t, 368, k - 1.9);
    }
  },

  // ---------- Nínive ----------
  segunda(ctx, { t, ci, k, L }) {
    nubeSuave(ctx, 1000, 160, 0.9, t, 370);
    cerros(ctx, 600, t, 371, { amp: 80, alpha: 0.6, picos: 3 });
    if (ci === 0) {
      suelo(ctx, 700, t, 372);
      palmera(ctx, 260, 710, 360, t, 373);
      rayos(ctx, 640, t, 374, clamp(L / 0.6), { y1: 720 });
      J(ctx, '21-busto-frente', 1320, 1140, 980, t, 375, L - 0.2);
    } else {
      ctx.save(); ctx.globalAlpha = 0.75; ciudad(ctx, 660, 600, 420, t, 376, 1); ctx.restore();
      for (let i = 0; i < 3; i++) camello(ctx, 1500 - k * 20 + i * 90, 600, 0.16, t, 377 + i, { dir: -1, paso: 0.8 });
      ln(ctx, [[140, 1080], [630, 610]], t, 380, { w: 4 }); ln(ctx, [[1240, 1080], [700, 610]], t, 381, { w: 4 });
      const u = easeIO(clamp(k / 5)), step = Math.abs(Math.sin(t * 5)) * 10 * (1 - u);
      J(ctx, '20-de-espaldas', lerp(1080, 700, u), lerp(1190, 960, u) - step, lerp(1040, 600, u), t, 382, k, { rot: Math.sin(t * 5) * 0.02 });
    }
  },

  ciudad(ctx, { t, ci, k, s }) {
    if (ci === 0) {   // panorámica: la ciudad es tan larga que la cámara la recorre
      const pan = lerp(0, 1100, easeIO(clamp(k / Math.max(3, cueLen(s, 0)))));
      sol(ctx, 1650 - pan * 0.2, 190, 52, t, 390); nubeSuave(ctx, 500 - pan * 0.3, 150, 1, t, 391);
      ctx.save(); ctx.translate(-pan, 0);
      cerros(ctx, 520, t, 392, { x0: -100, x1: 3200, amp: 60, alpha: 0.45, picos: 6 });
      ciudad(ctx, 620, 760, 1500, t, 393, 1); ciudad(ctx, 2100, 770, 1500, t, 394, 1, { zigurat: false });
      palmera(ctx, 1380, 790, 300, t, 395); palmera(ctx, 2900, 790, 320, t, 396);
      olas(ctx, -200, 3300, 840, t, 397, { amp: 5, rows: 2 });   // el río Tigris
      for (let i = 0; i < 12; i++) persona(ctx, 200 + i * 230 + ((t * 30 * (i % 2 ? 1 : -1)) % 200), 812, 64, t, 398 + i * 5, { tipo: i % 3 ? 'hombre' : 'mujer', paso: 1, dir: i % 2 ? 1 : -1 });
      ctx.restore();
    } else if (ci === 1) calle(ctx, t, 420, k);
    else {   // al atardecer: muchas casas con luz y gente que vuelve a casa
      estrellas(ctx, t, 460, { a: clamp(k / 2) * 0.8, y1: 380 });
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 640); ctx.clip(); sol(ctx, 1480, 640 + clamp(k / 6) * 60, 80, t, 461); ctx.restore();
      cerros(ctx, 640, t, 462, { amp: 50, alpha: 0.5, picos: 4 });
      ciudad(ctx, 900, 760, 1500, t, 463, 1);
      ctx.save(); ctx.fillStyle = GOLD;
      for (let i = 0; i < 26; i++) { const x = 250 + hz(i * 3.3) * 1300, y = 410 + hz(i * 7.7) * 80; if (Math.abs(x - 900) < 240) continue; ctx.globalAlpha = 0.5 + 0.35 * Math.sin(t * 2 + i); ctx.fillRect(x, y, 10, 14); }
      ctx.restore();
      casa(ctx, 200, 905, 280, 200, t, 464, { luz: true, toldo: true }); casa(ctx, 1700, 910, 300, 210, t, 465, { luz: true, side: -1 });
      for (let i = 0; i < 6; i++) persona(ctx, 520 + i * 150 + k * 18 * (i % 2 ? 1 : -1), 900, 200, t, 466 + i * 7, { tipo: ['hombre', 'mujer', 'nino', 'anciano', 'mujer', 'nina'][i], paso: 0.9, dir: i % 2 ? 1 : -1, cara: 'feliz' });
    }
  },

  mensaje(ctx, { t, ci, k, L }) {
    calle(ctx, t, 480, 0, { gente: false });
    if (ci === 0) {
      J(ctx, '11-senalando-arriba', 520, 1150, 980, t, 481, L);
      fila(ctx, [[1080, 935, 450, { tipo: 'hombre', dir: -1, cara: 'serio' }], [1260, 945, 420, { tipo: 'mujer', dir: -1, cara: 'serio', cantaro: true }],
        [1420, 955, 280, { tipo: 'nino', dir: -1, cara: 'serio' }], [1600, 940, 460, { tipo: 'anciano', dir: -1, cara: 'miedo', baston: true }],
        [1780, 950, 430, { tipo: 'hombre', dir: -1, cara: 'serio' }]], t, 482, k - 0.4);
    } else {
      J(ctx, '10-senalando', 700, 1150, 860, t, 488, k);
      fila(ctx, [[1330, 950, 460, { tipo: 'hombre', dir: -1, cara: 'miedo', brazos: 'cabeza' }], [1500, 960, 430, { tipo: 'mujer', dir: -1, cara: 'miedo', brazos: 'cabeza' }],
        [1640, 965, 280, { tipo: 'nina', dir: -1, cara: 'miedo' }], [1790, 950, 470, { tipo: 'anciano', dir: -1, cara: 'miedo', brazos: 'orar' }]], t, 489, k);
    }
  },

  // ---------- El arrepentimiento ----------
  creyeron(ctx, { t, ci, k, L }) {
    ctx.save(); ctx.globalAlpha = 0.3; ciudad(ctx, 960, 700, 1700, t, 500, 1); ctx.restore();
    if (ci === 0) {
      rayos(ctx, 960, t, 501, clamp(k / 1), { y1: 640, spread: 110 });
      const atras = [], frente = [];
      for (let i = 0; i < 7; i++) atras.push([230 + i * 245, 780, 340, { tipo: ['hombre', 'mujer', 'anciano', 'hombre', 'mujer', 'hombre', 'mujer'][i], brazos: i % 2 ? 'arriba' : 'orar', cara: 'triste', dir: i < 3 ? 1 : -1 }]);
      for (let i = 0; i < 5; i++) frente.push([300 + i * 330, 960, 470, { tipo: ['mujer', 'hombre', 'nino', 'hombre', 'mujer'][i], brazos: 'orar', cara: 'triste', dir: i < 2 ? 1 : -1 }]);
      fila(ctx, atras, t, 502, L); fila(ctx, frente, t, 520, L - 0.4);
    } else {   // ayuno y tela áspera: del más grande al más pequeño
      suelo(ctx, 965, t, 540);
      fila(ctx, [[260, 965, 560, { tipo: 'anciano', luto: true, cara: 'triste', baston: true }], [530, 965, 520, { tipo: 'hombre', luto: true, cara: 'triste', brazos: 'orar' }],
        [790, 965, 480, { tipo: 'mujer', luto: true, cara: 'triste', brazos: 'orar' }], [1040, 965, 420, { tipo: 'hombre', luto: true, cara: 'triste', barba: false }],
        [1260, 965, 340, { tipo: 'nino', luto: true, cara: 'triste', brazos: 'orar' }], [1450, 965, 290, { tipo: 'nina', luto: true, cara: 'triste' }],
        [1620, 965, 230, { tipo: 'nino', luto: true, cara: 'triste' }]], t, 541, k);
    }
  },

  rey(ctx, { t, ci, k }) {
    for (const x of [200, 1720]) {   // sala del trono: columnas y cortinas
      const col = [[x - 55, 905], [x - 55, 170], [x - 80, 150], [x + 80, 150], [x + 55, 170], [x + 55, 905]];
      fillPoly(ctx, col); ln(ctx, col, t, 550 + x, { w: 5, sk: 0.4 }); hatch(ctx, [[x + 10, 905], [x + 55, 905], [x + 55, 170], [x + 10, 170]], t, 551 + x, { gap: 8, a: 0.4 });
    }
    ln(ctx, Array.from({ length: 30 }, (_, i) => [i * 70 - 40, 90 + Math.abs(Math.sin(i * 0.9)) * 50]), t, 552, { w: 4, alpha: 0.7 });
    ln(ctx, [[-60, 905], [1980, 905]], t, 553, { w: 5 }); hatch(ctx, [[-60, 905], [1980, 905], [1980, 1200], [-60, 1200]], t, 554, { gap: 30, a: 0.18, cross: true, w: 1.5 });
    trono(ctx, 980, 905, 0.95, t, 555);
    if (ci === 0) {
      persona(ctx, 980, 905, 700, t, 556, { tipo: 'rey', cara: k > 1.6 ? 'miedo' : 'serio' });
      persona(ctx, 1560 - easeOut(clamp(k / 1.4)) * 120, 950, 540, t, 557, { tipo: 'hombre', dir: -1, paso: k < 1.4 ? 1.6 : 0, brazos: 'senalar', cara: 'miedo', prog: k / 0.3 });
    } else {
      const off = clamp((k - 0.8) / 0.6);
      persona(ctx, 980, 905, 740, t, 558, { tipo: off < 1 ? 'rey' : 'hombre', barba: true, luto: off >= 1, cara: 'triste' });
      if (off >= 1) {   // manto y corona en el suelo; montón de ceniza a sus pies (todo arriba del subtítulo)
        const m = [[1260, 905], [1310, 868], [1470, 860], [1530, 905]];
        fillPoly(ctx, m); ln(ctx, m, t, 559, { w: 4, col: GOLD }); hatch(ctx, m, t, 560, { gap: 7, a: 0.5, col: GOLD });
        const cr = [[1350, 860], [1350, 830], [1370, 847], [1390, 820], [1410, 847], [1430, 830], [1430, 860]];
        fillPoly(ctx, cr, GOLD, 0.9); ln(ctx, cr, t, 561, { w: 3, col: GOLD, close: true });
        const ash = clamp((k - 2.0) / 1.0);
        if (ash > 0) {
          const mound = [[700, 912], ...ring(980, 912, 280, 62 * ash, Math.PI, TAU, 18), [1260, 912]];
          fillPoly(ctx, mound); ln(ctx, mound.slice(1, -1), t, 562, { w: 3.5, alpha: ash }); hatch(ctx, mound, t, 563, { gap: 9, a: 0.35 * ash, cross: true, w: 1.3 });
          ctx.save(); ctx.fillStyle = INK; ctx.globalAlpha = 0.7 * ash;
          for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc(720 + hz(i) * 520, 912 - hz(i + 9) * 58 * ash, 2 + hz(i + 3) * 3, 0, TAU); ctx.fill(); }
          ctx.restore();
        }
      }
    }
  },

  decreto(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      ctx.save(); ctx.globalAlpha = 0.35; ciudad(ctx, 960, 600, 1700, t, 570, 1); ctx.restore();
      const steps = [[700, 660], [1220, 660], [1280, 760], [640, 760]];
      fillPoly(ctx, steps); ln(ctx, steps, t, 571, { w: 4, close: true }); hatch(ctx, steps, t, 572, { gap: 10, a: 0.3 });
      ln(ctx, [[670, 710], [1250, 710]], t, 573, { w: 2.5, alpha: 0.6 });
      persona(ctx, 960, 662, 440, t, 574, { tipo: 'hombre', brazos: 'carga', cara: 'serio' });
      rollo(ctx, 960, 470, 240, 130, t, 575, k / 0.6, { lineas: true });
      fila(ctx, [[300, 960, 470, { tipo: 'hombre', cara: 'serio' }], [520, 970, 430, { tipo: 'mujer', cara: 'triste' }], [700, 975, 280, { tipo: 'nino', cara: 'serio' }],
        [1260, 975, 290, { tipo: 'nina', cara: 'serio', dir: -1 }], [1430, 965, 440, { tipo: 'mujer', cara: 'triste', dir: -1 }], [1640, 960, 470, { tipo: 'anciano', cara: 'serio', dir: -1, baston: true }]], t, 576, k - 0.3);
    } else if (ci === 1) {   // ni personas ni animales comen ni beben
      suelo(ctx, 905, t, 580);
      buey(ctx, 480, 905, 0.8, t, 581);
      const cloth = [[330, 700], [610, 690], [630, 790], [320, 800]];
      fillPoly(ctx, cloth); ln(ctx, cloth, t, 582, { w: 4, close: true }); hatch(ctx, cloth, t, 583, { gap: 7, a: 0.55, cross: true });   // hasta el buey con tela áspera
      oveja(ctx, 960, 905, 0.55, t, 584); oveja(ctx, 1150, 915, 0.5, t, 585, { dir: -1 });
      ln(ctx, ring(1060, 935, 70, 24, 0, Math.PI, 10), t, 586, { w: 4 }); ln(ctx, [[990, 935], [1130, 935]], t, 587, { w: 4 });   // plato vacío
      ctx.save(); ctx.translate(820, 930); ctx.rotate(1.35); cantaro(ctx, 0, 0, 0.8, t, 588); ctx.restore();   // cántaro volteado
      fila(ctx, [[1560, 965, 480, { tipo: 'mujer', luto: true, cara: 'triste', brazos: 'orar', dir: -1 }], [1760, 975, 300, { tipo: 'nino', luto: true, cara: 'triste', dir: -1 }]], t, 589, k);
    } else if (ci === 2) {   // todos claman y dejan su mal camino: uno suelta la espada
      rayos(ctx, 960, t, 590, 0.5, { y1: 600, spread: 100 });
      fila(ctx, [[300, 950, 460, { tipo: 'mujer', luto: true, cara: 'triste', brazos: 'orar' }], [560, 960, 480, { tipo: 'hombre', luto: true, cara: 'triste', brazos: 'arriba' }],
        [1360, 960, 470, { tipo: 'anciano', luto: true, cara: 'triste', brazos: 'orar', dir: -1 }], [1620, 950, 450, { tipo: 'mujer', luto: true, cara: 'triste', brazos: 'arriba', dir: -1 }]], t, 591, L);
      const r = persona(ctx, 960, 985, 560, t, 595, { tipo: 'hombre', luto: true, cara: 'triste', brazos: k > 0.6 ? 'orar' : 'carga' });
      const u = clamp((k - 0.6) / 0.6), hx = r.manoAdelante ? r.manoAdelante[0] : 1000, hy = r.manoAdelante ? r.manoAdelante[1] : 760;
      const sx = lerp(hx, 1120, u), sy = lerp(hy, 975, easeIn(u)), an = lerp(-1.2, 0.05, u);
      ln(ctx, [[sx - Math.cos(an) * 20, sy - Math.sin(an) * 20], [sx + Math.cos(an) * 170, sy + Math.sin(an) * 170]], t, 596, { w: 6, sk: 0.4 });   // espada
      ln(ctx, [[sx - Math.sin(an) * 30, sy + Math.cos(an) * 30], [sx + Math.sin(an) * 30, sy - Math.cos(an) * 30]], t, 597, { w: 5 });
    } else {   // el rey ora: «¿Quién sabe?»
      ctx.save(); ctx.globalAlpha = 0.45; ciudad(ctx, 1320, 760, 1200, t, 598, 1); ctx.restore();
      rayos(ctx, 1500, t, 599, clamp((k - 1) / 1.5) * 0.7, { y1: 560 });
      persona(ctx, 740, 1020, 780, t, 600, { tipo: 'hombre', barba: true, luto: true, brazos: 'orar', cara: 'triste' });
    }
  },

  perdon(ctx, { t, ci, k }) {
    if (ci === 0) {
      rayos(ctx, 960, t, 610, clamp(k / 1.2), { y1: 760, spread: 140 });
      ciudad(ctx, 960, 820, 1560, t, 611, 1);
      for (let i = 0; i < 8; i++) persona(ctx, 640 + i * 90, 880, 110, t, 612 + i * 5, { tipo: i % 2 ? 'mujer' : 'hombre', brazos: 'orar', cara: 'triste', luto: true });
    } else {
      sol(ctx, 1480, 260 - clamp(k / 3) * 40, 70, t, 620);
      calle(ctx, t, 630, k, { fiesta: true });
      for (let i = 0; i < 2; i++) persona(ctx, 1200 + i * 140, 940 - Math.abs(Math.sin(t * 4 + i)) * 24, 330, t, 640 + i * 9, { tipo: i ? 'nina' : 'nino', brazos: 'arriba', cara: 'feliz', dir: -1 });
    }
  },

  // ---------- El enojo de Jonás ----------
  enojo(ctx, { t, ci, k, L }) {
    cerroLargo(ctx, [[-80, 880], [600, 840], [1300, 870], [2040, 900], [2040, 1200], [-80, 1200]], t, 650);
    if (ci === 0) {
      ciudad(ctx, 1460, 760, 680, t, 652, 1);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t, r = 40 + Math.sin(t * 3 + i) * 10; ln(ctx, [[1460 + Math.cos(a) * (360 + r), 560 + Math.sin(a) * (160 + r * 0.5)], [1460 + Math.cos(a) * (380 + r), 560 + Math.sin(a) * (170 + r * 0.5)]], t, 653 + i, { w: 4, alpha: 0.7 }); }   // la ciudad celebra
      J(ctx, '15-brazos-cruzados', 680, 1160, 1020, t, 662, L);
    } else if (ci === 1) {
      J(ctx, '15-brazos-cruzados', 560, 1160, 1020, t, 663);
      pensamiento(ctx, 1320, 380, 360, 230, [820, 260], t, 664, clamp(k / 0.5), () => {
        olas(ctx, 940, 1720, 440, t, 665, { amp: 8, rows: 1 });
        barco(ctx, 1320 - clamp(k / 3) * 200, olaY(1320, 440, t, 8, 260, 665), 0.45, t, 666, { remos: false });
      });
    } else {
      J(ctx, '12-explicando', 600, 1160, 1000, t, 667, k);
      rayos(ctx, 1400, t, 668, clamp(k / 0.6), { y1: 620 });
      corazon(ctx, 1400, 470, 150 * (1 + 0.06 * Math.max(0, Math.sin(t * 5))), t, 669, { prog: (k - 0.8) / 0.8 });
    }
    // vapor de enojo, a un lado de la cabeza (lejos del nombre del capítulo)
    if (ci < 2) for (let i = 0; i < 3; i++) { const z = (t * 0.8 + i / 3) % 1, x = (ci === 0 ? 860 : 740) + i * 46; ln(ctx, [[x, 250 - z * 90], [x + 12, 222 - z * 90], [x - 6, 196 - z * 90]], t, 670 + i, { w: 4, alpha: 1 - z }); }
  },

  motivo(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      J(ctx, '04-asustado', 960, 1080, 760, t, 680, L, { alpha: 0.6 });
      ln(ctx, [[640, 260], [1280, 900]], t, 681, { col: RED, w: 12, prog: (k - 0.7) / 0.35, sk: 0.4 });
      ln(ctx, [[1280, 260], [640, 900]], t, 682, { col: RED, w: 12, prog: (k - 1.0) / 0.35, sk: 0.4 });
    } else if (ci === 1) {
      J(ctx, '15-brazos-cruzados', 520, 1160, 1000, t, 683, k);
      rayos(ctx, 1450, t, 684, clamp((k - 0.8) / 1), { y1: 640, spread: 90 });
      for (let i = 0; i < 3; i++) soldado(ctx, 1250 + i * 200, 945 + (i % 2) * 12, 470, t, 685 + i * 17, { dir: -1, cara: k > 1.6 ? 'feliz' : 'serio', prog: (k - 0.3 - i * 0.12) / 0.3 });
    } else {
      rayos(ctx, 600, t, 690, clamp(k / 0.8) * 0.8, { y1: 640 });
      J(ctx, '08-confundido-busto', 1360, 1130, 860, t, 691, k);
    }
  },

  // ---------- La planta ----------
  enramada(ctx, { t, ci, k, L }) {
    sol(ctx, 1120, 190, 64, t, 700);
    ctx.save(); ctx.globalAlpha = 0.7; ciudad(ctx, 480, 760, 700, t, 701, 1); ctx.restore();
    cerroLargo(ctx, [[860, 990], [1100, 960], [1500, 950], [1800, 980], [2040, 1000], [2040, 1200], [760, 1200]], t, 702);
    if (ci === 1) enramada(ctx, 1380, 965, 520, 640, t, 704, k / 1.6);
    J(ctx, '18-sentado', 1380, 975, 760, t, 705, ci === 0 ? L - 0.4 : 9);
  },

  planta(ctx, { t, ci, k, s }) {
    if (ci === 0) {
      sol(ctx, 1120, 190, 64, t, 710);
      cerroLargo(ctx, [[860, 990], [1100, 960], [1500, 950], [1800, 980], [2040, 1000], [2040, 1200], [760, 1200]], t, 711);
      enramada(ctx, 1380, 965, 520, 640, t, 713, 1);
      planta(ctx, 1080, 965, 720, t, 714, { crecer: easeOut(clamp((k - 0.3) / Math.max(2, cueLen(s, 0) - 1))) });
      J(ctx, '18-sentado', 1380, 975, 760, t, 715, 9, { tapa: [268, 205, 128, 165] });
    } else {   // primer plano: Jonás feliz bajo las hojas
      planta(ctx, 480, 1100, 1200, t, 716, { crecer: 1 });
      J(ctx, '21-busto-frente', 1100, 1130, 960, t, 717, k);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35, r0 = 560, r1 = 600; ln(ctx, [[1100 + Math.cos(a) * r0, 640 + Math.sin(a) * r0 * 0.9], [1100 + Math.cos(a) * r1, 640 + Math.sin(a) * r1 * 0.9]], t, 718 + i, { w: 4, alpha: clamp((k - 0.4) / 0.5) }); }
    }
  },

  gusano(ctx, { t, ci, k }) {
    const cerro = [[-80, 1000], [600, 975], [1300, 965], [2040, 990], [2040, 1200], [-80, 1200]];
    if (ci === 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 760); ctx.clip(); sol(ctx, 360, 760 - clamp(k / 4) * 120, 80, t, 730); ctx.restore();
      cerros(ctx, 760, t, 731, { amp: 40, alpha: 0.6 });
      cerroLargo(ctx, cerro, t, 732);
      enramada(ctx, 1380, 975, 520, 640, t, 734, 1);
      planta(ctx, 1080, 975, 720, t, 735, { crecer: 1, seca: clamp((k - 1.6) / 2.2) });
      gusano(ctx, 1060 + Math.min(k, 1.4) * 30, 965, 2.4, t, 736);
      J(ctx, '18-sentado', 1380, 985, 760, t, 737, 9, { tapa: [268, 205, 128, 165] });
      const lu = clamp((k - 0.5) / 0.4);   // lupa: el gusano en grande, mordiendo el tallo (el de abajo queda bajo el subtítulo)
      if (lu > 0) {
        const cx = 700, cy = 390, r = 210 * easeOut(lu), c = ring(cx, cy, r, r, 0, TAU, 40);
        ctx.save(); ctx.globalAlpha *= lu;
        ln(ctx, [[1062, 948], [cx + r * 0.72, cy + r * 0.72]], t, 738, { w: 3, alpha: 0.6 });
        fillPoly(ctx, c);
        ctx.save(); ctx.beginPath(); c.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
        const st = [[cx + 30, cy + 240], [cx + 74, cy + 240], [cx + 64, cy - 240], [cx + 26, cy - 240]];
        fillPoly(ctx, st); ln(ctx, st, t, 739, { w: 4, close: true }); hatch(ctx, st, t, 747, { gap: 8, a: 0.4, w: 1.3 });
        const bite = clamp((k - 1.2) / 1.5);   // se va comiendo el tallo
        if (bite > 0) { const nb = ring(cx + 30, cy + 70, 16 + 10 * bite, 22 + 8 * bite, -Math.PI / 2, Math.PI / 2, 10); fillPoly(ctx, nb); ln(ctx, nb, t, 748, { w: 3 }); }
        gusano(ctx, cx + 14 + Math.sin(t * 6) * 5, cy + 78, 3, t, 745);
        for (let i = 0; i < 3; i++) { const a = -0.8 + i * 0.5, q = (t * 3 + i * 0.33) % 1; ln(ctx, [[cx + 60 + Math.cos(a) * 30, cy + 60 + Math.sin(a) * 30], [cx + 60 + Math.cos(a) * (50 + q * 20), cy + 60 + Math.sin(a) * (50 + q * 20)]], t, 749 + i, { w: 3, alpha: 1 - q }); }
        ctx.restore();
        ln(ctx, c, t, 746, { w: 6, close: true });
        ctx.restore();
      }
    } else if (ci === 1) {
      sol(ctx, 1260, 250, 120, t, 740);
      cerroLargo(ctx, cerro, t, 741);
      viento(ctx, t, 742, { a: 0.8, dir: -1, n: 9, y0: 380, y1: 900 });
      ctx.save(); ctx.fillStyle = INK; ctx.globalAlpha = 0.5;
      for (let i = 0; i < 20; i++) { const x = 2100 - ((t * 600 + i * 130) % 2300), y = 700 + hz(i) * 300; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }   // polvo
      ctx.restore();
      planta(ctx, 1600, 990, 560, t, 743, { crecer: 1, seca: 1 });
      J(ctx, '17-cansado', 760, 1150, 980, t, 744, k);
    } else {
      sol(ctx, 380, 220, 100, t, 750);
      for (let i = 0; i < 6; i++) ln(ctx, Array.from({ length: 12 }, (_, q) => [500 + i * 220 + Math.sin(t * 3 + q * 0.8 + i) * 12, 900 - q * 50]), t, 751 + i, { w: 2.5, alpha: 0.35 });   // calor que sube
      J(ctx, '03-manos-en-la-cabeza', 1080, 1160, 1000, t, 757, k);
    }
  },

  // ---------- La pregunta de Dios ----------
  pregunta(ctx, { t, ci, k, s }) {
    if (ci === 0) {
      rayos(ctx, 700, t, 760, clamp(k / 0.6), { y1: 700 });
      cerroLargo(ctx, [[-80, 1000], [2040, 980], [2040, 1200], [-80, 1200]], t, 761);
      planta(ctx, 1560, 990, 600, t, 762, { crecer: 1, seca: 1 });
      J(ctx, '18-sentado', 1260, 1000, 780, t, 763, k, { tapa: [268, 205, 128, 165] });
    } else if (ci === 1) {   // «en una noche nació, y en una noche se secó»
      const u = clamp(k / Math.max(3, cueLen(s, 1) - 0.4));
      estrellas(ctx, t, 770, { a: 0.8 });
      const mx = lerp(300, 1620, u), my = 260 - Math.sin(u * Math.PI) * 110;
      const m = [...ring(mx, my, 50, 50, -Math.PI / 2, Math.PI / 2, 12), ...ring(mx - 20, my, 40, 46, Math.PI / 2, -Math.PI / 2, 12)];
      fillPoly(ctx, m, INK, 0.9); ln(ctx, m, t, 771, { w: 4 });
      ln(ctx, [[-80, 900], [2040, 896]], t, 772, { w: 4 });
      planta(ctx, 900, 900, 720, t, 773, { crecer: clamp(u * 2.2), seca: clamp(u * 2.2 - 1.2) });
    } else if (ci === 2) calle(ctx, t, 780, k);
    else {
      ctx.save(); ctx.globalAlpha = 0.9; txt(ctx, '?', 1480, 440 + Math.sin(t * 1.6) * 10, 420, t, 790, { prog: k / 0.5 }); ctx.restore();
      J(ctx, '13-leyendo', 860, 1160, 1000, t, 791, k);
    }
  },

  // ---------- La señal de Jonás ----------
  senal(ctx, { t, ci, k, s }) {
    if (ci === 0) {   // Jesús (luz roja) le habla a la gente
      rayos(ctx, 300, t, 800, clamp(k / 0.6), { y1: 900, col: RED, spread: 90 });
      const g = ctx.createRadialGradient(260, 620, 10, 260, 620, 360); g.addColorStop(0, 'rgba(227,57,60,0.28)'); g.addColorStop(1, 'rgba(11,11,13,0)');
      ctx.fillStyle = g; ctx.fillRect(-100, 260, 720, 720);
      suelo(ctx, 900, t, 801);
      fila(ctx, [[760, 900, 360, { tipo: 'hombre', dir: -1, cara: 'serio' }], [940, 910, 340, { tipo: 'mujer', dir: -1, cara: 'feliz' }], [1100, 915, 230, { tipo: 'nino', dir: -1, cara: 'feliz' }],
        [1260, 940, 470, { tipo: 'anciano', dir: -1, cara: 'serio', baston: true }], [1460, 950, 450, { tipo: 'hombre', dir: -1, cara: 'feliz' }],
        [1660, 960, 430, { tipo: 'mujer', dir: -1, cara: 'serio' }]], t, 802, k - 0.2);
    } else if (ci === 3) {   // «aquí hay alguien más grande que Jonás»: la cruz y Jonás de rodillas
      sol(ctx, 1100, 520, 170, t, 826, { prog: k / 0.8 });
      cruz(ctx, 1100, 820, 640, t, 827, k / 1.0);
      J(ctx, '14-orando', 560, 840, 520, t, 828, k - 0.6);
    } else {
      ln(ctx, [[960, 60], [960, 840]], t, 810, { w: 3, dash: [14, 12], alpha: 0.7 });
      if (ci === 1) {
        const u = clamp(k / Math.max(3, cueLen(s, 1) - 0.5));
        diasNoches(ctx, u, 3, t, 811, { y: 190, x0: 140, x1: 1780, r: 38 });
        pezConJonas(ctx, 470, 560, 700, t, 820);
        tumba(ctx, 1450, 780, 1.1, t, 821, 0, { luz: 0.6 + 0.2 * Math.sin(t * 2) });
      } else {
        const sp = clamp((k - 0.4) / 0.6);
        olas(ctx, -80, 700, 700, t, 822, { amp: 8, rows: 2 });
        pez(ctx, 360, 660, 620, t, 823, { boca: sp > 0 ? 0.9 : 0.15, rot: -0.1 });
        if (sp >= 1) J(ctx, '01-neutral', 800, 900, 460, t, 824, k - 1.0);
        tumba(ctx, 1450, 780, 1.1, t, 825, clamp((k - 1.6) / 1.2));
      }
    }
  },

  // ---------- Para ti ----------
  cierre(ctx, { t, ci, k, L }) {
    if (ci === 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 820); ctx.clip(); sol(ctx, 960, 820 - clamp(k / 3) * 160, 150, t, 840); ctx.restore();
      pajaros(ctx, 1300, 220, 5, t, 841);
      J(ctx, '21-busto-frente', 960, 1140, 980, t, 842, L);
    } else if (ci === 1) {
      ctx.save(); ctx.globalAlpha = 0.5; ciudad(ctx, 1450, 760, 760, t, 843, 1); ctx.restore();
      J(ctx, '12-explicando', 700, 1160, 1000, t, 844, k);
    } else {
      J(ctx, '13-leyendo', 560, 1160, 1000, t, 845, k);
      biblia(ctx, 1380, 520, 640, t, 846, (k - 0.2) / 1.0);
    }
  },
};

// ---------------------------------------------------------------- cámara, transiciones y rótulos

// Cámara tranquila: entra deslizando un poco al empezar cada escena y en cada frase se acerca despacio (respira).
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
  const ci = cueIdx(s, local);
  SCENES[s.id]?.(ctx, { t, local, s, ci, k: since(s, local, ci), L: Math.max(0, local) });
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
  const bx = x0 + 40;   // librito abierto
  ln(ctx, [[bx, y - 12], [bx - 22, y - 18], [bx - 22, y + 16], [bx, y + 22], [bx + 22, y + 16], [bx + 22, y - 18], [bx, y - 12], [bx, y + 22]], t, 871, { w: 3, j: 0.6 });
  txt(ctx, ref, x0 + 72 + tw / 2, y + 2, size, t, 872, { weight: 700 });
  ctx.restore();
}
// Nombre del capítulo, arriba a la izquierda, los primeros segundos de cada capítulo.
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
// Franja oscura abajo para que el subtítulo se lea encima del dibujo.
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
  // fundido cruzado: la imagen anterior (congelada) se desvanece encima de la nueva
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
