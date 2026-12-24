// Canal Biblia a Lápiz · Short (tipo 1, cantidades) — Serie El diluvio 1: «¿Qué tan grande era el arca de Noé?»
// Génesis 6:15: 300 × 50 × 30 codos; 1 codo ≈ 45 cm → 135 × 22.5 × 13.5 m. Más larga que una cancha de futbol (105 m),
// alta como un edificio de 4 pisos. Génesis 6:16: ventana a un codo bajo el techo, puerta al costado, tres pisos.
// «Arca» en hebreo es tebá (caja); la palabra solo sale otra vez en Éxodo 2:3–5 (la canastita de Moisés), y las dos
// se cubren de brea (Génesis 6:14; Éxodo 2:3).
import { BG, INK, RED, clamp, easeOut, easeIn, back, ln, ring, pic, txt, strokes, hoja, lupa, olas, hatch, fillPoly, cargar } from '../../biblia/lapiz.js';
import { persona, oveja, buey, perro, gallina, suelo } from '../../biblia/gente.js';
import { arca, arcaCuento, arcaPlanta, cancha, edificio, canasta, lluvia, nubeTormenta, cabra, elefante, jirafa, paloma } from '../../biblia/piezas.js';
import { hacerDraw, titulo, medida, cita, desde } from '../../biblia/short.js';

const NAMES = ['12-explicando', '13-leyendo', '15-busto-otro-angulo-sorpresa', '03-manos-en-la-cabeza', '11-senalando-arriba', '09-pensando'];
export async function setup() { await cargar(NAMES); }

const TAU = Math.PI * 2;

// Brochazo de brea: rayado muy cerrado dentro del polígono, revelado de izquierda a derecha.
function brea(ctx, poly, x0, x1, prog, t, seed) {
  if (prog <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 10, -2000, (x1 - x0 + 20) * clamp(prog), 6000); ctx.clip();
  hatch(ctx, poly, t, seed, { gap: 4, a: 0.85, cross: true, w: 1.6 });
  ctx.restore();
}
function rayo(ctx, x, t, seed) {
  if (Math.sin(t * 2.3 + seed) < 0.965) return;
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = INK; ctx.fillRect(-200, -200, 1500, 2400); ctx.restore();
  ln(ctx, [[x, 380], [x - 40, 520], [x + 26, 540], [x - 50, 720], [x + 14, 732], [x - 40, 860]], t, seed, { w: 8, sk: 0.5 });
}

