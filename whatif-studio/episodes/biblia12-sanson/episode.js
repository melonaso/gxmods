// Canal Biblia a Lápiz · Short (tipo 3, mitos): «¿Quién le cortó el pelo a Sansón?»
// Jueces 16:19 (RVR60): Dalila lo hizo dormir sobre sus rodillas y llamó a un hombre, quien le rapó las siete guedejas (en hebreo el
// verbo va en femenino: «ella rapó» = lo mandó rapar). 16:5: cada jefe ofreció 1,100 siclos de plata; los jefes eran cinco (3:3):
// 5,500 siclos × 11.4 g ≈ 62.7 kg. 16:20: «no sabía que Jehová ya se había apartado de él». 16:22: el pelo volvió a crecer. 16:28: oró.
// No se dibuja lo que pasó con sus ojos (siempre cerrados o de espaldas) ni la muerte de los filisteos.
import { INK, RED, GOLD, clamp, easeOut, easeIn, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros } from '../../biblia/gente.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { FIL } from '../biblia10-david/episode.js';
import { rayos, brillo, estrellas, luna, columna } from '../biblia09-navidad/episode.js';
import { caraSanson, sanson, trenza, tijeras, navaja, puertas, montonPlata, saco, balanza, rejas, destellos, tacha, SANSON, DALILA, PLATA } from '../../biblia/piezas2.js';

const NAMES = ['01-neutral'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2;
const piso = (ctx, y, t, seed) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4 }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
const dalila = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'mujer', col: DALILA, ...o });
// Jefe filisteo: tocado de plumas y túnica de bronce.
function jefe(ctx, x, foot, h, t, seed, o = {}) {
  const r = persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: true, col: FIL, cara: 'serio', ...o }); if (!r.cabeza) return r;
  const [hx, hy] = r.cabeza, R = h * 0.082; ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  for (let i = -4; i <= 4; i++) ln(ctx, [[hx + i * R * 0.24, hy + R * 0.3], [hx + i * R * 0.32, hy - R * 0.95 + Math.abs(i) * R * 0.08]], t, seed + 81 + i, { w: Math.max(3, h * 0.009), col: FIL });
  ln(ctx, [[hx - R * 1.02, hy + R * 0.4], [hx + R * 1.02, hy + R * 0.4]], t, seed + 80, { w: Math.max(5, h * 0.016), col: GOLD }); ctx.restore();
  return r;
}
// Mano grande (de alguien que no se ve) que sostiene algo, entra desde la orilla derecha.
function manoSombra(ctx, x, y, s, t, seed) {
  const col = '#8d8d95', a = [[x + 0.1 * s, y - 0.2 * s], [x + 1.6 * s, y - 0.42 * s], [x + 1.6 * s, y + 0.34 * s], [x + 0.12 * s, y + 0.2 * s]];
  fillPoly(ctx, a); ln(ctx, [a[0], a[1]], t, seed, { w: 7, col, sk: 0.4 }); ln(ctx, [a[2], a[3]], t, seed + 1, { w: 7, col, sk: 0.4 }); hatch(ctx, a, t, seed + 2, { gap: 14, a: 0.3, col });
  for (let i = 0; i < 4; i++) { const f = ring(x + (0.02 + 0.02 * i) * s, y + (-0.2 + i * 0.13) * s, 0.2 * s, 0.075 * s, 0, TAU, 14); fillPoly(ctx, f); ln(ctx, f, t, seed + 3 + i, { w: 6, col }); }
}
// Escena base: Dalila sentada con la cabeza de Sansón dormido en las rodillas. Devuelve la mano libre.
function rodillas(ctx, x, y, h, t, seed, { corte = 0, sena = 0 } = {}) {
  const r = dalila(ctx, x, y + h * 0.06, h, t, seed, { cara: 'serio', brazos: sena > 0 ? 'senalar' : 'normal', dir: 1 });
  // regazo (rodillas dobladas) que tapa la parte de abajo de la túnica
  const lap = [[x - h * 0.2, y - h * 0.4], [x + h * 0.2, y - h * 0.42], [x + h * 0.36, y - h * 0.3], [x + h * 0.38, y + h * 0.06], [x - h * 0.36, y + h * 0.06], [x - h * 0.34, y - h * 0.26]];
  fillPoly(ctx, lap); ln(ctx, lap, t, seed + 90, { w: 6, col: DALILA, sk: 0.4 }); hatch(ctx, lap, t, seed + 91, { gap: 15, a: 0.25, col: DALILA });
  // cuerpo de Sansón acostado hacia la izquierda
  const b = [[x - h * 0.12, y - h * 0.14], [x - h * 0.3, y - h * 0.25], [x - h * 0.62, y - h * 0.22], [x - h * 1.1, y - h * 0.12], [x - h * 1.1, y + h * 0.05], [x - h * 0.12, y + h * 0.05]];
  fillPoly(ctx, b); ln(ctx, b, t, seed + 92, { w: 6, col: SANSON, sk: 0.4 }); hatch(ctx, b, t, seed + 93, { gap: 14, a: 0.3, col: SANSON });
  caraSanson(ctx, x + h * 0.02, y - h * 0.3, h * 0.145, t, seed + 100, { rot: 0.95, corte, L: 1.75 });
  return r;
}

