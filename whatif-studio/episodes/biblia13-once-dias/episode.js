// Canal Biblia a Lápiz · Short (tipo 1, cantidades): «¿Cuarenta años para un viaje de once días?»
// Deuteronomio 1:2: once jornadas de Horeb a Cades-barnea. Números 10:11: salieron el año 2, mes 2, día 20; los doce volvieron a
// Cades a los 40 días (13:25–26) con el racimo «en un palo entre dos» (13:23). Diez hablaron de gigantes (13:31–33); Josué y Caleb
// dijeron que sí (14:6–9). 14:34: «conforme al número de los cuarenta días… un año por cada día». Dt 29:5 y Neh 9:21: ni el vestido
// ni el calzado se envejecieron. Mapa con coordenadas reales (Horeb en su lugar tradicional, Jebel Musa).
import { INK, RED, GOLD, clamp, easeOut, back, hz, lerp, ln, ring, pic, txt as txt0, hatch, fillPoly, sol, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros, pajaros } from '../../biblia/gente.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { goliat } from '../biblia10-david/episode.js';
import { rayos, brillo } from '../biblia09-navidad/episode.js';
import { letrero, monito, nubeGuia, dunas, mapaSinai, PS, HOREB, CADES, racimo, casillas, sandalia, destellos, columnaFuego, PASTO, TRIGO, MADERA } from '../../biblia/piezas2.js';

const NAMES = ['03-manos-en-la-cabeza'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, MOISES = '#e8d5a8', CALEB = '#b5e06b', JOSUE = '#7fe0d0';
const piso = (ctx, y, t, seed, col = TRIGO) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4, col }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
// Gente que camina en círculo alrededor de (cx, cy). Devuelve las figuras de atrás y las de adelante para meter algo en medio.
function ronda(ctx, cx, cy, rx, ry, n, h, t, seed, frente, v = 0.32) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + t * v + (hz(seed + i) - 0.5) * 0.12, y = Math.sin(a); if ((y > 0) !== frente) continue;
    const k = 0.72 + 0.28 * (y + 1) / 2;
    monito(ctx, cx + Math.cos(a) * rx, cy + y * ry, h * k * (0.86 + 0.24 * hz(seed + i * 3)), t, seed + i, { paso: 1.8, mujer: i % 3 === 1 });
  }
}
// Tierra buena: montes verdes con sembrados y sol.
function tierra(ctx, t, seed, { y = 560, a = 1, conSol = false } = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  if (conSol) sol(ctx, 905, y - 95, 56, t, seed, { col: GOLD });
  for (let k = 0; k < 3; k++) {
    const yy = y + k * 95, p = []; for (let i = 0; i <= 16; i++) { const x = -90 + i * 80; p.push([x, yy - 60 * Math.sin(x * 0.0062 + k * 1.9 + seed) - 18 * Math.sin(x * 0.017 + k)]); }
    const poly = [...p, [1200, yy + 200], [-90, yy + 200]]; fillPoly(ctx, poly); ln(ctx, p, t, seed + 5 + k, { w: 5, col: PASTO, sk: 0.4 }); hatch(ctx, poly, t, seed + 9 + k, { gap: 22, a: 0.22, col: PASTO, ang: k % 2 ? 0.5 : -0.5 });
    for (let i = 0; i < 6; i++) { const x = 40 + i * 190 + hz(seed + i + k * 9) * 90, yb = yy + 20 + hz(i + k) * 40, s = 26 + k * 8; const c = ring(x, yb - s * 1.3, s, s * 1.05, 0, TAU, 10); ln(ctx, [[x, yb], [x, yb - s * 0.6]], t, seed + 20 + i + k * 9, { w: 5, col: MADERA }); fillPoly(ctx, c); ln(ctx, c, t, seed + 40 + i + k * 9, { w: 4, col: PASTO, close: true }); }
  }
  ctx.restore();
}
const moises = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'anciano', col: MOISES, baston: true, barbaL: 1.8, ...o });