const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local);
    nubeTormenta(ctx, 180, 560, 1.0, t, 11); nubeTormenta(ctx, 900, 590, 1.1, t, 12);
    rayo(ctx, 560, t, 13);
    // el arca, enorme, cabeceando en las olas; Noé chiquito arriba para dar escala
    const tilt = 0.05 * Math.sin(t * 0.9), lift = 14 * Math.sin(t * 1.3);
    ctx.save(); ctx.translate(560, 1080 + lift); ctx.rotate(tilt); ctx.translate(-560, -1080);
    arca(ctx, 640, 1080, 1500, t, 21, { prof: 0.8 });
    persona(ctx, 360, 878, 64, t, 30, { tipo: 'anciano', brazos: 'arriba', cara: 'miedo' });
    ctx.restore();
    olas(ctx, -120, 1200, 1100, t, 22, { amp: 26, len: 300, rows: 4, bottom: 1420 });
    lluvia(ctx, t, 23, 0.85);
    titulo(ctx, '¿QUÉ TAN GRANDE ERA', '*EL ARCA DE NOÉ?*', t, local, { serie: 'SERIE EL DILUVIO · 1' });
    void L;
  },

  texto(ctx, { t, local, c }) {
    const pg = () => hoja(ctx, 190, 300, 700, 600, t, 10, 1, { libro: 'GÉNESIS', cap: 6, pag: 9, mark: 8, rows: 12, notas: ['He 11:7', '1 P 3:20'] });
    const r = pg(), m = r.mark;
    const pr = desde(local, c[1] - 0.6, 0.5);
    if (m) {
      const e = easeOut(local / 0.6);
      lupa(ctx, m[0] - 120 + 18 * Math.sin(t * 1.7) + 260 * (1 - e), m[1] + 10 + 10 * Math.sin(t * 2.3) + 300 * (1 - e), 120, 2.1, t, 11,
        () => { pg(); if (pr > 0) ln(ctx, [[m[0] - 260, m[1] + 24], [m[0], m[1] + 24]], t, 12, { col: RED, w: 5, prog: pr }); });
    }
    cita(ctx, 'GÉNESIS 6:15', t, local);
    // el arca en 3/4 con sus tres medidas en codos
    const pa = desde(local, 0.6, 0.8), ax = 540, ay = 1090, AL = 760;
    arca(ctx, ax, ay, AL, t, 14, { prog: pa, prof: 1.8 });
    medida(ctx, [ax - AL / 2, ay + 40], [ax + AL / 2, ay + 40], '300', t, 15, desde(local, 1.0, 0.6), { off: 0, ly: ay + 88, size: 70 });
    medida(ctx, [ax + AL / 2 + AL * 0.081 + 28, ay - 10], [ax + AL / 2 + AL * 0.081 + 28, ay - 10 - AL * 0.1], '30', t, 16, desde(local, c[1] + 0.9, 0.5), { lx: ax + AL / 2 + 30, ly: ay - AL * 0.1 - 150, size: 70 });
    medida(ctx, [ax - AL / 2 - 10, ay - AL * 0.1 - 10], [ax - AL / 2 + AL * 0.081 - 10, ay - AL * 0.1 - AL * 0.099 - 10], '50', t, 17, desde(local, c[1] + 0.2, 0.5), { lx: ax - AL / 2 - 30, ly: ay - AL * 0.2 - 70, size: 70 });
  },

  codo(ctx, { t, local, c }) {
    txt(ctx, '1 CODO', 540, 430, 96, t, 21, { prog: local / 0.4 });
    strokes(ctx, [
      [[170, 650], [560, 635], [640, 626], [705, 612], [800, 625], [895, 638], [912, 662], [898, 690], [800, 696], [700, 705], [560, 720], [170, 742]],
      ring(170, 696, 46, 46, Math.PI * 0.5, Math.PI * 1.5, 10),
      [[640, 628], [690, 565], [726, 574], [712, 622]],
      [[[770, 653], [890, 660]], { w: 4 }], [[[770, 676], [885, 682]], { w: 4 }],
    ], t, 22, (local - 0.05) / 0.9);
    txt(ctx, 'codo', 175, 575, 50, t, 23, { prog: desde(local, 0.8, 0.3), weight: 700, outline: 0.2 });
    txt(ctx, 'dedos', 880, 570, 50, t, 24, { prog: desde(local, 1.0, 0.3), weight: 700, outline: 0.2 });
    medida(ctx, [150, 830], [915, 830], '45 cm', t, 25, desde(local, c[1], 0.6), { ly: 940, size: 120 });
    pic(ctx, '12-explicando', 860, 1330, 360, t, 5, { pop: local - 0.2 });
  },

  largo(ctx, { t, local, c }) {
    const k = 7.2, cy = 800;   // px por metro (vista desde arriba)
    txt(ctx, '*135 m*', 540, 290, 160, t, 31, { prog: local / 0.35, outline: 0.22 });
    const pc = desde(local, c[1] - 0.2, 0.7);
    cancha(ctx, 540, cy, 105 * k, 68 * k, t, 32, pc);
    if (pc > 0.6) txt(ctx, 'cancha de futbol · 105 m', 540, cy + 34 * k + 60, 52, t, 33, { prog: (pc - 0.6) / 0.4, weight: 700, outline: 0.2 });
    // el arca entra deslizándose y se queda encima de la cancha (le sobra de los dos lados)
    const sl = easeOut(desde(local, 0.2, 0.9));
    arcaPlanta(ctx, 540 + 900 * (1 - sl), cy, 135 * k, 22.5 * k, t, 34, clamp(local / 0.5));
    if (sl > 0.5) txt(ctx, 'ARCA', 540 + 900 * (1 - sl), cy + 4, 70, t, 37, { outline: 0.3 });
    if (sl > 0.95) medida(ctx, [540 - 67.5 * k, cy - 11.25 * k - 40], [540 + 67.5 * k, cy - 11.25 * k - 40], '', t, 35, desde(local, 1.0, 0.5));
    if (pc > 0.3) pic(ctx, '15-busto-otro-angulo-sorpresa', 975, 1385, 230, t, 36, { pop: local - c[1] });
  },

  alto(ctx, { t, local, c }) {
    const k = 42, G = 1250, H = 13.5 * k;   // px por metro (de perfil)
    ln(ctx, [[-60, G], [1140, G + 2]], t, 40, { w: 4 });
    suelo(ctx, G, t, 41, { x0: -60, x1: 1140, n: 14 });
    const L = 135 * k;
    arca(ctx, 470 - L / 2, G, L, t, 42, { prof: 0.22, prog: clamp(local / 0.7) });
    const pb = desde(local, c[1] - 0.3, 0.8);
    edificio(ctx, 800, G, 300, H, 4, t, 43, pb);
    persona(ctx, 615, G, 1.7 * k, t, 44, { tipo: 'hombre', cara: 'feliz', prog: pb });
    medida(ctx, [560, G], [560, G - H], '', t, 45, desde(local, 0.5, 0.7));
    txt(ctx, '*13.5 m*', 540, 290, 150, t, 46, { prog: local / 0.35, outline: 0.22 });
    if (pb > 0.5) txt(ctx, '= 4 PISOS', 540, 430, 90, t, 47, { prog: (pb - 0.5) / 0.3, outline: 0.22 });
  },

  pisos(ctx, { t, local, c }) {
    // arriba, el arca de perfil (para señalar la puerta y la ventana); abajo, el corte por dentro con tres pisos
    const ar = arca(ctx, 540, 470, 900, t, 50, { prog: clamp(local / 0.5), prof: 1.2 });
    const x0 = 140, x1 = 940, y0 = 640, y1 = 1180, fh = (y1 - y0) / 3;
    const pc = desde(local, 0.2, 0.6);
    const box = [[x0, y1], [x1, y1], [x1, y0], [x0, y0]], roofT = [[x0 - 20, y0], [540, y0 - 70], [x1 + 20, y0]];
    fillPoly(ctx, box); ln(ctx, box, t, 51, { w: 6, close: true, prog: pc, sk: 0.5 });
    fillPoly(ctx, roofT); ln(ctx, roofT, t, 52, { w: 5, close: true, prog: pc }); hatch(ctx, roofT, t, 53, { gap: 8, a: 0.4 * pc, w: 1.4 });
    for (let f = 1; f < 3; f++) ln(ctx, [[x0, y0 + f * fh], [x1, y0 + f * fh]], t, 54 + f, { w: 5, prog: desde(local, 0.4 + f * 0.15, 0.4) });
    // la ventana corrida bajo el techo
    fillPoly(ctx, [[x0 + 8, y0 + 6], [x1 - 8, y0 + 6], [x1 - 8, y0 + 30], [x0 + 8, y0 + 30]], BG, 1);
    for (let i = 0; i < 20; i++) ln(ctx, [[x0 + 20 + i * 40, y0 + 8], [x0 + 20 + i * 40, y0 + 28]], t, 60 + i, { w: 2, alpha: pc });
    // animales en los tres pisos
    const pa = (k) => desde(local, 0.7 + k * 0.12, 0.3);
    if (pa(0) > 0) { elefante(ctx, 300, y1 - 6, 0.42, t, 70, { dir: 1 }); buey(ctx, 700, y1 - 6, 0.38, t, 71, { dir: -1 }); }
    if (pa(1) > 0) { cabra(ctx, 280, y1 - fh - 6, 0.5, t, 72); oveja(ctx, 540, y1 - fh - 6, 0.32, t, 73); perro(ctx, 780, y1 - fh - 6, 0.55, t, 74, { dir: -1 }); }
    if (pa(2) > 0) { gallina(ctx, 260, y0 + fh - 6, 0.8, t, 75); paloma(ctx, 470, y0 + fh - 40, 0.8, t, 76); persona(ctx, 700, y0 + fh - 6, 150, t, 77, { tipo: 'anciano', cara: 'feliz', baston: true }); persona(ctx, 820, y0 + fh - 6, 140, t, 78, { tipo: 'mujer', cara: 'feliz', dir: -1 }); }
    txt(ctx, '3 PISOS', 540, 1260, 80, t, 79, { prog: desde(local, 0.9, 0.4), outline: 0.22 });
    // segunda frase: ventana y puerta marcadas en rojo en el arca de arriba
    const p2 = desde(local, c[1], 0.5);
    if (p2 > 0) {
      ln(ctx, [[ar.x0 + 10, 470 - 90 + 16], [ar.x1 - 10, 470 - 90 + 16]], t, 80, { col: RED, w: 6, prog: p2 });
      const dxp = 540 - 450 + 900 * 0.66 + 900 * 0.0375;
      ln(ctx, ring(dxp, 470 - 28, 60, 52, 0, TAU, 18), t, 81, { col: RED, w: 6, prog: desde(local, c[1] + 0.5, 0.5) });
      txt(ctx, 'ventana', 300, 250, 56, t, 82, { prog: p2, weight: 700, outline: 0.2 });
      txt(ctx, 'puerta', 840, 560, 56, t, 83, { prog: desde(local, c[1] + 0.6, 0.4), weight: 700, outline: 0.2 });
    }
  },

  caja(ctx, { t, local, c }) {
    const up = easeIn(desde(local, c[1] - 0.1, 0.5));
    ctx.save(); ctx.translate(0, -220 * up);
    arcaCuento(ctx, 540, 640, 1.15, t, 90, local / 0.6);
    const px = desde(local, 0.9, 0.4);
    if (px > 0) { ln(ctx, [[200, 380], [880, 840]], t, 91, { col: RED, w: 14, prog: px, sk: 0.4 }); ln(ctx, [[880, 380], [200, 840]], t, 92, { col: RED, w: 14, prog: desde(local, 1.15, 0.4), sk: 0.4 }); }
    ctx.restore();
    // el presentador, pensando («¿barco?»), abajo del arca tachada; se va cuando entra la palabra hebrea
    const pv = easeIn(desde(local, c[1] - 0.15, 0.35));
    if (pv < 1) pic(ctx, '09-pensando', 540, 1320 + 60 * pv, 470, t, 96, { pop: local - 0.35, alpha: 1 - pv });
    const p2 = desde(local, c[1], 0.5);
    if (p2 > 0) {
      txt(ctx, '«TEBÁ»', 540, 820, 130, t, 93, { prog: p2, outline: 0.22 });
      txt(ctx, '= *CAJA*', 540, 960, 110, t, 94, { prog: desde(local, c[1] + 0.5, 0.4), outline: 0.22 });
      arca(ctx, 540, 1240, 880, t, 95, { prog: desde(local, c[1] + 0.3, 0.8), prof: 1.3 });
    }
  },

  moises(ctx, { t, local, c }) {
    const p2 = desde(local, c[1] - 0.1, 0.6);
    const k = 1 - easeIn(clamp(p2 * 1.5));
    txt(ctx, '«TEBÁ»', 540, 560 - 300 * (1 - k), 130 - 40 * (1 - k), t, 100, { prog: local / 0.35, outline: 0.22 });
    if (k > 0.01) { ctx.save(); ctx.globalAlpha *= k; txt(ctx, 'Génesis 6 al 9… y una vez más', 540, 720, 56, t, 101, { prog: desde(local, 0.5, 0.5), weight: 700, outline: 0.2 }); ctx.restore(); }
    if (p2 > 0) {
      cita(ctx, 'ÉXODO 2:3', t, local - c[1] + 0.4, { y: 390, size: 80 });
      canasta(ctx, 540, 950, 560 * back(p2), t, 102, { prog: p2 });
    }
    pic(ctx, '13-leyendo', 200, 1360, 330, t, 103, { pop: local - 0.3 });
  },

  brea(ctx, { t, local, c }) {
    txt(ctx, '*BREA*', 540, 230, 130, t, 110, { prog: local / 0.35, outline: 0.22 });
    const ax = 540, ay = 700, AL = 860, H = AL * 0.1;
    arca(ctx, ax, ay, AL, t, 111, { prof: 1.3 });
    brea(ctx, [[ax - AL / 2, ay - H * 0.45], [ax + AL / 2, ay - H * 0.45], [ax + AL / 2, ay], [ax - AL / 2, ay]], ax - AL / 2, ax + AL / 2, desde(local, 0.3, 1.0), t, 112);
    txt(ctx, 'Génesis 6:14', 540, ay + 80, 54, t, 113, { prog: desde(local, 0.5, 0.4), weight: 700, outline: 0.2 });
    const p2 = desde(local, c[1] - 0.3, 0.5);
    canasta(ctx, 540, 1110, 460, t, 114, { prog: p2 });
    brea(ctx, ring(540, 1110 - 25, 230, 70, 0, Math.PI, 16), 310, 770, desde(local, c[1], 0.9), t, 115);
    txt(ctx, 'Éxodo 2:3', 905, 1000, 50, t, 116, { prog: desde(local, c[1] + 0.2, 0.4), weight: 700, outline: 0.2 });
  },

  cierre(ctx, { t, local, c }) {
    // arcoíris a mano (líneas blancas) sobre el arca en calma; abajo, la canastita entre los carrizos
    for (let i = 0; i < 4; i++) ln(ctx, ring(540, 820, 520 - i * 34, 420 - i * 30, Math.PI * 1.04, Math.PI * 1.96, 26), t, 120 + i, { w: 6 - i, alpha: 0.85 - i * 0.12, prog: desde(local, 0.2 + i * 0.1, 0.8) });
    olas(ctx, -100, 1180, 820, t, 125, { amp: 9, len: 280, rows: 3, bottom: 900 });
    arca(ctx, 540, 820 + 4 * Math.sin(t * 1.2), 760, t, 126, { prof: 1.3, prog: clamp(local / 0.6) });
    const p2 = desde(local, c[1] - 0.2, 0.6);
    canasta(ctx, 540, 1200, 420, t, 127, { prog: p2 });
  },
};

const FOCUS = { hook: [560, 900], texto: [540, 760], codo: [540, 760], largo: [540, 800], alto: [600, 900], pisos: [540, 820],
  caja: [540, 760], moises: [540, 820], brea: [540, 820], cierre: [540, 900] };
export const draw = hacerDraw(SCENES, FOCUS);
