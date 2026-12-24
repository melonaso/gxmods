// Canal Biblia a Lápiz · Short (tipo 3, mitos) — Serie El diluvio 2: «¿Los animales entraron de dos en dos?»
// Génesis 6:19: dos de cada especie, macho y hembra. Génesis 7:2–3: de los animales limpios y de las aves, de siete en
// siete (RVR1960: «siete parejas»). Génesis 8:20: al salir, Noé ofreció animales limpios y aves en sacrificio; con una
// sola pareja, esa especie se habría acabado ahí.
import { INK, RED, clamp, easeOut, easeIn, back, ln, ring, pic, txt, hoja, lupa, olas, cargar } from '../../biblia/lapiz.js';
import { persona, oveja, buey, perro, gallina, altar, cerros, suelo, nubeSuave } from '../../biblia/gente.js';
import { arca, arcaCuento, lluvia, cabra, elefante, jirafa, paloma } from '../../biblia/piezas.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';

const NAMES = ['08-confundido-busto', '10-senalando', '12-explicando', '15-busto-otro-angulo-sorpresa', '09-pensando'];
export async function setup() { await cargar(NAMES); }

// Arca reflejada (puerta a la izquierda) con la rampa bajada hasta el suelo G.
function arcaRampa(ctx, xc, footY, L, G, t, seed, o = {}) {
  ctx.save(); ctx.translate(2 * xc, 0); ctx.scale(-1, 1);
  arca(ctx, xc, footY, L, t, seed, { puerta: 1, suelo: G, ...o });
  ctx.restore();
}
// Parejas de animales caminando hacia la derecha (de dos en dos).
function fila(ctx, x0, G, t, seed, { paso = 1.2 } = {}) {
  const p = (k) => ({ dir: 1, paso, fase: k * 0.9 });
  jirafa(ctx, x0 - 300, G - 6, 0.44, t, seed + 3, p(2)); jirafa(ctx, x0 - 210, G + 4, 0.47, t, seed + 2, p(1));
  oveja(ctx, x0 - 70, G - 4, 0.3, t, seed + 1, { dir: 1 }); oveja(ctx, x0, G + 6, 0.32, t, seed, { dir: 1 });
  elefante(ctx, x0 - 620, G - 6, 0.5, t, seed + 5, p(4)); elefante(ctx, x0 - 480, G + 6, 0.55, t, seed + 4, p(3));
}

