// Canal Biblia a Lápiz · Short (tipo 1, cantidades): «¿Jesús le dio de comer a cinco mil?»
// Mateo 14:21: «como cinco mil hombres, sin contar las mujeres y los niños». Con una mujer por hombre ya son 10,000; formados a medio
// metro: 10,000 × 0.5 m = 5 km. Juan 6:5–9: Felipe, doscientos denarios (un denario = un día de trabajo), el muchacho con cinco panes
// de cebada y dos pececillos. 6:11: dio gracias; 6:13: doce cestas de pedazos. Es el único milagro, además de la resurrección, que está
// en los cuatro evangelios. Rojo: solo Jesús.
import { INK, RED, GOLD, BG, clamp, easeOut, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros } from '../../biblia/gente.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { rayos, brillo } from '../biblia09-navidad/episode.js';
import { gentio, monito, canastaPan, panecillo, pescadito, pasto, libro, tacha, destellos, jesus, PASTO, box } from '../../biblia/piezas2.js';

const NAMES = ['jesus-partiendo-pan', 'jesus-brazos-abiertos'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, FELIPE = '#ffb36b', CHICO = '#ffe066';
const piso = (ctx, y, t, seed, col = PASTO) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4, col }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
// Hoja de cuentas de Felipe.
function cuentas(ctx, x, y, w, h, t, seed, { prog = 1, rot = 0 } = {}) {
  if (prog <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const b = box(0, 0, w, h); fillPoly(ctx, b, '#15151a'); ln(ctx, b, t, seed, { w: 6, close: true, sk: 0.4, prog });
  ['10,000 BOCAS', 'PAN × 10,000', 'MÁS DE 200 DÍAS'].forEach((s, i) => txt(ctx, s, 0, -h * 0.28 + i * h * 0.27, h * 0.15, t, seed + 5 + i, { prog: clamp(prog * 3 - i), maxW: w * 0.86, col: i === 2 ? GOLD : INK }));
  ctx.restore();
}

// Sentados en la hierba, todos comen.
function comen(ctx, { t, local }) {
    cerros(ctx, 470, t, 450, { x1: 1160, amp: 60, picos: 4, alpha: 0.5 }); pasto(ctx, 520, 1280, t, 451, { n: 70 });
    gentio(ctx, 540, 1240, 60, 270, t, 452, { filas: 8, sentado: true });
    for (let i = 0; i < 14; i++) { const q = desde(local, 0.15 + i * 0.07, 0.25); if (q > 0) panecillo(ctx, 80 + (i % 5) * 230 + (Math.floor(i / 5) % 2) * 100, 720 + Math.floor(i / 5) * 200, (30 + Math.floor(i / 5) * 14) * back(q), t, 480 + i * 7, { a: q }); }
    txt(ctx, 'COMIERON *TODOS*', 540, 260, 124, t, 560, { prog: desde(local, 0.2, 0.4), outline: 0.26 });
  }

const SCENES = {
  hook(ctx, { t, local }) {   // cinco panes frente a un mar de gente
    cerros(ctx, 470, t, 1, { x1: 1160, amp: 60, picos: 4, alpha: 0.5 });
    gentio(ctx, 500, 980, 48, 215, t, 10, { filas: 9 });
    brillo(ctx, 540, 1120, 380, 0.9, GOLD); canastaPan(ctx, 540, 1285, 560, t, 5, { panes: 5, peces: 2, luz: 1 });
    titulo(ctx, '¿~JESÚS~ LE DIO DE COMER', 'A *CINCO MIL?*', t, local);
  },

  texto(ctx, { t, local, c }) {   // Mateo 14:21
    const p = desde(local, c[1], 0.35);
    if (p <= 0) {
      const pg = () => hoja(ctx, 190, 330, 700, 820, t, 30, 1, { libro: 'MATEO', cap: 14, pag: 866, mark: 12, rows: 16, notas: ['Mr 6:44', 'Jn 6:10'] }), m = pg().mark;
      if (m) { const e = easeOut(local / 0.6), k = desde(local, 0.6, 0.6); lupa(ctx, m[0] - 80 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 31, () => { pg(); if (k > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 32, { col: RED, w: 5, prog: k }); }); }
    } else {   // «sin contar las mujeres y los niños»
      piso(ctx, 1250, t, 40); const q = desde(local, c[1] + 0.7, 0.4), u = desde(local, c[1] + 1.2, 0.4);
      persona(ctx, 265, 1250, 640, t, 41, { tipo: 'hombre', barba: true, col: '#b5e06b', dir: 1 });
      if (q > 0) persona(ctx, 570, 1250, 600 * (0.85 + 0.15 * back(q)), t, 50, { tipo: 'mujer', col: '#ff9ec7', alpha: q, dir: 1 });
      if (u > 0) { persona(ctx, 790, 1250, 380 * (0.85 + 0.15 * back(u)), t, 60, { tipo: 'nino', alpha: u, brazos: 'arriba' }); persona(ctx, 935, 1250, 330 * (0.85 + 0.15 * back(u)), t, 70, { tipo: 'nina', alpha: u }); }
      txt(ctx, '*5,000*', 265, 540, 92, t, 80, { prog: p, maxW: 320, outline: 0.24 }); txt(ctx, '¿Y ELLOS?', 745, 540, 88, t, 81, { prog: u, maxW: 460, outline: 0.24 });
      txt(ctx, '«SIN CONTAR…»', 540, 350, 96, t, 82, { prog: desde(local, c[1] + 0.2, 0.4), outline: 0.24 });
    }
    cita(ctx, 'MATEO 14:21', t, local, { y: 200 });
  },

  diez(ctx, { t, local }) {   // junto a cada hombre, una mujer: 10,000
    const p = desde(local, 0.8, 1.45), n = Math.round(5000 * (1 + easeOut(p)) / 100) * 100;
    piso(ctx, 1255, t, 90);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      const h = 215 + r * 14, x = 142 + i * 146, y = 690 + r * 185, q = clamp(p * 2.4 - (i + r) * 0.16);
      monito(ctx, x, y, h, t, 100 + r * 10 + i, { col: '#b5e06b' }); if (q > 0) monito(ctx, x + 66, y, h * 0.94 * (0.7 + 0.3 * back(q)), t, 160 + r * 10 + i, { mujer: true, col: '#ff9ec7', a: q });
    }
    txt(ctx, `*${n.toLocaleString('en-US')}*`, 540, 230, 230, t, 230, { outline: 0.22, col: p >= 1 ? GOLD : INK }); txt(ctx, 'O MÁS', 540, 385, 84, t, 231, { prog: desde(local, 2.3, 0.3), outline: 0.24 });
  },

  fila(ctx, { t, local, c }) {   // una fila de 5 km que se pierde en el horizonte
    const p = desde(local, c[1] - 0.05, 0.4), G = (u) => [lerp(140, 800, 1 - Math.pow(1 - u, 1.6)) + 90 * Math.sin(u * 5.2) * (1 - u), lerp(1240, 560, 1 - Math.pow(1 - u, 2.1))];
    cerros(ctx, 545, t, 240, { x1: 1160, amp: 70, picos: 4, alpha: 0.5 }); pasto(ctx, 620, 1290, t, 241, { n: 40 });
    const pts = []; for (let i = 46; i >= 0; i--) pts.push([i, G(Math.pow(i / 46, 0.85))]);
    for (const [i, [x, y]] of pts) { const u = i / 46, a = clamp(local * 60 - i); if (a > 0) monito(ctx, x, y, lerp(330, 26, 1 - Math.pow(1 - u, 1.9)), t, 250 + i, { mujer: i % 2 === 1, a, paso: 0 }); }
    if (p <= 0) txt(ctx, 'EN FILA…', 540, 250, 150, t, 300, { prog: desde(local, 0.1, 0.3), outline: 0.24 });
    else { txt(ctx, '*5 KM*', 540, 235, 230, t, 301, { prog: p, outline: 0.22, col: GOLD }); txt(ctx, '10,000 × MEDIO METRO', 540, 395, 70, t, 302, { prog: desde(local, c[1] + 0.4, 0.4), outline: 0.24 }); }
  },

  felipe(ctx, { t, local, c }) {   // Felipe saca cuentas
    const p = desde(local, c[1] - 0.05, 0.4); piso(ctx, 1255, t, 310);
    persona(ctx, 270, 1255, 680, t, 311, { tipo: 'hombre', barba: true, col: FELIPE, dir: 1, cara: p > 0 ? 'miedo' : 'serio', brazos: p > 0 ? 'cabeza' : 'senalar' });
    cuentas(ctx, 705, 800, 500, 480, t, 320, { prog: clamp(local / (c[1] + 0.2)), rot: 0.03 });
    txt(ctx, 'FELIPE', 270, 520, 80, t, 330, { prog: desde(local, 0.1, 0.25), outline: 0.24, col: FELIPE });
    if (p <= 0) txt(ctx, 'JUAN 6:7', 540, 250, 100, t, 331, { prog: desde(local, 0.2, 0.3), outline: 0.24 });
    else { txt(ctx, '*200 DÍAS*', 540, 205, 160, t, 332, { prog: p, outline: 0.22 }); txt(ctx, 'DE SUELDO NO ALCANZAN', 540, 355, 76, t, 333, { prog: desde(local, c[1] + 0.6, 0.45), outline: 0.24 }); }
  },

  muchacho(ctx, { t, local, c }) {   // el muchacho y su comida
    const p = desde(local, c[1] - 0.05, 0.35); 
    if (p <= 0) { gentio(ctx, 560, 900, 90, 190, t, 340, { filas: 5, a: 0.35 }); piso(ctx, 1255, t, 341); const r = persona(ctx, 540, 1255, 620, t, 342, { tipo: 'nino', col: CHICO, brazos: 'mano', cara: 'feliz' }); if (r.manoAdelante) canastaPan(ctx, r.manoAdelante[0] + 70, r.manoAdelante[1] + 130, 230, t, 343, { panes: 3, peces: 0 }); txt(ctx, 'UN *MUCHACHO*', 540, 260, 130, t, 344, { prog: desde(local, 0.15, 0.35), outline: 0.24 }); }
    else {   // cinco panes y dos peces, contados
      brillo(ctx, 540, 860, 540, 0.8, GOLD);
      for (let i = 0; i < 5; i++) { const q = desde(local, c[1] + 0.1 + i * 0.14, 0.22); if (q > 0) { const x = 540 + (i - 2) * 162, y = 640 + Math.abs(i - 2) * 26; panecillo(ctx, x, y, 98 * back(q), t, 350 + i * 7, { a: q }); txt(ctx, String(i + 1), x, y - 115, 66, t, 390 + i, { prog: q, outline: 0.24 }); } }
      for (let i = 0; i < 2; i++) { const q = desde(local, c[1] + 1.0 + i * 0.2, 0.22); if (q > 0) { pescadito(ctx, 350 + i * 390, 985, 300 * back(q), t, 400 + i * 9, { dir: i ? -1 : 1 }); txt(ctx, String(i + 1), 350 + i * 390, 860, 66, t, 420 + i, { prog: q, outline: 0.24 }); } }
      txt(ctx, '5 PANES', 540, 230, 130, t, 430, { prog: desde(local, c[1] + 0.2, 0.3), outline: 0.24 }); txt(ctx, 'Y *2 PECES*', 540, 370, 120, t, 431, { prog: desde(local, c[1] + 1.0, 0.3), outline: 0.24 }); txt(ctx, 'JUAN 6:9', 540, 1175, 72, t, 432, { prog: desde(local, c[1] + 1.3, 0.3), outline: 0.24 });
    }
  },

  gracias(ctx, { t, local, c }) {   // Jesús da gracias y parte el pan; luego comen todos (la voz los lee de corrido)
    if (local >= c[1] - 0.05) return comen(ctx, { t, local: local - c[1] + 0.05 });
    rayos(ctx, 540, t, 440, 0.9, { y1: 950, spread: 92 }); brillo(ctx, 540, 850, 600, 0.9, GOLD);
    pic(ctx, 'jesus-partiendo-pan', 540, 1290, 860, t, 441, { pop: local, tinte: RED });
    txt(ctx, '~JESÚS~ DIO *GRACIAS*', 540, 250, 104, t, 442, { prog: desde(local, 0.15, 0.4), outline: 0.26 });
  },

  sobran(ctx, { t, local, c }) {   // doce canastas; al principio había una comida
    const p = desde(local, 0.1, 1.3), n = Math.floor(12 * p + 1e-6), q1 = desde(local, c[1] - 0.05, 0.35);
    if (q1 <= 0) {
      for (let i = 0; i < 12; i++) { const q = clamp(12 * p - i); if (q > 0) canastaPan(ctx, 201 + (i % 4) * 226, 700 + Math.floor(i / 4) * 262, 194 * back(q), t, 580 + i * 13, { panes: 5, peces: 0 }); }
      txt(ctx, `*${Math.max(1, n)}*`, 540, 215, 210, t, 700, { outline: 0.22, col: n >= 12 ? GOLD : INK }); txt(ctx, 'CANASTAS', 540, 365, 96, t, 701, { prog: desde(local, 0.2, 0.3), outline: 0.24 }); return;
    }
    piso(ctx, 1255, t, 570); brillo(ctx, 700, 960, 420, q1, GOLD);
    canastaPan(ctx, 215, 1250, 240, t, 571, { panes: 5, peces: 2 }); txt(ctx, 'ANTES', 215, 960, 76, t, 572, { prog: q1, maxW: 260, outline: 0.24 });
    let k = 0; for (const [m, row] of [[4, 0], [4, 1], [3, 2], [1, 3]]) for (let i = 0; i < m; i++) { const q = clamp(desde(local, c[1] + 0.1, 0.9) * 13 - k); k++; if (q > 0) canastaPan(ctx, 700 + (i - (m - 1) / 2) * 152, 1250 - row * 152 - (1 - easeOut(q)) * 60, 146, t, 580 + k * 13, { panes: 5, peces: 0 }); }
    txt(ctx, 'DESPUÉS', 700, 590, 90, t, 702, { prog: desde(local, c[1] + 0.9, 0.3), maxW: 420, outline: 0.24, col: GOLD }); txt(ctx, '¡SOBRÓ *MÁS!*', 540, 290, 150, t, 703, { prog: q1, outline: 0.24 });
  },

  libros(ctx, { t, local, c }) {   // los cuatro evangelios
    const p = desde(local, c[1] - 0.05, 0.4);
    ['MATEO', 'MARCOS', 'LUCAS', 'JUAN'].forEach((nm, i) => { const q = desde(local, 0.15 + i * 0.18, 0.3); if (q <= 0) return; const x = 300 + (i % 2) * 480, y = 755 + Math.floor(i / 2) * 395; if (p > 0) brillo(ctx, x, y - 180, 230, p, GOLD); libro(ctx, x, y + 40 * (1 - back(q)), 320, 330, nm, t, 710 + i * 20, { col: p > 0 ? GOLD : INK }); });
    if (p <= 0) txt(ctx, '¿EN CUÁNTOS?', 540, 240, 130, t, 800, { prog: desde(local, 0.1, 0.35), outline: 0.24 });
    else { txt(ctx, 'EN LOS *4*', 540, 175, 140, t, 801, { prog: p, outline: 0.24 }); txt(ctx, 'EVANGELIOS', 540, 305, 96, t, 802, { prog: desde(local, c[1] + 0.35, 0.3), outline: 0.24 }); }
  },

  cierre(ctx, { t, local, c }) {   // las cuentas tachadas; la canasta iluminada
    const p = desde(local, c[1] - 0.05, 0.4);
    if (p <= 0) {
      cuentas(ctx, 540, 800, 700, 640, t, 810, { rot: -0.03 }); tacha(ctx, 540, 800, 720, 560, t, 830, desde(local, 0.9, 0.45), { lw: 20 });
      txt(ctx, 'NO ALCANZA', 540, 280, 140, t, 831, { prog: desde(local, 0.15, 0.35), outline: 0.24 });
    } else {
      rayos(ctx, 540, t, 840, p, { y1: 1050, spread: 96 }); brillo(ctx, 540, 1040, 520, p, GOLD);
      piso(ctx, 1258, t, 842); jesus(ctx, 225, 1262, 660, t, 843, { dir: 1, brazos: 'mano', cara: 'feliz' });
      persona(ctx, 880, 1262, 430, t, 841, { tipo: 'nino', col: CHICO, brazos: 'mano', cara: 'feliz', dir: -1 }); canastaPan(ctx, 585, 1256, 400, t, 850, { panes: 5, peces: 2, luz: 1 }); destellos(ctx, 585, 1020, 240, t, 851, { a: p, n: 5 });
      txt(ctx, '~JESÚS~ EMPEZÓ', 540, 230, 120, t, 860, { prog: p, outline: 0.26 }); txt(ctx, 'CON LO QUE *HABÍA*', 540, 370, 104, t, 861, { prog: desde(local, c[1] + 0.6, 0.4), outline: 0.26 });
    }
  },
};

const FOCUS = { hook: [540, 900], texto: [540, 800], diez: [540, 800], fila: [540, 800], felipe: [540, 800], muchacho: [540, 800], gracias: [540, 800], sobran: [540, 800], libros: [540, 800], cierre: [540, 850] };
export const draw = hacerDraw(SCENES, FOCUS);
