// Canal Biblia a Lápiz · Short (tipo 3, mitos): «¿Por qué David llevó cinco piedras?»
// 1 Samuel 17:40 dice que escogió cinco piedras lisas y NO dice por qué. «Una para Goliat y cuatro para sus hermanos» es una
// explicación popular: 2 Samuel 21:15–22 habla de cuatro descendientes de los gigantes de Gat, y solo Lahmi es llamado hermano
// de Goliat (1 Crónicas 20:5). Los vencieron hombres de David, años después (2 S 21:17–21). 1 S 17:47: «de Jehová es la batalla».
import { INK, RED, GOLD, clamp, easeOut, easeIn, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros } from '../../biblia/gente.js';
import { corona } from '../../biblia/piezas.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { goliat, piedra, guerrero, muralla, honda, DAVID, FIL } from '../biblia10-david/episode.js';
import { rayos, brillo } from '../biblia09-navidad/episode.js';
import { destellos } from '../../biblia/piezas2.js';

const NAMES = ['08-confundido-busto', '12-explicando', '09-pensando'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }

// Letreros de ≤ 860 px: la cámara acerca hasta 10 % y no debe cortarlos.
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, GRIS = '#6d6d72';
const david = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'nino', col: DAVID, barba: false, ...o });
const piso = (ctx, y, t, seed) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4 }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 12 }); };
// Las cinco piedras en arco. sola = 0–1: solo brilla la del centro y las demás se apagan.
function cinco(ctx, cx, cy, rx, r, t, seed, { sola = 0, cae = 0, num = false, prog = 5 } = {}) {
  for (const i of [0, 1, 3, 4, 2]) {
    const q = clamp(prog - i); if (q <= 0) continue;
    const u = (i - 2) / 2, x = cx + u * rx, y = cy + u * u * rx * 0.28 + Math.sin(t * 2.2 + i * 1.3) * 9 * (1 - cae), uno = i === 2;
    if (uno) brillo(ctx, x, y, r * 3.2, (0.6 + 0.4 * sola) * (1 - cae), GOLD);
    piedra(ctx, x, y, r * (uno ? 1 + 0.35 * sola : 1 - 0.12 * sola) * back(q), t, seed + i * 7, { col: uno ? (sola > 0.3 ? GOLD : INK) : sola > 0.5 ? GRIS : INK, a: uno ? 1 : 1 - 0.35 * sola });
    if (num) txt(ctx, String(i + 1), x, y - r * 1.75, r * 1.05, t, seed + 50 + i, { prog: q, outline: 0.25 });
  }
}
// Mano abierta con seis dedos (palma al frente). (x, y) = muñeca; s = alto. p = cuántos dedos ya se contaron (0–6).
function manoSeis(ctx, x, y, s, t, seed, p, flip = 1) {
  const col = FIL, dedos = [[-0.40, -0.40, 0.24, -1.05], [-0.27, -0.56, 0.36, -0.36], [-0.12, -0.6, 0.42, -0.14], [0.04, -0.6, 0.42, 0.03], [0.19, -0.56, 0.37, 0.2], [0.32, -0.48, 0.28, 0.4]];
  dedos.forEach(([u, v, L, a], i) => {
    const bx = x + u * s * flip, by = y + v * s, ex = bx + Math.sin(a) * L * s * flip, ey = by - Math.cos(a) * L * s, w = s * 0.062;
    const nx = Math.cos(a) * w, ny = Math.sin(a) * w * flip, p1 = [[bx - nx, by - ny], [ex - nx, ey - ny], ...ring(ex, ey, w, w, Math.PI + a * flip, TAU + a * flip, 8), [ex + nx, ey + ny], [bx + nx, by + ny]];
    fillPoly(ctx, p1); ln(ctx, p1, t, seed + i, { w: 7, col, sk: 0.4 }); ln(ctx, [[lerp(bx, ex, 0.5) - nx * 0.7, lerp(by, ey, 0.5) - ny * 0.7], [lerp(bx, ex, 0.5) + nx * 0.7, lerp(by, ey, 0.5) + ny * 0.7]], t, seed + 10 + i, { w: 3, col, alpha: 0.6 });
    if (p > i) txt(ctx, String(i + 1), ex + Math.sin(a) * s * 0.17 * flip, ey - Math.cos(a) * s * 0.17, s * 0.15, t, seed + 20 + i, { outline: 0.25, prog: clamp(p - i) });
  });
  const palma = [[x - 0.2 * s * flip, y], [x - 0.36 * s * flip, y - 0.3 * s], [x - 0.34 * s * flip, y - 0.58 * s], [x + 0.26 * s * flip, y - 0.62 * s], [x + 0.38 * s * flip, y - 0.46 * s], [x + 0.32 * s * flip, y - 0.2 * s], [x + 0.2 * s * flip, y]];
  fillPoly(ctx, palma); ln(ctx, palma, t, seed + 30, { w: 7, col, sk: 0.4 });
  ln(ctx, [[x - 0.22 * s * flip, y - 0.42 * s], [x, y - 0.36 * s], [x + 0.24 * s * flip, y - 0.44 * s]], t, seed + 31, { w: 3.5, col, alpha: 0.6 }); ln(ctx, [[x - 0.12 * s * flip, y - 0.4 * s], [x - 0.03 * s * flip, y - 0.2 * s], [x - 0.08 * s * flip, y - 0.05 * s]], t, seed + 32, { w: 3.5, col, alpha: 0.6 });
  hatch(ctx, [[x + 0.1 * s * flip, y - 0.5 * s], [x + 0.36 * s * flip, y - 0.45 * s], [x + 0.2 * s * flip, y], [x + 0.05 * s * flip, y]], t, seed + 33, { gap: 11, a: 0.3, col });
}
// Pie visto desde arriba con seis dedos. (x, y) = talón; s = largo.
function pieSeis(ctx, x, y, s, t, seed, p, flip = 1) {
  const col = FIL, P = (u, v) => [x + u * s * flip, y - v * s];
  [[-0.17, 0.93, 0.085], [-0.055, 0.97, 0.062], [0.045, 0.95, 0.055], [0.135, 0.91, 0.05], [0.212, 0.85, 0.046], [0.275, 0.77, 0.042]].forEach(([u, v, r], i) => {
    const [cx, cy] = P(u, v), c = ring(cx, cy, r * s, r * s * 1.2, 0, TAU, 14); fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 6, col }); ln(ctx, ring(cx, cy - r * s * 0.45, r * s * 0.5, r * s * 0.45, Math.PI, TAU, 6), t, seed + 10 + i, { w: 3, col, alpha: 0.7 });
    if (p > i) txt(ctx, String(i + 1), cx, cy - r * s * 1.2 - s * 0.075, s * 0.12, t, seed + 20 + i, { outline: 0.25, prog: clamp(p - i) });
  });
  const f = [P(-0.13, 0.02), P(-0.2, 0.2), P(-0.13, 0.45), P(-0.25, 0.75), P(-0.2, 0.86), P(0.02, 0.9), P(0.2, 0.82), P(0.3, 0.68), P(0.24, 0.42), P(0.15, 0.15), P(0.08, 0.0), P(-0.03, -0.04)];
  fillPoly(ctx, f); ln(ctx, f, t, seed + 30, { w: 7, col, close: true, sk: 0.4 }); hatch(ctx, [P(0.05, 0.85), P(0.3, 0.68), P(0.24, 0.42), P(0.1, 0.1), P(0.02, 0.4)], t, seed + 31, { gap: 11, a: 0.3, col });
}

