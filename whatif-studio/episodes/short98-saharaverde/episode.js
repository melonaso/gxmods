// Short 98 (loop cerrado, con voz): ¿y si el Sahara volviera a ser verde? El final («Así que si volviera a llover en el
// Sahara…») se lee de corrido con la primera frase («…verías hipopótamos nadando en medio del desierto, junto a cocodrilos»).
// Datos: el Sahara mide ≈ 9.2 millones de km²; EE. UU. contiguo ≈ 8.1 millones (casi lo mismo). En el Periodo Húmedo
// Africano (≈ 14,500 a 5,500 años atrás) el monzón de África llegaba cientos de km más al norte; el Sahara tenía pastizales,
// lagos, hipopótamos y cocodrilos. El lago Megachad llegó a ≈ 350,000–400,000 km²; el mar Caspio mide ≈ 371,000 km². Hoy el
// fondo seco de ese lago (la depresión de Bodélé, en Chad) es la mayor fuente de polvo del planeta: cruza el Atlántico, llega
// al Caribe y a Yucatán en verano y deja fósforo (abono) en el Amazonas. La «Cueva de los Nadadores» (Wadi Sura, Egipto)
// tiene pinturas de personas nadando de hace miles de años.
// Para comparar tamaños en el mapa plano, la silueta de EE. UU. (y la del Caspio) se mueve a la latitud del Sahara y se
// encoge a lo ancho por cos(lat original)/cos(lat nueva), para que sus kilómetros reales se vean igual.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { proj, polyPath, landShape, mapSea } from '../../engine2d/maps.js';
import { LAND, drawGlobe, project } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const fr = (x) => x - Math.floor(x);
const HEROC = { ...HERO, shirt: '#f97316' };
const AFR = LAND[3], EURASIA = LAND[4];
const D2R = Math.PI / 180;
const US48 = [[-124.7, 48.4], [-124.0, 46.3], [-124.4, 42.0], [-123.8, 39.8], [-122.4, 37.2], [-120.6, 34.6], [-117.1, 32.5], [-114.7, 32.7], [-111.1, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.4, 29.6], [-103.2, 29.0], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.4, 27.8], [-94.0, 29.7], [-89.6, 30.2], [-85.4, 29.7], [-83.0, 29.0], [-81.8, 26.0], [-80.1, 25.8], [-80.6, 28.5], [-81.4, 30.7], [-79.2, 33.2], [-75.5, 35.3], [-76.0, 37.0], [-74.0, 40.6], [-70.0, 41.7], [-70.7, 43.1], [-67.0, 44.8], [-68.2, 47.3], [-69.2, 47.4], [-71.5, 45.0], [-74.7, 45.0], [-76.8, 43.6], [-79.0, 43.3], [-82.4, 42.0], [-83.5, 46.1], [-84.6, 46.5], [-88.4, 48.3], [-95.2, 49.0], [-123.0, 49.0]];
const CASPIAN = [[49, 46.5], [51.5, 47], [53, 46.8], [53.2, 45.3], [51, 44.5], [50.3, 44.6], [51.3, 43.2], [52.7, 42.2], [53, 40.6], [54, 39.3], [53.9, 37.3], [51.5, 36.8], [49, 37.6], [48.9, 38.4], [49.4, 40.2], [50.3, 40.4], [49.5, 41], [47.6, 42.8], [47.4, 43.7], [47.0, 44.6], [47, 45.5]];
const MEGACHAD = [[12.2, 12.6], [13.6, 11.4], [15.6, 11.3], [17.6, 12.2], [19.0, 13.6], [20.0, 15.6], [20.6, 17.6], [19.8, 19.2], [18.0, 19.0], [16.4, 17.8], [14.8, 16.8], [13.2, 15.6], [12.2, 14.2]];
// Mueve una silueta (centro c0) a un nuevo centro c1 conservando su tamaño real.
const trueSize = (pts, [lo0, la0], [lo1, la1]) => pts.map(([lo, la]) => [lo1 + (lo - lo0) * Math.cos(la0 * D2R) / Math.cos(la1 * D2R), la1 + (la - la0)]);

