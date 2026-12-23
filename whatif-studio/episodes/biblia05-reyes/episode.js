// Canal Biblia a Lápiz · Short (tipo 3, mitos) — «¿Eran tres reyes magos?»
// Mateo 2:1 «unos magos vinieron del oriente»: no dice cuántos ni que fueran reyes. El 3 sale de los regalos (2:11);
// «reyes» viene del Salmo 72:10; Melchor, Gaspar y Baltasar aparecen siglos después (mosaico de Rávena, siglo VI, con
// gorros frigios). Entraron en una casa (2:11), y Herodes mandó matar niños de hasta dos años (2:16).
// Jesús no se dibuja (falta el dibujo del dueño): solo su nombre en rojo.
import { INK, RED, GOLD, clamp, easeOut, easeIn, back, hz, ln, ring, pic, txt, hoja, lupa, rollo, flecha, sol, cargar } from '../../biblia/lapiz.js';
import { persona, camello, casa, palmera, cerros, suelo } from '../../biblia/gente.js';
import { estrella, cofre, incienso, mirra, pesebre, mosaico, corona, sombreroBrujo } from '../../biblia/piezas.js';
import { hacerDraw, titulo, cita, desde } from '../../biblia/short.js';

const NAMES = ['13-leyendo', '08-confundido-busto', '12-explicando', '11-senalando-arriba'];
export async function setup() { await cargar(NAMES); }

const TAU = Math.PI * 2;
const COL = ['#e9a23b', '#58b6c8', '#c86ab0'];   // túnicas de los tres magos (contorno de color)

