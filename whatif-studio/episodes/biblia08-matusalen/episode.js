// Canal Biblia a Lápiz · Short (tipo 1, cantidades) — Serie El diluvio 3: «¿Matusalén murió en el diluvio?»
// Génesis 5:27: 969 años. 5:25: a los 187 tuvo a Lamec; 5:28–29: Lamec a los 182 tuvo a Noé; 7:6: Noé tenía 600 en el
// diluvio. 187 + 182 + 600 = 969: murió el mismo año. Tradición judía (Talmud, Sanedrín 108b; Rashi sobre Gn 7:4):
// murió una semana antes y por eso «al séptimo día» llegó el agua (Gn 7:10). Su papá, Enoc, no murió (5:24).
// «Nacido en 1057» = 2026 − 969 (si se publica en 2027, cambiar a 1058 aquí y en script.json).
import { INK, RED, clamp, easeOut, easeIn, back, ln, ring, pic, txt, hoja, lupa, rollo, olas, flecha, fillPoly, hatch, cargar } from '../../biblia/lapiz.js';
import { persona, suelo, nubeSuave } from '../../biblia/gente.js';
import { arca, lluvia, nubeTormenta } from '../../biblia/piezas.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';

const NAMES = ['12-explicando', '15-busto-otro-angulo-sorpresa', '13-leyendo', '25-contando-dedos'];
export async function setup() { await cargar(NAMES); }

const TAU = Math.PI * 2;
const ANO = 2026, NACIO = ANO - 969;

// La cuenta que se va armando de escena en escena (lamec → noe → diluvio → suma). n = renglones fijos; p = el nuevo.
const FILAS = [['MATUSALÉN → LAMEC', '187'], ['LAMEC → NOÉ', '+ 182'], ['NOÉ → DILUVIO', '+ 600']];
function cuenta(ctx, n, p, t, { y0 = 880, total = 0 } = {}) {
  for (let i = 0; i <= Math.min(n, 2); i++) {
    const a = i < n ? 1 : p;
    if (a <= 0) continue;
    const y = y0 + i * 105;
    txt(ctx, FILAS[i][0], 360, y, 46, t, 300 + i, { prog: a, weight: 700, outline: 0.2 });
    txt(ctx, FILAS[i][1], 830, y, 92, t, 310 + i, { prog: a, outline: 0.22, align: 'right' });
  }
  if (total > 0) {
    ln(ctx, [[600, y0 + 270], [880, y0 + 270]], t, 320, { w: 6, prog: total });
    txt(ctx, '= *969*', 830, y0 + 360, 120, t, 321, { prog: clamp((total - 0.4) / 0.4), outline: 0.22, align: 'right' });
  }
}
function lapida(ctx, x, footY, s, t, seed, prog = 1) {
  if (prog <= 0) return;
  const p = [[x - 120 * s, footY], [x - 120 * s, footY - 230 * s], ...ring(x, footY - 230 * s, 120 * s, 100 * s, Math.PI, TAU, 14), [x + 120 * s, footY]];
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: 5, close: true, prog, sk: 0.4 }); hatch(ctx, p, t, seed + 1, { gap: 8, a: 0.35 * prog, w: 1.4 });
  txt(ctx, 'MATUSALÉN', x, footY - 230 * s, 34 * s, t, seed + 2, { prog, weight: 700 });
  txt(ctx, '969', x, footY - 140 * s, 60 * s, t, seed + 3, { prog });
}
function castillo(ctx, x, footY, s, t, seed, prog = 1) {
  if (prog <= 0) return;
  const tw = (cx, w, h) => { const p = [[cx - w / 2, footY], [cx - w / 2, footY - h]]; for (let k = 0; k < 4; k++) { const a = cx - w / 2 + k * w / 4; p.push([a, footY - h - 22 * s], [a + w / 8, footY - h - 22 * s], [a + w / 8, footY - h], [a + w / 4, footY - h]); } p.push([cx + w / 2, footY]); return p; };
  for (const [cx, w, h] of [[x - 110 * s, 70 * s, 230 * s], [x + 110 * s, 70 * s, 230 * s], [x, 180 * s, 150 * s]]) {
    const p = tw(cx, w, h); fillPoly(ctx, p); ln(ctx, p, t, seed + cx, { w: 4, close: true, prog });
  }
  ln(ctx, ring(x, footY - 40 * s, 30 * s, 50 * s, Math.PI, TAU, 10), t, seed + 9, { w: 4, prog });
}

