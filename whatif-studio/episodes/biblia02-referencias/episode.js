// Canal Biblia a Lápiz · Short 2: «¿Para qué son las letritas de tu Biblia?» (idea del dueño).
// Las referencias (las letritas junto a los versículos) llevan a otro versículo que habla de lo mismo: Éxodo 12:46 →
// Juan 19:36, y la red de arcos entre los 1,189 capítulos (idea de la gráfica de Chris Harrison y Christoph Römhild,
// 2007: 63,779 referencias). Aquí los capítulos son los reales (cuántos tiene cada libro); los arcos son una
// ilustración dibujada a mano, salvo el arco rojo Éxodo 12 → Juan 19, que va en su lugar exacto.
// Mismo estilo que Goliat: fondo negro, línea blanca hecha a mano con «hervor», rojo solo para Jesús y para marcar.
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, IMG, cargar, clamp, easeOut, easeIn, back, hz, boil, ln, ring, strokes, pic, txt, caption,
  hoja, biblia, cordero, lupa, cruz, cara, rollo, flecha, hatch, fillPoly } from '../../biblia/lapiz.js';

const NAMES = ['12-explicando', '13-leyendo', '15-busto-otro-angulo-sorpresa', '08-confundido-busto', '16-festejando',
  'extra-signos-pregunta'];

// Capítulos de cada libro (66 libros: 929 del Antiguo Testamento + 260 del Nuevo = 1,189).
const CH = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12,
  14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4,
  28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
const START = CH.reduce((a, n) => [...a, a[a.length - 1] + n], [0]);   // capítulo global donde empieza cada libro
const NCH = START[66];                                                 // 1189
const chap = (book, c) => START[book] + c - 1;                         // book: 0 = Génesis … 65 = Apocalipsis
const X0 = 70, X1 = 1010, BASE = 1060;
const cx = (i) => X0 + (X1 - X0) * (i + 0.5) / NCH;
const EXO = chap(1, 12), JUAN = chap(42, 19), PS = chap(18, 1), ISA = chap(22, 1), MAT = chap(39, 1);

// Arcos: se dibujan una vez en 12 capas (blancas y rojas) y en cada cuadro solo se pegan las capas que tocan.
const NL = 12, LS = 2, LY0 = 300, LH = 820;   // capas a 2× de resolución, de y = 300 a 1120
let LAYERS = [], RLAYERS = [], BARS;
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function buildArcs() {
  const r = rng(12345), pick = () => {
    const u = r();   // más referencias desde Salmos, Isaías, los evangelios y las cartas (como en la gráfica real)
    if (u < 0.12) return PS + Math.floor(r() * 150);
    if (u < 0.2) return ISA + Math.floor(r() * 66);
    if (u < 0.36) return MAT + Math.floor(r() * 260);
    return Math.floor(r() * NCH);
  };
  for (let l = 0; l < NL; l++) {
    const c = document.createElement('canvas'); c.width = 1080 * LS; c.height = LH * LS;
    const g = c.getContext('2d'); g.scale(LS, LS); g.translate(0, -LY0);
    g.strokeStyle = 'rgba(243,240,232,0.30)'; g.lineWidth = 1.1;
    for (let k = 0; k < 260; k++) {
      const a = pick(); let b;
      if (r() < 0.55) b = Math.max(0, Math.min(NCH - 1, a + Math.round((r() - 0.5) * 2 * (5 + r() * 60))));
      else b = pick();
      if (a === b) continue;
      const xa = cx(a), xb = cx(b), m = (xa + xb) / 2, rad = Math.abs(xb - xa) / 2;
      g.beginPath(); g.ellipse(m, BASE, rad, rad * 0.92, 0, Math.PI, Math.PI * 2); g.stroke();
    }
    LAYERS.push(c);
    const rc = document.createElement('canvas'); rc.width = c.width; rc.height = c.height;
    const rg = rc.getContext('2d'); rg.drawImage(c, 0, 0); rg.globalCompositeOperation = 'source-in';
    rg.fillStyle = RED; rg.fillRect(0, 0, rc.width, rc.height); RLAYERS.push(rc);
  }
  // barritas: una por capítulo (alto al azar suave; el Salmo 119, el capítulo más largo, sobresale)
  BARS = document.createElement('canvas'); BARS.width = 1080 * LS; BARS.height = 200 * LS;
  const g = BARS.getContext('2d'); g.scale(LS, LS); g.fillStyle = INK;
  const rb = rng(777);
  for (let i = 0; i < NCH; i++) {
    const h = i === chap(18, 119) ? 110 : 14 + rb() * 26 + (i >= MAT ? 0 : 4);
    g.fillRect(cx(i) - 0.32, 6, 0.64, h);
  }
}