// Caravana: magos caminando delante de sus camellos. x0 = posición del primero; k = escala; dir = hacia dónde.
function caravana(ctx, x0, G, k, t, seed, { dir = 1, n = 3, corona: cor = true, gorro = false, paso = 1.1 } = {}) {
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 - dir * i * 330 * k;
    camello(ctx, x - dir * 150 * k, G, 0.62 * k, t, seed + i * 10, { dir, paso, fase: i * 1.3 });
    persona(ctx, x + dir * 60 * k, G, 300 * k, t, seed + i * 10 + 5, { tipo: 'rey', dir, paso, fase: i * 1.3 + 0.5, col: COL[i % 3], corona: cor, gorro, brazos: i === 0 ? 'senalar' : 'normal' });
  }
}
function cielo(ctx, t, seed, n = 40, y1 = 900) {
  for (let i = 0; i < n; i++) {
    const x = hz(seed + i) * 1080, y = 80 + hz(seed + i * 3) * (y1 - 80), tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
    ctx.fillStyle = `rgba(243,240,232,${0.25 + 0.5 * tw})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + hz(i * 7) * 2.2, 0, TAU); ctx.fill();
  }
}

const SCENES = {
  hook(ctx, { t, local }) {
    cielo(ctx, t, 1, 50, 1000);
    estrella(ctx, 820, 560, 70, t, 2, { cola: 1 });
    cerros(ctx, 1120, t, 3, { amp: 60, alpha: 0.5 });
    ln(ctx, [[-60, 1250], [1140, 1252]], t, 4, { w: 4 }); suelo(ctx, 1250, t, 5, { x0: -60, x1: 1140, n: 12 });
    caravana(ctx, 760 + 70 * local, 1250, 1.05, t, 10);
    titulo(ctx, '¿ERAN *TRES*', 'REYES MAGOS?', t, local);
  },

  texto(ctx, { t, local, c }) {
    const pg = () => hoja(ctx, 190, 300, 700, 560, t, 20, 1, { libro: 'MATEO', cap: 2, pag: 1101, mark: 2, rows: 11, notas: ['Lc 2:4', 'Nm 24:17'] });
    const m = pg().mark;
    const pr = desde(local, c[1] - 0.5, 0.6);
    if (m) {
      const e = easeOut(local / 0.6);
      lupa(ctx, m[0] - 120 + 16 * Math.sin(t * 1.7) + 260 * (1 - e), m[1] + 10 + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 120, 2.1, t, 21,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 22, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, 'MATEO 2:1', t, local);
    // abajo: la caravana chiquita llega desde el oriente (derecha), con la estrella
    const p2 = desde(local, c[1] - 0.2, 0.5);
    if (p2 > 0) {
      ctx.save(); ctx.globalAlpha *= p2;
      sol(ctx, 1010, 1255, 70, t, 23);
      ln(ctx, [[-60, 1260], [1140, 1262]], t, 24, { w: 4 });
      estrella(ctx, 420, 960, 34, t, 25, { cola: 0.6 });
      caravana(ctx, 380 + 260 * (1 - easeOut(clamp((local - c[1] + 0.2) / 2.2))), 1260, 0.5, t, 30, { dir: -1 });
      txt(ctx, 'ORIENTE →', 900, 1150, 50, t, 26, { weight: 700, outline: 0.2 });
      ctx.restore();
    }
  },

  cuantos(ctx, { t, local, c }) {
    const nums = ['¿2?', '¿3?', '¿5?', '¿12?', '¿3?', '¿7?'];
    const caido = local > c[1] + 0.5;
    if (!caido || local < c[1]) txt(ctx, nums[Math.floor(Math.max(0, local) / 0.32) % nums.length], 540, 330, 190, t, 40, { outline: 0.22 });
    else txt(ctx, '¿*REYES*?', 540, 330, 150, t, 41, { outline: 0.22, prog: desde(local, c[1] + 0.5, 0.25) });
    const xs = [250, 540, 830];
    xs.forEach((x, i) => {
      const hd = persona(ctx, x, 1300, 470, t, 42 + i, { tipo: 'rey', col: COL[i], cara: caido ? 'miedo' : 'serio', corona: !caido, dir: i === 2 ? -1 : 1 });
      if (!caido) txt(ctx, '?', x + 70, 700 - 8 * Math.sin(t * 4 + i), 110, t, 50 + i, { prog: desde(local, 0.25 + i * 0.15, 0.25), outline: 0.2 });
      else if (hd?.cabeza) {   // la corona salta y cae
        const a = local - c[1] - 0.5, [hx, hy] = hd.cabeza, r = 470 * 0.082;
        const fx = hx + (i - 1) * 160 * a + 40, fy = hy + r * 0.08 - 420 * a + 1500 * a * a;
        if (fy < 1290) corona(ctx, fx, fy, r * 1.6, t, 55 + i, { rot: (i - 1 + 0.6) * a * 7 });
        else corona(ctx, fx, 1290, r * 1.6, t, 55 + i, { rot: 1.4 + i * 0.3 });
      }
    });
  },

  regalos(ctx, { t, local, c }) {
    txt(ctx, '*3*', 540, 400, 300, t, 60, { prog: local / 0.3, outline: 0.22 });
    const g = (k) => desde(local, c[1] + 0.2 + k * 0.5, 0.35);
    const pop = (k) => back(clamp(g(k)));
    if (g(0) > 0) { cofre(ctx, 220, 1120, 230 * pop(0), t, 61); txt(ctx, 'ORO', 220, 1220, 60, t, 62, { outline: 0.2, prog: g(0) }); }
    if (g(1) > 0) { incienso(ctx, 540, 1120, 220 * pop(1), t, 63); txt(ctx, 'INCIENSO', 540, 1220, 60, t, 64, { outline: 0.2, prog: g(1) }); }
    if (g(2) > 0) { mirra(ctx, 860, 1120, 250 * pop(2), t, 65); txt(ctx, 'MIRRA', 860, 1220, 60, t, 66, { outline: 0.2, prog: g(2) }); }
    for (let k = 0; k < 3; k++) if (g(k) > 0.5) flecha(ctx, [220 + k * 320, 760], [470 + k * 70, 560], (k - 1) * -0.2, t, 67 + k, clamp((g(k) - 0.5) * 2), { col: RED, w: 5 });
  },

  magos(ctx, { t, local, c }) {
    const p2 = desde(local, c[1] - 0.1, 0.5), out = easeIn(clamp(p2 * 1.4));
    if (out < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - out; ctx.translate(0, -300 * out);
      sombreroBrujo(ctx, 540, 900, 1.3, t, 70, local / 0.6);
      const px = desde(local, 0.9, 0.35);
      if (px > 0) { ln(ctx, [[260, 380], [820, 1000]], t, 71, { col: RED, w: 14, prog: px }); ln(ctx, [[820, 380], [260, 1000]], t, 72, { col: RED, w: 14, prog: desde(local, 1.1, 0.35) }); }
      txt(ctx, 'BRUJOS', 540, 1120, 90, t, 73, { outline: 0.22, prog: desde(local, 0.3, 0.3) });
      ctx.restore();
    }
    if (p2 > 0) {
      ctx.save(); ctx.globalAlpha *= p2;
      cielo(ctx, t, 74, 60, 820);
      const st = [[200, 300], [330, 420], [470, 360], [600, 470], [760, 390], [900, 300]];
      st.forEach(([x, y], i) => estrella(ctx, x, y, 22, t, 75 + i));
      ln(ctx, st, t, 82, { w: 2.5, dash: [10, 12], alpha: 0.8, prog: desde(local, c[1] + 0.3, 1.0) });
      persona(ctx, 380, 1310, 470, t, 83, { tipo: 'rey', corona: false, gorro: true, col: COL[0], brazos: 'senalar', dir: 1, cara: 'feliz' });
      rollo(ctx, 760, 1090, 300, 190, t, 84, desde(local, c[1] + 0.4, 0.5));
      txt(ctx, 'SABIOS', 760, 880, 80, t, 85, { outline: 0.22, prog: desde(local, c[1] + 0.6, 0.3) });
      ctx.restore();
    }
  },

  salmo(ctx, { t, local, c }) {
    const pg = () => hoja(ctx, 190, 300, 700, 540, t, 90, 1, { libro: 'SALMOS', cap: 72, pag: 612, mark: 10, rows: 11, notas: ['Is 60:3', '1 R 10:10'] });
    const m = pg().mark;
    const pr = desde(local, c[1] - 0.4, 0.6);
    if (m) {
      const e = easeOut(local / 0.6);
      lupa(ctx, m[0] - 120 + 16 * Math.sin(t * 1.7) + 260 * (1 - e), m[1] + 10 + 10 * Math.sin(t * 2.2) + 300 * (1 - e), 120, 2.1, t, 91,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 92, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, 'SALMO 72:10', t, local);
    // abajo, los tres magos con gorro; en la segunda frase les «caen» las coronas
    const xs = [280, 540, 800];
    xs.forEach((x, i) => {
      const hd = persona(ctx, x, 1320, 330, t, 93 + i, { tipo: 'rey', corona: false, gorro: true, col: COL[i], dir: i === 2 ? -1 : 1 });
      const a = desde(local, c[1] + 0.3 + i * 0.25, 0.45);
      if (a > 0 && hd?.cabeza) { const r = 330 * 0.082; corona(ctx, hd.cabeza[0], lerpY(hd.cabeza[1] - 500, hd.cabeza[1] - r * 0.5, easeIn(a)), r * 1.7, t, 97 + i); }
    });
  },

  nombres(ctx, { t, local, c }) {
    const fx = 110, fy = 300, fw = 860, fh = 760;
    mosaico(ctx, fx, fy, fw, fh, t, 100, () => {
      [260, 540, 820].forEach((x, i) => persona(ctx, x, fy + fh - 40, 470, t, 101 + i, { tipo: 'rey', corona: false, gorro: true, col: COL[i], paso: 0.6, fase: i, brazos: 'carga' }));
      ln(ctx, [[fx, fy + fh - 40], [fx + fw, fy + fh - 40]], t, 104, { w: 3, alpha: 0.7 });
    }, { prog: local / 0.5 });
    ['MELCHOR', 'GASPAR', 'BALTASAR'].forEach((n, i) => txt(ctx, n, 260 + i * 280, fy + 70, 56, t, 105 + i, { prog: desde(local, 0.4 + i * 0.5, 0.25), outline: 0.25 }));
    const p2 = desde(local, c[1], 0.6);
    if (p2 > 0) {
      ln(ctx, [[150, 1200], [930, 1200]], t, 110, { w: 5, prog: p2 });
      flecha(ctx, [860, 1200], [935, 1200], 0, t, 111, p2, { col: INK, w: 5 });
      txt(ctx, 'JESÚS', 160, 1270, 46, t, 112, { prog: p2, weight: 700, outline: 0.2, col: RED });
      txt(ctx, '*SIGLO VI*', 860, 1270, 52, t, 113, { prog: desde(local, c[1] + 0.4, 0.3), outline: 0.2 });
      for (let k = 0; k < 6; k++) ln(ctx, [[150 + k * 130, 1185], [150 + k * 130, 1215]], t, 114 + k, { w: 4, prog: p2 });
      txt(ctx, 'mosaico de Rávena, Italia', 540, 1120, 44, t, 120, { prog: desde(local, c[1] + 0.6, 0.3), weight: 700, outline: 0.2 });
    }
  },

  casa(ctx, { t, local, c }) {
    cielo(ctx, t, 130, 40, 700);
    cita(ctx, 'MATEO 2:11', t, local - c[1] + 0.3);
    const p2 = desde(local, c[1] - 0.1, 0.5), sl = easeIn(clamp(p2 * 1.3));
    estrella(ctx, 540, 440, 60, t, 131, { cola: 0.35 });
    if (sl < 1) {
      ctx.save(); ctx.translate(-900 * sl, 0);
      pesebre(ctx, 540, 1250, 460, t, 132, { prog: local / 0.5 });
      const px = desde(local, 0.9, 0.3);
      if (px > 0) { ln(ctx, [[280, 830], [800, 1290]], t, 133, { col: RED, w: 14, prog: px }); ln(ctx, [[800, 830], [280, 1290]], t, 134, { col: RED, w: 14, prog: desde(local, 1.05, 0.3) }); }
      ctx.restore();
    }
    if (p2 > 0) {
      ctx.save(); ctx.translate(900 * (1 - easeOut(p2)), 0);
      ln(ctx, [[-60, 1270], [1140, 1272]], t, 135, { w: 4 });
      palmera(ctx, 160, 1270, 420, t, 136);
      casa(ctx, 560, 1270, 520, 330, t, 137, { luz: true });
      ctx.restore();
      txt(ctx, '*CASA*', 560, 800, 110, t, 138, { prog: desde(local, c[1] + 0.4, 0.3), outline: 0.22 });
    }
  },

  edad(ctx, { t, local, c }) {
    cita(ctx, 'MATEO 2:16', t, local);
    persona(ctx, 250, 1000, 520, t, 140, { tipo: 'rey', cara: 'grito', brazos: 'senalar', col: '#9a9a9a' });
    txt(ctx, 'HERODES', 250, 1070, 54, t, 141, { prog: desde(local, 0.2, 0.3), weight: 700, outline: 0.2 });
    txt(ctx, 'HASTA', 730, 470, 70, t, 142, { prog: desde(local, 0.4, 0.3), outline: 0.22 });
    txt(ctx, '*2 AÑOS*', 730, 600, 150, t, 143, { prog: desde(local, 0.7, 0.3), outline: 0.22 });
    const p2 = desde(local, c[1] - 0.1, 0.5);
    if (p2 > 0) {
      const x0 = 140, x1 = 940, y = 1210;
      ln(ctx, [[x0, y], [x1, y]], t, 144, { w: 6, prog: p2 });
      for (let k = 0; k <= 2; k++) ln(ctx, [[x0 + k * (x1 - x0) / 2, y - 22], [x0 + k * (x1 - x0) / 2, y + 22]], t, 145 + k, { w: 5, prog: p2 });
      txt(ctx, 'recién nacido', x0 + 40, y + 70, 42, t, 148, { prog: p2, weight: 700, outline: 0.2 });
      txt(ctx, '1 año', (x0 + x1) / 2, y + 70, 42, t, 149, { prog: p2, weight: 700, outline: 0.2 });
      txt(ctx, '2 años', x1 - 20, y + 70, 42, t, 150, { prog: p2, weight: 700, outline: 0.2 });
      const mv = easeOut(desde(local, c[1] + 0.4, 1.4)), mx = x0 + (x1 - x0) * 0.6 * mv;
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(mx, y, 18, 0, TAU); ctx.fill();
      txt(ctx, '~JESÚS~', mx, y - 70, 64, t, 151, { prog: desde(local, c[1] + 0.2, 0.3), outline: 0.22 });
    }
  },

  cierre(ctx, { t, local, c }) {
    cielo(ctx, t, 160, 50, 900);
    cerros(ctx, 1110, t, 161, { amp: 60, alpha: 0.5 });
    ln(ctx, [[-60, 1250], [1140, 1252]], t, 162, { w: 4 }); suelo(ctx, 1250, t, 163, { x0: -60, x1: 1140, n: 12 });
    const p2 = desde(local, c[1] - 0.2, 0.6);
    casa(ctx, 900, 1250, 360, 260, t, 164, { luz: true });
    const sy = 560 + 80 * easeOut(p2);
    estrella(ctx, 900, sy, 60 + 14 * p2, t, 165, { cola: 0.5 + 0.5 * p2 });
    if (p2 > 0) for (let k = 0; k < 9; k++) {   // rayos sobre la casa
      const a = Math.PI / 2 + (k - 4) * 0.13;
      ln(ctx, [[900 + Math.cos(a) * 90, sy + Math.sin(a) * 90], [900 + Math.cos(a) * (260 + 60 * p2), sy + Math.sin(a) * (260 + 60 * p2)]], t, 166 + k, { w: 3, alpha: 0.6 * p2, dash: [18, 14] });
    }
    caravana(ctx, 120 + 90 * local, 1250, 0.8, t, 175, { gorro: true, corona: false });
  },
};
function lerpY(a, b, u) { return a + (b - a) * u; }

const FOCUS = { hook: [540, 900], texto: [540, 760], cuantos: [540, 900], regalos: [540, 800], magos: [540, 800], salmo: [540, 800],
  nombres: [540, 760], casa: [540, 900], edad: [540, 900], cierre: [600, 950] };
export const draw = hacerDraw(SCENES, FOCUS);
