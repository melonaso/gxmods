// Canal Biblia a Lápiz · Short (tipo 1, récords): «¿Cuál es el versículo más corto de la Biblia?»
// Contado letra por letra en la RVR60: «No matarás» 9 (Éxodo 20:13), «Jesús lloró» 10 (Juan 11:35), Ester 8:9 = 80 palabras.
// Cambia según la traducción (va en la descripción). Juan 11:11: Jesús ya había dicho que iba a despertar a Lázaro; 11:33–35: se
// conmovió al ver llorar a María y a los demás. No se habla del estado de los muertos. Rojo: solo Jesús.
import { INK, RED, GOLD, BG, clamp, easeOut, easeIn, back, hz, lerp, ln, ring, pic, txt as txt0, hoja, lupa, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, cerros, palmera } from '../../biblia/gente.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';
import { rayos, brillo, tumba } from '../biblia09-navidad/episode.js';
import { corona } from '../../biblia/piezas.js';
import { letras, tablas, jesus, lagrimas, destellos, box } from '../../biblia/piezas2.js';

const NAMES = ['09-pensando', 'jesus-brazos-abiertos'];
export async function setup() { await cargar(NAMES, {}, { relleno: true }); }
const txt = (ctx, s, x, y, size, t, seed, o = {}) => txt0(ctx, s, x, y, size, t, seed, { maxW: 860, ...o });
const TAU = Math.PI * 2, MARTA = '#7fe0d0', MARIA = '#ff9ec7';
const piso = (ctx, y, t, seed) => { ln(ctx, [[-80, y], [540, y + 4], [1160, y - 2]], t, seed, { w: 4 }); suelo(ctx, y + 6, t, seed + 1, { x0: -60, x1: 1140, n: 10 }); };
// Persona que llora: figura + lágrimas.
function llora(ctx, x, foot, h, t, seed, o = {}) {
  const r = persona(ctx, x, foot, h, t, seed, { cara: 'triste', ...o }); if (r.cabeza) lagrimas(ctx, r.cabeza[0], r.cabeza[1], h * 0.082, t, seed, o.alpha ?? 1, o.dir ?? 1); return r;
}
// Las dos palabras rojas, una arriba de la otra. k = progreso de la cuenta.
function jesusLloro(ctx, y, c, t, seed, k) {
  const n = 10 * k; letras(ctx, 'JESÚS', 540, y, c, t, seed, { p: clamp(n / 5), col: RED }); letras(ctx, 'LLORÓ', 540, y + c * 1.75, c, t, seed + 200, { p: clamp((n - 5) / 5), col: RED, n0: 5 });
}