export async function setup() {
  await cargar(NAMES);
  buildArcs();
}

// ---------- piezas ----------
// Letrita roja (superíndice «a») con un círculo que late.
function letrita(ctx, p, t, seed, a = 1, size = 34) {
  if (!p || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  txt(ctx, '~a~', p[0], p[1], size, t, seed, { weight: 700 });
  const k = 1 + 0.12 * Math.sin(t * 7);
  ln(ctx, ring(p[0], p[1] + 2, size * 0.75 * k, size * 0.75 * k, 0, Math.PI * 2, 14), t, seed + 1, { col: RED, w: Math.max(3, size * 0.11), sk: 0.4 });
  ctx.restore();
}
// Arco a mano entre dos puntos de la base (semicírculo hacia arriba).
function arc(ctx, xa, xb, y, t, seed, prog, o = {}) {
  const m = (xa + xb) / 2, rad = Math.abs(xb - xa) / 2, s = xa < xb ? 1 : -1;
  const pts = ring(m, y, rad, rad * 0.92, s > 0 ? Math.PI : 0, s > 0 ? Math.PI * 2 : -Math.PI, 30);
  ln(ctx, pts, t, seed, { w: 6, ...o, prog });
}
// Gráfica: barritas de los capítulos + n capas de arcos (0–NL, con fracción), blancas o rojas (red 0–1).
function chart(ctx, t, n, { red = 0, bars = 1, labels = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = bars;
  ctx.drawImage(BARS, 0, BASE + 4, 1080, 200);
  ctx.restore();
  if (labels > 0) {
    ctx.save(); ctx.globalAlpha = labels;
    txt(ctx, 'Génesis', X0 + 40, BASE + 170, 32, t, 801, { weight: 700 });
    txt(ctx, 'Apocalipsis', X1 - 60, BASE + 170, 32, t, 802, { weight: 700 });
    ln(ctx, [[cx(MAT), BASE + 12], [cx(MAT), BASE + 120]], t, 803, { w: 3, dash: [8, 8] });
    txt(ctx, 'A. T.', (X0 + cx(MAT)) / 2, BASE + 105, 30, t, 804, { weight: 700 });
    txt(ctx, 'N. T.', (cx(MAT) + X1) / 2, BASE + 105, 30, t, 805, { weight: 700 });
    ctx.restore();
  }
  const b = boil(t);
  for (let l = 0; l < NL; l++) {
    const a = clamp(n - l); if (a <= 0) break;
    ctx.save(); ctx.globalAlpha = a;
    // hervor: cada capa se mueve medio píxel distinto en cada «boil»
    const dx = (hz(l * 3.1 + b) - 0.5) * 1.2, dy = (hz(l * 5.7 + b) - 0.5) * 1.2;
    ctx.drawImage(LAYERS[l], dx, LY0 + dy, 1080, LH);
    if (red > 0) { ctx.globalAlpha = a * clamp(red * NL - (NL - 1 - l) * 0.6); ctx.drawImage(RLAYERS[l], dx, LY0 + dy, 1080, LH); }
    ctx.restore();
  }
}
// ---------- escenas ----------
const SCENES = {
  hook(ctx, { t, local }) {
    const L = Math.max(0, local);
    const pg = () => hoja(ctx, 170, 360, 740, 760, t, 1, 1, { libro: 'ÉXODO', cap: 12, pag: 68, mark: 6, rows: 15, notas: ['Jn 19:36', 'Nm 9:12', 'Sal 34:20', '1 Co 5:7'] }).mark;
    const m = pg();
    letrita(ctx, m, t, 5, 1);
    // la lupa llega desde abajo a la derecha y se queda sobre la letrita (ya se mueve en el cuadro 1)
    const e = easeOut(L / 0.7), lx = m[0] + 260 * (1 - e) + 8 * Math.sin(t * 2), ly = m[1] + 330 * (1 - e) + 6 * Math.sin(t * 2.6);
    lupa(ctx, lx, ly, 130, 2.2, t, 7, () => { pg(); letrita(ctx, m, t, 5, 1); });
    pic(ctx, '15-busto-otro-angulo-sorpresa', 230, 1300, 420, t, 3, { pop: L - 0.15 });
    txt(ctx, '¿PARA QUÉ SON', 540, 175, 80, t, 1, { outline: 0.25, maxW: 800 });
    txt(ctx, '*ESTAS LETRITAS?*', 540, 285, 96, t, 2, { outline: 0.25, maxW: 860 });
  },

  salto(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    const m1 = hoja(ctx, 60, 330, 440, 600, t, 20, local / 0.6, { libro: 'Éxodo', cap: 12, pag: 68, mark: 4, rows: 11, notas: ['Jn 19:36', 'Sal 34:20'] }).mark;
    const pr = (local - c[1]) / 0.6;
    hoja(ctx, 580, 430, 440, 600, t, 40, pr, { libro: 'Juan', cap: 19, pag: 1032, mark: 6, rows: 11, notas: ['Éx 12:46', 'Sal 34:20'] });
    letrita(ctx, m1, t, 25, clamp(local / 0.3), 30);
    if (pr > 0) {
      const to = [700, 690];
      flecha(ctx, m1, to, 260, t, 60, pr);
      if (pr > 0.8) ln(ctx, [[650, to[1] + 22], [960, to[1] + 22]], t, 62, { col: RED, w: 5, prog: (pr - 0.8) / 0.4, sk: 0.4 });
    }
    txt(ctx, 'REFERENCIA', 540, 220, 92, t, 63, { prog: local / 0.5 });
    pic(ctx, '12-explicando', 840, 1300, 300, t, 5, { pop: local - 0.2 });
  },

  exodo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, 'ÉXODO 12:46', 540, 230, 104, t, 70, { prog: local / 0.5 });
    cordero(ctx, 450, 610, 1.3, t, 71, (local - 0.15) / 0.9);
    txt(ctx, '«ni quebraréis', 540, 950, 76, t, 72, { prog: (local - c[1]) / 0.5, weight: 700 });
    txt(ctx, '*hueso* suyo»', 540, 1050, 76, t, 73, { prog: (local - c[1] - 0.4) / 0.5, weight: 700 });
    if (local > c[1] + 0.9) ln(ctx, [[380, 1095], [600, 1088]], t, 74, { col: RED, w: 7, prog: (local - c[1] - 0.9) / 0.3 });
  },

  tiempo(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), pr = (local - 0.05) / 0.9;
    ln(ctx, [[90, 700], [990, 700]], t, 80, { w: 7, prog: pr, sk: 0.5 });
    ln(ctx, [[110, 670], [110, 730]], t, 81, { w: 7, prog: pr * 4 });
    for (let i = 1; i < 15; i++) {   // un palito por siglo
      const xx = 110 + i * 860 / 15; if (pr * 15 < i) break;
      ln(ctx, [[xx, 700 - (i % 5 ? 12 : 22)], [xx, 700 + (i % 5 ? 12 : 22)]], t, 300 + i, { w: i % 5 ? 3 : 5 });
    }
    txt(ctx, '≈ 1450 a. C.', 200, 790, 50, t, 82, { prog: local / 0.4, weight: 700 });
    txt(ctx, 'Éxodo', 200, 610, 56, t, 83, { prog: local / 0.4 });
    const head = 110 + 860 * easeOut(pr);
    cordero(ctx, 150, 500, 0.42, t, 84, 1);
    if (pr > 0.1) arc(ctx, 110, head, 650, t, 85, 1, { w: 5, dash: [16, 14] });
    txt(ctx, '*1,500 AÑOS*', 540, 380, 104, t, 86, { prog: (local - 0.5) / 0.6 });
    const pc = (local - c[1]) / 0.6;
    if (pc > 0) {
      ln(ctx, [[970, 670], [970, 730]], t, 87, { w: 7 });
      cruz(ctx, 890, 655, 250, t, 88, pc);
      txt(ctx, '~30 d. C.~', 880, 790, 50, t, 89, { prog: pc, weight: 700 });
    }
    pic(ctx, '08-confundido-busto', 540, 1300, 380, t, 9, { pop: local - c[1] - 0.2 });
  },

  juan(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    txt(ctx, 'JUAN 19:36', 540, 230, 104, t, 90, { prog: local / 0.5 });
    txt(ctx, '«para que se cumpliese', 540, 380, 64, t, 91, { prog: (local - c[1]) / 0.5, weight: 700 });
    txt(ctx, '*la Escritura*»', 540, 470, 76, t, 92, { prog: (local - c[1] - 0.4) / 0.5, weight: 700 });
    chart(ctx, t, 0, { bars: clamp(local / 0.4), labels: clamp((local - 0.2) / 0.4) });
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, (local - 0.3) / 1.0, { col: RED, w: 8 });
    txt(ctx, 'Éx 12', cx(EXO), BASE + 50, 38, t, 94, { weight: 700, prog: (local - 0.2) / 0.3 });
    txt(ctx, 'Jn 19', cx(JUAN), BASE + 50, 38, t, 95, { weight: 700, prog: (local - 1.1) / 0.3 });
  },

  arcos(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]), end = (s.dur || 6) - 0.4;
    const n = NL * easeIn(clamp((local - c[1]) / Math.max(0.8, end - c[1])) ** 0.8);
    chart(ctx, t, n);
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, 1, { col: RED, w: 8 });
    const k = Math.round(63779 * clamp(n / NL));
    txt(ctx, `*${k.toLocaleString('en-US')}*`, 540, 230, 150, t, 100, { prog: (local - c[1]) / 0.3 });
    txt(ctx, 'referencias', 540, 350, 60, t, 101, { prog: (local - c[1] - 0.2) / 0.4, weight: 700 });
  },

  autores(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    // Biblia abierta al centro
    biblia(ctx, 540, 790, 430, t, 110, local / 0.6, { rows: 6 });
    // 40 caritas alrededor, cada una distinta (barbas, mantos; David y Salomón con corona), van apareciendo
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 - Math.PI / 2, R = 330 + (i % 2) * 40, x = 540 + Math.cos(a) * R * 1.25, y = 700 + Math.sin(a) * R;
      const p = clamp((local - 0.2 - i * 0.03) / 0.2); if (p <= 0) continue;
      const bob = Math.sin(t * 2.2 + i * 0.9) * 3;
      cara(ctx, x, y - 8 + bob, 31 * back(p), t, 120 + i * 3, clamp(p * 2), { corona: i === 9 || i === 10 });
    }
    txt(ctx, '*40 AUTORES*', 540, 150, 104, t, 111, { prog: local / 0.4 });
    txt(ctx, '1,500 años', 540, 600, 56, t, 112, { prog: (local - 0.9) / 0.4, weight: 700 });
    txt(ctx, 'hebreo · arameo · griego', 540, 1160, 56, t, 113, { prog: (local - 1.4) / 0.5, weight: 700 });
    if (local > c[1]) pic(ctx, 'extra-signos-pregunta', 540, 1290, 120, t, 13, { pop: local - c[1] });
  },

  jesus(ctx, { t, local }) {
    chart(ctx, t, NL, { red: clamp((local - 0.4) / 1.4) });
    arc(ctx, cx(EXO), cx(JUAN), BASE, t, 93, 1, { col: RED, w: 8 });
    txt(ctx, 'LUCAS 24:27', 540, 190, 96, t, 130, { prog: local / 0.5 });
    txt(ctx, '«…les declaraba en todas', 540, 300, 54, t, 131, { prog: (local - 0.4) / 0.5, weight: 700 });
    txt(ctx, 'las Escrituras lo que de ~él~ decían»', 540, 370, 54, t, 132, { prog: (local - 0.8) / 0.5, weight: 700 });
  },

  cierre(ctx, { t, local, s }) {
    const c = s.cueTimes.map((x) => x[0]);
    pic(ctx, '13-leyendo', 330, 1300, 640, t, 12, { pop: local });
    txt(ctx, 'SIGUE UNA', 760, 420, 78, t, 140, { prog: local / 0.4 });
    txt(ctx, 'LETRITA', 760, 520, 96, t, 141, { prog: (local - 0.2) / 0.4 });
    letrita(ctx, [760, 640], t, 142, clamp((local - 0.4) / 0.3), 60);
    txt(ctx, '¿A dónde', 760, 800, 70, t, 143, { prog: (local - c[1]) / 0.4, weight: 700 });
    txt(ctx, 'te llevó?', 760, 890, 70, t, 144, { prog: (local - c[1] - 0.3) / 0.4, weight: 700 });
  },
};

const FOCUS = { hook: [540, 820], salto: [540, 760], exodo: [540, 760], tiempo: [540, 760], juan: [540, 820],
  arcos: [540, 860], autores: [540, 720], jesus: [540, 820], cierre: [540, 860] };
function camera(ctx, W, H, s, local, t) {
  const [fx, fy] = FOCUS[s.id] || [W / 2, H * 0.4];
  const e = Math.pow(1 - clamp(local / 0.3), 3), dir = s.index % 2 ? 1 : -1;
  const ent = s.index ? 1 : 0.3;   // el gancho entra más suave: desde el cuadro 1 se ve todo (título y los dos personajes)
  let k = (1 + 0.26 * ent * e) * (1 + 0.1 * clamp(local / (s.dur || 5))), kick = 0;
  for (let i = 1; i < s.cueTimes.length; i++) {
    const a = local - s.cueTimes[i][0];
    if (a >= 0 && a < 0.28) { const q = Math.pow(1 - a / 0.28, 2); k *= 1 + 0.08 * q; kick = Math.max(kick, q); }
  }
  // cámara en mano: vaivén más amplio + temblor corto en cada golpe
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
