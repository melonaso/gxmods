// Canal Biblia a Lápiz · Short (tipo 1, cantidades): «¿Cuánto valían las treinta monedas de Judas?»
// Mateo 26:15: «treinta piezas de plata» (no dice cuál moneda). La más probable, el siclo de Tiro (~14 g) = 4 denarios; un denario =
// un día de trabajo (Mateo 20:2). 30 × 4 = 120 días ≈ 4 meses. Éxodo 21:32: treinta siclos por el siervo muerto por un buey.
// Zacarías 11:12–13 (hacia 520–480 a. C.). Juan 12:1–6: María, seis días antes de la Pascua, unge los pies de Jesús con un perfume
// de 300 denarios y Judas se queja. Las monedas son de plata (gris claro); el rojo, solo para Jesús. No se muestra la muerte de Judas.
import { INK, RED, GOLD, BG, clamp, easeOut, easeIn, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, rollo, hatch, fillPoly, sol, uvas, cargar } from '../../biblia/lapiz.js';
import { persona, suelo } from '../../biblia/gente.js';
import { mirra } from '../../biblia/piezas.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { brillo, rayos, lampara } from '../biblia09-navidad/episode.js';
import { moneda, saco, casillas, balanza, tablas, PLATA, MADERA, PASTO, box } from '../../biblia/piezas2.js';

const NAMES = ['12-explicando', '15-busto-otro-angulo-sorpresa', '08-confundido-busto'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, JUDAS = '#b9b27a', MARIA = '#ff9ec7';
const piso = (ctx, y, t, seed) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4 }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
const judas = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: true, col: JUDAS, cara: 'serio', ...o });
// Mano que suelta las monedas (entra desde arriba a la derecha).
function mano(ctx, x, y, s, t, seed, col = JUDAS) {
  const T = (u, v) => [x + u * s, y + v * s];
  const br = [T(0.55, -1.5), T(0.2, -0.62), T(0.62, -0.42), T(1.15, -1.3)]; fillPoly(ctx, br); ln(ctx, [br[0], br[1]], t, seed, { w: 8, col, sk: 0.4 }); ln(ctx, [br[2], br[3]], t, seed + 1, { w: 8, col, sk: 0.4 }); hatch(ctx, br, t, seed + 2, { gap: 16, a: 0.3, col });
  const palma = [T(0.16, -0.62), T(-0.2, -0.36), T(-0.28, -0.08), T(0.06, 0.06), T(0.42, 0.0), T(0.66, -0.2), T(0.64, -0.42)]; fillPoly(ctx, palma); ln(ctx, palma, t, seed + 3, { w: 8, col, close: true, sk: 0.4 });
  [[-0.24, -0.12, 0.42, 2.72], [-0.1, -0.02, 0.5, 2.95], [0.08, 0.02, 0.5, 3.15], [0.27, 0.0, 0.44, 3.35]].forEach(([u, v, L, a], i) => {
    const [bx, by] = T(u, v), ex = bx + Math.sin(a) * L * s, ey = by - Math.cos(a) * L * s, w = s * 0.075, nx = Math.cos(a) * w, ny = Math.sin(a) * w;
    const f = [[bx - nx, by - ny], [ex - nx, ey - ny], ...ring(ex, ey, w, w, Math.PI + a, TAU + a, 8), [ex + nx, ey + ny], [bx + nx, by + ny]]; fillPoly(ctx, f); ln(ctx, f, t, seed + 5 + i, { w: 7, col });
  });
  const [px, py] = T(0.6, -0.24), th = [[px - 14, py - 24], [px + 0.16 * s, py + 0.1 * s], [px + 0.1 * s, py + 0.38 * s], [px - 0.02 * s, py + 0.36 * s], [px - 0.02 * s, py + 0.14 * s], [px - 0.12 * s, py + 0.06 * s]]; fillPoly(ctx, th); ln(ctx, th, t, seed + 12, { w: 7, col, sk: 0.4 });
}
// Pie con sandalia de Jesús (contorno rojo), de lado. s = largo.
function pie(ctx, x, footY, s, t, seed, dir = 1) {
  const P = (u, v) => [x + u * s * dir, footY - v * s], col = RED;
  const f = [P(-0.36, 1.1), P(-0.3, 0.5), P(-0.4, 0.24), P(-0.4, 0.06), P(0.45, 0.03), P(0.52, 0.1), P(0.46, 0.2), P(0.16, 0.34), P(0.02, 0.52), P(0.02, 1.1)];
  fillPoly(ctx, f); ln(ctx, f, t, seed, { w: 8, col, sk: 0.4 }); for (let i = 0; i < 3; i++) ln(ctx, [P(0.38 + i * 0.04, 0.05 + i * 0.01), P(0.36 + i * 0.045, 0.14 - i * 0.01)], t, seed + 1 + i, { w: 3.5, col });
  const suela = [P(-0.44, 0.05), P(0.55, 0.03), P(0.55, -0.03), P(-0.44, -0.03)]; fillPoly(ctx, suela); ln(ctx, suela, t, seed + 5, { w: 6, close: true, col });
  ln(ctx, [P(0.2, 0.33), P(0.34, 0.03)], t, seed + 6, { w: 9, col }); ln(ctx, [P(-0.3, 0.36), P(0.02, 0.44)], t, seed + 7, { w: 9, col });
}