const SCENES = {
  hook(ctx, { t, local }) {
    piso(ctx, 1250, t, 1);
    goliat(ctx, 745, 1245, 860, t, 2, { lance: false });
    david(ctx, 235, 1250, 420, t, 3, { brazos: 'arriba', cara: 'serio', dir: 1 });
    cinco(ctx, 235, 660 - 14 * clamp(local / 1.5), 160, 40, t, 10);
    titulo(ctx, '¿POR QUÉ DAVID LLEVÓ', '*CINCO* PIEDRAS?', t, local);
  },

  una(ctx, { t, local }) {   // la honda gira con una; las otras cuatro se apagan
    const k = desde(local, 0.05, 0.4);
    brillo(ctx, 540, 560, 420, 0.8 * k, GOLD);
    cinco(ctx, 540, 560, 390, 88, t, 20, { sola: k });
    txt(ctx, '*UNA*', 540, 300, 190, t, 21, { prog: desde(local, 0.1, 0.25), outline: 0.22, col: GOLD });
    piso(ctx, 1290, t, 22);
    const r = david(ctx, 540, 1290, 440, t, 23, { brazos: 'arriba', cara: 'serio' });
    if (r.manoD) honda(ctx, r.manoD, -t * 11, 120, t, 24);
  },

  texto(ctx, { t, local }) {
    const pg = () => hoja(ctx, 190, 330, 700, 820, t, 30, 1, { libro: '1 SAMUEL', cap: 17, pag: 268, mark: 9, rows: 16, notas: ['2 S 21:22', '1 Cr 20:5'] });
    const m = pg().mark;
    if (m) {
      const e = easeOut(local / 0.6), p = desde(local, 0.7, 0.6);
      lupa(ctx, m[0] - 90 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 31,
        () => { pg(); if (p > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 32, { col: RED, w: 5, prog: p }); });
    }
    cita(ctx, '1 SAMUEL 17:40', t, local);
  },

  arroyo(ctx, { t, local }) {   // el arroyo y las piedras, una por una
    cerros(ctx, 470, t, 40, { x1: 1160, amp: 90, picos: 3 });
    const agua = [[-90, 760], [250, 730], [560, 790], [860, 740], [1170, 770], [1170, 1290], [-90, 1290]];
    fillPoly(ctx, agua, '#0e161d'); ln(ctx, agua.slice(0, 5), t, 41, { w: 6, sk: 0.4, col: '#7fb4d8' });
    for (let i = 0; i < 22; i++) { const z = ((t * 0.22 + hz(i * 3.1)) % 1 + 1) % 1, y = 820 + hz(i) * 420; ln(ctx, [[z * 1300 - 150, y], [z * 1300 - 60, y + 4], [z * 1300 + 10, y - 2]], t, 50 + i, { w: 4, col: '#7fb4d8', alpha: 0.55 }); }
    for (let i = 0; i < 14; i++) piedra(ctx, 40 + hz(i * 5) * 1000, 860 + hz(i * 9) * 370, 20 + hz(i) * 22, t, 80 + i, { col: GRIS, a: 0.7 });
    const n = 5 * clamp((local + 0.1) / 1.6);
    for (let i = 0; i < 5; i++) {
      const q = clamp(n - i); if (q <= 0) continue;
      const x0 = 160 + i * 190, y0 = 1010 + (i % 2) * 110, y = lerp(y0, 600 + (i % 2) * 70, easeOut(q));
      brillo(ctx, x0, y, 150, 0.7 * q); piedra(ctx, x0, y, 78, t, 100 + i * 7);
      txt(ctx, String(i + 1), x0, y - 118, 92, t, 110 + i, { prog: q, outline: 0.25 });
      for (let d = 0; d < 3; d++) { const g = clamp(1 - Math.abs(q - 0.3 - d * 0.15) * 2); ctx.save(); ctx.globalAlpha *= g; ctx.fillStyle = '#9fd3e8'; ctx.beginPath(); ctx.arc(x0 - 30 + d * 30, y + 100 + q * 90, 7, 0, TAU); ctx.fill(); ctx.restore(); }
    }
    cita(ctx, 'CINCO PIEDRAS LISAS', t, local, { size: 84, y: 250 });
  },

  porque(ctx, { t, local }) {
    txt(ctx, '*¿POR QUÉ?*', 540, 330, 170, t, 120, { prog: desde(local, 0.02, 0.22), outline: 0.22 });
    ln(ctx, [[170, 440], [910, 446]], t, 121, { col: RED, w: 9, prog: desde(local, 0.3, 0.35) });
    pic(ctx, '08-confundido-busto', 540, 1290, 780, t, 122, { pop: local });
  },

  hermanos(ctx, { t, local, c }) {   // la explicación popular: una piedra para cada gigante
    piso(ctx, 1290, t, 130);
    goliat(ctx, 540, 1285, 760, t, 131, { lance: false, prog: 1 });
    const q0 = desde(local, 0.4, 0.4);
    if (q0 > 0) { brillo(ctx, 540, 400, 160, q0, GOLD); piedra(ctx, 540, 400 - 60 * (1 - back(q0)), 58, t, 132, { a: q0, col: GOLD }); }
    [[150, 560], [340, 610], [745, 610], [935, 560]].forEach(([x, h], i) => {
      const q = desde(local, c[1] + 0.1 + i * 0.26, 0.35); if (q <= 0) return;
      goliat(ctx, x, 1290, h * (0.8 + 0.2 * back(q)), t, 140 + i * 50, { lance: false, a: q, face: ['enojado', 'risa', 'grito', 'enojado'][i] });
      piedra(ctx, x, 1290 - h - 95, 46, t, 141 + i, { a: q });
    });
    txt(ctx, 'UNA PARA GOLIAT…', 540, 215, 84, t, 133, { prog: desde(local, 0.1, 0.35) * (local < c[1] ? 1 : 0), outline: 0.22 });
    if (local >= c[1] - 0.05) txt(ctx, '¿Y *4* PARA SUS HERMANOS?', 540, 215, 84, t, 134, { prog: desde(local, c[1], 0.35), outline: 0.22 });
    const p = desde(local, c[2], 0.25);
    if (p > 0) { ctx.save(); ctx.globalAlpha *= 0.55 * p; ctx.fillStyle = '#0b0b0d'; ctx.fillRect(-300, 290, 1700, 1060); ctx.restore(); txt(ctx, ' ? ', 540, 780, 700 * (0.8 + 0.2 * back(p)), t, 135, { outline: 0.12, prog: 1 }); }
  },

  gigantes(ctx, { t, local, c }) {
    muralla(ctx, 420, 1130, t, 150, { gateX: 540, x0: -80, x1: 1160, a: 0.8 });
    if (local < c[1]) txt(ctx, 'GAT', 540, 545, 110, t, 151, { outline: 0.25, col: FIL });
    piso(ctx, 1290, t, 152);
    const p = desde(local, c[1], 0.35);
    [[150, 640], [410, 700], [680, 660], [930, 690]].forEach(([x, h], i) => {
      const q = easeOut(desde(local, 0.1 + i * 0.12, 0.5)), l = i === 1;
      goliat(ctx, x + (1 - q) * (i < 2 ? -500 : 500), 1290, h * (l ? 1 + 0.1 * p : 1), t, 160 + i * 50, { lance: i % 2 === 0, face: ['enojado', 'enojado', 'risa', 'enojado'][i], a: l ? 1 : 1 - 0.65 * p, paso: q < 1 ? 2 : 0 });
    });
    if (local < c[1]) txt(ctx, '*4 GIGANTES*', 540, 190, 120, t, 153, { prog: desde(local, 1.2, 0.35), outline: 0.22 });
    cita(ctx, '2 SAMUEL 21', t, local, { y: 310, size: 60 });
    if (p > 0) { txt(ctx, 'LAHMI: *HERMANO*', 540, 190, 100, t, 154, { prog: p, outline: 0.24 }); ln(ctx, ring(410, 900, 215, 420, 0, TAU, 40), t, 155, { col: GOLD, w: 8, prog: desde(local, c[1] + 0.4, 0.6) }); }
  },

  dedos(ctx, { t, local, c }) {
    const a = desde(local, 0.1, 1.1) * 6, b = desde(local, 1.2, 1.0) * 6;
    manoSeis(ctx, 450, 1010, 455, t, 200, a, 1);
    pieSeis(ctx, 835, 1040, 540, t, 260, b, 1);
    txt(ctx, 'MANO', 440, 1090, 62, t, 270, { weight: 700, outline: 0.2 }); txt(ctx, 'PIE', 835, 1130, 62, t, 271, { weight: 700, outline: 0.2 });
    const p = desde(local, c[1] - 0.15, 0.5);
    if (p > 0) txt(ctx, `6 + 6 + 6 + 6 = *24*`, 540, 1260, 92, t, 272, { prog: p, outline: 0.25 });
    cita(ctx, '2 SAMUEL 21:20', t, local, { y: 200, size: 78 });
  },

  anos(ctx, { t, local, c }) {   // hojas del calendario que vuelan; David crece y ya es rey
    piso(ctx, 1290, t, 280);
    const g = easeOut(desde(local, 0.2, c[1] - 0.2)), p = desde(local, c[1], 0.4);
    for (let i = 0; i < 9; i++) {
      const u = ((t * 0.55 + i / 9) % 1 + 1) % 1, x = 1150 - u * 1300, y = 420 + 260 * Math.sin(i * 2.4) + 60 * Math.sin(u * 9 + i), h = 100;
      ctx.save(); ctx.globalAlpha *= (1 - p) * 0.8; ctx.translate(x, y); ctx.rotate(Math.sin(u * 8 + i) * 0.6);
      const b = [[-h * 0.45, -h * 0.5], [h * 0.45, -h * 0.5], [h * 0.45, h * 0.5], [-h * 0.45, h * 0.5]]; fillPoly(ctx, b); ln(ctx, b, t, 281 + i, { w: 4, close: true }); ln(ctx, [[-h * 0.45, -h * 0.25], [h * 0.45, -h * 0.25]], t, 291 + i, { w: 4 }); ctx.restore();
    }
    if (p > 0) brillo(ctx, 540, 600, 420, p * 0.8, GOLD);
    if (g < 0.55) david(ctx, 540, 1290, 420 + 300 * g, t, 300, { paso: 1.6, cara: 'serio' });
    else persona(ctx, 540, 1290, 420 + 420 * g, t, 301, { tipo: 'hombre', barba: true, col: DAVID, paso: p > 0 ? 0 : 1.6, cara: 'serio', brazos: 'normal' });
    if (p > 0) corona(ctx, 545, 1290 - 840 + 45 - 260 * (1 - easeOut(p)), 130, t, 302, { a: p });
    txt(ctx, 'AÑOS DESPUÉS', 540, 230, 110, t, 303, { prog: desde(local, 0.15, 0.4), outline: 0.22 });
    if (p > 0) txt(ctx, '*REY* DAVID', 540, 1340 - 1010, 92, t, 304, { prog: p, outline: 0.22, col: GOLD });
  },

  hombres(ctx, { t, local }) {   // los hombres de David de frente; los gigantes retroceden
    piso(ctx, 1290, t, 310);
    const av = easeOut(local / 1.8) * 70;
    goliat(ctx, 700 + av, 1200, 760, t, 311, { lance: false, face: 'grito' }); goliat(ctx, 960 + av, 1230, 820, t, 361, { lance: true });
    [[90, 1290, 430], [260, 1245, 400], [420, 1290, 440], [170, 1200, 370]].sort((a, b) => a[1] - b[1]).forEach(([x, y, h], i) => guerrero(ctx, x + av * 1.2, y, h, t, 320 + i * 11, { dir: 1, paso: local < 1.8 ? 1.4 : 0, cara: 'serio' }));
    txt(ctx, 'LOS VENCIERON', 540, 210, 92, t, 312, { prog: desde(local, 0.3, 0.35), outline: 0.22 });
    txt(ctx, '*SUS HOMBRES*', 540, 320, 112, t, 313, { prog: desde(local, 0.8, 0.35), outline: 0.22 });
  },

  misterio(ctx, { t, local }) {
    pic(ctx, '12-explicando', 540, 1290, 720, t, 330, { pop: local - 0.05 });
    cinco(ctx, 540, 400, 380, 70, t, 331);
    for (let i = 0; i < 5; i++) txt(ctx, '?', 160 + i * 190, 250 + (i === 0 || i === 4 ? 105 : i === 2 ? 0 : 28), 110, t, 340 + i, { prog: desde(local, 0.35 + i * 0.14, 0.25), outline: 0.2 });
  },

  batalla(ctx, { t, local, c }) {
    const p = desde(local, c[1] - 0.1, 0.6), a = 0.35 + 0.65 * p;
    rayos(ctx, 540, t, 350, a, { y1: 1150, spread: 90 }); brillo(ctx, 540, 880, 560, a);
    piso(ctx, 1290, t, 351);
    david(ctx, 540, 1290, 600, t, 352, { brazos: 'arriba', cara: 'feliz' });
    if (p <= 0) txt(ctx, '¿CÓMO IBA A GANAR?', 540, 240, 96, t, 353, { prog: desde(local, 0.3, 0.4), outline: 0.24 });
    txt(ctx, '«LA BATALLA', 540, 240, 122, t, 354, { prog: p, outline: 0.24 });
    txt(ctx, '*ES DEL SEÑOR»*', 540, 370, 122, t, 355, { prog: desde(local, c[1] + 0.25, 0.4), outline: 0.24 });
    if (p > 0) txt(ctx, '1 SAMUEL 17:47', 540, 480, 60, t, 356, { prog: desde(local, c[1] + 0.5, 0.3), weight: 700, outline: 0.24 });
  },

  cierre(ctx, { t, local }) {   // abre la mano: las cinco caen y él mira hacia arriba
    piso(ctx, 1180, t, 370);
    const f = desde(local, 0.75, 0.4), up = desde(local, 1.5, 0.6);
    rayos(ctx, 540, t, 371, 0.3 + 0.7 * up, { y1: 900, spread: 80 }); brillo(ctx, 540, 640, 480, 0.4 + 0.6 * up);
    david(ctx, 540, 1180, 620, t, 372, { brazos: 'arriba', cara: 'feliz' });
    const dest = [[190, 1215], [345, 1242], [540, 1232], [735, 1245], [890, 1212]];
    dest.forEach(([x, y], i) => {
      const u = (i - 2) / 2, x0 = 540 + u * 250, y0 = 420 + u * u * 70, q = clamp(f * 1.35 - i * 0.07), g = easeIn(q);
      piedra(ctx, lerp(x0, x, q), lerp(y0, y, g), 50, t, 380 + i * 7, { col: q >= 1 ? GRIS : INK });
    });
    if (up > 0) destellos(ctx, 540, 640, 330, t, 390, { a: up, n: 6 });
  },
};

const FOCUS = { hook: [540, 900], una: [540, 700], texto: [540, 800], arroyo: [540, 800], porque: [540, 800], hermanos: [540, 850], gigantes: [540, 850],
  dedos: [540, 800], anos: [540, 800], hombres: [540, 850], misterio: [540, 800], batalla: [540, 800], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
