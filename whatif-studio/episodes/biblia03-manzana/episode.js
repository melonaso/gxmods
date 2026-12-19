// Canal Biblia a Lápiz · Short 3 (tipo «mitos»): «¿Eva se comió una manzana?»
// Génesis 3:6 dice «fruto», sin decir cuál. La manzana llegó por el latín (malum = mal; mālum = manzana) y por los
// cuadros (Durero, 1504). Los rabinos antiguos decían higo, uva o trigo (Talmud, Berajot 40a); Miguel Ángel pintó una
// higuera en la Capilla Sixtina. Cierre: Génesis 3:15, la primera promesa del Salvador (en rojo, como la letra roja).
// Si existe biblia/stock/durero.png (grabado de Durero pasado a línea blanca) se usa en el cuadro; si no, se dibuja.
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, IMG, cargar, clamp, easeOut, easeIn, back, hz, boil, ln, ring, pic, txt, caption, hoja, lupa, cruz,
  rollo, flecha, hatch, fillPoly, manzana, higo, uvas, trigo, hojaHiguera, arbol, serpiente, marco } from '../../biblia/lapiz.js';

const NAMES = ['08-confundido-busto', '13-leyendo', '12-explicando', '11-senalando-arriba', '15-busto-otro-angulo-sorpresa',
  '07-preocupado-perfil', '16-festejando', 'extra-signos-pregunta'];
const STOCK = new URL('../../biblia/stock/', import.meta.url);

export async function setup() {
  await cargar(NAMES);
  for (const n of ['durero', 'sixtina']) {   // opcionales
    try { await cargar([], { [n]: new URL(n + '.png', STOCK) }); } catch (e) { /* se dibuja a mano */ }
  }
}

const cues = (s) => s.cueTimes.map((x) => x[0]);