const SCENES = {
  hook(ctx, { t, local }) {   // la mano suelta treinta monedas
    const L = local + 0.45;
    brillo(ctx, 540, 1000, 620, 0.5);
    for (let i = 0; i < 30; i++) {
      const f = i % 6, r = Math.floor(i / 6), x1 = 150 + f * 148 + (r % 2) * 38 + (hz(i) - 0.5) * 36, y1 = 1250 - r * 88 + (hz(i * 3) - 0.5) * 26;
      const q = clamp((L * 1.15 - i * 0.055) / 0.62 + 0.42), x = lerp(560, x1, Math.pow(q, 0.8)), y = lerp(620, y1, easeIn(q));
      moneda(ctx, x, y, 62, t, 10 + i * 5, { giro: q < 1 ? Math.cos(L * 9 + i) : 1 - 0.25 * hz(i * 7), a: q > 0 ? 1 : 0 });
    }
    mano(ctx, 540, 640 + 10 * Math.sin(t * 2), 250, t, 1);
    titulo(ctx, '¿CUÁNTO VALÍAN LAS', '*30 MONEDAS* DE JUDAS?', t, local);
  },

  texto(ctx, { t, local, c }) {
    const p2 = desde(local, c[1] - 0.05, 0.3);
    if (p2 <= 0) {
      const pg = () => hoja(ctx, 190, 330, 700, 820, t, 30, 1, { libro: 'MATEO', cap: 26, pag: 885, mark: 8, rows: 16, notas: ['Zac 11:12', 'Éx 21:32'] });
      const m = pg().mark;
      if (m) {
        const e = easeOut(local / 0.6), p = desde(local, 0.7, 0.6);
        lupa(ctx, m[0] - 80 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 31,
          () => { pg(); if (p > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 32, { col: RED, w: 5, prog: p }); });
      }
      cita(ctx, 'MATEO 26:15', t, local);
    } else {
      txt(ctx, '¿QUÉ *MONEDA* ERA?', 540, 240, 120, t, 33, { prog: p2, outline: 0.22 });
      pic(ctx, '08-confundido-busto', 540, 1290, 760, t, 34, { pop: local - c[1] });
      for (const [x, y, k] of [[170, 700, 0], [190, 1010, 1], [900, 1090, 2]]) moneda(ctx, x, y + 10 * Math.sin(t * 2 + k), 92, t, 35 + k * 7, { giro: Math.cos(t * 1.7 + k * 1.3), letra: '?' });
    }
  },

  moneda(ctx, { t, local }) {   // una moneda = cuatro días (cuatro soles)
    brillo(ctx, 540, 700, 480, 0.8);
    moneda(ctx, 540, 690, 270 * back(clamp(local / 0.35 + 0.1)), t, 50, { giro: 1 - 0.18 * Math.pow(Math.sin(t * 1.4), 2) });
    txt(ctx, '1 MONEDA', 540, 280, 130, t, 51, { prog: desde(local, 0.1, 0.3), outline: 0.22 });
    for (let i = 0; i < 4; i++) { const q = desde(local, 0.6 + i * 0.28, 0.25); if (q > 0) sol(ctx, 195 + i * 230, 1080, 58 * back(q), t, 52 + i * 5, { col: GOLD }); }
    txt(ctx, '= *4 DÍAS* DE TRABAJO', 540, 1222, 88, t, 75, { prog: desde(local, 0.8, 0.45), outline: 0.22 });
  },

  cuenta(ctx, { t, local }) {   // 30 × 4 = 120
    const p = desde(local, 0.25, 1.15), n = Math.round(120 * easeOut(p));
    txt(ctx, '30 × 4 =', 540, 190, 120, t, 80, { prog: desde(local, 0.02, 0.3), outline: 0.22 });
    txt(ctx, `*${n}* DÍAS`, 540, 340, 170, t, 81, { outline: 0.22, col: p >= 1 ? GOLD : INK });
    casillas(ctx, 115, 480, 850, 120, 12, t, 82, { p: 1, llenas: easeOut(p), num: false, gap: 7 });
  },

  meses(ctx, { t, local }) {   // un trabajador en la viña: cuatro meses
    sol(ctx, 540, 585, 46, t, 100, { col: GOLD }); piso(ctx, 1250, t, 101);
    for (const x of [150, 380, 720, 950]) { ln(ctx, [[x, 1250], [x + 6, 860]], t, 102 + x, { w: 9, col: MADERA }); ln(ctx, [[x - 90, 900], [x + 100, 905]], t, 103 + x, { w: 6, col: MADERA }); uvas(ctx, x - 30, 1000, 62, t, 104 + x, { col: '#c9a7ff' }); uvas(ctx, x + 55, 985, 52, t, 105 + x, { col: '#c9a7ff' }); }
    persona(ctx, 550, 1250, 520, t, 130, { tipo: 'hombre', col: '#b5e06b', cara: 'feliz', brazos: 'remar', canasta: false, dir: 1 });
    ['1', '2', '3', '4'].forEach((m, i) => { const q = desde(local, 0.12 + i * 0.16, 0.2); if (q <= 0) return; const x = 195 + i * 230; const b = box(x, 360, 190 * back(q), 150 * back(q)); fillPoly(ctx, b); ln(ctx, b, t, 140 + i, { w: 6, close: true, col: GOLD }); txt(ctx, `MES ${m}`, x, 362, 58, t, 145 + i, { prog: q }); });
    txt(ctx, '*4 MESES*', 540, 180, 140, t, 150, { prog: desde(local, 0.3, 0.3), outline: 0.22 });
  },

  tuya(ctx, { t, local }) {   // calculadora: su sueldo de un día × 120
    pic(ctx, '12-explicando', 270, 1290, 660, t, 160, { pop: local });
    const x = 755, y = 800, w = 440, h = 760, b = box(x, y, w, h); fillPoly(ctx, b); ln(ctx, b, t, 161, { w: 8, close: true, sk: 0.4, col: '#7fe0d0' });
    const s = box(x, y - 270, w - 70, 150); fillPoly(ctx, s, '#10201a'); ln(ctx, s, t, 162, { w: 5, close: true, col: '#7fe0d0' });
    const K = ['7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', 'C', '='], apr = [[0.55, 8], [0.95, 3], [1.25, 8], [1.45, 9], [1.65, 12], [2.1, 15]];
    K.forEach((k, i) => { const kx = x - 150 + (i % 4) * 100, ky = y - 120 + Math.floor(i / 4) * 125, on = apr.some(([a, j]) => j === i && local > a && local < a + 0.2); const q = box(kx, ky, 82, 100); fillPoly(ctx, q, on ? GOLD : BG, on ? 0.7 : 1); ln(ctx, q, t, 170 + i, { w: 4.5, close: true, col: i % 4 === 3 ? GOLD : '#7fe0d0' }); txt(ctx, k, kx, ky, 54, t, 190 + i); });
    txt(ctx, local > 2.1 ? '¿CUÁNTO?' : local > 1.65 ? 'TU DÍA × 120' : local > 1.45 ? 'TU DÍA × 12' : local > 1.25 ? 'TU DÍA × 1' : local > 0.95 ? 'TU DÍA ×' : 'TU DÍA', x, y - 270, 62, t, 210, { maxW: w - 100, col: '#b8f5d0' });
    txt(ctx, '*TU DÍA × 120*', 540, 230, 130, t, 211, { prog: desde(local, 0.35, 0.4), outline: 0.22 });
  },

  ley(ctx, { t, local }) {   // tablas de la ley y las treinta monedas
    rayos(ctx, 540, t, 220, 0.5, { y1: 700 }); tablas(ctx, 540, 900, 490, t, 221, { prog: clamp(local / 0.5) });
    for (let i = 0; i < 30; i++) { const q = desde(local, 0.9 + i * 0.03, 0.25); if (q <= 0) continue; moneda(ctx, 144 + (i % 10) * 88, 985 + Math.floor(i / 10) * 92 - (1 - easeOut(q)) * 160, 39, t, 240 + i * 3, { a: q }); }
    txt(ctx, 'ÉXODO 21:32', 540, 190, 84, t, 330, { prog: desde(local, 0.1, 0.35), outline: 0.24 });
    txt(ctx, '*30* POR UN ESCLAVO', 540, 310, 100, t, 331, { prog: desde(local, 1.3, 0.45), outline: 0.24 });
  },

  zacarias(ctx, { t, local, c }) {   // el profeta y su rollo, 500 años antes
    const p = desde(local, c[1] - 0.05, 0.35);
    piso(ctx, 1255, t, 340);
    persona(ctx, 255, 1255, 700, t, 341, { tipo: 'anciano', col: '#d9c9ff', barbaL: 1.6, cara: 'serio', brazos: 'senalar', dir: 1 });
    rollo(ctx, 715, 800, 400, 480, t, 350, clamp(local / 0.8), { lineas: p <= 0 });
    if (p > 0) { brillo(ctx, 715, 800, 360, p); txt(ctx, '30', 715, 735, 200, t, 351, { prog: p, maxW: 360 }); txt(ctx, 'PIEZAS DE PLATA', 715, 885, 46, t, 352, { prog: p, maxW: 330 }); }
    txt(ctx, '*500 AÑOS ANTES*', 540, 230, 120, t, 353, { prog: desde(local, 0.25, 0.4), outline: 0.22 });
    txt(ctx, 'ZACARÍAS 11:12', 540, 355, 70, t, 354, { prog: desde(local, 1.4, 0.4), outline: 0.22 });
  },

  fuerte(ctx, { t, local }) {
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * 0.12, r0 = 470 + 30 * Math.sin(t * 7 + i), r1 = 900; ln(ctx, [[540 + Math.cos(a) * r0, 830 + Math.sin(a) * r0], [540 + Math.cos(a) * r1, 830 + Math.sin(a) * r1]], t, 360 + i, { w: 6, alpha: 0.5 }); }
    pic(ctx, '15-busto-otro-angulo-sorpresa', 540, 1290, 880, t, 390, { pop: local });
    txt(ctx, 'LO MÁS *FUERTE*', 540, 240, 130, t, 391, { prog: desde(local, 0.15, 0.3), outline: 0.26 });
  },

  perfume(ctx, { t, local, c }) {   // María derrama el perfume sobre los pies de Jesús
    const p = desde(local, c[1] - 0.05, 0.3), n = desde(local, c[1] + 0.05, 1.1);
    brillo(ctx, 640, 1120, 460, 0.5 + 0.5 * p, GOLD); ln(ctx, [[-80, 1262], [1160, 1262]], t, 400, { w: 4 });
    pie(ctx, 630, 1250, 275, t, 401); pie(ctx, 815, 1254, 275, t, 420);
    persona(ctx, 210, 1262, 610, t, 440, { tipo: 'mujer', col: MARIA, cara: 'triste', dir: 1, brazos: 'mano' });
    const k = easeOut(desde(local, 0.45, 0.5)), jx = 440, jy = 860;
    ctx.save(); ctx.translate(jx, jy); ctx.rotate(1.95 * k); mirra(ctx, 0, 120, 220, t, 450); ctx.restore();
    if (k > 0.8) for (let i = 0; i < 16; i++) { const u = ((t * 1.5 + i / 16) % 1 + 1) % 1; ctx.save(); ctx.fillStyle = GOLD; ctx.globalAlpha *= 1 - u * 0.3; ctx.beginPath(); ctx.ellipse(jx + 165 + u * 40 + (hz(i) - 0.5) * 24, jy + 60 + u * u * 210, 7, 13, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (p <= 0) { txt(ctx, 'JUAN 12:3', 540, 210, 96, t, 460, { prog: desde(local, 0.3, 0.35), outline: 0.24 }); txt(ctx, 'EL *PERFUME* DE MARÍA', 540, 330, 84, t, 461, { prog: desde(local, 1.0, 0.45), outline: 0.24 }); }
    else { txt(ctx, `*${Math.round(300 * easeOut(n))}*`, 540, 260, 230, t, 462, { outline: 0.2, col: n >= 1 ? GOLD : INK }); txt(ctx, 'DÍAS DE TRABAJO', 540, 420, 90, t, 463, { prog: desde(local, c[1] + 0.3, 0.35), outline: 0.24 }); }
  },

  queja(ctx, { t, local }) {   // Judas con la bolsa (Juan 12:6)
    piso(ctx, 1255, t, 470);
    const r = judas(ctx, 470, 1255, 800, t, 471, { brazos: 'senalar', cara: 'grito', dir: -1 });
    if (r.manoAtras) saco(ctx, r.manoAtras[0] + 10, r.manoAtras[1] + 190 + 6 * Math.sin(t * 9), 190, t, 480, { label: '' });
    txt(ctx, '«¿POR QUÉ NO', 540, 180, 108, t, 490, { prog: desde(local, 0.35, 0.3), outline: 0.24 }); txt(ctx, 'SE *VENDIÓ?»*', 540, 305, 130, t, 491, { prog: desde(local, 0.7, 0.3), outline: 0.24 });
    txt(ctx, 'JUDAS', 830, 640, 84, t, 492, { prog: desde(local, 0.1, 0.25), outline: 0.24, col: JUDAS });
  },

  cierre(ctx, { t, local, c }) {   // la balanza: 300 contra 120
    const p = desde(local, c[1] + 0.05, 0.5), inc = p <= 0 ? -1.0 * easeOut(desde(local, 0.25, 0.7)) - 0.12 * Math.sin(local * 7) * Math.exp(-local * 1.6) : -1.0 + 0.55 * easeOut(p) - 0.25 * Math.sin((local - c[1]) * 8) * Math.exp(-(local - c[1]) * 2) - 0.35 * easeOut(desde(local, c[1] + 0.8, 0.6));
    const B = balanza(ctx, 540, 1262, 600, 740, t, 500, inc);
    brillo(ctx, B.izq[0], B.izq[1] - 90, 260, 1, GOLD); mirra(ctx, B.izq[0], B.izq[1] + 6, 190, t, 510);
    txt(ctx, '*300*', B.izq[0], B.izq[1] + 135, 110, t, 511, { prog: desde(local, 0.8, 0.3), outline: 0.24, col: GOLD });
    if (p > 0) { [[-62, 0], [0, 0], [62, 0], [-31, -46], [31, -46], [0, -92]].forEach(([dx, dy], i) => moneda(ctx, B.der[0] + dx, B.der[1] - 22 + dy - (1 - easeOut(clamp(p * 1.6 - i * 0.1))) * 240, 34, t, 520 + i * 5, { a: clamp(p * 1.6 - i * 0.1) })); txt(ctx, '*120*', B.der[0], B.der[1] + 135, 110, t, 550, { prog: desde(local, c[1] + 0.9, 0.3), outline: 0.24, col: PLATA }); }
    if (local < c[1]) { txt(ctx, 'MARÍA', 540, 170, 96, t, 551, { prog: desde(local, 0.05, 0.3), outline: 0.24, col: MARIA }); txt(ctx, 'LE *DIO* 300', 540, 295, 130, t, 552, { prog: desde(local, 0.8, 0.35), outline: 0.24 }); }
    else { txt(ctx, 'JUDAS', 540, 170, 96, t, 553, { prog: desde(local, c[1], 0.3), outline: 0.24, col: JUDAS }); txt(ctx, 'LO *VENDIÓ* POR 120', 540, 295, 120, t, 554, { prog: desde(local, c[1] + 0.35, 0.35), outline: 0.24 }); }
  },
};

const FOCUS = { hook: [540, 900], texto: [540, 800], moneda: [540, 750], cuenta: [540, 700], meses: [540, 800], tuya: [540, 800], ley: [540, 750], zacarias: [540, 800],
  fuerte: [540, 800], perfume: [540, 850], queja: [540, 800], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