const SCENES = {
  hook(ctx, { t, local }) {
    caraSanson(ctx, 500, 890, 205, t, 1, { rot: 0, L: 1.12 });
    const u = easeOut(clamp((local + 0.45) / 2.2)), ab = 0.5 + 0.5 * Math.sin(t * 5);
    const x = 950 - 120 * u, y = 560 + 20 * Math.sin(t * 1.6), an = Math.PI * 1.02;
    tijeras(ctx, x, y, 270, an, 0.35 + 0.65 * ab, t, 700); 
    txt(ctx, 'Z', 800 + 14 * Math.sin(t), 1010, 90, t, 720, { col: SANSON, weight: 900, outline: 0.2 }); txt(ctx, 'z', 880 + 10 * Math.sin(t + 1), 940, 70, t, 721, { col: SANSON, outline: 0.2 });
    titulo(ctx, '¿QUIÉN LE CORTÓ', 'EL PELO A *SANSÓN?*', t, local);
  },

  dalila(ctx, { t, local }) {   // Dalila bajo un reflector
    const k = desde(local, 0.1, 0.3), g = [[470, -40], [610, -40], [870, 1260], [210, 1260]];
    ctx.save(); ctx.globalAlpha *= 0.13 * k; ctx.fillStyle = INK; ctx.beginPath(); g.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); ctx.restore();
    ln(ctx, [g[0], g[3]], t, 20, { w: 3, alpha: 0.6 * k }); ln(ctx, [g[1], g[2]], t, 21, { w: 3, alpha: 0.6 * k });
    const f = ring(540, 1255, 340, 46, 0, TAU, 30); ln(ctx, f, t, 22, { w: 4, alpha: k });
    dalila(ctx, 540, 1255, 820, t, 23, { cara: 'miedo', brazos: 'normal', dir: 1 });
    txt(ctx, '*DALILA*', 540, 240, 150, t, 24, { prog: desde(local, 0.75, 0.3), outline: 0.22 });
    for (const [x, d] of [[200, 0.95], [880, 1.1]]) txt(ctx, ' ? ', x, 640, 230, t, 25 + x, { prog: desde(local, d, 0.25), outline: 0.18 });
  },

  texto(ctx, { t, local }) {
    const pg = () => hoja(ctx, 190, 330, 700, 820, t, 30, 1, { libro: 'JUECES', cap: 16, pag: 241, mark: 11, rows: 16, notas: ['Jue 13:5', 'Jue 16:5'] });
    const m = pg().mark;
    if (m) {
      const e = easeOut(local / 0.6), p = desde(local, 0.6, 0.6);
      lupa(ctx, m[0] - 80 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 31,
        () => { pg(); if (p > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 32, { col: RED, w: 5, prog: p }); });
    }
    cita(ctx, 'JUECES 16:19', t, local);
  },

  trenzas(ctx, { t, local, c }) {   // dormido en sus rodillas; ella hace una seña y entra el hombre con la navaja
    piso(ctx, 1255, t, 40);
    const p = desde(local, c[1], 0.5), n = clamp((local - c[1] - 1.0) / 1.45) * 7;
    rodillas(ctx, 470, 1235, 660, t, 41, { corte: Math.floor(n), sena: p });
    const hx = 1250 - 330 * easeOut(p);
    if (p > 0) {
      const r = persona(ctx, hx, 1255, 640, t, 200, { tipo: 'hombre', barba: true, col: '#7fe0d0', cara: 'serio', dir: -1, brazos: 'senalar', paso: p < 1 ? 2 : 0 });
      if (r.manoAdelante) navaja(ctx, r.manoAdelante[0] - 20, r.manoAdelante[1] - 6 + 8 * Math.sin(t * 16) * clamp(n), 130, Math.PI + 0.25, t, 210);
      for (let i = 0; i < Math.floor(n + 0.999); i++) {   // cada trenza cae
        const q = clamp(n - i), x = 700 - i * 78, y = lerp(860, 1232 - (i % 2) * 16, easeIn(clamp(q * 1.3)));
        trenza(ctx, x - 60, y, 135, lerp(0.7, 0.04, q) + (i % 2) * 0.08, t, 220 + i * 90, { w: 34 });
      }
      txt(ctx, `*${Math.min(7, Math.floor(n))}* DE 7`, 540, 330, 130, t, 230, { prog: desde(local, c[1] + 0.8, 0.3), outline: 0.22 });
    }
    txt(ctx, p > 0.4 ? 'UN HOMBRE' : 'SE DURMIÓ…', 540, 205, 96, t, p > 0.4 ? 231 : 232, { prog: p > 0.4 ? desde(local, c[1] + 0.2, 0.3) : desde(local, 0.2, 0.3), outline: 0.22 });
  },

  trato(ctx, { t, local, c }) {   // el trato con los jefes
    piso(ctx, 1255, t, 240);
    const a = jefe(ctx, 780, 1255, 780, t, 241, { dir: -1, brazos: 'mano' }), b = dalila(ctx, 300, 1255, 720, t, 260, { dir: 1, brazos: 'mano', cara: 'feliz' });
    if (a.manoAdelante && b.manoAdelante) saco(ctx, (a.manoAdelante[0] + b.manoAdelante[0]) / 2, (a.manoAdelante[1] + b.manoAdelante[1]) / 2 + 95, 170 + 8 * Math.sin(t * 5), t, 270, { label: '' });
    const p = desde(local, c[1], 0.25);
    if (p <= 0) txt(ctx, 'EL *TRATO*', 540, 250, 130, t, 271, { prog: desde(local, 0.15, 0.3), outline: 0.22 });
    else { brillo(ctx, 540, 860, 300, p, GOLD); txt(ctx, '¿*CUÁNTO?*', 540, 260, 170, t, 272, { prog: p, outline: 0.22 }); }
  },

  plata(ctx, { t, local, c }) {   // 1,100 piezas; luego cinco jefes con sus bolsas
    const p = desde(local, c[1], 0.3);
    if (p <= 0) {
      const u = desde(local, 0.2, 1.7); brillo(ctx, 540, 1000, 460, 0.7);
      jefe(ctx, 540, 1270, 520, t, 280, { brazos: 'cabeza' });
      montonPlata(ctx, 540, 1275, 780, t, 281, { filas: 7, p: u, r: 46 });
      txt(ctx, `*${Math.round(1100 * easeOut(u)).toLocaleString('en-US')}*`, 540, 270, 230, t, 282, { outline: 0.2 });
      txt(ctx, 'PIEZAS DE PLATA', 540, 420, 82, t, 283, { prog: desde(local, 0.8, 0.4), outline: 0.22 });
    } else {
      piso(ctx, 1255, t, 284);
      [172, 356, 540, 724, 908].forEach((x, i) => {
        const q = desde(local, c[1] + i * 0.13, 0.25); if (q <= 0) return;
        jefe(ctx, x, 1130, 450 * (0.8 + 0.2 * back(q)), t, 285 + i * 13, { alpha: q, brazos: 'normal', cara: i % 2 ? 'feliz' : 'serio' });
        saco(ctx, x, 1262, 158 * back(q), t, 350 + i * 5, { label: '1,100', a: q });
      });
      txt(ctx, '5 JEFES × 1,100', 540, 260, 104, t, 370, { prog: p, outline: 0.22 });
      txt(ctx, '= *5,500* PIEZAS', 540, 400, 104, t, 371, { prog: desde(local, c[1] + 0.55, 0.3), outline: 0.22 });
    }
  },

  kilos(ctx, { t, local }) {   // la balanza: los cinco sacos pesan lo mismo que una persona
    const u = desde(local, 0.05, 0.75), inc = 1 * Math.pow(1 - u, 1) * Math.cos(u * 9) * 0.9;
    const B = balanza(ctx, 540, 1255, 620, 755, t, 380, inc);
    [[-52, 0], [52, 0], [0, -95]].forEach(([dx, dy], i) => saco(ctx, B.izq[0] + dx, B.izq[1] + 6 + dy, 130, t, 390 + i * 5));
    pic(ctx, '01-neutral', B.der[0], B.der[1] + 8, 360, t, 395, { pop: 9 });
    txt(ctx, '*60 KILOS*', 540, 250, 170, t, 396, { prog: desde(local, 0.35, 0.3), outline: 0.22 });
    txt(ctx, 'DE PLATA', 540, 385, 86, t, 397, { prog: desde(local, 0.6, 0.3), outline: 0.22 });
  },

  fuerza(ctx, { t, local, c }) {   // Sansón se lleva las puertas de Gaza; después, el pelo: solo una señal
    const p = desde(local, c[1] - 0.05, 0.4);
    if (p <= 0) {
      estrellas(ctx, t, 400, { n: 60, y1: 560 }); luna(ctx, 900, 480, 44, t, 401); cerros(ctx, 1020, t, 402, { x1: 1160, amp: 110, picos: 3 }); piso(ctx, 1255, t, 403);
      const x = 380 + 130 * clamp(local / c[1]);
      sanson(ctx, x, 1255, 620, t, 404, { brazos: 'arriba', paso: 1.3, cara: 'serio', dir: 1 });
      puertas(ctx, x + 10, 560 + 8 * Math.sin(t * 8), 520, 230, -0.08, t, 405);
      txt(ctx, 'LA FUERZA *NO*', 540, 200, 100, t, 406, { prog: desde(local, 0.75, 0.3), outline: 0.24 }); txt(ctx, 'VENÍA DEL PELO', 540, 310, 100, t, 407, { prog: desde(local, 1.15, 0.35), outline: 0.24 });
    } else {
      rayos(ctx, 540, t, 410, 0.7 * p, { y1: 900, spread: 90 }); piso(ctx, 1200, t, 411);
      const r = sanson(ctx, 540, 1200, 800, t, 412, { brazos: 'normal', cara: 'feliz' });
      if (r.cabeza) { const [hx, hy] = r.cabeza; ln(ctx, ring(hx, hy + 190, 190, 235, 0, TAU, 34), t, 413, { col: GOLD, w: 8, prog: desde(local, c[1] + 0.4, 0.6) }); }
      txt(ctx, 'PELO LARGO =', 540, 180, 92, t, 414, { prog: p, outline: 0.24 }); txt(ctx, '*SEÑAL*', 540, 295, 130, t, 415, { prog: desde(local, c[1] + 0.9, 0.3), outline: 0.24 });
      txt(ctx, 'DEDICADO', 215, 900, 54, t, 416, { prog: desde(local, c[1] + 1.6, 0.3), outline: 0.24 }); txt(ctx, 'A DIOS', 860, 900, 54, t, 417, { prog: desde(local, c[1] + 1.9, 0.3), outline: 0.24 });
    }
  },

  aparto(ctx, { t, local, c }) {   // la luz se apaga
    const p = desde(local, c[1] + 0.1, 0.9), a = 1 - easeOut(p);
    rayos(ctx, 540, t, 420, a, { y1: 1100, spread: 90 }); brillo(ctx, 540, 850, 520, a);
    piso(ctx, 1255, t, 421);
    sanson(ctx, 540, 1255, 640, t, 422, { trenzas: 0, cara: p > 0.3 ? 'triste' : 'serio', ojos: 'cerrados', brazos: 'normal' });
    if (p > 0) { ctx.save(); ctx.globalAlpha *= 0.5 * p; ctx.fillStyle = '#0b0b0d'; ctx.fillRect(-300, 420, 1700, 920); ctx.restore(); }
    cita(ctx, 'JUECES 16:20', t, local);
    if (p > 0) { txt(ctx, 'DIOS SE HABÍA', 540, 350, 96, t, 423, { prog: desde(local, c[1] + 0.1, 0.3), outline: 0.24 }); txt(ctx, '*APARTADO*', 540, 470, 130, t, 424, { prog: desde(local, c[1] + 0.45, 0.3), outline: 0.24 }); }
    else txt(ctx, '¿QUÉ PERDIÓ?', 540, 350, 110, t, 425, { prog: desde(local, 0.7, 0.35), outline: 0.24 });
  },

  carcel(ctx, { t, local }) {   // de espaldas en la celda: el pelo vuelve a crecer
    const u = easeOut(desde(local, 0.35, 1.3));
    const x = 540, y = 760, r = 130, col = SANSON;
    const cu = [[x - 60, y + 90], [x - 230, y + 190], [x - 270, y + 540], [x + 270, y + 540], [x + 230, y + 190], [x + 60, y + 90]];
    fillPoly(ctx, cu); ln(ctx, cu, t, 430, { w: 7, col, sk: 0.4 }); hatch(ctx, cu, t, 431, { gap: 18, a: 0.25, col });
    const h = ring(x, y, r * 0.95, r * 1.05, 0, TAU, 26); fillPoly(ctx, h); hatch(ctx, h, t, 432, { gap: 11, ang: 1.5, a: 0.35 + 0.4 * u, col }); ln(ctx, h, t, 433, { w: 7, col, sk: 0.4 });
    for (let i = 0; i < 9; i++) { const v = (i - 4) / 4, bx = x + v * r * 0.86, by = y + r * (0.5 - 0.35 * v * v); ln(ctx, [[bx, by], [bx + v * 14, by + (20 + 330 * u) * 0.5], [bx + v * 26 + 5 * Math.sin(t * 2 + i), by + 20 + 330 * u]], t, 434 + i, { w: 13, col, sk: 0.5 }); }
    rejas(ctx, 420, 1300, t, 450, { n: 6 });
    txt(ctx, 'LE VOLVIÓ', 540, 190, 100, t, 460, { prog: desde(local, 0.5, 0.3), outline: 0.24 }); txt(ctx, 'A *CRECER*', 540, 310, 124, t, 461, { prog: desde(local, 0.95, 0.35), outline: 0.24 });
  },

  oro(ctx, { t, local, c }) {   // entre las dos columnas: ora y vuelve la luz
    const p = desde(local, c[1] - 0.1, 0.6), a = 0.12 + 0.88 * p;
    rayos(ctx, 540, t, 470, a, { y1: 1150, spread: 84 }); brillo(ctx, 540, 850, 520, a);
    piso(ctx, 1255, t, 471); columna(ctx, 215, 1255, 860, t, 472); columna(ctx, 865, 1255, 860, t, 490);
    ln(ctx, [[80, 392], [1000, 392]], t, 508, { w: 9 }); ln(ctx, [[60, 360], [1020, 360]], t, 509, { w: 6 });
    sanson(ctx, 540, 1255, 700, t, 510, { trenzas: 0.45, cara: p > 0.5 ? 'feliz' : 'triste', ojos: 'cerrados', brazos: 'orar', dir: 1 });
    if (p <= 0) txt(ctx, '*ORÓ*', 540, 220, 170, t, 511, { prog: desde(local, 0.8, 0.25), outline: 0.22 });
    else { txt(ctx, '«ACUÉRDATE DE MÍ»', 540, 190, 110, t, 512, { prog: p, outline: 0.24 }); txt(ctx, 'JUECES 16:28', 540, 295, 60, t, 513, { prog: desde(local, c[1] + 0.4, 0.3), weight: 700, outline: 0.24 }); }
  },

  cierre(ctx, { t, local, c }) {   // tacha en el pelo; la fuerza baja de la luz
    const p = desde(local, c[1] - 0.05, 0.4);
    if (p <= 0) {
      [0, 1, 2, 3, 4, 5, 6].forEach((i) => trenza(ctx, 240 + i * 100, 520, 560, Math.PI / 2 + 0.05 * Math.sin(t * 2 + i), t, 520 + i * 90, { w: 74 }));
      ln(ctx, [[180, 510], [900, 512]], t, 519, { w: 14, col: SANSON });
      tacha(ctx, 540, 800, 760, 640, t, 1150, desde(local, 0.6, 0.5), { lw: 20 });
      txt(ctx, 'EN EL PELO', 540, 280, 130, t, 1160, { prog: desde(local, 0.2, 0.3), outline: 0.22 });
    } else {
      rayos(ctx, 540, t, 1170, p, { y1: 1200, spread: 96 }); brillo(ctx, 540, 820, 600, p); piso(ctx, 1255, t, 1171);
      sanson(ctx, 540, 1255, 760, t, 1172, { trenzas: 0.5, brazos: 'arriba', cara: 'feliz', ojos: 'cerrados' });
      txt(ctx, '*EN DIOS*', 540, 290, 190, t, 1200, { prog: p, outline: 0.22 });
      destellos(ctx, 540, 700, 380, t, 1201, { a: p, n: 6 });
    }
  },
};

const FOCUS = { hook: [500, 850], dalila: [540, 750], texto: [540, 800], trenzas: [540, 900], trato: [540, 800], plata: [540, 800], kilos: [540, 800], fuerza: [540, 800],
  aparto: [540, 800], carcel: [540, 800], oro: [540, 800], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
