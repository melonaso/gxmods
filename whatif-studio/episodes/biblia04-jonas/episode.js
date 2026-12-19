// Canal Biblia a Lápiz · Piloto de video largo (tipo «historias»): Jonás completo, horizontal (1920×1080 lógicos).
// Cada frase cambia de imagen (sub-escenas por frase) y cada escena lleva capítulo. El personaje del dueño hace de
// Jonás. Dios no se dibuja: su voz son rayos de luz desde arriba. Rojo solo para Jesús y para marcar.
import * as hq from '../../engine2d/hq.js';
import { BG, INK, RED, IMG, cargar, clamp, easeOut, easeIn, easeIO, back, hz, boil, lerp, ln, ring, pic, txt, caption, hatch,
  fillPoly, cara, cordero, cruz, flecha, olas, olaY, barco, pez, sol, ciudad, planta, gusano, rollo } from '../../biblia/lapiz.js';

const NAMES = ['01-neutral', '04-asustado', '08-confundido-busto', '20-de-espaldas', '10-senalando', '14-orando', '12-explicando',
  '15-brazos-cruzados', '18-sentado', '17-cansado', '06-llorando-perfil', '13-leyendo', '03-manos-en-la-cabeza', '16-festejando',
  '11-senalando-arriba', 'extra-signos-pregunta'];
export async function setup() { await cargar(NAMES); }

const W = 1920, CY = 940;          // ancho lógico; altura del subtítulo
const cues = (s) => s.cueTimes.map((x) => x[0]);
const cueIdx = (s, local) => { let i = 0; for (let k = 0; k < s.cueTimes.length; k++) if (local >= s.cueTimes[k][0]) i = k; return i; };
const since = (s, local, k) => local - (s.cueTimes[k] ? s.cueTimes[k][0] : 1e9);

// Voz de Dios: rayos de luz que bajan desde arriba (sin figura).
function rayos(ctx, x, t, seed, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = -4; i <= 4; i++) ln(ctx, [[x + i * 18, -20], [x + i * 70 + Math.sin(t + i) * 6, 360]], t, seed + i, { w: i % 2 ? 2.5 : 4, alpha: 0.75 - Math.abs(i) * 0.08, dash: [26, 18] });
  ctx.restore();
}
// Lluvia en diagonal.
function lluvia(ctx, t, seed, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (hz(seed + i) * 2400 + t * 900) % 2400 - 240, y = (hz(seed + i * 3) * 1000 + t * 1500) % 1000 - 60;
    ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 50);
  }
  ctx.stroke(); ctx.restore();
}
function rayo(ctx, x, t, seed) {
  if (Math.sin(t * 2.7 + seed) < 0.93) return;
  ln(ctx, [[x, 0], [x - 30, 120], [x + 20, 140], [x - 40, 300], [x + 10, 310], [x - 30, 430]], t, seed, { w: 7, sk: 0.5 });
}
// Nube de tormenta rayada.
function nube(ctx, x, y, s, t, seed) {
  const c = [];
  for (let i = 0; i < 7; i++) c.push(...ring(x + (i - 3) * 55 * s, y - (i % 2) * 22 * s - Math.sin(i) * 10 * s, 52 * s, 44 * s, Math.PI * 0.85, Math.PI * 2.15, 7));
  fillPoly(ctx, c); hatch(ctx, c, t, seed + 1, { gap: 9, a: 0.45, cross: true, w: 1.5 }); ln(ctx, c, t, seed, { w: 4, sk: 0.4 });
}
// Mapa a mano del Mediterráneo y el Oriente (aproximado): mar a la izquierda, tierra a la derecha.
const lon = (g) => 120 + (g + 8) * 30, lat = (g) => 760 - (g - 30) * 30;   // grados → pantalla (−8°…52° E, 30°…44° N)
// Costa del Mediterráneo (aprox.), de Gibraltar por el norte hasta el Levante y de regreso por África.
const COSTA = [[-6, 36.4], [-5.6, 36.0], [-4.4, 36.7], [-1.6, 37.3], [-0.6, 38.3], [0.2, 38.9], [-0.3, 39.6], [0.9, 41.0], [3.2, 41.9], [3.1, 43.0],
  [4.5, 43.4], [6.0, 43.1], [7.5, 43.8], [8.9, 44.4], [10.2, 43.9], [10.5, 42.9], [12.3, 41.7], [13.6, 41.2], [15.6, 40.0], [16.0, 38.9], [15.7, 38.0],
  [16.6, 38.4], [17.1, 39.0], [16.5, 39.7], [17.2, 40.4], [18.5, 40.1], [18.0, 40.6], [16.0, 41.4], [14.2, 42.4], [13.6, 43.6], [12.4, 44.2], [12.3, 45.4],
  [13.7, 45.6], [14.5, 45.2], [15.2, 44.2], [16.4, 43.5], [17.6, 43.0], [18.5, 42.4], [19.4, 41.8], [19.5, 40.5], [20.2, 39.6], [20.7, 38.8], [21.3, 38.3],
  [21.1, 37.8], [21.7, 36.8], [22.4, 36.4], [23.0, 36.5], [22.8, 37.6], [23.2, 38.0], [24.0, 37.7], [24.0, 38.2], [22.9, 39.4], [22.6, 40.3], [23.6, 40.2],
  [24.0, 40.7], [25.9, 40.8], [26.6, 40.6], [26.2, 40.0], [26.8, 39.2], [26.4, 38.4], [27.2, 37.9], [27.4, 37.0], [28.2, 36.7], [29.6, 36.2], [30.6, 36.8],
  [32.0, 36.5], [33.0, 36.1], [34.6, 36.8], [36.0, 36.9], [36.2, 36.4], [35.8, 35.8], [35.9, 35.2], [35.6, 34.3], [35.1, 33.1], [34.8, 32.1], [34.5, 31.5],
  [33.0, 31.1], [32.3, 31.3], [31.0, 31.6], [30.0, 31.3], [29.0, 30.9], [25.2, 31.6], [23.0, 32.6], [21.0, 32.8], [20.0, 32.0], [20.0, 31.0], [19.0, 30.3],
  [17.0, 31.0], [15.3, 32.2], [13.0, 32.9], [11.5, 33.1], [10.3, 33.7], [11.1, 35.2], [10.5, 36.0], [11.0, 37.1], [9.8, 37.3], [8.6, 36.9], [6.5, 37.1],
  [4.0, 36.9], [1.0, 36.5], [-1.0, 35.7], [-2.2, 35.1], [-4.4, 35.2], [-5.4, 35.9], [-6, 35.8]];