const SCENES = {
  hook(ctx, { t, local }) {
    nubeSuave(ctx, 220, 520, 1.3, t, 1, { alpha: 0.6 }); nubeSuave(ctx, 820, 470, 1.1, t, 2, { alpha: 0.6 });
    ln(ctx, [[-60, 1250], [1140, 1252]], t, 3, { w: 4 }); suelo(ctx, 1250, t, 4, { x0: -60, x1: 1140, n: 12 });
    ctx.save(); ctx.translate(540, 1250); ctx.scale(1.3, 1.3); ctx.translate(-540, -1250);   // todo más grande
    arcaRampa(ctx, 1000, 1175, 1300, 1250, t, 5, { prof: 0.9 });
    fila(ctx, 600 + 45 * local, 1250, t, 10);
    ctx.restore();
    lluvia(ctx, t, 6, 0.35);
    titulo(ctx, '¿LOS ANIMALES ENTRARON', '*DE DOS EN DOS?*', t, local, { serie: 'SERIE EL DILUVIO · 2' });
  },

  dos(ctx, { t, local, c }) {
    const pg = () => hoja(ctx, 190, 300, 700, 520, t, 20, 1, { libro: 'GÉNESIS', cap: 6, pag: 9, mark: 10, rows: 10, notas: ['Gn 7:15', 'Mt 24:38'] });
    const m = pg().mark;
    const pr = desde(local, 0.8, 0.6);
    if (m) {
      const e = easeOut(local / 0.6);
      lupa(ctx, m[0] - 120 + 16 * Math.sin(t * 1.7) + 260 * (1 - e), m[1] + 10 + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 120, 2.1, t, 21,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 22, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, 'GÉNESIS 6:19', t, local);
    const p1 = desde(local, 1.0, 0.4);
    txt(ctx, '*×2*', 540, 960, 150, t, 23, { prog: p1, outline: 0.22 });
    const p2 = desde(local, c[1] - 0.1, 0.4);
    if (p1 > 0) { oveja(ctx, 360, 1300, 0.36 * back(p1), t, 24, { dir: 1 }); oveja(ctx, 720, 1300, 0.36 * back(p1), t, 25, { dir: -1 }); }
    txt(ctx, 'MACHO', 340, 1100, 56, t, 26, { prog: p2, weight: 700, outline: 0.2 });
    txt(ctx, 'HEMBRA', 740, 1100, 56, t, 27, { prog: desde(local, c[1] + 0.3, 0.4), weight: 700, outline: 0.2 });
  },

  siete(ctx, { t, local, c }) {
    // la hoja «pasa» del capítulo 6 al 7
    const fl = desde(local, 0.4, 0.5), sq = Math.abs(Math.cos(fl * Math.PI));
    ctx.save(); ctx.translate(540, 0); ctx.scale(Math.max(0.04, sq), 1); ctx.translate(-540, 0);
    const pg = () => hoja(ctx, 190, 300, 700, 500, t, fl < 0.5 ? 30 : 31, 1, { libro: 'GÉNESIS', cap: fl < 0.5 ? 6 : 7, pag: fl < 0.5 ? 9 : 10, mark: 2, rows: 10, notas: ['Lv 11', 'Gn 8:20'] });
    const m = pg().mark;
    ctx.restore();
    if (fl >= 1 && m) {
      const pr = desde(local, c[1] - 0.4, 0.6);
      lupa(ctx, m[0] - 120 + 16 * Math.sin(t * 1.7), m[1] + 10 + 10 * Math.sin(t * 2.2), 120, 2.1, t, 32,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 33, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, fl < 0.5 ? 'GÉNESIS 6' : 'GÉNESIS 7:2', t, fl < 0.5 ? local : local - 0.65);
    const p2 = desde(local, c[1], 0.4);
    if (p2 > 0) {
      txt(ctx, '*7*', 540, 880, 190, t, 34, { prog: p2, outline: 0.22 });
      for (let k = 0; k < 7; k++) {
        const a = desde(local, c[1] + 0.5 + k * 0.28, 0.25);
        if (a <= 0) continue;
        const x = 120 + k * 140;
        oveja(ctx, x, 1210, 0.2 * back(a), t, 40 + k, { dir: 1 });
        txt(ctx, String(k + 1), x, 1065, 60, t, 50 + k, { prog: a, outline: 0.2 });
      }
    }
  },

  limpios(ctx, { t, local, c }) {
    altar(ctx, 540, 900, 1.5, t, 60, { fuego: clamp(local / 0.5) });
    txt(ctx, 'LIMPIOS', 540, 330, 120, t, 61, { prog: local / 0.35, outline: 0.22 });
    txt(ctx, '= para ofrecer a Dios', 540, 450, 60, t, 62, { prog: desde(local, 0.6, 0.4), weight: 700, outline: 0.2 });
    const g = (k) => desde(local, c[1] + 0.1 + k * 0.55, 0.35);
    if (g(0) > 0) { oveja(ctx, 200, 1290, 0.4 * back(g(0)), t, 63, { dir: 1 }); txt(ctx, 'OVEJAS', 200, 1080, 52, t, 64, { prog: g(0), weight: 700, outline: 0.2 }); }
    if (g(1) > 0) { buey(ctx, 540, 1290, 0.5 * back(g(1)), t, 65, { dir: 1 }); txt(ctx, 'VACAS', 540, 1040, 52, t, 66, { prog: g(1), weight: 700, outline: 0.2 }); }
    if (g(2) > 0) { cabra(ctx, 870, 1290, 0.62 * back(g(2)), t, 67, { dir: -1 }); txt(ctx, 'CABRAS', 870, 1060, 52, t, 68, { prog: g(2), weight: 700, outline: 0.2 }); }
  },

  aves(ctx, { t, local }) {
    cita(ctx, 'GÉNESIS 7:3', t, local);
    nubeSuave(ctx, 300, 1050, 1.2, t, 70, { alpha: 0.5 }); nubeSuave(ctx, 830, 900, 1.0, t, 71, { alpha: 0.5 });
    const L = Math.max(0, local);
    for (let k = 0; k < 7; k++) {   // en «V», entrando desde la izquierda
      const a = desde(local, 0.1 + k * 0.18, 0.3);
      if (a <= 0) continue;
      const row = Math.abs(k - 3), x = 700 - row * 150 + 90 * L - 400 * (1 - easeOut(a)), y = 720 + (k < 3 ? -1 : 1) * row * 120;
      paloma(ctx, x, y, 1.15, t, 72 + k, { vuela: true });
      txt(ctx, String(k + 1), x, y + 90, 50, t, 80 + k, { prog: a, outline: 0.2 });
    }
    txt(ctx, '*7*', 540, 1180, 150, t, 90, { prog: desde(local, 1.4, 0.3), outline: 0.22 });
  },

  porque(ctx, { t, local, c }) {
    const p2 = desde(local, c[1] - 0.1, 0.5), out = easeIn(clamp(p2 * 1.4));
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out;
      txt(ctx, '¿PARA QUÉ', 540, 420, 110, t, 100, { prog: local / 0.3, outline: 0.22 });
      txt(ctx, '*TANTOS?*', 540, 550, 130, t, 101, { prog: desde(local, 0.2, 0.3), outline: 0.22 });
      pic(ctx, '09-pensando', 540, 1340, 640, t, 102, { pop: local - 0.1 });   // mano en la barbilla: «¿para qué tantos?»
      ctx.restore();
    }
    if (p2 > 0) {
      ctx.save(); ctx.globalAlpha *= p2;
      cita(ctx, 'GÉNESIS 8:20', t, local - c[1] + 0.3);
      // el arca quieta en el monte, al fondo; Noé ofrece en el altar
      cerros(ctx, 900, t, 103, { amp: 120, alpha: 0.6, picos: 3 });
      arca(ctx, 760, 780, 420, t, 104, { prof: 1.2, puerta: 1, suelo: 820 });
      for (let i = 0; i < 4; i++) ln(ctx, ring(760, 760, 360 - i * 26, 300 - i * 22, Math.PI * 1.05, Math.PI * 1.95, 24), t, 105 + i, { w: 4 - i * 0.6, alpha: 0.6 - i * 0.1, prog: desde(local, c[1] + 0.4 + i * 0.1, 0.6) });
      ln(ctx, [[-60, 1280], [1140, 1282]], t, 110, { w: 4 }); suelo(ctx, 1280, t, 111, { x0: -60, x1: 1140, n: 10 });
      altar(ctx, 640, 1280, 1.3, t, 112, { fuego: 1 });
      persona(ctx, 330, 1280, 470, t, 113, { tipo: 'anciano', brazos: 'arriba', cara: 'feliz', baston: false, barbaL: 1.5 });
      oveja(ctx, 900, 1280, 0.28, t, 114, { dir: -1 });
      ctx.restore();
    }
  },

  pareja(ctx, { t, local, c }) {
    const p2 = desde(local, c[1], 0.8);
    txt(ctx, p2 < 0.5 ? '*2*' : '~1~', 540, 420, 230, t, 120 + (p2 < 0.5 ? 0 : 1), { prog: p2 < 0.5 ? local / 0.3 : (p2 - 0.5) * 4, outline: 0.22 });
    ln(ctx, [[-60, 1280], [1140, 1282]], t, 122, { w: 4 }); suelo(ctx, 1280, t, 123, { x0: -60, x1: 1140, n: 10 });
    // una se va (al sacrificio) y se esfuma en humo; la otra se queda sola
    if (p2 < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - p2;
      oveja(ctx, 360, 1280 - 160 * easeIn(p2), 0.58, t, 124, { dir: 1 });
      ctx.restore();
      if (p2 > 0) for (let k = 0; k < 3; k++) {
        const sm = []; for (let i = 0; i <= 12; i++) { const u = i / 12; sm.push([380 + (k - 1) * 40 + Math.sin(t * 2 + u * 5 + k) * 30 * (0.4 + u), 1200 - 200 * p2 - u * 380]); }
        ln(ctx, sm, t, 125 + k, { w: 3, alpha: 0.7 * p2 });
      }
    }
    oveja(ctx, 730, 1280, 0.58, t, 128, { dir: -1, mirar: p2 > 0.5 ? -1 : 0 });
    if (p2 > 0.6) txt(ctx, '?', 780, 930 - 10 * Math.sin(t * 4), 120, t, 129, { prog: (p2 - 0.6) / 0.3, outline: 0.2 });
    if (p2 > 0.8) txt(ctx, '~SIN CRÍAS~', 540, 640, 80, t, 130, { prog: (p2 - 0.8) / 0.2, outline: 0.22 });
  },

  cierre(ctx, { t, local, c }) {
    // el dibujo «de libro para niños»: arca de barco con parejitas; luego, a contar ovejas
    arcaCuento(ctx, 540, 720, 1.05, t, 140, local / 0.6);
    const pr = (k) => desde(local, 0.5 + k * 0.15, 0.3);
    [[260, 'oveja'], [470, 'oveja'], [700, 'elefante'], [850, 'elefante']].forEach(([x, a], k) => {
      if (pr(k) <= 0) return;
      if (a === 'oveja') oveja(ctx, x, 980, 0.22 * back(pr(k)), t, 141 + k, { dir: k % 2 ? -1 : 1 });
      else elefante(ctx, x, 980, 0.32 * back(pr(k)), t, 141 + k, { dir: k % 2 ? -1 : 1 });
    });
    ln(ctx, [[60, 985], [1020, 987]], t, 146, { w: 3, alpha: 0.6 });
    const p2 = desde(local, c[1] - 0.1, 0.4);
    if (p2 > 0) {
      for (let k = 0; k < 7; k++) {
        const a = desde(local, c[1] + 0.3 + k * 0.22, 0.2);
        if (a <= 0) continue;
        const x = 150 + k * 130;
        oveja(ctx, x, 1300, 0.18 * back(a), t, 150 + k, { dir: 1 });
        txt(ctx, String(k + 1), x, 1170, 56, t, 160 + k, { prog: a, outline: 0.2 });
      }
    }
  },
};

const FOCUS = { hook: [540, 950], dos: [540, 800], siete: [540, 800], limpios: [540, 850], aves: [540, 750], porque: [540, 850],
  pareja: [540, 900], cierre: [540, 850] };
export const draw = hacerDraw(SCENES, FOCUS);