const SCENES = {
  hook(ctx, { t, local }) {   // una hoja gigante y la lupa que busca el versículo más chico
    const L = local + 0.45, pg = () => hoja(ctx, 120, 350, 840, 930, t, 1, 1, { libro: 'JUAN', cap: 11, pag: 962, mark: 9, rows: 18, notas: ['Éx 20:13', 'Est 8:9'] });
    pg();
    const x = 560 + 250 * Math.sin(L * 2.1), y = 800 + 200 * Math.sin(L * 3.3 + 0.6);
    lupa(ctx, x, y, 175, 2.3, t, 2, pg);
    for (const [qx, qy, s, k] of [[175, 1130, 190, 0], [915, 520, 170, 1]]) txt(ctx, ' ? ', qx, qy + 12 * Math.sin(t * 3 + k), s, t, 3 + k, { outline: 0.24 });
    titulo(ctx, '¿CUÁL ES EL', 'VERSÍCULO *MÁS CORTO?*', t, local);
  },

  lloro(ctx, { t, local, c }) {   // Juan 11:35, letra por letra
    const p = desde(local, c[1], 0.95);
    if (p <= 0) {
      const pg = () => hoja(ctx, 190, 330, 700, 820, t, 10, 1, { libro: 'JUAN', cap: 11, pag: 962, mark: 9, rows: 16, notas: ['Jn 11:11', 'Ro 12:15'] }), m = pg().mark;
      if (m) { const e = easeOut(local / 0.6), k = desde(local, 0.8, 0.6); lupa(ctx, m[0] - 80 + 16 * Math.sin(t * 1.7) + 280 * (1 - e), m[1] + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 150, 2.1, t, 11, () => { pg(); if (k > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 12, { col: RED, w: 5, prog: k }); }); }
    } else {
      jesusLloro(ctx, 520, 165, t, 20, p);
      if (p >= 1) { txt(ctx, '*10* LETRAS', 540, 1170, 160, t, 40, { prog: desde(local, c[1] + 0.95, 0.25), outline: 0.22 }); }
    }
    cita(ctx, 'JUAN 11:35', t, local, { y: 215 });
  },

  mataras(ctx, { t, local, c }) {   // «No matarás»: nueve; le gana por una
    const p = desde(local, c[1] - 0.05, 0.3);
    if (p <= 0) {
      const n = 9 * desde(local, 0.85, 1.0);
      tablas(ctx, 540, 690, 420, t, 50, { prog: clamp(local / 0.35 + 0.1) }); rayos(ctx, 540, t, 51, 0.4, { y1: 500 });
      letras(ctx, 'NO', 540, 800, 112, t, 60, { p: clamp(n / 2) }); letras(ctx, 'MATARÁS', 540, 1000, 112, t, 80, { p: clamp((n - 2) / 7), n0: 2 });
      if (n >= 9) txt(ctx, '*9* LETRAS', 540, 1215, 130, t, 110, { prog: desde(local, 1.85, 0.2), outline: 0.22 });
      txt(ctx, 'CUENTA ESTAS:', 540, 195, 100, t, 111, { prog: desde(local, 0.1, 0.3), outline: 0.24 });
    } else {   // marcador
      ctx.save(); ctx.translate(0, 45); const M = box(540, 790, 880, 560); fillPoly(ctx, M); ln(ctx, M, t, 120, { w: 9, close: true, sk: 0.4 }); ln(ctx, [[540, 515], [540, 1065]], t, 121, { w: 6 });
      const g = desde(local, c[1] + 0.7, 0.35);
      txt(ctx, '~JESÚS LLORÓ~', 325, 590, 58, t, 122, { maxW: 390 }); txt(ctx, 'NO MATARÁS', 755, 590, 58, t, 123, { maxW: 390 });
      txt(ctx, '*10*', 325, 850, 270, t, 124, { maxW: 380 }); if (g > 0) brillo(ctx, 755, 850, 260, g, GOLD); txt(ctx, '*9*', 755, 850, 300 * (1 + 0.12 * Math.sin(Math.PI * g)), t, 125, { col: g > 0 ? GOLD : INK });
      if (g > 0) corona(ctx, 755, 500 - 60 * (1 - back(g)), 190, t, 126, { a: g });
      for (const x of [200, 880]) ln(ctx, [[x, 1070], [x, 1215]], t, 130 + x, { w: 10 });
      ctx.restore();
      txt(ctx, 'ÉXODO 20:13', 540, 170, 88, t, 131, { prog: p, outline: 0.24 }); txt(ctx, 'GANA POR *UNA*', 540, 285, 112, t, 132, { prog: desde(local, c[1] + 1.1, 0.35), outline: 0.24 });
    }
  },

  largo(ctx, { t, local, c }) {   // Ester 8:9: un rollo que no termina
    const u = desde(local, 0.35, 1.7), p = desde(local, c[1] - 0.05, 0.25), x0 = 230, x1 = 850, yT = 480, yB = lerp(590, 1235, easeOut(u));
    fillPoly(ctx, [[x0, yT], [x1, yT], [x1, yB], [x0, yB]]); ln(ctx, [[x0, yT], [x0, yB]], t, 140, { w: 5 }); ln(ctx, [[x1, yT], [x1, yB]], t, 141, { w: 5 });
    ctx.save(); ctx.beginPath(); ctx.rect(x0, yT, x1 - x0, yB - yT); ctx.clip(); const sc = u * 620;
    for (let i = 0; i < 34; i++) { const y = yT + 60 + i * 44 - (sc - (yB - 590) * 0.45) * 0.7; let x = x0 + 34; for (let k = 0; k < 6 && x < x1 - 60; k++) { const w = 48 + hz(i * 7 + k) * 88, xe = Math.min(x1 - 34, x + w); ln(ctx, [[x, y], [xe, y + 1]], t, 150 + i * 6 + k, { w: 11, alpha: 0.85 }); x += w + 24; } }
    ctx.restore();
    for (const [y, sd] of [[yT, 400], [yB, 420]]) { const b = [[x0 - 46, y - 40], [x1 + 46, y - 40], [x1 + 46, y + 40], [x0 - 46, y + 40]]; fillPoly(ctx, b); ln(ctx, b, t, sd, { w: 7, close: true, sk: 0.4 }); hatch(ctx, b, t, sd + 1, { gap: 10, a: 0.45, ang: 0.05 }); for (const x of [x0 - 66, x1 + 66]) { const k = ring(x, y, 22, 28, 0, TAU, 12); fillPoly(ctx, k); ln(ctx, k, t, sd + x, { w: 6 }); } }
    const n = Math.round(80 * u);
    txt(ctx, 'ESTER 8:9', 540, 175, 92, t, 440, { prog: desde(local, 0.5, 0.35), outline: 0.24 });
    if (u > 0) { const k = 1 + 0.12 * Math.sin(Math.PI * p); txt(ctx, `*${n}* PALABRAS`, 540, 320, 130 * k, t, 441, { outline: 0.24, col: p > 0 ? GOLD : INK }); }
    else txt(ctx, '¿Y EL *MÁS LARGO?*', 540, 320, 120, t, 442, { prog: desde(local, 0, 0.3), outline: 0.24 });
  },

  regresa(ctx, { t, local, c }) {   // se acerca a las dos palabras rojas
    const u = easeOut(desde(local, 0, 1.4)), p = desde(local, c[1] - 0.05, 0.3);
    ctx.save(); ctx.globalAlpha *= 1 - u; ctx.translate(540, 780); ctx.scale(1 + 2.4 * u, 1 + 2.4 * u); ctx.translate(-540, -780); hoja(ctx, 190, 370, 700, 820, t, 450, 1, { libro: 'JUAN', cap: 11, pag: 962, mark: 9, rows: 16, notas: ['Jn 11:11'] }); ctx.restore();
    brillo(ctx, 540, 780, 520, 0.5 * u + 0.2 * Math.sin(t * 5) * p, RED);
    const s = 0.35 + 0.65 * u; txt(ctx, '~JESÚS~', 540, 690, 250 * s, t, 451, { outline: 0.2 }); txt(ctx, '~LLORÓ~', 540, 940, 250 * s, t, 452, { outline: 0.2 });
    if (p <= 0) txt(ctx, 'ESCONDE UNA PREGUNTA', 540, 260, 84, t, 453, { prog: desde(local, 1.1, 0.6), outline: 0.24 });
    else txt(ctx, '¿*POR QUÉ?*', 540, 270, 190, t, 454, { prog: p, outline: 0.22 });
  },

  lazaro(ctx, { t, local }) {   // la tumba y las hermanas
    cerros(ctx, 720, t, 460, { x1: 1160, amp: 80, picos: 3, alpha: 0.4 }); palmera(ctx, 930, 1235, 520, t, 461, { lean: -0.12 });
    tumba(ctx, 480, 1235, 1.75, t, 470, 0, GOLD); piso(ctx, 1240, t, 480);
    llora(ctx, 200, 1262, 470, t, 481, { tipo: 'mujer', col: MARTA, dir: 1, brazos: 'orar' }); llora(ctx, 860, 1262, 450, t, 490, { tipo: 'mujer', col: MARIA, dir: -1, brazos: 'orar' });
    txt(ctx, 'SU AMIGO', 540, 200, 100, t, 500, { prog: desde(local, 0.05, 0.25), outline: 0.24 }); txt(ctx, '*LÁZARO*', 540, 340, 170, t, 501, { prog: desde(local, 0.35, 0.3), outline: 0.22 });
  },

  resucitar(ctx, { t, local }) {   // Jesús frente a la tumba; detrás de la piedra ya se ve luz
    const p = desde(local, 0.5, 0.9); cerros(ctx, 720, t, 510, { x1: 1160, amp: 80, picos: 3, alpha: 0.4 });
    brillo(ctx, 640, 1080, 420 + 30 * Math.sin(t * 4), p, GOLD); tumba(ctx, 680, 1235, 1.7, t, 511, 0, GOLD);
    if (p > 0) { ctx.save(); ctx.globalAlpha *= p; for (let i = 0; i < 16; i++) { const a = Math.PI + i / 15 * Math.PI, cx = 646, cy = 1073, r0 = 170, r1 = 200 + 34 * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.7)); ln(ctx, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], t, 520 + i, { w: 6, col: GOLD }); } ctx.restore(); }
    piso(ctx, 1240, t, 540); jesus(ctx, 235, 1262, 640, t, 541, { dir: 1 });
    txt(ctx, '~JESÚS~ YA SABÍA', 540, 200, 108, t, 550, { prog: desde(local, 0.2, 0.4), outline: 0.24 }); txt(ctx, 'QUE LO IBA A *RESUCITAR*', 540, 325, 84, t, 551, { prog: desde(local, 1.0, 0.5), outline: 0.24 });
  },

  fuera(ctx, { t, local }) {   // «¡Lázaro, ven fuera!»
    const ab = easeOut(desde(local, 0.35, 0.8)), z = desde(local, 1.15, 0.7); cerros(ctx, 720, t, 560, { x1: 1160, amp: 80, picos: 3, alpha: 0.4 });
    brillo(ctx, 660, 1050, 620, ab, GOLD); tumba(ctx, 660, 1235, 1.75, t, 561, ab, GOLD);
    if (z > 0) {   // Lázaro sale vendado
      const x = 625 - 40 * z, h = 400, r = persona(ctx, x, 1250, h, t, 580, { tipo: 'hombre', barba: false, col: INK, cara: 'feliz', alpha: z, brazos: 'normal', dir: -1 });
      if (r.cabeza) for (let i = 0; i < 9; i++) ln(ctx, [[x - 58, 1250 - h * (0.22 + i * 0.062)], [x + 58, 1250 - h * (0.25 + i * 0.062)]], t, 590 + i, { w: 5, alpha: 0.8 * z });
    }
    piso(ctx, 1240, t, 600); const j = jesus(ctx, 215, 1262, 640, t, 601, { dir: 1, brazos: 'senalar', cara: 'grito' });
    for (let i = 0; i < 3; i++) { const q = ((t * 1.6 + i / 3) % 1 + 1) % 1, r = 60 + q * 120; ln(ctx, ring(250, 735, r, r, -0.5, 0.35, 8), t, 610 + i, { w: 6, alpha: (1 - q) * clamp(1.4 - local * 0.5) }); }
    txt(ctx, '«¡LÁZARO,', 540, 185, 120, t, 620, { prog: desde(local, 0.55, 0.3), outline: 0.24 }); txt(ctx, '*VEN FUERA!»*', 540, 325, 140, t, 621, { prog: desde(local, 1.05, 0.35), outline: 0.24 });
  },

  porque(ctx, { t, local, c }) {
    const p = desde(local, c[1] - 0.05, 0.3);
    if (p <= 0) {
      pic(ctx, '09-pensando', 540, 1290, 800, t, 630, { pop: local });
      txt(ctx, 'ENTONCES…', 540, 200, 100, t, 631, { prog: desde(local, 0, 0.25), outline: 0.24 }); txt(ctx, '¿POR QUÉ *LLORAR?*', 540, 335, 112, t, 632, { prog: desde(local, 0.4, 0.35), outline: 0.24 });
    } else {   // la familia y los amigos lloran
      piso(ctx, 1245, t, 640);
      [[190, 1190, 440, { tipo: 'hombre', barba: true, dir: 1, brazos: 'cabeza' }], [890, 1190, 450, { tipo: 'anciano', dir: -1, brazos: 'orar' }], [330, 1215, 520, { tipo: 'mujer', dir: 1, brazos: 'orar', col: '#c9a7ff' }], [750, 1215, 520, { tipo: 'mujer', dir: -1, brazos: 'orar', col: '#ffd27f' }]].forEach(([x, y, h, o], i) => llora(ctx, x, y, h, t, 641 + i * 9, o));
      llora(ctx, 455, 1258, 600, t, 680, { tipo: 'mujer', col: MARTA, dir: 1, brazos: 'mano' }); llora(ctx, 640, 1258, 580, t, 690, { tipo: 'mujer', col: MARIA, dir: -1, brazos: 'mano' });
      txt(ctx, 'LOS VIO *LLORAR*', 540, 250, 124, t, 700, { prog: p, outline: 0.24 }); txt(ctx, 'JUAN 11:33', 540, 375, 72, t, 701, { prog: desde(local, c[1] + 0.4, 0.3), outline: 0.24 });
    }
  },

  conellos(ctx, { t, local }) {   // Jesús entre las dos hermanas, llorando con ellas
    brillo(ctx, 540, 850, 620, 0.9, RED); piso(ctx, 1255, t, 710);
    llora(ctx, 265, 1262, 620, t, 711, { tipo: 'mujer', col: MARTA, dir: 1, brazos: 'mano' }); llora(ctx, 815, 1262, 600, t, 712, { tipo: 'mujer', col: MARIA, dir: -1, brazos: 'mano' });
    const r = jesus(ctx, 540, 1262, 760, t, 720, { dir: -1, cara: 'triste', brazos: 'mano' }); if (r.cabeza) lagrimas(ctx, r.cabeza[0], r.cabeza[1], 760 * 0.082, t, 721, 1, -1);
    txt(ctx, 'Y LLORÓ', 540, 190, 110, t, 730, { prog: 1, outline: 0.24 }); txt(ctx, '*CON ELLOS*', 540, 330, 150, t, 731, { prog: desde(local, 0.3, 0.3), outline: 0.24 });
  },

  cierre(ctx, { t, local, c }) {   // las dos palabras solas; luego Jesús con los brazos abiertos
    const p = desde(local, c[1] - 0.05, 0.4);
    if (p <= 0) {
      brillo(ctx, 540, 790, 560, 0.7, RED); txt(ctx, '~JESÚS~', 540, 690, 270, t, 740, { prog: desde(local, 0, 0.3), outline: 0.2 }); txt(ctx, '~LLORÓ~', 540, 960, 270, t, 741, { prog: desde(local, 0.3, 0.35), outline: 0.2 });
      txt(ctx, '*2 PALABRAS*', 540, 290, 140, t, 742, { prog: desde(local, 0.1, 0.35), outline: 0.22 });
    } else {
      rayos(ctx, 540, t, 750, p, { y1: 1000, spread: 96 }); brillo(ctx, 540, 860, 640, p, RED);
      pic(ctx, 'jesus-brazos-abiertos', 540, 1290, 850, t, 751, { pop: local - c[1], tinte: RED });
      txt(ctx, 'LE *DUELE*', 540, 185, 130, t, 752, { prog: desde(local, c[1] + 0.35, 0.35), outline: 0.26 }); txt(ctx, 'LO QUE *TE* DUELE', 540, 320, 110, t, 753, { prog: desde(local, c[1] + 0.9, 0.45), outline: 0.26 });
    }
  },
};

const FOCUS = { hook: [540, 800], lloro: [540, 800], mataras: [540, 800], largo: [540, 800], regresa: [540, 800], lazaro: [540, 850], resucitar: [540, 850], fuera: [540, 850],
  porque: [540, 850], conellos: [540, 850], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
