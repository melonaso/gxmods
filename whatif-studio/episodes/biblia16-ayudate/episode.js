// Canal Biblia a Lápiz · Short (tipo 3, frases que no están): «Ayúdate, que yo te ayudaré».
// Se buscó «ayúdate» en toda la RVR60: no sale. Se parece a la fábula «Hércules y el carretero», atribuida a Esopo.
// Proverbios 6:6 (la hormiga) para que nadie entienda que se aprueba la flojera. Isaías 41:10, Romanos 5:6 y 1 Juan 4:19 (RVR60).
// A Dios no se le dibuja: solo luz que baja.
import { INK, RED, GOLD, BG, clamp, easeOut, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, rollo, biblia, marco, cruz, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros } from '../../biblia/gente.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { rayos, brillo } from '../biblia09-navidad/episode.js';
import { carreta, hormiga, acostado, arrodillado, tacha, letrero, destellos, HERCULES, PASTO, MADERA, box } from '../../biblia/piezas2.js';

const NAMES = ['09-pensando'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, HOMBRE = '#b5e06b';
const piso = (ctx, y, t, seed, col = INK) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4, col }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
const LIBROS = ['GÉNESIS', 'ÉXODO', 'JOSUÉ', 'RUT', '1 SAMUEL', 'JOB', 'SALMOS', 'PROVERBIOS', 'ISAÍAS', 'DANIEL', 'JONÁS', 'MATEO', 'JUAN', 'HECHOS', 'ROMANOS', 'HEBREOS', 'APOCALIPSIS'];

// Flor de bordado (punto de cruz).
function flor(ctx, x, y, r, t, seed, col) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57, p = ring(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.42, r * 0.42, 0, TAU, 9); fillPoly(ctx, p); ln(ctx, p, t, seed + i, { w: 4, col, close: true }); }
  const c = ring(x, y, r * 0.26, r * 0.26, 0, TAU, 8); fillPoly(ctx, c, GOLD, 0.9);
  ln(ctx, [[x, y + r], [x + 4, y + r * 1.9]], t, seed + 7, { w: 4, col: PASTO }); ln(ctx, [[x + 2, y + r * 1.5], [x + r * 0.6, y + r * 1.2]], t, seed + 8, { w: 4, col: PASTO });
}
// Sello de goma con mango; la cara de abajo lleva tinta roja.
function selloGoma(ctx, x, y, s, t, seed) {
  const m = [[x - 0.13 * s, y - 0.3 * s], [x - 0.17 * s, y - 0.62 * s], [x - 0.12 * s, y - 0.8 * s], [x + 0.12 * s, y - 0.8 * s], [x + 0.17 * s, y - 0.62 * s], [x + 0.13 * s, y - 0.3 * s]];
  fillPoly(ctx, m); ln(ctx, m, t, seed, { w: 7, col: MADERA, close: true, sk: 0.4 }); hatch(ctx, m, t, seed + 1, { gap: 12, a: 0.4, col: MADERA });
  const b = [[x - 0.52 * s, y], [x - 0.46 * s, y - 0.3 * s], [x + 0.46 * s, y - 0.3 * s], [x + 0.52 * s, y]]; fillPoly(ctx, b); ln(ctx, b, t, seed + 2, { w: 8, col: MADERA, close: true, sk: 0.4 }); hatch(ctx, b, t, seed + 3, { gap: 14, a: 0.3, col: MADERA });
  ln(ctx, [[x - 0.52 * s, y + 9], [x + 0.52 * s, y + 9]], t, seed + 4, { w: 18, col: RED });
}
// Greca griega.
function greca(ctx, x0, x1, y, s, t, seed) {
  for (let x = x0, i = 0; x + s <= x1 + 1; x += s * 1.15, i++) ln(ctx, [[x, y + s * 0.5], [x, y - s * 0.5], [x + s * 0.9, y - s * 0.5], [x + s * 0.9, y + s * 0.22], [x + s * 0.36, y + s * 0.22], [x + s * 0.36, y - s * 0.12]], t, seed + i, { w: 6, col: GOLD, j: 1.4 });
}
function hercules(ctx, x, foot, h, t, seed, o = {}) {
  const r = persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: true, col: HERCULES, cara: 'serio', ...o }); if (!r.cabeza) return r;
  const [hx, hy] = r.cabeza, R = h * 0.082;   // piel de león sobre la cabeza
  const p = [[hx - R * 1.35, hy + R * 1.5], [hx - R * 1.4, hy + R * 0.3], [hx - R * 0.95, hy - R * 0.45], [hx - R * 0.5, hy - R * 0.2], [hx, hy - R * 0.5], [hx + R * 0.5, hy - R * 0.2], [hx + R * 0.95, hy - R * 0.45], [hx + R * 1.4, hy + R * 0.3], [hx + R * 1.35, hy + R * 1.5], [hx + R * 0.95, hy + R * 0.62], [hx, hy + R * 0.42], [hx - R * 0.95, hy + R * 0.62]];
  fillPoly(ctx, p); ln(ctx, p, t, seed + 80, { w: Math.max(4, h * 0.011), col: MADERA, close: true, sk: 0.4 }); hatch(ctx, p, t, seed + 81, { gap: 9, a: 0.5, col: MADERA });
  return r;
}
function nubeCuento(ctx, cx, cy, rx, ry, t, seed, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; const p = [];
  for (let i = 0; i < 60; i++) { const q = i / 60 * TAU, b = 1 + 0.07 * Math.abs(Math.sin(q * 6 + 0.4)) + 0.01 * Math.sin(t * 2 + i); p.push([cx + Math.cos(q) * rx * b, cy + Math.sin(q) * ry * b]); }
  fillPoly(ctx, p, '#12121a'); ln(ctx, p, t, seed, { w: 7, close: true }); ctx.restore();
}