const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local);
    // la manzana mordida baja colgando de una rama y se mece (ya se mueve en el cuadro 1)
    const sw = Math.sin(t * 2.2) * 0.12 * (1 + 0.6 * Math.exp(-L * 2)), drop = 120 * (1 - easeOut(L / 0.6));
    ln(ctx, [[-40, 400], [300, 450], [560, 430], [900, 370], [1120, 390]], t, 1, { w: 14, sk: 0.5 });
    for (const [x, y, a] of [[220, 438, 2.2], [420, 442, 0.8], [760, 400, 2.3], [960, 375, 0.9]]) ln(ctx, [[x, y], [x + Math.cos(a) * 34, y + Math.sin(a) * 34]], t, x, { w: 5 });
    hatch(ctx, [[-40, 406], [1120, 396], [1120, 384], [-40, 394]], t, 2, { gap: 5, a: 0.5 });
    ctx.save(); ctx.translate(560, 430); ctx.rotate(sw); ctx.translate(-560, -430 + drop);
    ln(ctx, [[560, 430], [560, 540]], t, 3, { w: 6 });
    manzana(ctx, 560, 760, 190, t, 4, { mordida: true });
    ctx.restore();
    pic(ctx, '08-confundido-busto', 850, 1320, 380, t, 5, { pop: L - 0.1 });
    txt(ctx, '¿EVA SE COMIÓ', 540, 165, 88, t, 6, { outline: 0.25, maxW: 860 });
    txt(ctx, '*UNA MANZANA?*', 540, 275, 100, t, 7, { outline: 0.25, maxW: 900 });
  },

  texto(ctx, { t, local, s }) {
    const c = cues(s);
    const pg = () => hoja(ctx, 190, 300, 700, 720, t, 10, 1, { libro: 'GÉNESIS', cap: 3, pag: 4, mark: 9, rows: 14, notas: ['Ro 5:12', '1 Ti 2:14'] });
    const r = pg(), m = r.mark;
    // el renglón del versículo 6 se subraya en rojo y la lupa lo agranda
    const pr = (local - c[1]) / 0.5;
    if (m) {
      const lx = m[0] - 120 + 18 * Math.sin(t * 1.7), ly = m[1] + 10 + 10 * Math.sin(t * 2.3);
      const e = easeOut(local / 0.6);
      lupa(ctx, lx + 260 * (1 - e), ly + 300 * (1 - e), 120, 2.1, t, 11, () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 12, { col: RED, w: 5, prog: pr }); });
    }
    txt(ctx, 'GÉNESIS 3:6', 540, 200, 96, t, 13, { prog: local / 0.4 });
    txt(ctx, '«tomó de su *fruto*,', 540, 1110, 70, t, 14, { prog: pr, weight: 700, outline: 0.2 });
    txt(ctx, 'y comió»', 540, 1200, 70, t, 15, { prog: pr - 0.4, weight: 700, outline: 0.2 });
    if (pr > 1) ln(ctx, [[560, 1145], [760, 1140]], t, 16, { col: RED, w: 7, prog: (pr - 1) / 0.3, sk: 0.4 });
  },

  fruto(ctx, { t, local, s }) {
    const c = cues(s);
    txt(ctx, 'FRUTO', 540, 260, 150, t, 20, { prog: local / 0.3 });
    // fruta genérica con un «?» adentro
    const k = back(local / 0.35), bob = Math.sin(t * 2) * 8;
    ctx.save(); ctx.translate(540, 700 + bob); ctx.scale(k, k); ctx.translate(-540, -700);
    const blob = ring(540, 700, 200, 190, 0, Math.PI * 2, 30).map(([x, y], i) => [x + Math.sin(i * 1.3) * 6, y + Math.cos(i * 0.9) * 6]);
    fillPoly(ctx, blob); ln(ctx, blob, t, 21, { w: 7, close: true, sk: 0.5, dash: [26, 16] });
    txt(ctx, '?', 540, 700, 220, t, 22);
    ctx.restore();
    // la manzana tachada
    const pc = (local - c[1]) / 0.5;
    if (pc > 0) {
      manzana(ctx, 820, 1040, 90, t, 23, { prog: pc * 2 });
      if (pc > 0.5) { ln(ctx, [[700, 920], [940, 1160]], t, 24, { col: RED, w: 12, prog: (pc - 0.5) * 3, sk: 0.4 }); ln(ctx, [[940, 920], [700, 1160]], t, 25, { col: RED, w: 12, prog: (pc - 0.7) * 3, sk: 0.4 }); }
    }
    pic(ctx, 'extra-signos-pregunta', 260, 1130, 150, t, 26, { pop: local - 0.4 });
  },

  latin(ctx, { t, local, s }) {
    const c = cues(s);
    rollo(ctx, 540, 640, 560, 380, t, 30, local / 0.8);
    pic(ctx, '15-busto-otro-angulo-sorpresa', 230, 1330, 400, t, 31, { pop: local - 0.1 });
    txt(ctx, '¿DE DÓNDE SALIÓ?', 540, 230, 92, t, 32, { prog: local / 0.4 });
    const pl = (local - c[1]) / 0.35;
    if (pl > 0) txt(ctx, '*LATÍN*', 540, 640, 130, t, 33, { prog: pl });
    if (pl > 0.5) txt(ctx, 'la Biblia de la Edad Media', 540, 900, 50, t, 34, { prog: pl - 0.5, weight: 700 });
  },

  malum(ctx, { t, local, s }) {
    const c = cues(s);
    txt(ctx, 'MALUM', 540, 300, 170, t, 40, { prog: local / 0.35 });
    // dos flechas: a «mal» (nube de tormenta rayada) y a «manzana»
    flecha(ctx, [420, 400], [270, 640], 60, t, 41, (local - 0.3) / 0.4, { col: INK });
    txt(ctx, '«mal»', 270, 720, 80, t, 42, { prog: (local - 0.6) / 0.3, weight: 700 });
    if (local > 0.8) {   // nube oscura con rayo
      const cl = [];
      for (let i = 0; i < 6; i++) cl.push(...ring(170 + i * 40, 860 + (i % 2) * -18, 40, 34, Math.PI * 0.9, Math.PI * 2.1, 6));
      const pc = clamp((local - 0.8) / 0.3);
      fillPoly(ctx, cl, BG, pc); ln(ctx, cl, t, 43, { w: 5, prog: pc, sk: 0.4 });
      if (pc >= 1) { hatch(ctx, cl, t, 44, { gap: 7, a: 0.5, cross: true }); ln(ctx, [[280, 900], [255, 960], [285, 960], [255, 1030]], t, 45, { w: 6 }); }
    }
    const p2 = (local - c[1]) / 0.4;
    flecha(ctx, [660, 400], [810, 640], 60, t, 46, p2, { col: RED });
    txt(ctx, '«manzana»', 810, 720, 80, t, 47, { prog: p2 - 0.3, weight: 700 });
    if (p2 > 0.3) manzana(ctx, 810, 920, 100, t, 48, { prog: (p2 - 0.3) * 2 });
    pic(ctx, '12-explicando', 540, 1330, 330, t, 49, { pop: local - 0.2 });
  },

  arbol(ctx, { t, local, s }) {
    const c = cues(s);
    const fp = (local - c[1]) / 0.8;
    arbol(ctx, 540, 1200, 780, t, 50, local / 0.9, { nFrutas: 8, frutaProg: fp, fruta: (g, x, y, i, p) => manzana(g, x, y + 30, 42, t, 60 + i, { prog: p * 2, rot: (hz(i) - 0.5) * 0.5 }) });
    txt(ctx, 'del bien y del *mal*', 540, 200, 84, t, 51, { prog: local / 0.4, outline: 0.22 });
    if (fp > 0) txt(ctx, '= ¿manzano?', 540, 310, 70, t, 52, { prog: fp, weight: 700, outline: 0.22 });
  },

  cuadros(ctx, { t, local, s }) {
    const c = cues(s);
    const x = 200, y = 330, w = 680, h = 840;
    marco(ctx, x, y, w, h, t, 70, () => {
      if (IMG.durero) {
        const im = IMG.durero, k = Math.max(w / im.width, h / im.height) * (1.02 + 0.06 * clamp(local / 4));
        ctx.drawImage(im, x + w / 2 - im.width * k / 2, y + h / 2 - im.height * k / 2, im.width * k, im.height * k);
      } else {   // versión a mano: el árbol con la manzana y la serpiente enroscada
        arbol(ctx, x + w / 2, y + h - 40, h * 0.9, t, 71, 1, { nFrutas: 5, fruta: (g, fx, fy, i) => manzana(g, fx, fy + 20, 30, t, 72 + i) });
        serpiente(ctx, x + w / 2 + 120, y + h * 0.42, 260, t, 73, 1, { amp: 18, w: 26 });
      }
    }, { prog: local / 0.6, placa: (local > c[1]) ? 'DURERO · 1504' : '' });
    txt(ctx, 'EN LOS CUADROS', 540, 200, 92, t, 74, { prog: local / 0.4 });
  },

  rabinos(ctx, { t, local, s }) {
    const c = cues(s);
    const p2 = (local - c[1]) / 0.6;
    const out = clamp(p2 * 2);   // las tres frutas suben y dejan lugar a la higuera
    ctx.save(); ctx.globalAlpha = 1 - out * 0.85;
    txt(ctx, 'LOS RABINOS:', 540, 220, 90, t, 80, { prog: local / 0.4 });
    higo(ctx, 230, 620, 90, t, 81, { prog: (local - 0.5) / 0.4 });
    txt(ctx, 'higo', 230, 880, 60, t, 82, { prog: (local - 0.7) / 0.3, weight: 700 });
    uvas(ctx, 540, 620, 150, t, 83, { prog: (local - 1.0) / 0.5 });
    txt(ctx, 'uva', 540, 880, 60, t, 84, { prog: (local - 1.2) / 0.3, weight: 700 });
    trigo(ctx, 850, 760, 320, t, 85, { prog: (local - 1.5) / 0.5 });
    txt(ctx, 'trigo', 850, 880, 60, t, 86, { prog: (local - 1.7) / 0.3, weight: 700 });
    ctx.restore();
    if (p2 > 0) {   // Miguel Ángel: la higuera
      const x = 210, y = 420, w = 660, h = 700;
      marco(ctx, x, y, w, h, t, 87, () => {
        if (IMG.sixtina) {
          const im = IMG.sixtina, k = Math.max(w / im.width, h / im.height);
          ctx.drawImage(im, x + w / 2 - im.width * k / 2, y + h / 2 - im.height * k / 2, im.width * k, im.height * k);
        } else {
          ln(ctx, [[x + w / 2 - 20, y + h], [x + w / 2 - 10, y + h * 0.55], [x + w / 2 - 120, y + h * 0.32]], t, 88, { w: 16 });
          ln(ctx, [[x + w / 2 - 10, y + h * 0.55], [x + w / 2 + 130, y + h * 0.3]], t, 89, { w: 14 });
          const L = [[-230, 250, -0.6], [-120, 170, -0.2], [0, 230, 0.1], [120, 160, 0.4], [230, 240, 0.7], [-170, 340, -0.9], [170, 330, 0.9], [-40, 120, 0], [60, 330, 0.3]];
          L.forEach(([dx, dy, a], i) => hojaHiguera(ctx, x + w / 2 + dx, y + dy + 90, 120, a + Math.sin(t * 1.5 + i) * 0.05, t, 90 + i));
          for (let i = 0; i < 4; i++) higo(ctx, x + w / 2 - 150 + i * 100, y + 400 + (i % 2) * 40, 26, t, 100 + i);
        }
      }, { prog: p2, placa: 'MIGUEL ÁNGEL' });
      txt(ctx, '*HIGUERA*', 540, 300, 110, t, 105, { prog: p2 - 0.3, outline: 0.22 });
    }
  },

  desobedecer(ctx, { t, local, s }) {
    const c = cues(s);
    // la manzana mordida rueda y se queda chiquita; el peso está en la palabra
    const roll = easeOut(local / 1.2);
    manzana(ctx, 260 + 400 * roll, 720, 170 - 40 * roll, t, 110, { mordida: true, rot: roll * 5 });
    ln(ctx, [[120, 865], [960, 870]], t, 111, { w: 4, prog: local / 0.5 });
    txt(ctx, 'NO ERA LA FRUTA', 540, 230, 86, t, 112, { prog: local / 0.4 });
    const p = (local - c[1]) / 0.4;
    if (p > 0) {
      txt(ctx, '*DESOBEDECER*', 540, 420, 112, t, 113, { prog: p });
      ln(ctx, [[220, 490], [860, 482]], t, 114, { col: RED, w: 8, prog: (p - 0.5) / 0.4, sk: 0.4 });
    }
    pic(ctx, '07-preocupado-perfil', 300, 1330, 400, t, 115, { pop: local - 0.2 });
  },

  promesa(ctx, { t, local, s }) {
    const c = cues(s);
    const p2 = (local - c[1]) / 0.5, hit = clamp((local - c[1] - 0.55) / 0.12);
    // la serpiente cruza; luego cae la cruz roja sobre su cabeza
    const hxp = 300 + 420 * easeOut(local / 1.4);
    serpiente(ctx, hxp, 900, 560, t, 121, local / 0.8, { amp: hit > 0 ? 10 : 42, w: 72, lengua: hit <= 0 });
    if (p2 > 0) {
      const fall = easeIn(clamp(p2 / 1.1));
      cruz(ctx, hxp + 30, 300 + 590 * fall, 420, t, 122, 1, { monte: false });
      if (hit > 0) {   // golpe: rayitas de impacto y grietas en el suelo
        for (let i = 0; i < 8; i++) { const a = Math.PI * (1.05 + i * 0.12); ln(ctx, [[hxp + 30 + Math.cos(a) * 80, 905 + Math.sin(a) * 40], [hxp + 30 + Math.cos(a) * 150, 905 + Math.sin(a) * 80]], t, 123 + i, { w: 5, prog: hit }); }
        ln(ctx, [[hxp - 80, 960], [hxp - 20, 990], [hxp + 40, 965], [hxp + 120, 1000]], t, 131, { w: 4, prog: hit });
      }
    }
    ln(ctx, [[80, 960], [1000, 962]], t, 132, { w: 4, prog: local / 0.4 });
    txt(ctx, 'UNA PROMESA', 540, 230, 104, t, 120, { prog: local / 0.4, outline: 0.22 });
  },

  cierre(ctx, { t, local, s }) {
    const c = cues(s);
    pic(ctx, '13-leyendo', 300, 1330, 620, t, 140, { pop: local });
    txt(ctx, 'GÉNESIS', 760, 330, 92, t, 141, { prog: local / 0.4 });
    txt(ctx, '3:15', 760, 450, 130, t, 142, { prog: (local - 0.2) / 0.4 });
    cruz(ctx, 760, 900, 300, t, 143, (local - 0.5) / 0.6, { monte: true });
    txt(ctx, 'la primera promesa', 760, 980, 54, t, 144, { prog: (local - 0.8) / 0.4, weight: 700 });
    txt(ctx, 'de ~Jesús~', 760, 1050, 64, t, 145, { prog: (local - 1.1) / 0.4, weight: 700 });
    if (local > c[1]) txt(ctx, '*LÉELO HOY*', 540, 1230, 90, t, 146, { prog: (local - c[1]) / 0.3, outline: 0.25 });
  },
};