function hippo(ctx, x, y, s, t, { dir = 1, yawn = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const bob = 4 * Math.sin(t * 2.2 + x);
  ctx.translate(0, bob);
  ctx.beginPath(); ctx.ellipse(-70, 6, 110, 46, 0, Math.PI, TAU); ctx.fillStyle = '#8b7fa6'; ctx.fill(); ctx.stroke();
  // Cabeza (con boca que se abre: bostezo).
  ctx.save(); ctx.translate(40, 0); ctx.rotate(-0.5 * yawn);
  ctx.beginPath(); ctx.moveTo(-10, -50); ctx.quadraticCurveTo(60, -62, 96, -26); ctx.quadraticCurveTo(108, -4, 96, 6); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fillStyle = '#9d92b8'; ctx.fill(); ctx.stroke();
  for (const nx of [72, 90]) { ctx.beginPath(); ctx.ellipse(nx, -30, 5, 4, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
  if (yawn > 0.05) {
    ctx.save(); ctx.translate(40, 0);
    ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(96 * Math.cos(-0.5 * yawn), 4 + 96 * Math.sin(-0.5 * yawn)); ctx.lineTo(96, 6); ctx.closePath(); ctx.fillStyle = '#be185d'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(80, -18 * yawn - 4, 8, 14); ctx.fillRect(84, -2, 8, 10);
    ctx.restore();
  }
  for (const ex of [20, 50]) { ctx.beginPath(); ctx.arc(ex, -46, 13, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(ex + 3, -45, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  for (const ex of [6, 38]) { ctx.beginPath(); ctx.ellipse(ex, -62, 9, 13, -0.3, 0, TAU); ctx.fillStyle = '#7c6f99'; ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ripple(ctx, x, y + 8, 150 * s, t);
}

function ripple(ctx, x, y, r, t) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
  for (let i = 0; i < 2; i++) { const f = fr(t * 0.6 + i * 0.5); ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.ellipse(x, y, r * (0.8 + 0.5 * f), r * 0.16 * (0.8 + 0.5 * f), 0, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

function croc(ctx, x, y, s, t, { dir = 1, snap = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  // Lomo con escamas.
  for (let i = 0; i < 7; i++) { const bx = -230 + i * 34; ctx.beginPath(); ctx.moveTo(bx - 14, 2); ctx.lineTo(bx, -14 - 4 * Math.sin(i + t * 3)); ctx.lineTo(bx + 14, 2); ctx.closePath(); ctx.fillStyle = '#4d7c0f'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-120, 4, 150, 14, 0, Math.PI, TAU); ctx.fillStyle = '#65a30d'; ctx.fill(); ctx.stroke();
  // Hocico (se abre de golpe con snap).
  ctx.save(); ctx.translate(40, 2); ctx.rotate(-0.55 * snap);
  ctx.beginPath(); ctx.moveTo(-14, -26); ctx.quadraticCurveTo(70, -26, 150, -10); ctx.quadraticCurveTo(160, 0, 150, 2); ctx.lineTo(-14, 2); ctx.closePath(); ctx.fillStyle = '#84cc16'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const tx = 30 + i * 20; ctx.beginPath(); ctx.moveTo(tx, 2); ctx.lineTo(tx + 6, 12); ctx.lineTo(tx + 12, 2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  if (snap > 0.05) { ctx.save(); ctx.translate(40, 2); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(150 * Math.cos(-0.55 * snap), 150 * Math.sin(-0.55 * snap)); ctx.lineTo(150, 4); ctx.closePath(); ctx.fillStyle = '#be123c'; ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(30, -28, 13, 0, TAU); ctx.fillStyle = '#a3e635'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(32, -30, 4, 8, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
  ripple(ctx, x + dir * 20 * s, y + 6, 190 * s, t + 0.3);
}

function camel(ctx, x, base, h, t, { dir = 1, tilt = 0 } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.scale(dir * h / 400, h / 400); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const fill = '#d4a15a', dark = '#b7833d';
  for (const [lx, ph, c] of [[-120, 0, dark], [70, 1.2, dark], [-90, 2.1, fill], [100, 3.0, fill]]) { ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(lx, -200); ctx.lineTo(lx + 4 * Math.sin(t + ph), 0); ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.lineWidth = 7; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-170, -236); ctx.quadraticCurveTo(-200, -200, -190, -160); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-10, -228, 165, 60, 0, 0, TAU); ctx.moveTo(-135, -258); ctx.ellipse(-40, -258, 95, 88, 0, Math.PI, TAU);
  ctx.lineWidth = 14; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 7;
  // Cuello y cabeza.
  ctx.save(); ctx.translate(120, -250); ctx.rotate(tilt);
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(70, 0, 80, -110); ctx.lineTo(120, -120); ctx.quadraticCurveTo(110, 10, 20, 50); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(120, -130, 56, 30, 0.15, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(112, -146, 11, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(115, -146, 5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(150, -118); ctx.quadraticCurveTo(162, -112, 172, -120); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(86, -150, 8, 14, -0.6, 0, TAU); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function acacia(ctx, x, base, h, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, base); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[h * 0.07 + 6, INK], [h * 0.07, '#78350f']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h * 0.55); ctx.moveTo(0, -h * 0.5); ctx.lineTo(-h * 0.3, -h * 0.82); ctx.moveTo(0, -h * 0.55); ctx.lineTo(h * 0.28, -h * 0.86); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -h * 0.9, h * 0.62, h * 0.15, 0, 0, TAU); ctx.fillStyle = '#4d7c0f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-h * 0.1, -h * 0.95, h * 0.4, h * 0.07, 0, 0, TAU); ctx.fillStyle = 'rgba(190,242,100,0.5)'; ctx.fill();
  ctx.restore();
}

function tufts(ctx, W, y0, y1, n, seed, col = '#15803d') {
  const r = kit.rng(seed); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = r() * W, y = lerp(y0, y1, r()), h = 18 + 22 * r(); ctx.beginPath(); for (const a of [-0.5, 0, 0.5]) { ctx.moveTo(x, y); ctx.lineTo(x + a * h, y - h); } ctx.stroke(); }
  ctx.restore();
}

function lake(ctx, cx, cy, rx, ry, t) {
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx + 16, ry + 12, 0, 0, TAU); ctx.fillStyle = '#e9d5a1'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, cy - ry, cy + ry, [[0, '#38bdf8'], [1, '#0369a1']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const y = cy - ry + (i + 0.5) * (2 * ry / 8); ctx.beginPath(); for (let x = cx - rx; x <= cx + rx; x += 20) ctx.lineTo(x, y + 5 * Math.sin(x * 0.03 + t * 2 + i)); ctx.stroke(); }
  ctx.restore();
}

// Imagen del gancho (y del final): un lago en pleno Sahara con hipopótamos y cocodrilos. u = tiempo propio; c1 = momento del
// chasquido del cocodrilo (Infinity en la vuelta para que el empalme sea idéntico).
function hookView(ctx, o, u, c1 = Infinity) {
  const { W, H } = o;
  skyGrad(ctx, W, -60, 900, [[0, '#7dd3fc'], [1, '#fef3c7']]);
  kit.sun(ctx, 900, 480, 70, { t: u });
  cloud(ctx, 200 + 12 * u, 560, 0.7);
  ridge(ctx, W, H, 820, 200, { seed: 5, top: '#fcd34d', bottom: '#d97706', lw: 4 });
  ridge(ctx, W, H, 885, 100, { seed: 9, top: '#a3e635', bottom: '#4d7c0f', lw: 4 });
  ctx.fillStyle = hq.vgrad(ctx, 0, 875, H, [[0, '#84cc16'], [1, '#3f6212']]); ctx.fillRect(-60, 875, W + 120, H);
  acacia(ctx, 110, 905, 300); acacia(ctx, 990, 895, 240);
  lake(ctx, 540, 1125, 650, 240, u);
  const snap = u >= c1 ? Math.sin(Math.PI * clamp((u - c1) / 0.45)) : 0;
  croc(ctx, 930 - 12 * Math.sin(u * 0.3), 955, 0.55, u + 2, { dir: -1 });
  hippo(ctx, 330 + 8 * Math.sin(u * 0.7), 1030, 1.25, u, { dir: 1, yawn: Math.max(0, Math.sin(u * 1.1)) ** 6 });
  hippo(ctx, 810, 1075, 0.95, u + 1, { dir: -1 });
  croc(ctx, 250 + 18 * u, 1352, 1.25, u, { dir: 1, snap });
  // Letrero del desierto, en la orilla.
  ctx.save(); ctx.translate(450, 1560); ctx.rotate(0.06); ctx.scale(0.85, 0.85); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#78350f'; ctx.fillRect(-8, -40, 16, 150); ctx.strokeRect(-8, -40, 16, 150);
  hq.roundRectPath(ctx, -190, -130, 380, 100, 14); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke();
  kit.text(ctx, 'DESIERTO', 0, -98, { size: 36, fill: '#78350f', stroke: 'rgba(0,0,0,0)' }); kit.text(ctx, 'DEL SAHARA', 0, -58, { size: 36, fill: '#78350f', stroke: 'rgba(0,0,0,0)' });
  ctx.restore();
  tufts(ctx, W, 1420, 1900, 40, 7);
  camel(ctx, 880, 1810, 400, u, { dir: -1, tilt: 0.12 * Math.sin(u * 1.5) });
  kit.text(ctx, '?', 600, 1365 + 10 * Math.sin(u * 3), { size: 110, fill: '#fde047' });
  hq.toon(ctx, 200, 1880, 400, { ...HEROC, t: u, seed: 3, eyes: 'wide', mouth: 'o', armR: [2.4, 0.3], armL: [0.4, 0.2], look: [1, -0.4], brows: 1 });
}

const MAPC = proj(540, 900, 13, 18, 4);

function africaMap(ctx, o, P, u, { greenLat = -40, rain = null, extra = null } = {}) {
  const { W, H } = o;
  mapSea(ctx, W, H, u, { top: '#0e7490', bottom: '#083344' });
  landShape(ctx, EURASIA, P, { fill: ['#d9f99d', '#a3a35c'], shadow: false });
  landShape(ctx, AFR, P, { fill: ['#fde68a', '#d97706'] });
  // Verde desde el sur hasta greenLat (la orilla norte de las lluvias), recortado a África.
  ctx.save(); polyPath(ctx, AFR, P); ctx.clip();
  const y0 = P(0, greenLat)[1];
  ctx.fillStyle = hq.vgrad(ctx, 0, y0 - 60, y0 + 60, [[0, 'rgba(101,163,13,0)'], [1, 'rgba(101,163,13,0.95)']]); ctx.fillRect(-60, y0 - 60, W + 120, H + 200);
  if (rain) rain(ctx);
  ctx.restore();
  polyPath(ctx, AFR, P); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  if (extra) extra(ctx);
}

function rainBand(ctx, o, P, lat, t) {
  const { W } = o;
  const y = P(0, lat)[1];
  ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.fillRect(-60, y - 70, W + 120, 140);
  ctx.save(); ctx.strokeStyle = 'rgba(224,242,254,0.85)'; ctx.lineWidth = 4;
  const r = kit.rng(4);
  for (let i = 0; i < 70; i++) { const x = r() * (W + 100) - 50, f = fr(t * 1.6 + r()); const yy = y - 70 + f * 140; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 8, yy + 26); ctx.stroke(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local, o.cue(1)); },

  lluvias(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), g = ease(clamp((local - c1) / 1.4)), lat = lerp(9, 24, g);
    africaMap(ctx, o, MAPC, t, { greenLat: lat - 2 });
    for (const [cx, cs] of [[200, 0.8], [520, 1], [860, 0.75]]) cloud(ctx, cx + 20 * Math.sin(t + cx), MAPC(0, lat)[1] - 80, cs, '#e2e8f0');
    rainBand(ctx, o, MAPC, lat, t);
    const [sx, sy] = MAPC(12, 26);
    kit.text(ctx, 'SAHARA', sx, sy - 30, { size: 64, fill: g > 0.5 ? '#d9f99d' : '#fde68a' });
    if (local >= c1) { const [ax, ay] = MAPC(-25, 8); ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = '#fde047'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax + 60, ay); ctx.lineTo(ax + 60, lerp(ay, MAPC(0, 24)[1], g)); ctx.stroke(); ctx.restore(); }
    if (local < c1) counter(ctx, 'LLUVIAS', 'BASTARÍA CON MOVER LAS', { color: '#7dd3fc' });
    else counter(ctx, 'AL NORTE ↑', 'CIENTOS DE KILÓMETROS', { color: '#fde047' });
  },

  verde(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      const P = proj(540, 900, 14, 12, 14);
      africaMap(ctx, o, P, t, { greenLat: 8 });
      const g = ease(clamp((local - 0.3) / 0.9));
      const us = trueSize(US48, [-98, 39], [lerp(-60, 10, g), 23]);
      ctx.save(); polyPath(ctx, us, P); ctx.fillStyle = 'rgba(239,68,68,0.35)'; ctx.fill(); ctx.setLineDash([18, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#ef4444'; ctx.stroke(); ctx.restore();
      if (g > 0.95) { const [lx, ly] = P(10, 23); kit.text(ctx, 'EE. UU.', lx, ly, { size: 64, fill: '#fecaca' }); }
      kit.text(ctx, 'SAHARA ≈ 9 millones de km²', 540, 1500, { size: 46, fill: '#fde68a' });
      kit.text(ctx, 'EE. UU. ≈ 8 millones de km²', 540, 1570, { size: 46, fill: '#fecaca' });
      counter(ctx, 'EE. UU.', 'CASI DEL TAMAÑO DE', { color: '#fca5a5' });
    } else {
      const u = local - c1, g = ease(clamp(u / 1.6));
      skyGrad(ctx, W, -60, 1050, [[0, '#7dd3fc'], [1, '#fef3c7']]);
      kit.sun(ctx, 820, 400, 80, { t });
      ridge(ctx, W, H, 980, 220, { seed: 12, top: mixc('#fcd34d', '#a3e635', g), bottom: mixc('#d97706', '#4d7c0f', g), lw: 4 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, mixc('#fde68a', '#84cc16', g)], [1, mixc('#d97706', '#3f6212', g)]]); ctx.fillRect(-60, 1000, W + 120, H);
      // Dunas en primer plano que se cubren de pasto.
      ctx.save(); ctx.fillStyle = mixc('#fbbf24', '#65a30d', g); ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.quadraticCurveTo(260, 1340, 560, 1480); ctx.quadraticCurveTo(820, 1380, W + 60, 1460); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      const lk = ease(clamp((u - 0.5) / 0.8));
      if (lk > 0) lake(ctx, 640, 1120, 300 * lk, 70 * lk, t);
      acacia(ctx, 160, 1090, 280, ease(clamp((u - 0.2) / 0.4)));
      acacia(ctx, 940, 1060, 220, ease(clamp((u - 0.45) / 0.4)));
      acacia(ctx, 330, 1490, 360, ease(clamp((u - 0.7) / 0.4)));
      if (g > 0.3) tufts(ctx, W, 1500, 1900, Math.round(50 * g), 11);
      counter(ctx, '¡VERDE!', 'PASTO, ÁRBOLES Y LAGOS', { color: '#bef264' });
    }
  },

  lago(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    const P = proj(540, 820, 34, 24, 18);
    africaMap(ctx, o, P, t, { greenLat: 13 });
    const g = ease(clamp((local - 0.1) / 1.2)), c = [15.5, 14.5];
    const lakePts = MEGACHAD.map(([lo, la]) => [c[0] + (lo - c[0]) * lerp(0.08, 1, g), c[1] + (la - c[1]) * lerp(0.08, 1, g)]);
    landShape(ctx, lakePts, P, { fill: ['#38bdf8', '#0369a1'] });
    kit.text(ctx, 'CHAD', ...P(18, 21.5), { size: 48, fill: '#fde68a' });
    if (g > 0.6) kit.text(ctx, 'MEGACHAD', ...P(16.2, 15), { size: 40, fill: '#e0f2fe' });
    if (local >= c1) {
      const k = ease(clamp((local - c1) / 0.5));
      const cas = trueSize(CASPIAN, [50.5, 41.8], [lerp(42, 30, k), 15.5]);
      landShape(ctx, cas, P, { fill: ['#7dd3fc', '#0e7490'] });
      kit.text(ctx, 'MAR CASPIO', ...P(lerp(42, 30, k), 23.2), { size: 40, fill: '#bae6fd' });
      kit.text(ctx, '≈ 370,000 km²', 540, 1520, { size: 50, fill: '#bae6fd' });
      counter(ctx, 'MAR CASPIO', 'TAN GRANDE COMO EL', { color: '#7dd3fc' });
    } else counter(ctx, 'CHAD', 'UN LAGO GIGANTE EN', { color: '#fde68a' });
  },

  polvo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c2) {
      const flow = local < c1 ? 1 : 1 - ease(clamp((local - c1 - 0.4) / 0.8));
      const green = local < c1 ? 0 : ease(clamp((local - c1) / 0.8));
      const lon0 = -40, lat0 = 12, R = 470;
      ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
      const r0 = kit.rng(9); ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.3 + 0.6 * r0(); ctx.fillRect(r0() * W, r0() * H, 3, 3); } ctx.globalAlpha = 1;
      drawGlobe(ctx, 540, 840, R, {
        lon0, lat0,
        polyColor: (idx, base) => (idx === 3 ? mixc('#e9b85c', '#4fbf5a', green) : base),
        extra: (c, RR) => {
          // Sahara en arena (se pone verde con las lluvias).
          const sah = [[-16, 17], [-10, 29], [10, 31], [32, 30], [33, 21], [22, 15], [10, 15], [-5, 15]];
          c.beginPath(); sah.forEach(([lo, la], i) => { const [x, y] = project(lo, la, lon0, lat0, RR); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = mixc('#fbbf24', '#4fbf5a', green); c.fill();
          // Dos corrientes de polvo: al Caribe/Yucatán y al Amazonas.
          const paths = [[[15, 17], [-20, 20], [-55, 20], [-88, 20]], [[15, 17], [-20, 10], [-45, 3], [-62, -3]]];
          const rr = kit.rng(21);
          for (let i = 0; i < 160; i++) {
            const pth = paths[i % 2], seed = rr(), f = fr(t * 0.18 + seed);
            if (rr() > flow) continue;
            const s = f * 3, k = Math.min(2, Math.floor(s)), q = s - k, [a, b] = [pth[k], pth[k + 1]];
            const lo = lerp(a[0], b[0], q) + (rr() - 0.5) * 6, la = lerp(a[1], b[1], q) + (rr() - 0.5) * 6;
            const [x, y, v] = project(lo, la, lon0, lat0, RR); if (!v) continue;
            c.globalAlpha = 0.75 * Math.sin(Math.PI * f); c.beginPath(); c.arc(x, y, 9 + 6 * rr(), 0, TAU); c.fillStyle = '#d6a35c'; c.fill();
          }
          c.globalAlpha = 1;
          for (const [lo, la, name] of [[-89, 20.5, 'YUCATÁN'], [-62, -4, 'AMAZONAS'], [14, 24, 'SAHARA']]) {
            const [x, y] = project(lo, la, lon0, lat0, RR);
            c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fillStyle = '#fde047'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
            hq.tag(c, x, y - 46, name, { size: 30 });
            if (name !== 'SAHARA' && local >= c1 + 0.9) { c.lineWidth = 10; c.strokeStyle = '#ef4444'; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 24, y - 24); c.lineTo(x + 24, y + 24); c.moveTo(x + 24, y - 24); c.lineTo(x - 24, y + 24); c.stroke(); }
          }
        },
      });
      if (local < c1) counter(ctx, 'POLVO', 'CADA VERANO CRUZA EL MAR', { color: '#fcd34d' });
      else counter(ctx, 'SIN POLVO', 'DEJARÍA DE LLEGAR', { color: '#fca5a5' });
    } else {
      // Selva amazónica que pierde su abono (fósforo del polvo).
      const u = local - c2, g = ease(clamp(u / 1.2)), gs = 0.6 * g;
      skyGrad(ctx, W, -60, 900, [[0, '#a5f3fc'], [1, '#ecfccb']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 900, H, [[0, '#365314'], [1, '#1a2e05']]); ctx.fillRect(-60, 900, W + 120, H);
      const r = kit.rng(31);
      for (let i = 0; i < 9; i++) {
        const x = 60 + i * 120 + 30 * r(), base = 1150 + 60 * r(), h = 380 + 200 * r();
        ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#78350f'; ctx.fillRect(x - 14, base - h * 0.6, 28, h * 0.6); ctx.strokeRect(x - 14, base - h * 0.6, 28, h * 0.6);
        for (const [dx, dy, rr] of [[0, -h * 0.75, 110], [-70, -h * 0.6, 80], [70, -h * 0.62, 85]]) { ctx.beginPath(); ctx.arc(x + dx, base + dy, rr, 0, TAU); ctx.fillStyle = mixc(i % 2 ? '#16a34a' : '#15803d', '#a3a35c', g * (0.6 + 0.4 * r())); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
      // Hojas que caen.
      ctx.fillStyle = '#a16207'; for (let i = 0; i < 26 * g; i++) { const x = (i * 97) % W, y = 500 + fr(t * 0.3 + i * 0.37) * 900; ctx.beginPath(); ctx.ellipse(x + 20 * Math.sin(t * 2 + i), y, 12, 6, t + i, 0, TAU); ctx.fill(); }
      // Costal de abono que se vacía.
      ctx.save(); ctx.translate(540, 1560); ctx.lineWidth = 7; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-150, 120); ctx.quadraticCurveTo(-170, -40 + 120 * gs, -110, -100 + 160 * gs); ctx.lineTo(110, -100 + 160 * gs); ctx.quadraticCurveTo(170, -40 + 120 * gs, 150, 120); ctx.closePath(); ctx.fillStyle = '#e7e5e4'; ctx.fill(); ctx.stroke();
      kit.text(ctx, 'ABONO', 0, 40 + 40 * gs, { size: 54, fill: '#78350f', stroke: 'rgba(0,0,0,0)' });
      ctx.restore();
      hq.tag(ctx, 540, 1380, `FÓSFORO ${Math.round(100 - 100 * g)}%`, { size: 40, fill: g > 0.5 ? '#fca5a5' : '#bbf7d0' });
      counter(ctx, 'ABONO', 'LA SELVA PERDERÍA SU', { color: '#fca5a5' });
    }
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Sahara de hace 6,000 años: pastizal con jirafas, lago y gente en canoa.
      skyGrad(ctx, W, -60, 900, [[0, '#fdba74'], [1, '#fef3c7']]);
      kit.sun(ctx, 830, 520, 80, { t });
      ridge(ctx, W, H, 880, 160, { seed: 31, top: '#bef264', bottom: '#65a30d', lw: 4 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 880, H, [[0, '#a3e635'], [1, '#4d7c0f']]); ctx.fillRect(-60, 880, W + 120, H);
      lake(ctx, 540, 1110, 600, 200, t);
      // Canoa.
      const cx = 380 + 40 * Math.sin(t * 0.6);
      ctx.save(); ctx.translate(cx, 1020); ctx.scale(1.4, 1.4); ctx.lineWidth = 6; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-130, -10); ctx.quadraticCurveTo(0, 40, 130, -10); ctx.closePath(); ctx.fillStyle = '#92400e'; ctx.fill(); ctx.stroke();
      for (const px of [-50, 40]) { ctx.beginPath(); ctx.moveTo(px, -10); ctx.lineTo(px, -60); ctx.lineWidth = 12; ctx.stroke(); ctx.beginPath(); ctx.arc(px, -76, 16, 0, TAU); ctx.fillStyle = '#7c2d12'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
      ctx.restore();
      // Jirafas.
      for (const [gx, gs] of [[150, 1], [930, 0.8]]) {
        ctx.save(); ctx.translate(gx, 1500); ctx.scale(gs, gs); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const [w, c] of [[30, INK], [20, '#f59e0b']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); for (const lx of [-50, -30, 40, 60]) { ctx.moveTo(lx, -150); ctx.lineTo(lx, 0); } ctx.moveTo(40, -170); ctx.lineTo(90, -380); ctx.stroke(); }
        ctx.beginPath(); ctx.ellipse(5, -175, 85, 45, -0.1, 0, TAU); ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(108, -385, 36, 18, 0.3, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#92400e'; for (const [sx, sy] of [[-30, -190], [20, -165], [50, -195], [-10, -150]]) { ctx.beginPath(); ctx.arc(sx, sy, 11, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      tufts(ctx, W, 1450, 1900, 40, 17);
      const yrs = Math.round(6000 * ease(clamp(local / 1.6)) / 100) * 100;
      counter(ctx, `${kit.nf(yrs)} AÑOS`, 'HACE', { color: '#fde68a' });
    } else {
      // Pared de cueva con pinturas de nadadores, iluminada por una linterna.
      const u = local - c1;
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#7c2d12'], [0.5, '#9a3412'], [1, '#431407']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      const r = kit.rng(41);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.ellipse(r() * W, r() * H, 30 + 80 * r(), 10 + 30 * r(), r() * 3, 0, TAU); ctx.fill(); }
      // Nadadores (figuras rojo ocre).
      const swimmer = (x, y, s, ph) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#fca5a5'; ctx.fillStyle = '#fca5a5'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(70, -6, 14, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(-40, 6); ctx.stroke();
        const a = Math.sin(t * 3 + ph);
        ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(80 + 20 * a, -40); ctx.moveTo(40, 2); ctx.lineTo(70 - 20 * a, 36); ctx.moveTo(-40, 6); ctx.lineTo(-90, -14 + 14 * a); ctx.moveTo(-40, 6); ctx.lineTo(-88, 26 - 14 * a); ctx.stroke();
        ctx.restore();
      };
      for (const [x, y, s, ph] of [[300, 700, 1.4, 0], [700, 820, 1.2, 1], [420, 1000, 1.3, 2], [760, 1080, 1.0, 3], [260, 1470, 1.1, 4], [720, 1560, 1.3, 5]]) swimmer(x, y, s, ph);
      for (const [x, y] of [[880, 600], [150, 1180], [930, 1400]]) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(254,215,170,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 38, 0, 0, TAU); ctx.fill(); for (let f = 0; f < 5; f++) { ctx.save(); ctx.rotate(-0.8 + f * 0.4); ctx.fillRect(-7, -90, 14, 56); ctx.restore(); } ctx.restore(); }
      // Linterna: todo oscuro salvo un círculo que se mueve.
      const lx = 540 + 260 * Math.sin(u * 1.4), ly = 1050 + 220 * Math.sin(u * 0.9 + 1);
      const dark = ctx.createRadialGradient(lx, ly, 120, lx, ly, 620);
      dark.addColorStop(0, 'rgba(0,0,0,0)'); dark.addColorStop(1, `rgba(0,0,0,${0.75 * (1 - clamp((u - 1.2) / 0.6))})`);
      ctx.fillStyle = dark; ctx.fillRect(-60, -60, W + 120, H + 120);
      hq.tag(ctx, 540, 1720, 'CUEVA DE LOS NADADORES · EGIPTO', { size: 36, fill: '#fed7aa' });
      counter(ctx, 'NADANDO', 'PINTURAS DE GENTE', { color: '#fdba74' });
    }
  },

  vuelta(ctx, o) {
    const { W, H, local, s, script } = o;
    const lh = local - s.dur - (script.loop ?? 0.45);
    const k = Math.min(2.2, 1 + script.hookZoom * Math.pow(Math.max(0, 1 - lh / 0.6), 2));
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.42);
    hookView(ctx, o, lh, Infinity);
    ctx.restore();
    const a = clamp((lh + 1.3) / 0.12), kk = 1.07 + 0.5 * Math.pow(1 - clamp((lh + 1.3) / 0.22), 2);
    return { hookTitle: { k: kk, a } };
  },
};