const SCENES = {
  hook(ctx, { t, local }) {   // el cuadro de la cocina y el sello que baja sin llegar a marcar
    const L = local + 0.45;
    ln(ctx, [[540, 385], [270, 505]], t, 1, { w: 4, alpha: 0.7 }); ln(ctx, [[540, 385], [810, 505]], t, 2, { w: 4, alpha: 0.7 }); fillPoly(ctx, ring(540, 383, 11, 11, 0, TAU, 10), INK);
    marco(ctx, 185, 540, 710, 480, t, 3, () => {
      flor(ctx, 275, 610, 40, t, 10, '#ff9ec7'); flor(ctx, 805, 610, 40, t, 30, '#c9a7ff'); flor(ctx, 270, 915, 36, t, 50, '#7fe0d0'); flor(ctx, 810, 915, 36, t, 70, '#ffb36b');
      txt(ctx, '«AYÚDATE,', 540, 655, 100, t, 90, { maxW: 480 }); txt(ctx, 'QUE YO TE', 540, 775, 100, t, 91, { maxW: 520 }); txt(ctx, 'AYUDARÉ»', 540, 895, 112, t, 92, { maxW: 440 });
    });
    // repisa de cocina
    ln(ctx, [[60, 1245], [1020, 1248]], t, 100, { w: 9, col: MADERA }); ln(ctx, [[80, 1262], [1000, 1264]], t, 101, { w: 4, col: MADERA });
    for (const [x, c] of [[200, '#7fe0d0'], [880, '#ffb36b']]) { const cup = [[x - 48, 1155], [x - 38, 1242], [x + 38, 1242], [x + 48, 1155]]; fillPoly(ctx, cup); ln(ctx, cup, t, 102 + x, { w: 6, col: c, close: true }); ln(ctx, ring(x + 58, 1195, 24, 28, -1.5, 1.6, 10), t, 103 + x, { w: 6, col: c }); }
    for (let k = 0; k < 2; k++) { const s = []; for (let i = 0; i < 9; i++) s.push([200 + k * 680 + Math.sin(i * 0.9 + t * 3) * 9, 1140 - i * 9]); ln(ctx, s, t, 110 + k, { w: 3, alpha: 0.5 }); }
    const d = easeOut(clamp(L / 1.1)), tem = Math.sin(t * 13) * 5 * clamp(L - 0.9);
    selloGoma(ctx, 850 + tem, lerp(790, 1010, d) + 14 * Math.sin(t * 2.4), 235, t, 120);
    titulo(ctx, '¿ESTA FRASE', 'ESTÁ EN LA *BIBLIA?*', t, local);
  },

  buscar(ctx, { t, local, c }) {   // de Génesis a Apocalipsis, a toda velocidad
    const u = clamp(local / (c[1] - 0.1)), p = desde(local, c[1], 0.3);
    biblia(ctx, 540, 930, 920, t, 130, 1, { liston: false, rows: 7 });
    if (p <= 0) for (let i = 0; i < 4; i++) {   // hojas que se levantan y pasan
      const q = ((local * 2.6 + i / 4) % 1 + 1) % 1, a = Math.PI * q, w = 430, x1 = 540 + Math.cos(a) * w, y1 = 760 - Math.sin(a) * 230, pg = [[540, 795], [(540 + x1) / 2, y1 + 20 - Math.sin(a) * 40], [x1, y1], [x1 + Math.cos(a) * 6, y1 + 300], [540, 1105]];
      fillPoly(ctx, pg, BG, 0.92); ln(ctx, pg, t, 140 + i, { w: 4, close: true }); for (let k = 1; k < 6; k++) ln(ctx, [[lerp(540, x1, 0.12), lerp(815 + k * 45, y1 + 15 + k * 45, 0.12)], [lerp(540, x1, 0.88), lerp(815 + k * 45, y1 + 10 + k * 45, 0.88)]], t, 150 + i * 6 + k, { w: 2.5, alpha: 0.6 });
    }
    const lx = 540 + Math.sin(local * 4.2) * 270, ly = 940 + Math.cos(local * 3.1) * 60;
    ln(ctx, ring(lx, ly, 120, 120, 0, TAU, 28), t, 190, { w: 11 }); ln(ctx, [[lx + 86, ly + 86], [lx + 185, ly + 185]], t, 191, { w: 26 }); ln(ctx, ring(lx, ly, 98, 98, 3.5, 4.4, 8), t, 192, { w: 5, alpha: 0.6 });
    if (p <= 0) { txt(ctx, `*${LIBROS[Math.min(16, Math.floor(u * 17))]}*`, 540, 330, 130, t, 193, { outline: 0.24 }); txt(ctx, 'BUSCANDO «AYÚDATE»', 540, 475, 66, t, 194, { prog: desde(local, 0.1, 0.4), outline: 0.24 }); const b = box(540, 590, 760, 46); fillPoly(ctx, b); fillPoly(ctx, [[160, 567], [160 + 760 * u, 567], [160 + 760 * u, 613], [160, 613]], GOLD, 0.8); ln(ctx, b, t, 195, { w: 5, close: true }); }
    else { const bb = box(540, 440, 860, 330); fillPoly(ctx, bb, BG, 0.9); ln(ctx, bb, t, 196, { w: 8, close: true, col: GOLD, sk: 0.4 }); txt(ctx, '*0*', 540, 390, 230 * back(p), t, 197); txt(ctx, 'RESULTADOS', 540, 540, 88, t, 198, { prog: p }); }
  },

  origen(ctx, { t, local }) {
    pic(ctx, '09-pensando', 540, 1290, 830, t, 200, { pop: local });
    txt(ctx, '¿DE *DÓNDE SALIÓ?*', 540, 250, 120, t, 201, { prog: desde(local, 0.1, 0.35), outline: 0.24 });
    for (const [x, y, s, d] of [[190, 640, 220, 0.2], [890, 560, 260, 0.35], [900, 960, 170, 0.5]]) txt(ctx, ' ? ', x, y + 12 * Math.sin(t * 3 + x), s, t, 202 + x, { prog: desde(local, d, 0.2), outline: 0.2 });
  },

  griego(ctx, { t, local }) {   // el rollo griego con el cuento dibujado
    const p = desde(local, 0, 0.5);
    rollo(ctx, 540, 815, 720, 520, t, 210, p, { lineas: false });
    if (p >= 1 || local > 0.4) {
      greca(ctx, 262, 822, 592, 44, t, 220); greca(ctx, 262, 822, 1038, 44, t, 260);
      const q = desde(local, 0.5, 0.6);
      ctx.save(); ctx.globalAlpha *= q; ctx.translate(-150, 0); carreta(ctx, 610, 920, 290, t, 300, { lodo: true, tilt: 0.1 }); ctx.restore();
      if (q > 0) persona(ctx, 720, 945, 230, t, 340, { tipo: 'hombre', barba: true, col: HOMBRE, cara: 'triste', brazos: 'cabeza', alpha: q });
      txt(ctx, 'HÉRCULES Y EL CARRETERO', 540, 668, 44, t, 350, { prog: desde(local, 1.0, 0.6), maxW: 540 });
    }
    txt(ctx, 'CUENTO *GRIEGO*', 540, 205, 120, t, 351, { prog: desde(local, 0.3, 0.35), outline: 0.24 });
    txt(ctx, 'MÁS DE *2,000 AÑOS*', 540, 335, 88, t, 352, { prog: desde(local, 1.3, 0.45), outline: 0.24 });
  },

  carreta(ctx, { t, local, c }) {   // la carreta en el lodo; en vez de empujar, se arrodilla
    const p = desde(local, c[1], 0.35), k = clamp(local / 0.9);
    cerros(ctx, 700, t, 360, { x1: 1160, amp: 80, picos: 3, alpha: 0.4 }); piso(ctx, 1190, t, 361);
    carreta(ctx, 370, 1190 + 26 * easeOut(k), 540, t, 370, { tilt: 0.05 + 0.1 * easeOut(k) + (p > 0 ? 0 : 0.012 * Math.sin(t * 9)), giro: p > 0 ? 3 : t * 5 });
    if (p <= 0) {
      persona(ctx, 830, 1250, 540, t, 410, { tipo: 'hombre', barba: true, col: HOMBRE, cara: 'grito', brazos: 'cabeza', dir: -1 });
      for (let i = 0; i < 7; i++) { const u = ((t * 1.6 + i / 7) % 1 + 1) % 1; ctx.save(); ctx.fillStyle = '#a07a4c'; ctx.globalAlpha *= 1 - u; ctx.beginPath(); ctx.arc(260 - u * 150 - i * 8, 1160 - Math.sin(u * Math.PI) * (90 + 40 * hz(i)), 9, 0, TAU); ctx.fill(); ctx.restore(); }
      txt(ctx, '¡*ATORADA!*', 540, 260, 150, t, 420, { prog: desde(local, 0.5, 0.3), outline: 0.24 });
    } else {
      arrodillado(ctx, 810, 1262, 540, t, 430, { tipo: 'hombre', barba: true, dir: -1, col: HOMBRE, cara: 'miedo', brazos: 'arriba' });
      txt(ctx, '«¡HÉRCULES,', 540, 190, 110, t, 440, { prog: desde(local, c[1] + 0.9, 0.3), outline: 0.24 }); txt(ctx, 'AYÚDAME!»', 540, 320, 130, t, 441, { prog: desde(local, c[1] + 1.2, 0.3), outline: 0.24 });
      if (local < c[1] + 0.9) txt(ctx, 'NO *EMPUJÓ*', 540, 250, 130, t, 442, { prog: p, outline: 0.24 });
    }
  },

  hercules(ctx, { t, local }) {   // Hércules, en su nube de cuento
    const p = clamp(local / 0.35 + 0.05), q = desde(local, 0.75, 0.3);
    nubeCuento(ctx, 550, 740, 390, 310, t, 450, p);
    const r = hercules(ctx, 640, 1035, 570, t, 460, { dir: -1, brazos: q > 0 ? 'senalar' : 'normal', alpha: p });
    if (r.manoAtras) { const [x, y] = r.manoAtras, m = [[x - 12, y - 26], [x + 14, y - 28], [x + 62, y + 165], [x + 26, y + 212], [x - 22, y + 180]]; fillPoly(ctx, m); ln(ctx, m, t, 500, { w: 6, col: MADERA, close: true, sk: 0.4 }); hatch(ctx, m, t, 501, { gap: 10, a: 0.4, col: MADERA }); }
    piso(ctx, 1262, t, 502); arrodillado(ctx, 215, 1262, 330, t, 510, { tipo: 'hombre', barba: true, col: HOMBRE, cara: 'miedo', brazos: 'arriba', dir: 1 });
    txt(ctx, '«PRIMERO', 540, 190, 110, t, 520, { prog: q, outline: 0.26 }); txt(ctx, '*EMPUJA TÚ»*', 540, 315, 130, t, 521, { prog: desde(local, 1.05, 0.3), outline: 0.26 });
  },

  hormiga(ctx, { t, local, c }) {   // hormigas trabajando; el perezoso dormido
    const p = desde(local, c[1] - 0.05, 0.35);
    piso(ctx, 1235, t, 530, PASTO);
    // al fondo, el hormiguero y la fila que no para
    const loma = []; for (let i = 0; i <= 14; i++) loma.push([-80 + i * 90, 960 - 150 * Math.exp(-Math.pow((i - 11) / 2.1, 2)) + 5 * Math.sin(i * 2)]); ln(ctx, loma, t, 531, { w: 5, col: MADERA, alpha: 0.8 });
    for (let i = 0; i < 6; i++) { const x = ((i * 165 + t * 80) % 990 + 990) % 990 - 90, y = 960 - 150 * Math.exp(-Math.pow(((x + 80) / 90 - 11) / 2.1, 2)); if (x < 780) hormiga(ctx, x, y, 135, t, 700 + i * 30, { dir: 1, paso: 3 }); }
    if (p <= 0) {
      const k = local * 90;
      for (const [x, y, s, i] of [[180, 1230, 270, 0], [520, 1230, 270, 1], [860, 1230, 270, 2]]) hormiga(ctx, x + k - 60, y, s, t, 540 + i * 30, { dir: 1, paso: 3 });
      txt(ctx, '*SÍ* HABLA DE', 540, 220, 120, t, 640, { prog: desde(local, 0.1, 0.3), outline: 0.24 }); txt(ctx, '*TRABAJAR*', 540, 360, 160, t, 641, { prog: desde(local, 0.6, 0.35), outline: 0.24 });
    } else {
      acostado(ctx, 390, 1235, 600, t, 650, { dir: 1, col: '#c9a7ff' });
      const h = local - c[1]; hormiga(ctx, 900 - 40 * easeOut(h), 1235, 250, t, 670, { dir: -1, paso: h < 0.9 ? 3 : 0 });
      txt(ctx, '«VE A LA *HORMIGA»*', 540, 215, 104, t, 700, { prog: desde(local, c[1] + 0.3, 0.4), outline: 0.24 }); txt(ctx, 'PROVERBIOS 6:6', 540, 335, 76, t, 701, { prog: desde(local, c[1] + 0.9, 0.4), outline: 0.24 });
    }
  },

  nunca(ctx, { t, local }) {   // la luz baja hacia el que no puede
    const p = desde(local, 0.9, 0.8);
    rayos(ctx, 540, t, 710, p, { y1: 1180, spread: 100 }); brillo(ctx, 540, 960, 460, p); piso(ctx, 1215, t, 711);
    arrodillado(ctx, 540, 1215, 640, t, 720, { tipo: 'hombre', barba: true, dir: 1, col: HOMBRE, cara: p < 0.6 ? 'triste' : 'feliz', brazos: p < 0.6 ? 'normal' : 'arriba' });
    txt(ctx, 'DIOS *NO* ESPERA', 540, 215, 118, t, 730, { prog: desde(local, 0.35, 0.4), outline: 0.26 }); txt(ctx, 'A QUE PUEDAS TÚ', 540, 345, 96, t, 731, { prog: desde(local, 1.35, 0.45), outline: 0.26 });
  },

  isaias(ctx, { t, local, c }) {   // Isaías 41:10
    const p = desde(local, c[1], 0.35), q = desde(local, c[1] + 1.65, 0.35);
    if (p <= 0) {
      const pg = () => hoja(ctx, 190, 330, 700, 820, t, 740, 1, { libro: 'ISAÍAS', cap: 41, pag: 672, mark: 7, rows: 16, notas: ['Sal 46:1', 'Ro 8:31'] }), m = pg().mark;
      if (m) { const e = easeOut(local / 0.6), k = desde(local, 0.7, 0.6); lupa(ctx, m[0] - 80 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 741, () => { pg(); if (k > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 742, { col: RED, w: 5, prog: k }); }); }
    } else {
      rayos(ctx, 540, t, 750, 0.5 + 0.5 * q, { y1: 1150, spread: 92 }); brillo(ctx, 540, 1050, 440, 0.5 + 0.5 * q); piso(ctx, 1195, t, 751);
      persona(ctx, 540, 1195, 430, t, 752, { tipo: 'hombre', barba: true, col: HOMBRE, cara: q > 0 ? 'feliz' : 'triste', brazos: q > 0 ? 'arriba' : 'normal' });
      if (q <= 0) { txt(ctx, '«NO TEMAS,', 540, 370, 120, t, 760, { prog: p, outline: 0.26 }); txt(ctx, 'PORQUE *YO ESTOY*', 540, 505, 104, t, 761, { prog: desde(local, c[1] + 0.55, 0.35), outline: 0.26 }); txt(ctx, '*CONTIGO…»*', 540, 640, 130, t, 762, { prog: desde(local, c[1] + 0.95, 0.35), outline: 0.26 }); }
      else { txt(ctx, '«…SIEMPRE', 540, 400, 130, t, 763, { prog: q, outline: 0.26 }); txt(ctx, '*TE AYUDARÉ»*', 540, 560, 142, t, 764, { prog: desde(local, c[1] + 1.9, 0.35), outline: 0.26 }); destellos(ctx, 540, 980, 340, t, 765, { a: q, n: 6 }); }
    }
    cita(ctx, 'ISAÍAS 41:10', t, local, { y: 195 });
  },

  romanos(ctx, { t, local, c }) {   // la cruz
    const p = desde(local, c[1], 0.4), q = desde(local, c[1] + 1.45, 0.4);
    if (p <= 0) { const b = desde(local, 0, 0.3); biblia(ctx, 540, 850, 860, t, 770, 0.6 + 0.4 * b, { rows: 7, liston: false }); brillo(ctx, 540, 850, 520, 0.6); }
    else {
      brillo(ctx, 640, 760, 560, 0.25 + 0.75 * q); cruz(ctx, 690, 1195, 720, t, 780, clamp((local - c[1]) / 0.9), { col: RED });
      arrodillado(ctx, 270, 1200, 400, t, 790, { tipo: 'hombre', barba: true, dir: 1, col: HOMBRE, cara: q <= 0 ? 'triste' : 'feliz', brazos: 'orar' }); ln(ctx, [[-80, 1200], [1160, 1204]], t, 795, { w: 4 });
      if (q <= 0) txt(ctx, 'AÚN ÉRAMOS *DÉBILES*', 540, 350, 100, t, 800, { prog: desde(local, c[1] + 0.2, 0.45), outline: 0.26 });
      else txt(ctx, '~CRISTO~ MURIÓ', 540, 350, 120, t, 801, { prog: q, outline: 0.26 });
    }
    cita(ctx, 'ROMANOS 5:6', t, local, { y: 195 });
  },

  cierre(ctx, { t, local, c }) {   // dos letreros
    const p = desde(local, c[1] - 0.05, 0.4), k = easeOut(p); piso(ctx, 1255, t, 810);
    if (p > 0) { rayos(ctx, 700, t, 811, p, { y1: 900, spread: 80 }); brillo(ctx, 690, 760, 470, p, GOLD); }
    ctx.save(); ctx.globalAlpha *= 1 - 0.6 * k; const x = lerp(540, 228, k), z = 1 - 0.48 * k; ctx.translate(x, 1255); ctx.scale(z, z); ctx.translate(-x, -1255);
    letrero(ctx, x, 1255, 700, 380, 620, ['TÚ', 'PRIMERO'], t, 812, { sizes: [130, 130] }); tacha(ctx, x, 635, 640, 330, t, 820, desde(local, 1.15, 0.45), { lw: 20 }); ctx.restore();
    if (p > 0) { letrero(ctx, 700, 1255, 540, 370, 590, ['*ÉL*', '*PRIMERO*'], t, 830, { prog: p, sizes: [140, 118], col: GOLD }); destellos(ctx, 700, 1000, 300, t, 840, { a: p, n: 6 }); }
    if (p <= 0) txt(ctx, 'LA FRASE DICE:', 540, 260, 110, t, 850, { prog: desde(local, 0.05, 0.35), outline: 0.24 });
    else { txt(ctx, '«ÉL NOS AMÓ *PRIMERO»*', 540, 210, 94, t, 851, { prog: desde(local, c[1] + 0.1, 0.45), outline: 0.26 }); txt(ctx, '1 JUAN 4:19', 540, 325, 72, t, 852, { prog: desde(local, c[1] + 0.6, 0.35), outline: 0.26 }); }
  },
};

const FOCUS = { hook: [540, 800], buscar: [540, 800], origen: [540, 800], griego: [540, 800], carreta: [540, 850], hercules: [540, 800], hormiga: [540, 900], nunca: [540, 850],
  isaias: [540, 800], romanos: [540, 800], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