const SCENES = {
  hook(ctx, { t, local }) {   // dan vueltas alrededor del letrero
    dunas(ctx, 640, t, 1, { bottom: 1290, n: 3 });
    ronda(ctx, 540, 1010, 420, 150, 18, 250, t, 10, false);
    letrero(ctx, 540, 1080, 620, 230, 380, ['TIERRA PROMETIDA', '*11 DÍAS* →'], t, 40, { sizes: [66, 104] });
    ronda(ctx, 540, 1080, 440, 150, 18, 260, t, 10, true);
    titulo(ctx, '¿*40 AÑOS* PARA UN', 'VIAJE DE *11 DÍAS?*', t, local);
  },

  mapa(ctx, { t, local, c }) {   // once pasos del Horeb a Cades-barnea
    ctx.save(); ctx.translate(0, -15); mapaSinai(ctx, t, 50, clamp((local + 0.1) / 0.9));
    const A = PS(HOREB), B = PS(CADES), q = desde(local, 0.8, 0.3), n = clamp((local - c[1] - 0.2) / 2.0) * 11;
    const mt = [[A[0] - 95, A[1] + 20], [A[0] - 30, A[1] - 105], [A[0], A[1] - 70], [A[0] + 30, A[1] - 125], [A[0] + 100, A[1] + 20]];
    if (q > 0) { fillPoly(ctx, mt); ln(ctx, mt, t, 60, { w: 6, col: TRIGO, prog: q }); hatch(ctx, mt, t, 61, { gap: 12, a: 0.35 * q, col: TRIGO }); txt(ctx, 'HOREB', A[0] - 205, A[1] - 118, 58, t, 62, { prog: q, outline: 0.3 }); }
    // once jornadas, como casillas de un juego de mesa
    const paso = (i) => { const u = i / 11; return [lerp(A[0] + 20, B[0], u) + Math.sin(u * Math.PI) * 30 + (i < 11 ? (i % 2 ? 62 : -62) : 0), lerp(A[1] - 125, B[1] + 6, u)]; };
    for (let i = 1; i <= 11; i++) {
      const a = clamp(n - i + 1); if (a <= 0) continue;
      const [x, y] = paso(i); if (i > 1) { const [x0, y0] = paso(i - 1); ln(ctx, [[x0, y0], [x, y]], t, 130 + i, { w: 4, col: GOLD, prog: a, alpha: 0.7 }); }
    }
    for (let i = 1; i <= 11; i++) {
      const a = clamp(n - i + 1); if (a <= 0) continue;
      const [x, y] = paso(i), d = ring(x, y, 34 * back(a), 34 * back(a), 0, TAU, 16);
      fillPoly(ctx, d); ln(ctx, d, t, 70 + i, { w: 5, col: GOLD, close: true }); txt(ctx, String(i), x, y, 42, t, 90 + i, { prog: a, weight: 700 });
    }
    const p = desde(local, c[1] + 0.9, 0.35);
    if (p > 0) { brillo(ctx, B[0], B[1] - 30, 200, p, GOLD); txt(ctx, 'CADES-BARNEA', B[0] - 40, B[1] - 75, 60, t, 110, { prog: p, outline: 0.3 }); }
    ctx.restore();
    if (local < c[1]) cita(ctx, 'DEUTERONOMIO 1:2', t, local, { y: 190, size: 80 });
    else txt(ctx, '*11 DÍAS*', 540, 200, 150, t, 111, { prog: desde(local, c[1] + 2.2, 0.35), outline: 0.24 });
  },

  perdidos(ctx, { t, local }) {
    dunas(ctx, 980, t, 120, { bottom: 1300, n: 2 });
    pic(ctx, '03-manos-en-la-cabeza', 540, 1270, 860, t, 121, { pop: local });
    txt(ctx, '¿SE *PERDIERON?*', 540, 250, 130, t, 122, { prog: desde(local, 0.03, 0.25), outline: 0.24 });
    for (const [x, y, s] of [[170, 620, 170], [900, 560, 200], [890, 960, 140]]) txt(ctx, ' ? ', x, y + 10 * Math.sin(t * 3 + x), s, t, 123 + x, { outline: 0.2 });
  },

  nube(ctx, { t, local }) {   // la columna de nube va adelante; el pueblo la sigue
    dunas(ctx, 900, t, 130, { bottom: 1300, n: 2 });
    nubeGuia(ctx, 800 + 20 * Math.sin(t * 0.7), 1130, 330, 830, t, 131, { a: 0.4 + 0.6 * clamp(local / 0.4) });
    for (let i = 0; i < 12; i++) monito(ctx, -60 + i * 58 + 90 * clamp(local / 2), 1190 + (i % 3) * 34, 215 + (i % 3) * 20, t, 150 + i, { paso: 1.7, mujer: i % 3 === 1 });
    moises(ctx, 560 + 60 * clamp(local / 2), 1255, 430, t, 170, { paso: 1.2, cara: 'feliz', dir: 1 });
    txt(ctx, 'DIOS LOS *GUIABA*', 540, 210, 110, t, 171, { prog: desde(local, 0.35, 0.4), outline: 0.24 });
  },

  entrada(ctx, { t, local }) {   // segundo año: la frontera, con montes verdes
    tierra(ctx, t, 180, { y: 590, conSol: true }); pajaros(ctx, 330, 420, 4, t, 181, { s: 1, vx: 0 });
    dunas(ctx, 950, t, 190, { bottom: 1300, n: 1 });
    for (let i = 0; i < 9; i++) monito(ctx, 70 + i * 80, 1130 + (i % 2) * 30, 200, t, 200 + i, { mujer: i % 3 === 1, arriba: i % 2 === 0 });
    moises(ctx, 800, 1250, 460, t, 220, { cara: 'feliz', dir: 1, brazos: 'senalar', baston: false });
    txt(ctx, '*AÑO 2*', 540, 215, 160, t, 221, { prog: desde(local, 0.2, 0.3), outline: 0.22 });
    txt(ctx, 'YA EN LA ENTRADA', 470, 345, 76, t, 222, { prog: desde(local, 0.75, 0.4), outline: 0.24 });
  },

  espias(ctx, { t, local }) {   // los doce se van alejando; cuenta de días hasta 40
    tierra(ctx, t, 230, { y: 620, conSol: true }); dunas(ctx, 990, t, 231, { bottom: 1300, n: 1 });
    const u = clamp(local / 2.6);
    for (let i = 11; i >= 0; i--) {
      const q = u * 0.55 + (11 - i) * 0.035, x = 90 + (i % 6) * 165 + (i > 5 ? 80 : 0) - (((i % 6) * 165 - 410) * q * 0.55), y = lerp(i > 5 ? 1255 : 1170, 960, q), h = lerp(300, 150, q);
      persona(ctx, x + 30, y, h, t, 240 + i * 7, { tipo: 'hombre', paso: 1.7, dir: i % 2 ? 1 : -1, fase: i, baston: i % 3 === 0 });
    }
    const p = desde(local, 1.35, 1.3);
    if (p > 0) txt(ctx, `DÍA *${Math.max(1, Math.round(40 * p))}*`, 540, 340, 130, t, 330, { outline: 0.22 });
    txt(ctx, '12 HOMBRES', 540, 205, 110, t, 331, { prog: desde(local, 0.35, 0.3), outline: 0.22 });
  },

  uvas(ctx, { t, local, c }) {   // el racimo colgado de un palo
    piso(ctx, 1250, t, 340); const p = desde(local, c[1], 0.4), k = clamp(local / (c[1] + 0.2));
    cerros(ctx, 760, t, 341, { x1: 1160, amp: 90, picos: 3, alpha: 0.4 });
    brillo(ctx, 540, 800, 420, 0.5 + 0.5 * p, GOLD);
    racimo(ctx, 460 + 80 * k, 1250, 680, 300, t, 350, { r: 195, paso: 1.2 });
    if (p <= 0) txt(ctx, 'NÚMEROS 13:23', 540, 230, 84, t, 380, { prog: desde(local, 0.2, 0.3), outline: 0.24 });
    else txt(ctx, '¡*ENTRE DOS!*', 540, 240, 160, t, 381, { prog: p, outline: 0.22 });
  },

  miedo(ctx, { t, local }) {   // diez se asustan: sombras de gigantes
    const p = desde(local, 0.75, 0.5);
    ctx.save(); ctx.globalAlpha *= 0.42 * p; for (const [x, h, sd] of [[230, 900, 400], [560, 980, 450], [880, 900, 500]]) goliat(ctx, x, 1150, h * (0.9 + 0.1 * easeOut(p)), t, sd, { shadow: false, lance: false, face: 'enojado' }); ctx.restore();
    piso(ctx, 1255, t, 390);
    for (let i = 0; i < 10; i++) { const x = 122 + i * 93, y = 1200 + (i % 2) * 55, j = p > 0 ? 4 * Math.sin(t * 34 + i * 2) : 0; persona(ctx, x + j, y, 330, t, 410 + i * 7, { tipo: 'hombre', cara: 'miedo', brazos: ['cabeza', 'arriba', 'senalar'][i % 3], dir: i < 5 ? 1 : -1 }); }
    txt(ctx, '«VIMOS *GIGANTES»*', 540, 200, 106, t, 480, { prog: desde(local, 0.85, 0.35), outline: 0.26 });
    txt(ctx, '10 DE 12', 540, 310, 80, t, 481, { prog: desde(local, 0.15, 0.3), outline: 0.26 });
  },

  caleb(ctx, { t, local, c }) {
    const p = desde(local, c[1], 0.4);
    if (p <= 0) {
      tierra(ctx, t, 490, { y: 620, a: 0.55 }); rayos(ctx, 540, t, 491, 0.7, { y1: 900 }); piso(ctx, 1250, t, 492, PASTO);
      persona(ctx, 320, 1250, 640, t, 493, { tipo: 'hombre', barba: true, col: CALEB, brazos: 'arriba', cara: 'feliz', dir: 1 });
      persona(ctx, 760, 1250, 660, t, 494, { tipo: 'hombre', barba: true, col: JOSUE, brazos: 'arriba', cara: 'feliz', dir: -1 });
      txt(ctx, 'CALEB', 320, 500, 76, t, 495, { prog: desde(local, 0.2, 0.25), outline: 0.26 }); txt(ctx, 'JOSUÉ', 760, 485, 76, t, 496, { prog: desde(local, 0.6, 0.25), outline: 0.26 });
      txt(ctx, '¡*SÍ PODEMOS!*', 540, 240, 140, t, 497, { prog: desde(local, 1.0, 0.3), outline: 0.24 });
    } else {   // el pueblo les da la espalda y se va
      dunas(ctx, 760, t, 500, { bottom: 1300, n: 3, alpha: 0.5 });
      persona(ctx, 850, 1000, 330, t, 501, { tipo: 'hombre', barba: true, col: CALEB, cara: 'triste', dir: -1 }); persona(ctx, 960, 1010, 340, t, 502, { tipo: 'hombre', barba: true, col: JOSUE, cara: 'triste', dir: -1 });
      const q = local - c[1];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) monito(ctx, 640 - i * 125 - q * 130 + (r % 2) * 60, 1090 + r * 80, 260 + r * 28, t, 510 + r * 10 + i, { paso: 1.9, mujer: (i + r) % 3 === 1 });
      txt(ctx, 'LE CREYÓ', 540, 220, 110, t, 550, { prog: p, outline: 0.24 }); txt(ctx, '*AL MIEDO*', 540, 350, 150, t, 551, { prog: desde(local, c[1] + 0.35, 0.3), outline: 0.24 });
    }
  },

  cuenta(ctx, { t, local, c }) {   // cada día se vuelve un año: 40 casillas
    const p = desde(local, c[1] + 0.15, 1.0);
    casillas(ctx, 110, 470, 860, 40, 8, t, 560, { p: clamp((local + 0.1) / 0.9), llenas: p, gap: 10 });
    txt(ctx, 'NÚMEROS 14:34', 540, 1075, 60, t, 620, { prog: desde(local, 0.3, 0.3), weight: 700, outline: 0.22 });
    if (p <= 0) txt(ctx, '1 DÍA = *1 AÑO*', 540, 270, 130, t, 621, { prog: desde(local, 1.0, 0.4), outline: 0.22 });
    else { txt(ctx, '40 DÍAS…', 540, 180, 100, t, 622, { prog: desde(local, c[1], 0.3), outline: 0.22 }); txt(ctx, `*${Math.max(1, Math.round(40 * p))} AÑOS*`, 540, 325, 160, t, 623, { outline: 0.22, col: GOLD }); }
  },

  ropa(ctx, { t, local, c }) {
    const p = desde(local, c[1], 0.35);
    if (p <= 0) {   // de noche los alumbra la columna de fuego (Éx 13:21)
      dunas(ctx, 960, t, 630, { bottom: 1300, n: 2 }); brillo(ctx, 540, 720, 620, 0.9, GOLD);
      columnaFuego(ctx, 540, 1110, 95, 760, t, 640);
      for (let i = 0; i < 10; i++) { const x = i < 5 ? 80 + i * 72 : 700 + (i - 5) * 78; monito(ctx, x, 1180 + (i % 2) * 50, 225, t, 660 + i, { mujer: i % 3 === 1, sentado: i % 2 === 0 }); }
      txt(ctx, 'NO LOS *DEJÓ*', 540, 210, 130, t, 680, { prog: desde(local, 0.45, 0.4), outline: 0.24 });
    } else {   // túnica y sandalias como nuevas junto al contador de años
      const n = desde(local, c[1] + 0.2, 1.9);
      brillo(ctx, 540, 820, 560, 0.8, GOLD); piso(ctx, 1235, t, 681);
      const tun = [[250, 560], [150, 660], [205, 740], [250, 705], [225, 1130], [555, 1130], [530, 705], [575, 740], [630, 660], [530, 560], [440, 560], [390, 610], [340, 560]];
      fillPoly(ctx, tun); ln(ctx, tun, t, 682, { w: 7, close: true, col: '#7fe0d0', sk: 0.4 }); hatch(ctx, [[430, 600], [530, 705], [555, 1130], [440, 1130]], t, 683, { gap: 14, a: 0.35, col: '#7fe0d0' });
      ln(ctx, [[238, 880], [542, 884]], t, 684, { w: 10, col: '#7fe0d0' }); for (const x of [300, 390, 470]) ln(ctx, [[x, 900], [x - 6, 1115]], t, 685 + x, { w: 3, col: '#7fe0d0', alpha: 0.6 });
      sandalia(ctx, 800, 990, 330, t, 690, { dir: 1 }); sandalia(ctx, 770, 1190, 330, t, 700, { dir: 1 });
      txt(ctx, `AÑO *${Math.max(1, Math.round(40 * n))}*`, 540, 230, 150, t, 710, { outline: 0.22 });
      txt(ctx, 'NI LA ROPA NI LOS ZAPATOS', 540, 385, 66, t, 711, { prog: desde(local, c[1] + 0.6, 0.5), outline: 0.24 });
      destellos(ctx, 390, 840, 290, t, 712, { a: clamp(n * 2), n: 5 }); destellos(ctx, 800, 1050, 230, t, 713, { a: clamp(n * 2), n: 4 });
    }
  },

  cierre(ctx, { t, local, c }) {   // el camino abierto hasta la tierra; faltaba confiar
    tierra(ctx, t, 720, { y: 540 });
    const cam = [[430, 790], [620, 790], [980, 1290], [120, 1290]]; fillPoly(ctx, cam, '#16130c'); ln(ctx, [cam[0], cam[3]], t, 740, { w: 6, col: TRIGO }); ln(ctx, [cam[1], cam[2]], t, 741, { w: 6, col: TRIGO });
    for (let i = 0; i < 6; i++) { const u = ((i / 6 + t * 0.16) % 1 + 1) % 1, y = lerp(800, 1290, u * u); ln(ctx, [[lerp(525, 545, u), y], [lerp(525, 548, u), y + 14 + 40 * u]], t, 742 + i, { w: 3 + 6 * u, col: TRIGO, alpha: 0.8 }); }
    const p = desde(local, c[1] - 0.05, 0.4);
    persona(ctx, 300, 1255, 420, t, 750, { tipo: 'hombre', barba: true, dir: 1, cara: p > 0 ? 'feliz' : 'miedo' }); persona(ctx, 800, 1255, 400, t, 751, { tipo: 'mujer', dir: -1, cara: p > 0 ? 'feliz' : 'miedo' }); persona(ctx, 545, 1235, 250, t, 752, { tipo: 'nino', cara: 'feliz', brazos: 'arriba' });
    if (p > 0) rayos(ctx, 540, t, 760, p, { y1: 900 });
    if (p <= 0) txt(ctx, 'HABÍA CAMINO', 540, 240, 130, t, 761, { prog: desde(local, 0.3, 0.3), outline: 0.24 });
    else { txt(ctx, 'FALTABA', 540, 180, 100, t, 762, { prog: p, outline: 0.24 }); txt(ctx, '*CONFIAR*', 540, 325, 190, t, 763, { prog: desde(local, c[1] + 0.15, 0.3), outline: 0.22 }); }
  },
};

const FOCUS = { hook: [540, 900], mapa: [540, 750], perdidos: [540, 800], nube: [540, 800], entrada: [540, 800], espias: [540, 800], uvas: [540, 850], miedo: [540, 850],
  caleb: [540, 850], cuenta: [540, 700], ropa: [540, 800], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