const ISLAS = [[[12.4, 37.9], [13.3, 38.2], [15.6, 38.3], [15.1, 36.7], [12.4, 37.8]], [[23.5, 35.3], [26.3, 35.2], [24.0, 34.9]],
  [[32.3, 35.1], [34.6, 35.7], [33.9, 34.6], [32.5, 34.7]], [[8.4, 41.0], [9.7, 40.9], [9.6, 39.1], [8.4, 39.0]], [[8.6, 42.9], [9.4, 43.0], [9.5, 41.4], [8.8, 41.6]]];
const JOPE = [34.75, 32.05], NINIVE = [43.15, 36.36], TARSIS = [-6.3, 37.2];
function mapa(ctx, t, seed, prog) {
  const P = (p) => [lon(p[0]), lat(p[1])];
  ln(ctx, COSTA.map(P), t, seed, { w: 4, prog, sk: 0.4 });
  if (prog >= 1) {
    hatch(ctx, COSTA.map(P), t, seed + 2, { gap: 16, a: 0.16, w: 1.4, ang: -0.08 });   // el agua, rayada
    ISLAS.forEach((isla, i) => { fillPoly(ctx, isla.map(P)); ln(ctx, isla.map(P), t, seed + 5 + i, { w: 3, close: true }); });
    // ríos Tigris y Éufrates
    ln(ctx, [[39, 39], [41, 37.5], [43, 36.4], [44.5, 34], [46.5, 31.5], [48, 30]].map(P), t, seed + 3, { w: 2.4, alpha: 0.6 });
    ln(ctx, [[38.5, 38.5], [38.8, 36.5], [41, 34.5], [44, 32.5], [46.5, 31]].map(P), t, seed + 4, { w: 2.4, alpha: 0.6 });
    txt(ctx, 'MAR MEDITERRÁNEO', lon(18), lat(34.3), 36, t, seed + 20, { weight: 700, outline: 0.3 });
  }
}
function punto(ctx, p, nombre, t, seed, a = 1, { col = INK, dy = -40 } = {}) {
  if (a <= 0) return;
  const x = lon(p[0]), y = lat(p[1]);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ln(ctx, ring(x, y, 20, 20, 0, Math.PI * 2, 12), t, seed, { w: 3, col });
  txt(ctx, nombre, x, y + dy, 44, t, seed + 1, { outline: 0.25 });
  ctx.restore();
}
// Tumba excavada en la roca con piedra redonda (abre 0–1) y luz.
function tumba(ctx, x, y, s, t, seed, abre = 0) {
  const rock = [[x - 260 * s, y], [x - 230 * s, y - 180 * s], [x - 120 * s, y - 260 * s], [x + 60 * s, y - 270 * s], [x + 210 * s, y - 200 * s], [x + 270 * s, y]];
  fillPoly(ctx, rock); hatch(ctx, rock, t, seed + 1, { gap: 10, a: 0.35, w: 1.5 }); ln(ctx, rock, t, seed, { w: 5, sk: 0.5 });
  const door = ring(x - 20 * s, y, 85 * s, 120 * s, Math.PI, Math.PI * 2, 14);
  fillPoly(ctx, door, BG);
  if (abre > 0) { ctx.save(); ctx.globalAlpha = abre; for (let i = -3; i <= 3; i++) ln(ctx, [[x - 20 * s + i * 20 * s, y - 60 * s], [x - 20 * s + i * 80 * s, y + 60 * s]], t, seed + 20 + i, { col: RED, w: 3, alpha: 0.8 }); ctx.restore(); }
  ln(ctx, door, t, seed + 2, { w: 4 });
  const sx = x - 20 * s + abre * 210 * s, stone = ring(sx, y - 95 * s, 95 * s, 95 * s, 0, Math.PI * 2, 18);
  fillPoly(ctx, stone); ln(ctx, stone, t, seed + 3, { w: 5, sk: 0.5 }); hatch(ctx, stone, t, seed + 4, { gap: 8, a: 0.3, w: 1.4 });
  ln(ctx, ring(sx, y - 95 * s, 45 * s, 45 * s, abre * 6, abre * 6 + 4, 8), t, seed + 5, { w: 2.5, alpha: 0.6 });
  ln(ctx, [[x - 380 * s, y + 2], [x + 380 * s, y + 4]], t, seed + 6, { w: 3 });
}
// Gente (caritas) en filas: n, alrededor de (x, y). p = cuántos aparecen (0–1).
function gente(ctx, x, y, n, t, seed, p = 1, { r = 30, cols = 10, up = false } = {}) {
  for (let i = 0; i < n; i++) {
    const a = clamp(p * n * 1.2 - i); if (a <= 0) continue;
    const row = Math.floor(i / cols), col = i % cols, cx0 = x + (col - (cols - 1) / 2) * r * 2.6 + (row % 2) * r * 1.3, cy0 = y + row * r * 2.4;
    cara(ctx, cx0, cy0 + Math.sin(t * 3 + i) * 2 - (up ? 0 : 0), r * back(a), t, seed + i * 3, clamp(a * 2), { corona: false });
  }
}