const FOCUS = { hook: [540, 760], texto: [540, 720], fruto: [540, 760], latin: [540, 760], malum: [540, 760], arbol: [540, 780],
  cuadros: [540, 760], rabinos: [540, 760], desobedecer: [540, 760], promesa: [540, 800], cierre: [540, 800] };
function camera(ctx, W, H, s, local, t) {
  const [fx, fy] = FOCUS[s.id] || [W / 2, H * 0.4];
  const e = Math.pow(1 - clamp(local / 0.3), 3), dir = s.index % 2 ? 1 : -1;
  const ent = s.index ? 1 : 0.3;
  let k = (1 + 0.26 * ent * e) * (1 + 0.1 * clamp(local / (s.dur || 5))), kick = 0;
  for (let i = 1; i < s.cueTimes.length; i++) {
    const a = local - s.cueTimes[i][0];
    if (a >= 0 && a < 0.28) { const q = Math.pow(1 - a / 0.28, 2); k *= 1 + 0.08 * q; kick = Math.max(kick, q); }
  }
  const sx = 22 * Math.sin(t * 0.9) + 9 * Math.sin(t * 2.3 + 1) + kick * 14 * (hz(boil(t * 3)) - 0.5);
  const sy = 16 * Math.sin(t * 1.1 + 1) + kick * 14 * (hz(boil(t * 3) + 7) - 0.5);
  ctx.translate(fx + sx + dir * 150 * ent * e, fy + sy);
  ctx.rotate(dir * 0.07 * ent * e + 0.01 * Math.sin(t * 0.8) + kick * 0.012 * (hz(boil(t * 3) + 3) - 0.5));
  ctx.scale(k, k);
  ctx.translate(-fx, -fy);
}

export function draw(ctx, C, { t, scene: s, local }) {
  const { W, H } = C;
  ctx.fillStyle = BG; ctx.fillRect(-W, -H, 3 * W, 3 * H);
  ctx.save(); camera(ctx, W, H, s, local, t);
  SCENES[s.id]?.(ctx, { ...C, t, local, s });
  ctx.restore();
  if (s.index > 0 && local >= 0 && local < 0.22) {             // rayas de velocidad a mano en el corte
    const a = 1 - local / 0.22, dir = s.index % 2 ? 1 : -1;
    ctx.save(); ctx.globalAlpha = 0.8 * a;
    for (let i = 0; i < 14; i++) {
      const y = 80 + hz(s.index * 13 + i) * 1500, x0 = (hz(i * 7 + s.index) * 1400 - 200) + dir * 900 * (1 - a), L = 180 + hz(i + 3) * 320;
      ln(ctx, [[x0, y], [x0 + dir * L, y + (hz(i + 9) - 0.5) * 20]], t, 900 + i, { w: 5 + hz(i) * 5 });
    }
    ctx.restore();
  }
  caption(ctx, s, local, t);
  hq.finish(ctx, W, H, { paper: 0.035, vig: 0.4 });
  return { subtitle: null };
}