const SCENES = {
  hook(ctx, { t, local }) {
    nubeTormenta(ctx, 200, 560, 0.9, t, 1); nubeTormenta(ctx, 880, 600, 1.0, t, 2);
    arca(ctx, 820, 1030 + 8 * Math.sin(t * 1.1), 520, t, 3, { prof: 1.1 });
    const lvl = 1200 - 30 * clamp((local + 0.5) / 3);
    persona(ctx, 330, 1250, 600, t, 4, { tipo: 'anciano', barbaL: 2.3, baston: true, cara: 'miedo', dir: 1 });
    olas(ctx, -100, 1180, lvl, t, 5, { amp: 16, len: 240, rows: 3, bottom: 1330 });
    lluvia(ctx, t, 6, 0.85);
    titulo(ctx, '¿MATUSALÉN MURIÓ', 'EN EL *DILUVIO?*', t, local, { serie: 'SERIE EL DILUVIO · 3' });
  },

  edad(ctx, { t, local, c }) {
    const pg = () => hoja(ctx, 190, 300, 700, 500, t, 20, 1, { libro: 'GÉNESIS', cap: 5, pag: 7, mark: 9, rows: 10, notas: ['Lc 3:37', '1 Cr 1:3'] });
    const m = pg().mark;
    const pr = desde(local, 0.8, 0.6);
    if (m) {
      const e = easeOut(local / 0.6);
      lupa(ctx, m[0] - 120 + 16 * Math.sin(t * 1.7) + 260 * (1 - e), m[1] + 10 + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 120, 2.1, t, 21,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 22, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, 'GÉNESIS 5:27', t, local);
    const p2 = desde(local, c[1] - 0.2, 1.1);
    if (p2 > 0) {
      txt(ctx, `*${Math.round(969 * easeOut(p2))}*`, 540, 1010, 220, t, 23, { outline: 0.22 });
      txt(ctx, 'AÑOS', 540, 1170, 90, t, 24, { prog: desde(local, c[1] + 0.6, 0.3), outline: 0.22 });
    }
  },

  hoy(ctx, { t, local, c }) {
    const x0 = 160, x1 = 920, y = 860, pr = desde(local, 0.2, 1.4);
    ln(ctx, [[x0, y], [x0 + (x1 - x0) * pr, y]], t, 30, { w: 7, prog: 1 });
    castillo(ctx, x0 + 40, y - 30, 0.8, t, 31, desde(local, 0.1, 0.5));
    txt(ctx, String(NACIO), x0 + 40, y + 90, 90, t, 32, { prog: desde(local, 0.3, 0.3), outline: 0.22 });
    txt(ctx, 'NACE', x0 + 40, y - 330, 54, t, 33, { prog: desde(local, 0.4, 0.3), weight: 700, outline: 0.2 });
    const p2 = desde(local, c[1] - 0.2, 0.4);
    txt(ctx, `*${ANO}*`, x1 - 40, y + 90, 90, t, 34, { prog: p2, outline: 0.22 });
    txt(ctx, 'HOY', x1 - 40, y + 190, 60, t, 35, { prog: p2, weight: 700, outline: 0.2 });
    txt(ctx, '← *969 años* →', 540, y + 300, 66, t, 38, { prog: desde(local, c[1] + 0.3, 0.4), outline: 0.22 });
    // Matusalén camina por la línea del tiempo y termina con un celular en la mano
    const wx = x0 + 120 + (x1 - x0 - 200) * easeOut(desde(local, 0.3, c[1] + 0.3));
    const walking = local < c[1] + 0.5;
    const r = persona(ctx, wx, y - 20, 380, t, 36, { tipo: 'anciano', barbaL: 2.1, baston: walking, paso: walking ? 1.1 : 0, cara: 'feliz', brazos: walking ? 'normal' : 'mano', dir: walking ? 1 : -1 });
    if (!walking && r.manoAdelante) {
      const [hx, hy] = r.manoAdelante, ph = [[hx - 16, hy - 44], [hx + 16, hy - 44], [hx + 16, hy + 8], [hx - 16, hy + 8]];
      fillPoly(ctx, ph, INK, 0.95); fillPoly(ctx, [[hx - 11, hy - 38], [hx + 11, hy - 38], [hx + 11, hy], [hx - 11, hy]], '#7fc3e8', 0.9);
      txt(ctx, '!', hx - 20, hy - 130, 90, t, 37, { prog: desde(local, c[1] + 0.6, 0.2), outline: 0.2 });
    }
    for (let k = 1; k < 10; k++) ln(ctx, [[x0 + k * (x1 - x0) / 10, y - 14], [x0 + k * (x1 - x0) / 10, y + 14]], t, 40 + k, { w: 3, alpha: 0.7 * clamp(pr * 10 - k) });
  },

  lamec(ctx, { t, local, c }) {
    txt(ctx, 'HAGAMOS CUENTAS', 540, 250, 80, t, 50, { prog: local / 0.35, outline: 0.22 });
    persona(ctx, 380, 730, 400, t, 51, { tipo: 'anciano', barbaL: 1.3, cara: 'feliz', brazos: 'carga', dir: 1 });
    // el presentador contando con los dedos («hagamos cuentas»); sale por la derecha cuando nace Lamec
    const sal = easeIn(desde(local, c[1] - 0.35, 0.4));
    if (sal < 1) pic(ctx, '25-contando-dedos', 865 + 320 * sal, 735, 420, t, 56, { pop: local - 0.15, alpha: 1 - sal });
    const p2 = desde(local, c[1] - 0.1, 0.4);
    if (p2 > 0) { persona(ctx, 640, 730, 200 * back(p2), t, 53, { tipo: 'nino', cara: 'feliz', dir: -1, brazos: 'arriba' }); txt(ctx, 'LAMEC', 650, 785, 50, t, 54, { prog: p2, weight: 700, outline: 0.2 }); }
    ln(ctx, [[160, 735], [920, 737]], t, 55, { w: 3, alpha: 0.6 });
    cuenta(ctx, 0, desde(local, 0.7, 0.4), t);
  },

  noe(ctx, { t, local }) {
    persona(ctx, 380, 730, 400, t, 60, { tipo: 'hombre', barba: true, cara: 'feliz', brazos: 'carga', dir: 1 });
    txt(ctx, 'LAMEC · *182*', 420, 250, 76, t, 61, { prog: desde(local, 0.2, 0.3), outline: 0.22 });
    const p = desde(local, 0.7, 0.4);
    if (p > 0) { persona(ctx, 640, 730, 200 * back(p), t, 62, { tipo: 'nino', cara: 'feliz', dir: -1, brazos: 'arriba' }); txt(ctx, 'NOÉ', 650, 785, 50, t, 63, { prog: p, weight: 700, outline: 0.2 }); }
    ln(ctx, [[160, 735], [920, 737]], t, 64, { w: 3, alpha: 0.6 });
    cuenta(ctx, 1, desde(local, 0.4, 0.4), t);
  },

  diluvio(ctx, { t, local }) {
    nubeTormenta(ctx, 700, 300, 0.65, t, 70); nubeTormenta(ctx, 1020, 340, 0.6, t, 71);
    arca(ctx, 700, 720 + 6 * Math.sin(t * 1.2), 420, t, 72, { prof: 1.2 });
    persona(ctx, 300, 790, 360, t, 73, { tipo: 'anciano', barbaL: 1.6, cara: 'serio', brazos: 'arriba', dir: 1 });
    txt(ctx, 'NOÉ · *600*', 270, 300, 76, t, 74, { prog: desde(local, 0.3, 0.3), outline: 0.22 });
    olas(ctx, -100, 1180, 760, t, 75, { amp: 10, len: 220, rows: 2, bottom: 800 });
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, 800); ctx.clip(); lluvia(ctx, t, 76, 0.7); ctx.restore();
    cuenta(ctx, 2, desde(local, 0.6, 0.4), t);
  },

  suma(ctx, { t, local, c }) {
    txt(ctx, 'MATUSALÉN', 540, 420, 90, t, 80, { prog: local / 0.3, outline: 0.22 });
    txt(ctx, 'vivió 969', 540, 540, 70, t, 81, { prog: desde(local, 0.2, 0.3), weight: 700, outline: 0.2 });
    const tot = desde(local, c[1] - 0.3, 0.8);
    cuenta(ctx, 3, 1, t, { total: tot });
    if (tot >= 1) ln(ctx, ring(735, 1240, 170, 80, 0, TAU, 24), t, 82, { col: RED, w: 7, prog: desde(local, c[1] + 0.6, 0.5) });
  },

  mismo(ctx, { t, local }) {
    ln(ctx, [[-60, 1150], [1140, 1152]], t, 90, { w: 4 }); suelo(ctx, 1150, t, 91, { x0: -60, x1: 540, n: 6 });
    lapida(ctx, 270, 1150, 1.25, t, 92, local / 0.5);
    nubeTormenta(ctx, 800, 560, 0.75, t, 93, clamp(local / 0.4));
    ctx.save(); ctx.beginPath(); ctx.rect(560, 600, 520, 560); ctx.clip(); lluvia(ctx, t, 94, 0.9); ctx.restore();
    olas(ctx, 560, 1180, 1080, t, 95, { amp: 14, len: 200, rows: 3, bottom: 1160 });
    const p = desde(local, 0.5, 0.5);
    ln(ctx, [[150, 380], [150, 330], [930, 330], [930, 380]], t, 96, { col: RED, w: 7, prog: p });
    txt(ctx, '*EL MISMO AÑO*', 540, 260, 100, t, 97, { prog: desde(local, 0.6, 0.3), outline: 0.22 });
    txt(ctx, 'MURIÓ', 270, 1240, 60, t, 98, { prog: desde(local, 0.3, 0.3), weight: 700, outline: 0.2 });
    txt(ctx, 'DILUVIO', 820, 1240, 60, t, 99, { prog: desde(local, 0.5, 0.3), weight: 700, outline: 0.2 });
  },

  tradicion(ctx, { t, local, c }) {
    const p2 = desde(local, c[1] - 0.2, 0.5), up = easeIn(clamp(p2 * 1.3));
    ctx.save(); ctx.translate(0, -230 * up); ctx.globalAlpha *= 1 - up;
    rollo(ctx, 540, 640, 700, 420, t, 100, local / 0.6);
    txt(ctx, 'TRADICIÓN JUDÍA', 540, 320, 70, t, 101, { prog: desde(local, 0.3, 0.3), outline: 0.22 });
    txt(ctx, 'murió una semana antes', 540, 940, 58, t, 102, { prog: desde(local, 1.2, 0.4), weight: 700, outline: 0.2 });
    ctx.restore();
    if (p2 > 0) {
      cita(ctx, 'GÉNESIS 7:10', t, local - c[1] + 0.3, { y: 640, size: 74 });
      // siete días: siete casillas que se tachan una por una
      for (let k = 0; k < 7; k++) {
        const x = 77 + k * 135, y = 780, a = desde(local, c[1] + 0.2 + k * 0.32, 0.25);
        const box = [[x, y], [x + 115, y], [x + 115, y + 130], [x, y + 130]];
        ln(ctx, box, t, 110 + k, { w: 4, close: true, prog: p2 });
        txt(ctx, String(k + 1), x + 57, y + 45, 46, t, 120 + k, { prog: p2, weight: 700 });
        if (a > 0) { ln(ctx, [[x + 15, y + 70], [x + 100, y + 120]], t, 130 + k, { col: RED, w: 6, prog: a }); ln(ctx, [[x + 100, y + 70], [x + 15, y + 120]], t, 140 + k, { col: RED, w: 6, prog: a }); }
      }
      const rain = desde(local, c[1] + 2.5, 0.6);
      arca(ctx, 540, 1250, 640, t, 150, { prof: 1.2, puerta: 1 - rain, suelo: 1290, prog: p2 });
      if (rain > 0) { nubeTormenta(ctx, 140, 1070, 0.45, t, 151, rain); nubeTormenta(ctx, 950, 1080, 0.45, t, 152, rain); }
      txt(ctx, '*7 DÍAS*', 540, 1000, 100, t, 153, { prog: desde(local, c[1] + 2.4, 0.3), outline: 0.22 });
    }
  },

  cierre(ctx, { t, local, c }) {
    // Enoc sube a la luz; abajo, su hijo Matusalén lo mira
    const g = ctx.createRadialGradient(540, 300, 20, 540, 300, 520);
    g.addColorStop(0, 'rgba(243,240,232,0.35)'); g.addColorStop(1, 'rgba(243,240,232,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 900);
    for (let k = 0; k < 12; k++) { const a = Math.PI / 2 + (k - 5.5) * 0.12; ln(ctx, [[540 + Math.cos(a) * 120, 250 + Math.sin(a) * 120], [540 + Math.cos(a) * 560, 250 + Math.sin(a) * 560]], t, 160 + k, { w: 3, alpha: 0.4, dash: [20, 16] }); }
    const rise = easeOut(desde(local, 0.3, 2.5));
    persona(ctx, 540, 860 - 300 * rise, 330, t, 170, { tipo: 'hombre', barba: true, cara: 'feliz', brazos: 'arriba', alpha: 1 - 0.5 * rise });
    txt(ctx, 'ENOC', 760, 700 - 300 * rise, 60, t, 171, { prog: desde(local, 0.3, 0.3), outline: 0.22 });
    cita(ctx, 'GÉNESIS 5:24', t, local, { y: 205 });
    const p2 = desde(local, c[1] - 0.2, 0.5);
    if (p2 > 0) {
      persona(ctx, 540, 1280, 380, t, 172, { tipo: 'anciano', barbaL: 2.1, baston: true, cara: 'feliz', brazos: 'normal', prog: p2 });
      txt(ctx, 'MATUSALÉN · 969', 540, 1330 - 380 - 60, 56, t, 173, { prog: p2, weight: 700, outline: 0.2 });
      flecha(ctx, [770, 1050], [700, 700 - 300 * rise], -0.3, t, 174, desde(local, c[1] + 0.4, 0.5), { col: RED, w: 6 });
      txt(ctx, 'HIJO', 860, 1100, 56, t, 175, { prog: desde(local, c[1] + 0.6, 0.3), outline: 0.22 });
      txt(ctx, 'PAPÁ', 860, 560 - 300 * rise + 300, 56, t, 176, { prog: desde(local, c[1] + 0.8, 0.3), outline: 0.22 });
    }
  },
};

const FOCUS = { hook: [540, 950], edad: [540, 800], hoy: [540, 800], lamec: [540, 850], noe: [540, 850], diluvio: [540, 850],
  suma: [540, 900], mismo: [540, 850], tradicion: [540, 850], cierre: [540, 800] };
export const draw = hacerDraw(SCENES, FOCUS);