const SCENES = {
  // ---------- La historia ----------
  hook(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), L = Math.max(0, local);
    olas(ctx, -60, W + 60, 640, t, 1, { amp: 22 });
    // el pez salta del agua y se traga a Jonás (que cae desde arriba)
    const j = clamp(L / 1.6), arcX = lerp(500, 1400, j), arcY = 640 - Math.sin(j * Math.PI) * 330;
    const fall = clamp((L - 0.3) / 0.8);
    if (fall < 1) pic(ctx, '04-asustado', 1000 + 60 * fall, 120 + 300 * easeIn(fall), 220, t, 2, { rot: fall * 2 });
    if (L < 1.8) pez(ctx, arcX, arcY, 560, t, 3, { boca: L < 0.9 ? 0.9 : 0.1, rot: lerp(-0.6, 0.6, j) });
    if (L > 1.3) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1), k = clamp((L - 1.3) / 0.5); ln(ctx, [[1400 + Math.cos(a) * 60, 640 + Math.sin(a) * 30], [1400 + Math.cos(a) * (60 + 140 * k), 640 + Math.sin(a) * (30 + 120 * k)]], t, 4 + i, { w: 5, alpha: 1 - k }); }
    const a3 = ci >= 2 ? 1 - clamp(since(s, local, 2) / 0.2) : 1;
    ctx.save(); ctx.globalAlpha = a3;
    txt(ctx, '*3 DÍAS*', 420, 200, 120, t, 5, { prog: L / 0.4, outline: 0.25 });
    ctx.restore(); ctx.save(); ctx.globalAlpha = a3;
    txt(ctx, 'dentro de un pez', 420, 300, 60, t, 6, { prog: (L - 0.3) / 0.4, weight: 700, outline: 0.25 });
    ctx.restore();
    if (ci >= 1) pic(ctx, '08-confundido-busto', 1600, 820, 420, t, 7, { pop: since(s, local, 1) });
    if (ci >= 2) {
      const k = since(s, local, 2);
      pic(ctx, '20-de-espaldas', 300 - 120 * clamp(k / 2), 830, 360, t, 8, { pop: k });
      txt(ctx, '¿POR QUÉ HUÍA?', 960, 180, 96, t, 9, { prog: k / 0.4, outline: 0.25 });
    }
  },

  // ---------- La orden ----------
  orden(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci === 0) {
      rayos(ctx, 700, t, 10, clamp(local / 0.4));
      pic(ctx, '11-senalando-arriba', 700, 830, 520, t, 11, { pop: local - 0.1 });
      txt(ctx, '«VE A NÍNIVE»', 1300, 330, 110, t, 12, { prog: (local - 0.3) / 0.4 });
      txt(ctx, 'Jonás 1:2', 1300, 450, 50, t, 13, { prog: (local - 0.6) / 0.3, weight: 700 });
    } else {
      const k = since(s, local, 1);
      ciudad(ctx, 960, 830, 1000, t, 14, k / 1.0);
      txt(ctx, 'NÍNIVE', 960, 100, 110, t, 15, { prog: k / 0.4 });
      txt(ctx, 'capital de Asiria', 960, 190, 54, t, 16, { prog: (k - 0.3) / 0.4, weight: 700 });
      for (let i = 0; i < 6; i++) {   // lanzas sobre la muralla
        const x = 560 + i * 160; ln(ctx, [[x, 690], [x + 10, 520]], t, 17 + i, { w: 4, prog: (k - 0.6 - i * 0.05) / 0.3 });
        ln(ctx, [[x + 10, 520], [x - 2, 545], [x + 22, 545], [x + 10, 520]], t, 23 + i, { w: 3, prog: (k - 0.8) / 0.2 });
      }
      if (ci >= 2) pic(ctx, '04-asustado', 1700, 830, 420, t, 30, { pop: since(s, local, 2) });
    }
  },

  // ---------- La huida ----------
  huida(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    mapa(ctx, t, 40, local / 0.8);
    punto(ctx, JOPE, 'Jope', t, 41, clamp((local - 0.5) / 0.3), { dy: 50 });
    const k1 = since(s, local, 1), k2 = since(s, local, 2);
    if (k1 > 0) {
      flecha(ctx, [lon(JOPE[0]) + 20, lat(JOPE[1]) - 10], [lon(NINIVE[0]) - 20, lat(NINIVE[1]) + 10], 60, t, 42, k1 / 0.7, { col: INK, w: 6 });
      punto(ctx, NINIVE, 'Nínive', t, 43, clamp((k1 - 0.5) / 0.3));
      txt(ctx, '≈ 900 km', (lon(JOPE[0]) + lon(NINIVE[0])) / 2 + 30, lat(36.6) - 30, 44, t, 44, { prog: (k1 - 0.7) / 0.3, weight: 700, outline: 0.25 });
      txt(ctx, 'ESTE →', lon(42), lat(41.6), 50, t, 45, { prog: (k1 - 0.9) / 0.3 });
    }
    if (k2 > 0) {
      flecha(ctx, [lon(JOPE[0]) - 20, lat(JOPE[1])], [lon(TARSIS[0]) + 30, lat(TARSIS[1]) + 10], 120, t, 46, k2 / 1.2, { col: RED, w: 8 });
      punto(ctx, TARSIS, 'Tarsis', t, 47, clamp((k2 - 1.0) / 0.3), { col: RED });
      txt(ctx, '+3,500 km', lon(12), lat(35) + 10, 64, t, 48, { prog: (k2 - 1.1) / 0.3, outline: 0.25 });
      txt(ctx, '← OESTE', lon(-2), lat(41.6), 50, t, 49, { prog: (k2 - 1.2) / 0.3 });
      // el barquito va por la flecha roja
      const u = clamp(k2 / 1.2), bx = lerp(lon(JOPE[0]), lon(TARSIS[0]), u), by = lerp(lat(JOPE[1]), lat(TARSIS[1]), u) - Math.sin(u * Math.PI) * 120;
      barco(ctx, bx, by + 6, 0.12, t, 50, { remos: false });
    }
    if (ci >= 3) txt(ctx, '¡AL LADO CONTRARIO!', 960, 120, 96, t, 51, { prog: since(s, local, 3) / 0.4, outline: 0.25 });
  },

  // ---------- La tormenta ----------
  tormenta(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci < 2) {
      nube(ctx, 500, 110, 1.6, t, 60); nube(ctx, 1400, 90, 1.9, t, 61);
      lluvia(ctx, t, 62, 0.7); rayo(ctx, 1500, t, 63); rayo(ctx, 400, t + 1.3, 64);
      const amp = 60, bx = 960 + Math.sin(t * 0.7) * 40, by = olaY(bx, 640, t, amp, 420, 2);
      const tilt = Math.atan2(olaY(bx + 60, 640, t, amp, 420, 2) - olaY(bx - 60, 640, t, amp, 420, 2), 120) * 0.45 + Math.sin(t * 1.9) * 0.06;
      barco(ctx, bx, by - 20, 0.95, t, 65, { tilt, vela: 1.6 });
      olas(ctx, -60, W + 60, 640, t, 2, { amp, len: 420 });
      if (ci >= 1) {   // tiran la carga: cajas y jarras que caen al mar
        const k = since(s, local, 1);
        for (let i = 0; i < 4; i++) {
          const u = clamp((k - i * 0.35) / 0.9); if (u <= 0) continue;
          const x = bx + 120 + i * 50 + u * 160, y = by - 120 + easeIn(u) * 320 - Math.sin(u * Math.PI) * 90;
          const box = [[x - 26, y - 22], [x + 26, y - 22], [x + 26, y + 22], [x - 26, y + 22]].map(([px, py]) => [px + (py - y) * Math.sin(u * 4) * 0.3, py]);
          fillPoly(ctx, box); ln(ctx, box, t, 70 + i, { w: 4, close: true }); ln(ctx, [box[0], box[2]], t, 74 + i, { w: 2, alpha: 0.6 });
        }
      }
      txt(ctx, 'JONÁS 1:4', 1650, 300, 56, t, 66, { prog: local / 0.4, weight: 700, outline: 0.25 });
    } else {
      // dentro del barco: Jonás dormido entre la carga
      const k = since(s, local, 2), sway = Math.sin(t * 1.4) * 0.05;
      ctx.save(); ctx.translate(960, 460); ctx.rotate(sway); ctx.translate(-960, -460);
      const hull = [[160, 210], [1760, 210], [1660, 780], [260, 780]];
      ln(ctx, hull, t, 80, { w: 6, close: true, sk: 0.5 });
      for (let i = 1; i < 8; i++) ln(ctx, [[160 + i * 200, 210], [260 + i * 175, 780]], t, 81 + i, { w: 2.4, alpha: 0.5 });   // cuadernas
      hatch(ctx, hull, t, 90, { gap: 16, a: 0.15, w: 1.4 });
      for (let i = 0; i < 5; i++) {   // jarras de carga
        const jx = 340 + i * 110 + (i > 2 ? 820 : 0), jy = 720;
        const jar = [[jx - 30, jy], [jx - 45, jy - 70], [jx - 20, jy - 120], [jx - 14, jy - 140], [jx + 14, jy - 140], [jx + 20, jy - 120], [jx + 45, jy - 70], [jx + 30, jy]];
        fillPoly(ctx, jar); ln(ctx, jar, t, 91 + i, { w: 4, close: true }); hatch(ctx, jar.slice(4).concat([[jx, jy], [jx, jy - 140]]), t, 96 + i, { gap: 7, a: 0.4, w: 1.4 });
      }
      ctx.restore();
      pic(ctx, '17-cansado', 960, 780, 440, t, 100, { pop: k });
      for (let i = 0; i < 3; i++) { const z = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - z; txt(ctx, 'z', 1120 + z * 120 + i * 20, 380 - z * 180, 50 + z * 40, t, 101 + i, { weight: 700 }); ctx.restore(); }
      txt(ctx, '*DORMIDO*', 960, 130, 100, t, 104, { prog: k / 0.4, outline: 0.25 });
    }
  },

  suertes(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci === 0) {
      // piedritas que se echan sobre una tela; la de Jonás queda marcada en rojo
      ln(ctx, [[460, 640], [1460, 640]], t, 110, { w: 4, sk: 0.4 });
      hatch(ctx, [[460, 640], [1460, 640], [1460, 700], [460, 700]], t, 111, { gap: 8, a: 0.3 });
      for (let i = 0; i < 6; i++) {
        const u = clamp((local - i * 0.12) / 0.6), x = 560 + i * 160, y = lerp(200, 600, easeIn(u)) - Math.abs(Math.sin(u * Math.PI * 3)) * 60 * (1 - u);
        const st = ring(x, y, 46, 34, 0, Math.PI * 2, 12).map(([px, py], k) => [px + hz(i * 9 + k) * 6, py]);
        fillPoly(ctx, st); ln(ctx, st, t, 112 + i, { w: 4, col: i === 4 && local > 1.2 ? RED : INK }); hatch(ctx, st, t, 118 + i, { gap: 7, a: 0.35, w: 1.4 });
        if (i === 4 && local > 1.2) { txt(ctx, 'JONÁS', x, y - 90, 54, t, 124, { col: RED }); ln(ctx, ring(x, y, 80, 64, 0, Math.PI * 2, 16), t, 125, { col: RED, w: 5, prog: (local - 1.2) / 0.4 }); }
      }
      txt(ctx, 'ECHAN SUERTES', 960, 140, 96, t, 126, { prog: local / 0.4 });
    } else {
      const k = since(s, local, 1), calm = ci >= 2 ? clamp(since(s, local, 2) / 1.2) : 0, amp = lerp(55, 6, easeOut(calm));
      if (calm < 0.6) { nube(ctx, 500, 110, 1.6 * (1 - calm), t, 127); lluvia(ctx, t, 128, 0.7 * (1 - calm / 0.6)); }
      else sol(ctx, 1600, 160, 70, t, 129, { prog: (calm - 0.6) / 0.4 });
      const bx = 820, by = olaY(bx, 640, t, amp, 420, 2), tilt = Math.sin(t * 1.9) * 0.1 * (1 - calm);
      barco(ctx, bx, by, 0.9, t, 130, { tilt, vela: 1.4 - calm });
      if (ci === 1) pic(ctx, '10-senalando', 1450, 830, 420, t, 131, { pop: k });
      if (ci >= 2) {   // cae al agua: salpicadura
        const k2 = since(s, local, 2), u = clamp(k2 / 0.5);
        if (u < 1) pic(ctx, '04-asustado', 1150 + u * 120, 360 + easeIn(u) * 300, 200, t, 132, { rot: u * 3 });
        else for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.11), q = clamp((k2 - 0.5) / 0.5); ln(ctx, [[1290 + Math.cos(a) * 40, 640 + Math.sin(a) * 20], [1290 + Math.cos(a) * (40 + 120 * q), 640 + Math.sin(a) * (20 + 140 * q)]], t, 133 + i, { w: 5, alpha: 1 - q }); }
        txt(ctx, '*CALMA*', 960, 140, 100, t, 142, { prog: (k2 - 0.6) / 0.4, outline: 0.25 });
      }
      olas(ctx, -60, W + 60, 640, t, 2, { amp, len: 420 });
    }
  },

  // ---------- El gran pez ----------
  pez(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci === 0) {   // bajo el agua: Jonás se hunde, el pez llega y se lo traga
      for (let i = 0; i < 12; i++) { const y = (hz(150 + i) * 900 - t * 60 * (1 + hz(i))) % 900; const yy = y < 0 ? y + 900 : y; ln(ctx, ring(hz(160 + i) * W, yy, 8 + hz(i) * 8, 8 + hz(i) * 8, 0, Math.PI * 2, 8), t, 170 + i, { w: 2.4, alpha: 0.6 }); }   // burbujas
      for (let i = 0; i < 7; i++) { const x = 100 + i * 290; ln(ctx, Array.from({ length: 8 }, (_, k) => [x + Math.sin(t * 1.5 + k * 0.8 + i) * 18, 900 - k * 50]), t, 180 + i, { w: 4, alpha: 0.7 }); }   // algas
      const u = clamp(local / 1.6), sink = 200 + local * 60;
      const fx = lerp(-300, 1060, easeOut(u));
      if (u < 0.85) pic(ctx, '03-manos-en-la-cabeza', 1250, sink + 300, 260, t, 151, { rot: Math.sin(t * 2) * 0.2 });
      pez(ctx, fx, 470, 900, t, 152, { boca: u < 0.8 ? 0.9 : 0.15 });
      txt(ctx, '«UN GRAN PEZ»', 960, 110, 100, t, 153, { prog: (local - 0.5) / 0.4, outline: 0.25 });
    } else if (ci === 1) {
      const k = since(s, local, 1);
      pez(ctx, 960, 520, 820, t, 154, { boca: 0.2 + 0.1 * Math.sin(t * 2) });
      txt(ctx, 'GRAN PEZ', 600, 140, 96, t, 155, { prog: k / 0.4 });
      txt(ctx, 'BALLENA', 1350, 140, 96, t, 156, { prog: (k - 0.3) / 0.4 });
      if (k > 0.8) { ln(ctx, [[1150, 100], [1560, 180]], t, 157, { col: RED, w: 10, prog: (k - 0.8) / 0.3, sk: 0.4 }); ln(ctx, [[1150, 180], [1560, 100]], t, 158, { col: RED, w: 10, prog: (k - 1.0) / 0.3, sk: 0.4 }); }
      txt(ctx, 'Jonás 1:17', 600, 230, 48, t, 159, { prog: (k - 0.4) / 0.3, weight: 700 });
    } else {   // 3 días y 3 noches: sol y luna que pasan
      const k = since(s, local, 2);
      pez(ctx, 960, 560, 700, t, 160, { boca: 0.15 });
      txt(ctx, '*3 DÍAS · 3 NOCHES*', 960, 120, 100, t, 161, { prog: k / 0.4, outline: 0.25 });
      for (let i = 0; i < 6; i++) {
        const x = 330 + i * 250, y = 250, a = clamp((k - 0.3 - i * 0.25) / 0.25);
        if (a <= 0) continue;
        if (i % 2 === 0) sol(ctx, x, y, 34 * back(a), t, 162 + i);
        else { const m = [...ring(x, y, 36, 36, -Math.PI / 2, Math.PI / 2, 10), ...ring(x - 14, y, 28, 32, Math.PI / 2, -Math.PI / 2, 10)]; fillPoly(ctx, m, INK, a); ln(ctx, m, t, 170 + i, { w: 4, alpha: a }); }
      }
    }
  },

  oracion(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci < 2) {   // dentro del pez: costillas, algas en la cabeza, Jonás orando
      for (let i = 0; i < 9; i++) {
        const x = 160 + i * 200;
        ln(ctx, ring(x, 1000, 120, 920, Math.PI * 1.05, Math.PI * 1.45, 12), t, 200 + i, { w: 6, alpha: 0.85, sk: 0.4 });
      }
      ln(ctx, Array.from({ length: 30 }, (_, k) => [k * 70 - 60, 760 + Math.sin(t * 1.2 + k * 0.7) * 14]), t, 210, { w: 4 });   // agua adentro
      hatch(ctx, [[-60, 770], [2000, 770], [2000, 1080], [-60, 1080]], t, 211, { gap: 12, a: 0.25 });
      pic(ctx, '14-orando', 960, 800, 520, t, 212, { pop: local });
      for (let i = 0; i < 3; i++) ln(ctx, Array.from({ length: 7 }, (_, k) => [880 + i * 70 + Math.sin(t * 2 + k + i) * 10, 330 + k * 24]), t, 213 + i, { w: 3, alpha: 0.8 });   // algas
      if (ci === 0) txt(ctx, '*ORÓ*', 960, 130, 110, t, 216, { prog: local / 0.4, outline: 0.25 });
      else {
        const k = since(s, local, 1);
        rollo(ctx, 1500, 380, 520, 300, t, 217, k / 0.6, { lineas: false });
        txt(ctx, '«sacaste mi vida', 1500, 340, 50, t, 218, { prog: (k - 0.6) / 0.4, weight: 700 });
        txt(ctx, 'de la sepultura»', 1500, 410, 50, t, 219, { prog: (k - 0.9) / 0.4, weight: 700 });
        txt(ctx, 'Jonás 2:6', 1500, 610, 44, t, 220, { prog: (k - 1.2) / 0.3, weight: 700 });
      }
    } else {   // el pez lo deja en la playa
      const k = since(s, local, 2);
      olas(ctx, -60, 1100, 700, t, 3, { amp: 10 });
      ln(ctx, [[1000, 720], [1300, 650], [2000, 640]], t, 221, { w: 5, sk: 0.4 });   // playa
      hatch(ctx, [[1000, 720], [1300, 650], [2000, 640], [2000, 1080], [1000, 1080]], t, 222, { gap: 14, a: 0.3, w: 1.5 });
      for (let i = 0; i < 20; i++) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(1150 + hz(i) * 800, 700 + hz(i + 5) * 200, 2.5, 0, Math.PI * 2); ctx.fill(); }
      const spit = clamp((k - 0.9) / 0.6);
      pez(ctx, 620, 660, 760, t, 223, { boca: spit > 0 ? 0.9 : 0.2, rot: -0.12 });
      if (spit > 0) {
        const x = lerp(1000, 1500, spit), y = lerp(560, 640, spit) - Math.sin(spit * Math.PI) * 260;
        pic(ctx, spit < 1 ? '04-asustado' : '01-neutral', x, y + 120, 260, t, 224, { rot: (1 - spit) * 4 });
      }
      txt(ctx, 'A TIERRA', 960, 140, 100, t, 225, { prog: (k - 1.3) / 0.4, outline: 0.25 });
    }
  },

  // ---------- Nínive ----------
  ninive(ctx, { t, local, s }) {
    const ci = cueIdx(s, local);
    if (ci === 0) {
      rayos(ctx, 600, t, 230, clamp(local / 0.4));
      pic(ctx, '01-neutral', 600, 830, 480, t, 231, { pop: local });
      txt(ctx, 'SEGUNDA VEZ', 1300, 330, 100, t, 232, { prog: (local - 0.2) / 0.4 });
      txt(ctx, 'Jonás 3:1', 1300, 440, 50, t, 233, { prog: (local - 0.5) / 0.3, weight: 700 });
    } else if (ci === 1) {
      const k = since(s, local, 1);
      ciudad(ctx, 960, 690, 1150, t, 234, k / 1.0);
      ln(ctx, [[220, 740], [1700, 740]], t, 235, { w: 4, dash: [18, 14], prog: (k - 0.6) / 0.8 });
      for (let i = 0; i < 3; i++) { sol(ctx, 470 + i * 490, 795, 26, t, 236 + i, { prog: (k - 0.9 - i * 0.2) / 0.3 }); txt(ctx, `día ${i + 1}`, 470 + i * 490 + 90, 795, 40, t, 239 + i, { prog: (k - 1.0 - i * 0.2) / 0.3, weight: 700 }); }
      txt(ctx, '*3 DÍAS* DE CAMINO', 960, 80, 96, t, 242, { prog: k / 0.4, outline: 0.25 });
    } else {
      const k = since(s, local, ci);
      ciudad(ctx, 1300, 760, 1000, t, 234, 1);
      pic(ctx, '12-explicando', 420, 840, 520, t, 243, { pop: since(s, local, 2) });
      if (ci === 2) {
        for (let i = 0; i < 5; i++) { const a = clamp((k - 0.3 - i * 0.25) / 0.25); if (a > 0) { const c = ring(820 + i * 120, 220, 44 * back(a), 44 * back(a), 0, Math.PI * 2, 12); fillPoly(ctx, c); ln(ctx, c, t, 244 + i, { w: 4 }); txt(ctx, String(i + 1), 820 + i * 120, 220, 50, t, 249 + i); } }
        txt(ctx, 'palabras', 1060, 320, 50, t, 254, { prog: (k - 1.5) / 0.3, weight: 700 });
      } else {
        txt(ctx, '*40 DÍAS*', 1100, 200, 150, t, 255, { prog: k / 0.3, outline: 0.25 });
        // grietas en la muralla
        ln(ctx, [[1200, 600], [1230, 650], [1210, 700], [1250, 760]], t, 256, { w: 4, prog: (k - 0.5) / 0.4 });
      }
    }
  },

  arrepentimiento(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    if (ci === 0) {
      gente(ctx, 960, 320, 30, t, 260, local / 1.2, { r: 34, cols: 10 });
      txt(ctx, 'LE CREYERON A DIOS', 960, 130, 96, t, 261, { prog: local / 0.4, outline: 0.25 });
      txt(ctx, 'Jonás 3:5', 960, 220, 46, t, 262, { prog: (local - 0.3) / 0.3, weight: 700 });
    } else if (ci === 1) {   // el rey en ceniza: corona en el suelo, tela áspera rayada
      const x = 960, y = 470;
      const robe = [[x - 150, y + 60], [x - 210, y + 360], [x + 210, y + 360], [x + 150, y + 60]];
      fillPoly(ctx, robe); ln(ctx, robe, t, 263, { w: 5, close: true, sk: 0.4 }); hatch(ctx, robe, t, 264, { gap: 9, a: 0.6, cross: true, w: 1.6 });
      cara(ctx, x, y, 80, t, 265, 1, { barba: true, manto: false, corona: k < 0.6 });
      if (k >= 0.6) { const c = clamp((k - 0.6) / 0.4); ln(ctx, [[x + 220, y + 380 - (1 - c) * 300], [x + 240, y + 340 - (1 - c) * 300], [x + 270, y + 370 - (1 - c) * 300], [x + 300, y + 330 - (1 - c) * 300], [x + 320, y + 380 - (1 - c) * 300]], t, 266, { w: 5, col: '#f5c518' }); }
      for (let i = 0; i < 60; i++) { ctx.fillStyle = INK; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(x - 320 + hz(i) * 640, y + 365 + hz(i + 9) * 40, 2 + hz(i + 3) * 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
      ln(ctx, [[x - 380, y + 390], [x + 380, y + 392]], t, 267, { w: 3 });
      txt(ctx, 'EL REY', 960, 120, 100, t, 268, { prog: k / 0.4, outline: 0.25 });
      txt(ctx, 'tela áspera y ceniza', 1500, 420, 50, t, 269, { prog: (k - 0.5) / 0.4, weight: 700 });
    } else if (ci === 2) {
      cordero(ctx, 600, 470, 0.9, t, 270, k / 0.8);
      cordero(ctx, 1250, 500, 0.8, t, 271, (k - 0.3) / 0.8, { mirar: -1 });
      for (const [x, y] of [[760, 420], [1400, 450]]) { const bowl = ring(x + 130, y + 160, 60, 24, 0, Math.PI, 10); ln(ctx, bowl, t, x, { w: 4 }); ln(ctx, [[x + 70, y + 160], [x + 190, y + 160]], t, x + 1, { w: 4 }); }
      txt(ctx, 'HASTA LOS ANIMALES', 960, 120, 96, t, 272, { prog: k / 0.4, outline: 0.25 });
    } else {
      ciudad(ctx, 960, 760, 1300, t, 273, 1);
      sol(ctx, 960, 220, 70, t, 274, { prog: k / 0.5 });
      txt(ctx, '*PERDONADA*', 960, 110, 110, t, 275, { prog: (k - 0.3) / 0.4, outline: 0.25 });
      pic(ctx, '16-festejando', 1700, 840, 300, t, 276, { pop: k - 0.5 });
    }
  },

  // ---------- El enojo ----------
  enojo(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    pic(ctx, '15-brazos-cruzados', ci === 2 ? 420 : 760, 860, 600, t, 280, { pop: local });
    for (let i = 0; i < 3; i++) { const z = (t * 0.8 + i / 3) % 1, x = (ci === 2 ? 420 : 760) - 60 + i * 60; ln(ctx, [[x, 260 - z * 80], [x + 10, 230 - z * 80], [x - 6, 205 - z * 80]], t, 281 + i, { w: 4, alpha: 1 - z }); }   // vapor
    if (ci === 0) txt(ctx, '*SE ENOJÓ*', 1400, 330, 120, t, 284, { prog: k / 0.4, outline: 0.25 });
    else if (ci === 1) {
      rollo(ctx, 1400, 380, 640, 320, t, 285, k / 0.5, { lineas: false });
      txt(ctx, '«sabía que eres', 1400, 330, 54, t, 286, { prog: (k - 0.5) / 0.4, weight: 700 });
      txt(ctx, 'clemente y piadoso»', 1400, 410, 54, t, 287, { prog: (k - 0.8) / 0.4, weight: 700 });
      txt(ctx, 'Jonás 4:2', 1400, 600, 44, t, 288, { prog: (k - 1.1) / 0.3, weight: 700 });
    } else {
      txt(ctx, 'NO ERA MIEDO', 1250, 220, 96, t, 289, { prog: k / 0.4 });
      ln(ctx, [[950, 225], [1550, 215]], t, 290, { col: RED, w: 9, prog: (k - 0.8) / 0.3, sk: 0.4 });
      txt(ctx, 'SABÍA QUE DIOS', 1250, 400, 90, t, 291, { prog: (k - 1.4) / 0.4 });
      txt(ctx, 'IBA A *PERDONARLOS*', 1250, 510, 90, t, 292, { prog: (k - 1.8) / 0.4 });
    }
  },

  // ---------- La planta ----------
  planta(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    ciudad(ctx, 1500, 640, 600, t, 300, 1, { zigurat: true });
    ln(ctx, [[0, 790], [700, 760], [1100, 700], [1920, 650]], t, 301, { w: 4, sk: 0.4 });   // colina
    hatch(ctx, [[0, 790], [700, 760], [1100, 700], [1920, 650], [1920, 1080], [0, 1080]], t, 302, { gap: 14, a: 0.22 });
    const crecer = ci >= 1 ? clamp(since(s, local, 1) / 1.4) : 0, seca = ci >= 2 ? clamp((since(s, local, 2) - 0.8) / 1.2) : 0;
    if (crecer > 0) {
      planta(ctx, 260, 790, 560, t, 303, { crecer: easeOut(crecer), seca });
      if (seca < 0.5 && crecer > 0.8) hatch(ctx, ring(560, 790, 300, 40, 0, Math.PI * 2, 16), t, 304, { gap: 8, a: 0.5 });   // sombra
    }
    const pose = ci < 1 ? '18-sentado' : ci === 1 ? '16-festejando' : (seca > 0.5 ? '06-llorando-perfil' : '18-sentado');
    pic(ctx, pose, 560, 800, ci === 1 ? 360 : 400, t, 305, { pop: ci === 0 ? local : 9 });
    if (ci === 0) txt(ctx, 'A VER QUÉ PASA', 960, 120, 96, t, 306, { prog: k / 0.4, outline: 0.25 });
    if (ci === 1) txt(ctx, '*SOMBRA*', 960, 120, 110, t, 307, { prog: (k - 0.8) / 0.4, outline: 0.25 });
    if (ci === 2) {
      gusano(ctx, 300 + Math.min(k, 0.8) * 40, 780, 1.6, t, 308);
      if (seca > 0) {
        sol(ctx, 1000, 180, 90, t, 309, { prog: seca * 2 });
        for (let i = 0; i < 5; i++) { const y = 300 + i * 70, x = ((t * 500 + i * 300) % 2200) - 200; ln(ctx, [[x, y], [x + 120, y - 10], [x + 200, y + 6]], t, 310 + i, { w: 3, alpha: 0.7 }); }   // viento
      }
      txt(ctx, 'UN GUSANO', 1500, 140, 80, t, 316, { prog: k / 0.4, outline: 0.25 });
    }
  },

  // ---------- La pregunta ----------
  pregunta(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    if (ci === 0) {
      rayos(ctx, 960, t, 320, clamp(local / 0.4));
      txt(ctx, 'DIOS LE DICE:', 960, 520, 110, t, 321, { prog: local / 0.4 });
    } else if (ci === 1) {
      planta(ctx, 960, 800, 520, t, 322, { crecer: 1, seca: 0.9 });
      txt(ctx, '«una planta', 960, 120, 90, t, 323, { prog: k / 0.4, outline: 0.25 });
      txt(ctx, 'que no sembraste»', 960, 220, 70, t, 324, { prog: (k - 0.4) / 0.4, weight: 700, outline: 0.25 });
    } else if (ci === 2) {
      // 120,000 personas: puntitos que llenan la pantalla (cada uno = 200) y el contador sube
      const n = Math.round(600 * clamp(k / 2.6));
      ctx.save(); ctx.fillStyle = INK;
      for (let i = 0; i < n; i++) { const x = 160 + (i % 40) * 40 + (Math.floor(i / 40) % 2) * 20, y = 300 + Math.floor(i / 40) * 34; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      txt(ctx, `*${(n * 200).toLocaleString('en-US')}*`, 960, 140, 140, t, 325, { prog: k / 0.3, outline: 0.25 });
      txt(ctx, 'personas · y muchos animales', 960, 245, 54, t, 326, { prog: (k - 0.4) / 0.4, weight: 700, outline: 0.25 });
      txt(ctx, 'cada punto = 200', 1650, 245, 36, t, 327, { prog: (k - 0.8) / 0.3, weight: 700 });
    } else {
      txt(ctx, '?', 960, 440, 520, t, 328, { prog: k / 0.3 });
      txt(ctx, 'Jonás 4:11 · fin del libro', 960, 800, 50, t, 329, { prog: (k - 0.5) / 0.4, weight: 700 });
    }
  },

  // ---------- La señal de Jonás ----------
  jesus(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    if (ci === 0) {
      cruz(ctx, 960, 760, 520, t, 330, local / 0.8);
      txt(ctx, '~JESÚS~', 960, 120, 120, t, 331, { prog: (local - 0.2) / 0.4, outline: 0.25 });
      txt(ctx, 'Mateo 12:40', 1500, 400, 50, t, 332, { prog: (local - 0.5) / 0.3, weight: 700 });
    } else if (ci === 1) {
      pez(ctx, 960, 520, 820, t, 333, { boca: 0.15 });
      txt(ctx, '3 días · 3 noches', 960, 120, 90, t, 334, { prog: k / 0.4, outline: 0.25 });
    } else if (ci === 2) {
      tumba(ctx, 960, 780, 1.4, t, 335, 0);
      txt(ctx, '«en el corazón de la tierra»', 960, 120, 76, t, 336, { prog: k / 0.5, weight: 700, outline: 0.25 });
    } else {   // dos mitades: el pez lo suelta | la tumba se abre (rojo)
      ln(ctx, [[960, 80], [960, 820]], t, 337, { w: 3, dash: [14, 12] });
      pez(ctx, 440, 520, 560, t, 338, { boca: 0.9, rot: -0.1 });
      pic(ctx, '01-neutral', 780, 560 + Math.sin(t * 2) * 6, 200, t, 339, { pop: k });
      tumba(ctx, 1440, 760, 1.0, t, 340, clamp((k - 1.2) / 1.0));
      txt(ctx, 'JONÁS', 480, 140, 80, t, 341, { prog: k / 0.4, outline: 0.25 });
      txt(ctx, '~JESÚS~', 1440, 140, 90, t, 342, { prog: (k - 1.2) / 0.4, outline: 0.25 });
    }
  },

  // ---------- Para ti ----------
  cierre(ctx, { t, local, s }) {
    const ci = cueIdx(s, local), k = since(s, local, ci);
    pic(ctx, '13-leyendo', 520, 860, 700, t, 350, { pop: local });
    if (ci === 0) { txt(ctx, 'LA PREGUNTA', 1300, 330, 100, t, 351, { prog: k / 0.4 }); txt(ctx, 'SIGUE ABIERTA', 1300, 450, 100, t, 352, { prog: (k - 0.3) / 0.4 }); }
    else if (ci === 1) { txt(ctx, '¿A quién no', 1300, 330, 90, t, 353, { prog: k / 0.4, weight: 700 }); txt(ctx, 'quisieras ver *perdonado*?', 1300, 440, 80, t, 354, { prog: (k - 0.4) / 0.4, weight: 700 }); }
    else {
      txt(ctx, 'JONÁS 1–4', 1300, 330, 120, t, 355, { prog: k / 0.4 });
      txt(ctx, '4 capítulos · 10 minutos', 1300, 450, 60, t, 356, { prog: (k - 0.4) / 0.4, weight: 700 });
    }
  },
};

function camera(ctx, Wc, H, s, local, t) {
  const fx = 960, fy = 480;
  const e = Math.pow(1 - clamp(local / 0.35), 3), dir = s.index % 2 ? 1 : -1;
  let k = (1 + 0.14 * e) * (1 + 0.05 * clamp(local / (s.dur || 8))), kick = 0;
  for (let i = 1; i < s.cueTimes.length; i++) {
    const a = local - s.cueTimes[i][0];
    if (a >= 0 && a < 0.3) { const q = Math.pow(1 - a / 0.3, 2); k *= 1 + 0.05 * q; kick = Math.max(kick, q); }
  }
  const sx = 18 * Math.sin(t * 0.7) + 7 * Math.sin(t * 1.9 + 1) + kick * 10 * (hz(boil(t * 3)) - 0.5);
  const sy = 10 * Math.sin(t * 0.9 + 1) + kick * 10 * (hz(boil(t * 3) + 7) - 0.5);
  ctx.translate(fx + sx + dir * 120 * e, fy + sy);
  ctx.rotate(dir * 0.03 * e + 0.006 * Math.sin(t * 0.6));
  ctx.scale(k, k);
  ctx.translate(-fx, -fy);
}

export function draw(ctx, C, { t, scene: s, local }) {
  const { W: Wc, H } = C;
  ctx.fillStyle = BG; ctx.fillRect(-Wc, -H, 3 * Wc, 3 * H);
  ctx.save(); camera(ctx, Wc, H, s, local, t);
  // en cada frase nueva, golpecito de cambio de imagen (latigazo corto de lápiz)
  SCENES[s.id]?.(ctx, { ...C, t, local, s });
  ctx.restore();
  const ci = cueIdx(s, local), ks = since(s, local, ci);
  if ((s.index > 0 || ci > 0) && ks >= 0 && ks < 0.2) {
    const a = 1 - ks / 0.2, dir = (s.index + ci) % 2 ? 1 : -1;
    ctx.save(); ctx.globalAlpha = 0.7 * a;
    for (let i = 0; i < 12; i++) {
      const y = 60 + hz(s.index * 13 + ci * 5 + i) * 800, x0 = (hz(i * 7 + s.index + ci) * 2400 - 300) + dir * 1500 * (1 - a), L = 260 + hz(i + 3) * 420;
      ln(ctx, [[x0, y], [x0 + dir * L, y + (hz(i + 9) - 0.5) * 20]], t, 900 + i, { w: 4 + hz(i) * 4 });
    }
    ctx.restore();
  }
  caption(ctx, s, local, t, { x: Wc / 2, y: CY, size: 54, maxW: 1400 });
  hq.finish(ctx, Wc, H, { paper: 0.035, vig: 0.25 });
  return { subtitle: null };
}
