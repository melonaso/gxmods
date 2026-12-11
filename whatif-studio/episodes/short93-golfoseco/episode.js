// Short 93 (piloto sin voz, loop cerrado): ¿y si se secara el Golfo de México?
// La última escena termina en la imagen del gancho: el final («Si se secara otra vez…») se lee de corrido con la primera
// frase («…caminarías por un desierto de sal, ¡a 60 °C!»), así que el gancho es también el remate del loop.
// Cuentas: lo más hondo del Golfo (fosa de Sigsbee) llega a ≈ 4 km (≈ 4,380 m según NOAA). El Gran Cañón tiene ≈ 1.8 km:
// dos son ≈ 3.6 km, menos que el hueco. Profundidad media ≈ 1,615 m y ≈ 35 kg de sal por m³ de agua → 1,615 × 35 ≈ 56,500 kg
// de sal sobre cada m²; con densidad de la sal ≈ 2,160 kg/m³ → 56,500 / 2,160 ≈ 26 m («unos 25 m»; a ≈ 3.1 m por piso, 8).
// Calor: el aire seco que baja se comprime y se calienta ≈ 9.8 °C por km («casi diez grados»); costa ≈ 25 °C (promedio del
// año) → a 3.6 km de bajada, 25 + 3.6 × 9.8 ≈ 60 °C. Hace ≈ 160 millones de años (Jurásico), el Golfo recién nacido se
// secaba y se volvía a llenar: dejó la sal de la Cuenca Salina del Istmo, bajo Veracruz, Tabasco y Campeche.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud, thermometer, drop, saltCube, palm } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge, walkPose } from '../../engine2d/fx.js';
import { MEXICO, CUBA, proj, polyPath, landShape, mapSea, pin, ruler, casa } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const HEROC = { ...HERO, shirt: '#0ea5e9' };
const fr = (x) => x - Math.floor(x);
const hsh = (a, b) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const HZ = 905;   // horizonte del gancho

// Costa del Golfo en EE. UU. (de Brownsville a Florida) cerrada por el norte y por la frontera con México.
const USA = [
  [-97.15, 25.95], [-97.4, 27.0], [-97.2, 27.8], [-96.4, 28.4], [-95.0, 29.2], [-94.0, 29.7], [-93.0, 29.75], [-92.0, 29.6], [-91.2, 29.2],
  [-90.2, 29.1], [-89.4, 28.95], [-89.2, 29.3], [-89.6, 30.2], [-88.6, 30.35], [-87.5, 30.3], [-86.5, 30.4], [-85.4, 29.7], [-84.4, 29.9],
  [-83.5, 29.5], [-82.8, 28.6], [-82.7, 27.6], [-82.2, 26.7], [-81.7, 25.9], [-81.1, 25.15], [-80.4, 25.2], [-80.05, 26.5], [-80.6, 28.4],
  [-81.3, 30.5], [-81.0, 34.5], [-107, 34.5], [-106.5, 31.76], [-104.9, 30.6], [-104.4, 29.57], [-103.2, 28.98], [-102.4, 29.78],
  [-101.4, 29.77], [-100.5, 28.3], [-99.5, 27.5], [-99.1, 26.4], [-98.3, 26.1],
];
// Agua del Golfo (generosa tierra adentro: la tierra se dibuja encima). Los estrechos de Florida y Yucatán la cierran.
const GULF = [[-98.5, 25.0], [-98.3, 30.8], [-88.0, 31.2], [-83.0, 30.6], [-81.1, 25.15], [-81.8, 24.5], [-82.3, 23.1], [-83.6, 22.6], [-84.95, 21.87], [-87.05, 21.6], [-88.5, 20.2], [-91.0, 17.6], [-95.0, 17.6], [-98.5, 20.0]];
// Más de 200 m de hondo (fuera de la plataforma) y más de 3 km (llanura abisal de Sigsbee). Aproximados.
const SLOPE = [[-96.8, 25.6], [-96.0, 27.0], [-94.5, 27.5], [-92.5, 27.6], [-90.5, 28.0], [-89.3, 28.7], [-88.4, 29.4], [-87.2, 29.6], [-86.2, 29.0], [-85.4, 28.2], [-84.9, 27.0], [-84.4, 25.6], [-83.6, 24.6], [-83.4, 24.0], [-84.6, 23.0], [-85.6, 22.2], [-86.4, 22.4], [-87.0, 23.3], [-88.5, 23.7], [-90.6, 23.4], [-91.9, 22.0], [-92.4, 20.6], [-92.8, 19.3], [-94.0, 18.8], [-95.2, 19.0], [-96.0, 19.8], [-96.8, 21.2], [-97.2, 22.6], [-97.1, 24.2]];
// Centroamérica (Guatemala, Belice, Honduras), para que bajo Yucatán no quede mar.
const CAM = [[-92.25, 14.53], [-91.7, 16.07], [-90.4, 16.07], [-91.4, 17.25], [-90.98, 17.25], [-90.98, 17.82], [-89.15, 17.95], [-88.3, 18.5], [-88.2, 16.2], [-88.9, 15.85], [-87.5, 15.9], [-84.5, 15.95], [-83.2, 15.0], [-83.5, 12.0], [-85.5, 11.0], [-87.5, 13.0], [-89.5, 13.5], [-91.5, 14.0]];
const DEEP = [[-95.6, 24.8], [-94.5, 25.9], [-92.5, 26.3], [-90.0, 26.2], [-87.8, 25.9], [-86.4, 25.2], [-85.9, 24.4], [-86.6, 23.9], [-88.5, 24.1], [-90.5, 23.8], [-92.2, 22.6], [-93.8, 21.3], [-95.2, 21.6], [-95.9, 23.0]];

// Salar en perspectiva: costras de sal en polígonos (bordes blancos levantados) que se alejan hacia el horizonte.
// cam = posición de la cámara en el suelo (aumenta = avanza hacia el horizonte).
function saltFlat(ctx, W, H, y0, cam, { base = ['#f3e3c8', '#e7e2d8', '#f1ede6'], ridgeC = 'rgba(255,255,255,0.97)', shadeC = 'rgba(120,113,108,0.42)', F = 520 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, base[0]], [0.2, base[1]], [1, base[2]]]); ctx.fillRect(-60, y0, W + 120, H - y0 + 80);
  const Hg = H + 200 - y0, P = (X, Z) => [540 + (X * F) / Z, y0 + (Hg / Z)];
  const V = (i, j) => [j + (i & 1 ? 0.5 : 0) + (hsh(i, j) - 0.5) * 0.55, i + (hsh(j + 31, i) - 0.5) * 0.45 - cam];
  const i0 = Math.floor(cam);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = i0 + 17; i >= i0; i--) {
    const z = i - cam;
    if (z < 0.45) continue;
    const lw = Math.min(20, 15 / z), jm = Math.ceil((620 * (z + 1)) / F) + 1, segs = [];
    for (let j = -jm; j <= jm; j++) {
      const a = V(i, j);
      if (a[1] < 0.45) continue;
      const b = V(i, j + 1);
      if (b[1] >= 0.45) segs.push([P(...a), P(...b)]);
      if (((i + j) % 2 + 2) % 2 === 0) { const c = V(i + 1, j); if (c[1] >= 0.45) segs.push([P(...a), P(...c)]); }
    }
    for (const [col, w, dy] of [[shadeC, lw * 1.9, lw * 0.5], [ridgeC, lw, 0]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (const [p, q] of segs) { ctx.moveTo(p[0], p[1] + dy); ctx.lineTo(q[0], q[1] + dy); }
      ctx.stroke();
    }
  }
  ctx.restore();
  return P;
}

// Plataforma petrolera: el agua ya no está y se ven las patas completas hasta el fondo.
function rig(ctx, x, base, top, s, t) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const w = 230 * s, legs = [-0.42, -0.14, 0.14, 0.42];
  const LX = (f, y) => lerp(x + f * w, x + f * w * 1.3, (y - top) / (base - top));
  const n = Math.max(2, Math.round((base - top) / (52 * s)));
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 3.5 * s; ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const y1 = lerp(top + 24 * s, base, k / n), y2 = lerp(top + 24 * s, base, (k + 1) / n);
    for (let l = 0; l < 3; l++) {
      const a = legs[l], b = legs[l + 1];
      ctx.moveTo(LX(a, y1), y1); ctx.lineTo(LX(b, y2), y2); ctx.moveTo(LX(b, y1), y1); ctx.lineTo(LX(a, y2), y2);
      ctx.moveTo(LX(a, y1), y1); ctx.lineTo(LX(b, y1), y1);
    }
  }
  ctx.stroke();
  for (const [lw, c] of [[13 * s, INK], [8 * s, '#f59e0b']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); for (const f of legs) { ctx.moveTo(LX(f, top), top); ctx.lineTo(LX(f, base), base); } ctx.stroke(); }
  // Marca de donde llegaba el mar (y lo que creció bajo el agua).
  const wl = top + 46 * s;
  ctx.fillStyle = 'rgba(21,94,117,0.55)'; for (const f of legs) ctx.fillRect(LX(f, wl) - 6 * s, wl, 12 * s, (base - wl) * 0.5);
  ctx.strokeStyle = 'rgba(15,23,42,0.6)'; ctx.lineWidth = 3 * s; ctx.setLineDash([10 * s, 8 * s]); ctx.beginPath(); ctx.moveTo(LX(-0.6, wl), wl); ctx.lineTo(LX(0.6, wl), wl); ctx.stroke(); ctx.setLineDash([]);
  for (const f of legs) { ctx.beginPath(); ctx.ellipse(LX(f, base), base, 16 * s, 6 * s, 0, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); }
  // Cubierta, módulos, torre de perforación, helipuerto, grúa y quemador.
  ctx.lineWidth = 4 * s; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, x - w * 0.6, top - 26 * s, w * 1.2, 30 * s, 4 * s); ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();
  for (const [f, ww, hh, c] of [[-0.52, 0.32, 52, '#e2e8f0'], [-0.16, 0.26, 74, '#f97316'], [0.13, 0.22, 42, '#cbd5e1']]) { ctx.fillStyle = c; ctx.fillRect(x + f * w, top - 26 * s - hh * s, ww * w, hh * s); ctx.strokeRect(x + f * w, top - 26 * s - hh * s, ww * w, hh * s); }
  const dx = x + 0.36 * w, dy = top - 26 * s, dh = 175 * s;
  ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(dx - 28 * s, dy); ctx.lineTo(dx - 6 * s, dy - dh); ctx.lineTo(dx + 6 * s, dy - dh); ctx.lineTo(dx + 28 * s, dy); ctx.stroke();
  ctx.lineWidth = 2 * s; ctx.beginPath(); for (let k = 0; k < 6; k++) { const ya = dy - (dh * k) / 6, yb = dy - (dh * (k + 1)) / 6, wa = lerp(28, 6, k / 6) * s, wb = lerp(28, 6, (k + 1) / 6) * s; ctx.moveTo(dx - wa, ya); ctx.lineTo(dx + wb, yb); ctx.moveTo(dx + wa, ya); ctx.lineTo(dx - wb, yb); } ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - 0.62 * w, top - 30 * s, 40 * s, 9 * s, 0, 0, TAU); ctx.fillStyle = '#15803d'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x - 0.1 * w, top - 100 * s); ctx.lineTo(x - 0.5 * w, top - 150 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 0.6 * w, top - 14 * s); ctx.lineTo(x + 0.98 * w, top - 96 * s); ctx.stroke();
  const fl = 1 + 0.18 * Math.sin(t * 13) + 0.1 * Math.sin(t * 29);
  hq.glow(ctx, x + 0.98 * w, top - 112 * s, 60 * s * fl, 'rgba(251,146,60,A)', 0.7);
  ctx.beginPath(); ctx.ellipse(x + 0.98 * w, top - 112 * s * fl, 11 * s, 22 * s * fl, 0.2, 0, TAU); ctx.fillStyle = '#fb923c'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 0.98 * w, top - 106 * s, 6 * s, 12 * s * fl, 0.2, 0, TAU); ctx.fillStyle = '#fde68a'; ctx.fill();
  ctx.restore();
}

// Barco de carga varado y ladeado sobre la sal.
function ship(ctx, x, base, w, { tilt = 0, hull = '#b91c1c' } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.rotate(tilt); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const h = w * 0.22;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2 + 30, -h); ctx.lineTo(w / 2 - 20, 0); ctx.lineTo(-w / 2 + 20, 0); ctx.closePath(); ctx.fillStyle = hull; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b'; ctx.fillRect(-w / 2 + 10, -h * 0.35, w - 10, h * 0.2);
  ctx.strokeStyle = 'rgba(120,53,15,0.55)'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const xx = -w * 0.4 + i * w * 0.13; ctx.beginPath(); ctx.moveTo(xx, -h + 4); ctx.lineTo(xx + 3, -h * 0.4); ctx.stroke(); }
  ctx.strokeStyle = INK;
  const cols = ['#2563eb', '#f59e0b', '#16a34a', '#a855f7', '#ef4444', '#0ea5e9'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const cw = w * 0.1; ctx.fillStyle = cols[(i + j * 2) % 6]; ctx.fillRect(-w * 0.28 + i * cw, -h - (j + 1) * cw * 0.55, cw - 4, cw * 0.55 - 4); ctx.lineWidth = 3; ctx.strokeRect(-w * 0.28 + i * cw, -h - (j + 1) * cw * 0.55, cw - 4, cw * 0.55 - 4); }
  ctx.lineWidth = 6; ctx.fillStyle = '#f8fafc'; ctx.fillRect(-w * 0.46, -h - w * 0.2, w * 0.14, w * 0.2); ctx.strokeRect(-w * 0.46, -h - w * 0.2, w * 0.14, w * 0.2);
  ctx.fillStyle = '#1e293b'; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.445 + i * w * 0.042, -h - w * 0.17, w * 0.03, w * 0.03);
  ctx.fillStyle = '#334155'; ctx.fillRect(-w * 0.42, -h - w * 0.3, w * 0.05, w * 0.1); ctx.strokeRect(-w * 0.42, -h - w * 0.3, w * 0.05, w * 0.1);
  ctx.restore();
  // Montículo de sal donde se asentó.
  ctx.beginPath(); ctx.ellipse(x, base + 6, w * 0.62, 26, 0, Math.PI, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.stroke();
}

function sweat(ctx, x, y, u, n = 3, amt = 1) {
  for (let i = 0; i < n; i++) { const k = fr(u * 1.3 + i / n), sd = i % 2 ? 1 : -1; ctx.save(); ctx.globalAlpha = (1 - k) * amt; drop(ctx, x + sd * (50 + 50 * k), y + 150 * k * k, 10, '#7dd3fc'); ctx.restore(); }
}

// Imagen del gancho (y del final): caminando por el fondo seco del Golfo. u = tiempo propio del gancho (negativo antes).
function hookView(ctx, o, u, c1) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, HZ + 10, [[0, '#f97316'], [0.45, '#fbbf24'], [1, '#fff7ed']]);
  hq.glow(ctx, 860, 600, 330, 'rgba(255,237,213,A)', 0.9);
  ctx.beginPath(); ctx.arc(860, 600, 74, 0, TAU); ctx.fillStyle = '#fff7d6'; ctx.fill();
  // A lo lejos, la orilla de antes: paredes de la plataforma continental.
  ridge(ctx, W, H, HZ + 4, 120, { seed: 4, top: '#efd3ad', bottom: '#d4b086', lw: 3, rough: 0.6 });
  ctx.fillStyle = hq.vgrad(ctx, 0, HZ - 170, HZ + 4, [[0, 'rgba(255,247,237,0)'], [1, 'rgba(255,247,237,0.75)']]); ctx.fillRect(-60, HZ - 170, W + 120, 174);
  rig(ctx, 300, HZ + 10, 660, 1, u);
  const P = saltFlat(ctx, W, H, HZ, -u * 0.9);
  // Espejismo en el horizonte (parece agua... pero no hay).
  ctx.save(); for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(186,230,253,${0.5 - i * 0.1})`; ctx.lineWidth = 10 - i * 2; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, HZ + 8 + i * 9 + 3 * Math.sin(x * 0.03 + u * 3 + i)); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = hq.vgrad(ctx, 0, HZ, HZ + 150, [[0, 'rgba(255,237,213,0.85)'], [1, 'rgba(255,237,213,0)']]); ctx.fillRect(-60, HZ, W + 120, 150);
  // Huellas detrás del protagonista (se alejan con el suelo).
  ctx.fillStyle = 'rgba(148,163,184,0.55)';
  for (let n = Math.ceil(-u * 0.9 / 0.42) - 2, m = 0; m < 34; n++, m++) {
    const z = n * 0.42 + u * 0.9; if (z < 1.35 || z > 14) continue;
    const [x, y] = P(n % 2 ? 0.07 : -0.07, z); ctx.beginPath(); ctx.ellipse(x + 20, y, 26 / z, 9 / z, 0, 0, TAU); ctx.fill();
  }
  ship(ctx, 820, 1075, 420, { tilt: 0.09 });
  // Aire que tiembla por el calor.
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const k = fr(u * 0.45 + i * 0.173), x = 70 + i * 135, y = lerp(1560, 980, k); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.beginPath(); for (let j = 0; j <= 8; j++) ctx.lineTo(x + 12 * Math.sin(j * 1.3 + u * 6 + i), y - j * 22); ctx.stroke(); }
  ctx.restore();
  thermometer(ctx, 120, 1700, 400, 0.9 + 0.04 * Math.sin(u * 5), '#ef4444');
  const wp = walkPose(u, 0.8);
  hq.toon(ctx, 560, 1890 - wp.bob, 540, { ...HEROC, t: u, seed: 3, legs: wp.legs, armL: wp.armL, armR: [2.5, 1.5], eyes: 'closed', mouth: 'o', blush: 0.8, look: [0.1, -0.2] });
  sweat(ctx, 560, 1400, u);
  if (u >= c1) { const k = ease(clamp((u - c1) / 0.25)); ctx.save(); ctx.translate(150, 1225); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); hq.tag(ctx, 0, 0, '60 °C', { size: 54, fill: '#fca5a5' }); ctx.restore(); }
}

// Gran Cañón en corte: bloque de roca en capas con el cañón recortado y el río al fondo.
function canyonBlock(ctx, x, top, w, h, sky) {
  ctx.save(); ctx.lineJoin = 'round';
  const L = ['#9a3412', '#ea580c', '#fdba74', '#c2410c', '#fb923c', '#7c2d12'];
  ctx.beginPath(); ctx.rect(x - w / 2, top, w, h); ctx.save(); ctx.clip();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = L[i]; ctx.fillRect(x - w / 2, top + (h * i) / 6, w, h / 6 + 1); }
  // El cañón: escalones que bajan hasta el río.
  const cw = w * 0.86, st = [[0.5, 0], [0.36, 0.22], [0.3, 0.3], [0.2, 0.55], [0.15, 0.62], [0.06, 0.96]];
  ctx.beginPath(); ctx.moveTo(x - cw * 0.5, top - 2);
  for (const [f, d] of st) { ctx.lineTo(x - cw * f, top + h * d); }
  ctx.lineTo(x - cw * 0.06, top + h); ctx.lineTo(x + cw * 0.06, top + h);
  for (let i = st.length - 1; i >= 0; i--) { const [f, d] = st[i]; ctx.lineTo(x + cw * f, top + h * d); }
  ctx.closePath(); ctx.fillStyle = sky; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#0ea5e9'; ctx.fillRect(x - cw * 0.06, top + h - 14, cw * 0.12, 14);
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x - w / 2, top, w, h);
  ctx.restore();
}

// Edificio con pisos marcados (n de floors visibles, para que "crezca").
function building(ctx, x, base, w, fh, floors, n) {
  ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  for (let i = 0; i < n; i++) {
    const y = base - (i + 1) * fh;
    ctx.fillStyle = i % 2 ? '#93c5fd' : '#bfdbfe'; ctx.fillRect(x, y, w, fh); ctx.strokeRect(x, y, w, fh);
    for (let j = 0; j < 4; j++) { ctx.fillStyle = (i * 3 + j) % 5 ? '#1e3a8a' : '#fde68a'; ctx.fillRect(x + 16 + j * ((w - 32) / 4), y + fh * 0.25, (w - 32) / 4 - 14, fh * 0.5); }
    kit.text(ctx, String(i + 1), x + w + 34, y + fh / 2, { size: 34 });
  }
  if (n >= floors) { ctx.fillStyle = '#475569'; ctx.fillRect(x - 8, base - floors * fh - 14, w + 16, 14); ctx.strokeRect(x - 8, base - floors * fh - 14, w + 16, 14); }
  ctx.restore();
}

function dino(ctx, x, y, s, t, col = '#65a30d', dk = '#3f6212', flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[44, INK], [32, col]]) { ctx.beginPath(); ctx.moveTo(-120, -110); ctx.quadraticCurveTo(-260, -90, -330, -40 + 8 * Math.sin(t * 2)); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  const nx = 170 + 10 * Math.sin(t * 1.5), ny = -330;
  for (const [w, c] of [[54, INK], [40, col]]) { ctx.beginPath(); ctx.moveTo(100, -140); ctx.quadraticCurveTo(170, -220, nx, ny); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(nx + 24, ny - 6, 50, 30, 0.1, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(nx + 38, ny - 16, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  const st = Math.sin(t * 4);
  for (const [lx, ph] of [[-90, 0], [-40, 1], [50, 1], [100, 0]]) { const dy = 8 * Math.max(0, ph ? st : -st); hq.roundRectPath(ctx, lx - 22, -80 - dy, 44, 80, 14); ctx.fillStyle = ph ? dk : col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -120, 160, 80, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -200, -40, [[0, col], [1, dk]]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-80 + i * 40, -150 + (i % 2) * 20, 12, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function ptero(ctx, x, y, s, t) {
  const f = Math.sin(t * 6) * 0.6;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 60, -40 * f - 20, sd * 120, -60 * f); ctx.quadraticCurveTo(sd * 60, 10, 0, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(40, -14); ctx.lineTo(8, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Sal en cristales (textura de cubitos sobre una franja blanca).
function saltBand(ctx, x0, x1, y0, y1, seed) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, '#ffffff'], [1, '#e2e8f0']]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  const R = kit.rng(seed);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 3; for (let y = y0 + 26; y < y1; y += 34) { ctx.beginPath(); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, y + 5 * Math.sin(x * 0.05 + y)); ctx.stroke(); }
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 9000; i++) saltCube(ctx, x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 10 + R() * 14, R() * 1.2, R() < 0.3 ? '#f1f5f9' : '#ffffff');
  ctx.restore();
}

function strata(ctx, x0, x1, y0, y1, cols, seed) {
  const n = cols.length, R = kit.rng(seed);
  for (let i = 0; i < n; i++) {
    const a = y0 + ((y1 - y0) * i) / n, b = y0 + ((y1 - y0) * (i + 1)) / n, ph = R() * 6;
    ctx.beginPath(); ctx.moveTo(x0, b + 40); ctx.lineTo(x0, a); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, a + 12 * Math.sin(x * 0.006 + ph)); ctx.lineTo(x1, b + 40); ctx.closePath();
    ctx.fillStyle = cols[i]; ctx.fill();
  }
}

const SCENES = {
  hook(ctx, o) {
    hookView(ctx, o, o.local, o.cue(1));
  },

  vacia(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    const c1 = cue(1);
    if (local >= c1) return SCENES.hueco(ctx, { ...o, local: local - c1 });
    const hc = 4 * ease(clamp((local - 0.1) / (c1 - 0.45)));
    const k1 = clamp(hc / 0.35), k2 = clamp((hc - 0.35) / 2.0), k3 = clamp((hc - 2.6) / 1.3);
    mapSea(ctx, W, H, t);
    const P = proj(540, 880, 68, -89.6, 24.6);
    ctx.save(); hq.camera(ctx, 1.06 - 0.06 * ease(clamp(local / 3)), 540, 900);
    polyPath(ctx, GULF, P); ctx.fillStyle = mixc('#38bdf8', '#e7d3a8', k1); ctx.fill();
    polyPath(ctx, SLOPE, P); ctx.fillStyle = mixc('#0284c7', '#dcc49a', k2); ctx.fill();
    if (k2 > 0 && k2 < 1) { ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,255,255,${0.8 * Math.sin(k2 * Math.PI)})`; ctx.stroke(); }
    polyPath(ctx, DEEP, P); ctx.fillStyle = mixc('#0c4a6e', '#f8fafc', k3); ctx.fill();
    if (k3 > 0) { ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,255,255,${0.9 * Math.min(1, k3 * 3)})`; ctx.stroke(); }
    if (k3 > 0.6) { ctx.save(); polyPath(ctx, DEEP, P); ctx.clip(); const R = kit.rng(5); for (let i = 0; i < 70; i++) { const [x, y] = P(-96 + R() * 10.5, 21.2 + R() * 5.2); saltCube(ctx, x, y, 8 + R() * 8, R(), '#ffffff'); } ctx.restore(); }
    // Vapor que sube mientras queda agua.
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const r = kit.rng(80 + i), [x, y] = P(-95 + r() * 9, 22 + r() * 5), k = fr(t * 0.7 + r()); ctx.globalAlpha = Math.sin(k * Math.PI) * (1 - k3); ctx.beginPath(); for (let j = 0; j <= 6; j++) ctx.lineTo(x + 10 * Math.sin(j * 1.4 + t * 4 + i), y - 40 * k - j * 14); ctx.stroke(); }
    ctx.restore();
    landShape(ctx, USA, P, { fill: ['#bbf7d0', '#4d7c0f'] }); landShape(ctx, CAM, P, { fill: ['#bbf7d0', '#4d7c0f'] }); landShape(ctx, MEXICO, P); landShape(ctx, CUBA, P, { fill: ['#fde68a', '#ca8a04'] });
    kit.text(ctx, 'GOLFO DE MÉXICO', ...P(-90.2, 25.6), { size: 44, fill: `rgba(224,242,254,${0.8 * (1 - k2)})`, stroke: 'rgba(0,0,0,0)' });
    kit.text(ctx, 'MÉXICO', ...P(-89.3, 20.0), { size: 40 });
    kit.text(ctx, 'EE. UU.', ...P(-91.5, 30.9), { size: 40 });
    if (hc >= 3.99) pin(ctx, ...P(-92.0, 24.1), '4 km', { t, color: '#ef4444', size: 44 });
    ctx.restore();
    counter(ctx, hc >= 3.99 ? '4 km' : `${hc.toFixed(1)} km`, hc >= 3.99 ? 'DE HONDO' : 'EL AGUA YA BAJÓ');
  },

  hueco(ctx, o) {
    const { W, H, local, t } = o;
    const SL = 600, BOT = 1640, sky = '#fed7aa';
    ctx.save(); hq.camera(ctx, 1.12 - 0.12 * ease(clamp(local / 1.8)), 540, 1100);
    skyGrad(ctx, W, -200, BOT, [[0, '#fb923c'], [0.35, '#fde68a'], [1, '#fff7ed']]);
    // Corte del terreno: costa a los lados, el hueco en medio.
    const prof = [[-200, SL], [70, SL], [150, SL + 120], [250, BOT - 60], [330, BOT], [820, BOT + 10], [900, BOT - 80], [990, SL + 140], [1050, SL], [W + 200, SL]];
    ctx.beginPath(); prof.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(W + 200, H + 300); ctx.lineTo(-200, H + 300); ctx.closePath();
    ctx.save(); ctx.clip(); strata(ctx, -200, W + 200, SL - 20, H + 300, ['#d6a46b', '#b7793a', '#c98b4c', '#92562a', '#a16207', '#78350f'], 3); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); prof.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    // Piso de sal.
    ctx.beginPath(); ctx.moveTo(300, BOT - 6); ctx.lineTo(840, BOT + 4); ctx.lineTo(860, BOT - 10); ctx.lineTo(280, BOT - 20); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill();
    palm(ctx, -10, SL, 0.9); palm(ctx, 1090, SL, 0.9);
    // Nivel del mar de antes.
    ctx.save(); ctx.setLineDash([22, 16]); ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(60, SL); ctx.lineTo(1040, SL); ctx.stroke(); ctx.restore();
    kit.text(ctx, 'AQUÍ ESTABA EL MAR', 540, SL - 36, { size: 34, fill: '#bae6fd' });
    // Dos Gran Cañones apilados caen dentro del hueco.
    const gh = 452;   // 1.8 km a 251 px/km
    for (let i = 0; i < 2; i++) {
      const k = ease(clamp((local - 0.2 - i * 0.6) / 0.35)), top = SL + 2 + i * gh - (1 - k) * 1400;
      if (k <= 0) continue;
      canyonBlock(ctx, 560, top, 430, gh, sky);
      hq.tag(ctx, 560, top + 40, `GRAN CAÑÓN ${i + 1}`, { size: 34, fill: '#fde68a' });
    }
    const wp = walkPose(t, 0.7);
    hq.toon(ctx, 820, BOT - wp.bob * 0.1, 80, { ...HEROC, t, seed: 4, legs: wp.legs, armL: wp.armL, armR: wp.armR, eyes: 'wide', mouth: 'o' });
    ctx.globalAlpha = clamp((local - 0.3) * 2); ruler(ctx, 960, BOT, BOT - SL, 251, '', { w: 56 }); ctx.globalAlpha = 1;
    ctx.restore();
    counter(ctx, '2 VECES', 'MÁS HONDO QUE EL GRAN CAÑÓN', { color: '#fdba74' });
  },

  sal(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c1) {
      // Corte: la columna de agua se evapora; la sal baja y se junta en el fondo.
      const e = ease(clamp(local / (c1 - 0.1))), FL = 1640, wy = lerp(470, FL - 90, e), sh = 18 + 70 * e;
      skyGrad(ctx, W, -60, FL, [[0, '#fb923c'], [0.5, '#fde68a'], [1, '#fff7ed']]);
      kit.sun(ctx, 860, 520, 70, { t });
      ctx.save(); ctx.beginPath(); ctx.rect(170, wy, 740, FL - wy); ctx.fillStyle = hq.vgrad(ctx, 0, wy, FL, [[0, '#38bdf8'], [1, '#075985']]); ctx.fill(); ctx.clip();
      const R = kit.rng(2); for (let i = 0; i < 40; i++) { const x = 200 + R() * 680, k = fr(R() + t * (0.25 + R() * 0.2)), y = lerp(wy, FL - sh, k); saltCube(ctx, x, y, 12, t * 2 + i, '#ffffff'); }
      ctx.restore();
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); for (let x = 170; x <= 910; x += 20) ctx.lineTo(x, wy + 6 * Math.sin(x * 0.04 + t * 4)); ctx.stroke();
      // Vapor que sale del agua.
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const k = fr(t * 0.8 + i * 0.13), x = 210 + i * 82; ctx.globalAlpha = 1 - k; ctx.beginPath(); for (let j = 0; j <= 7; j++) ctx.lineTo(x + 14 * Math.sin(j * 1.2 + t * 5 + i), wy - 20 - 220 * k - j * 18); ctx.stroke(); }
      ctx.restore();
      saltBand(ctx, 170, 910, FL - sh, FL, 4);
      // Paredes del hueco.
      for (const [x0, x1] of [[-60, 170], [910, W + 60]]) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 380, x1 - x0, H); ctx.clip(); strata(ctx, x0, x1, 380, H + 60, ['#d6a46b', '#b7793a', '#c98b4c', '#92562a', '#78350f'], 7); ctx.restore(); }
      ctx.fillStyle = hq.vgrad(ctx, 0, FL, H, [[0, '#92562a'], [1, '#78350f']]); ctx.fillRect(-60, FL, W + 120, H);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(170, 380); ctx.lineTo(170, FL); ctx.lineTo(910, FL); ctx.lineTo(910, 380); ctx.stroke();
      counter(ctx, 'AL FONDO', 'LA SAL CAE', { color: '#f8fafc' });
    } else {
      // De cerca: la capa de sal mide lo mismo que un edificio de 8 pisos (crece con la frase del edificio).
      const TOP = 990, BOT = 1690, fh = (BOT - TOP) / 8, n = Math.min(8, Math.ceil(8 * ease(clamp((local - c2 + 0.15) / 0.9))));
      skyGrad(ctx, W, -60, BOT, [[0, '#fb923c'], [0.55, '#fde68a'], [1, '#fff7ed']]);
      cloud(ctx, 300 + 20 * Math.sin(t * 0.3), 560, 0.9, '#fff7ed', 0.7);
      ctx.fillStyle = hq.vgrad(ctx, 0, BOT, H, [[0, '#92562a'], [1, '#78350f']]); ctx.fillRect(-60, BOT, W + 120, H);
      saltBand(ctx, -60, 560, TOP, BOT, 9);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, TOP); ctx.lineTo(560, TOP); ctx.lineTo(560, BOT); ctx.lineTo(W + 60, BOT); ctx.stroke();
      building(ctx, 700, BOT, 230, fh, 8, n);
      ruler(ctx, 590, BOT, BOT - TOP, fh, '', { w: 50, every: 1 });
      hq.toon(ctx, 330, TOP, 170, { ...HEROC, t, seed: 5, armL: [0.4, 0.3], armR: [1.4, 0.3], eyes: 'wide', mouth: 'o', look: [1, 0] });
      hq.tag(ctx, 280, 1400, '25 m DE SAL', { size: 48, fill: '#e2e8f0' });
      counter(ctx, n > 0 ? `${n} PISOS` : '25 m', n > 0 ? 'COMO UN EDIFICIO DE' : 'UNA CAPA DE SAL DE', { color: '#f8fafc' });
    }
  },

  calor(ctx, o) {
    const { W, H, local, s, t } = o;
    const d = 3.6 * ease(clamp((local - 0.15) / (s.dur - 0.35))), heat = d / 3.6;
    const SX = 640, SY = 520, gy = (x) => (x <= 0 ? 0 : (x * SY) / SX + 22 * Math.sin(x * 0.008));
    const hx = d * SX, hy = gy(hx);
    skyGrad(ctx, W, -60, H, [[0, mixc('#38bdf8', '#dc2626', heat)], [0.6, mixc('#bae6fd', '#fb923c', heat)], [1, mixc('#f0f9ff', '#fde68a', heat)]]);
    kit.sun(ctx, 860, 430 + 40 * heat, 60 + 30 * heat, { t });
    // Pared de enfrente, lejos (paralaje lento).
    ridge(ctx, W, H, 820, 240, { seed: 9, ox: hx * 0.15, top: mixc('#d6b38a', '#c2410c', heat * 0.5), bottom: '#a16207', lw: 3, rough: 0.7 });
    ctx.save(); ctx.translate(540 - hx, 1090 - hy);
    const x0 = hx - 900, x1 = hx + 900;
    ctx.beginPath(); ctx.moveTo(x0, gy(x0)); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, gy(x)); ctx.lineTo(x1, gy(x1) + 2400); ctx.lineTo(x0, gy(x1) + 2400); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, hy - 600, hy + 1200, [[0, '#e7c9a0'], [1, '#a16207']]); ctx.fill();
    ctx.strokeStyle = 'rgba(120,53,15,0.35)'; ctx.lineWidth = 6; for (let k = 1; k < 6; k++) { ctx.beginPath(); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, gy(x) + k * 110 + 10 * Math.sin(x * 0.02 + k)); ctx.stroke(); }
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, gy(x)); ctx.stroke();
    // La costa de antes, arriba.
    if (x0 < 200) { palm(ctx, -320, 0, 1); palm(ctx, -120, 0, 0.8); hq.tag(ctx, -80, -330, 'AQUÍ ERA PLAYA', { size: 34, fill: '#bae6fd' }); }
    // Letreros de profundidad y el "+10 °C" que sale al pasar cada uno.
    for (let m = 1; m <= 4; m++) {
      const mx = m * SX, my = gy(mx); if (mx < x0 - 200 || mx > x1 + 200) continue;
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(mx + 70, my + 4); ctx.lineTo(mx + 70, my - 170); ctx.stroke();
      hq.tag(ctx, mx + 70, my - 190, `-${m} km`, { size: 40, fill: '#fde68a' });
      const k = clamp((d - m) / 0.55);
      if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; kit.text(ctx, '+10 °C', mx - 40, my - 300 - 160 * k, { size: 64, fill: '#fca5a5' }); ctx.restore(); }
    }
    ctx.restore();
    const wp = walkPose(t, 1);
    hq.toon(ctx, 540, 1090 - wp.bob * 0.5, 380, { ...HEROC, t, seed: 6, legs: wp.legs, armL: wp.armL, armR: heat > 0.5 ? [2.5, 1.5] : wp.armR, lean: 0.06, eyes: heat > 0.6 ? 'closed' : 'open', mouth: heat > 0.4 ? 'o' : 'smile', blush: heat, look: [0.6, 0.2] });
    if (heat > 0.2) sweat(ctx, 540, 760, t, 2 + Math.round(heat * 3), clamp((heat - 0.2) * 3));
    ctx.fillStyle = `rgba(239,68,68,${0.14 * heat})`; ctx.fillRect(-60, -60, W + 120, H + 120);
    thermometer(ctx, 110, 1720, 440, 0.15 + 0.8 * heat, '#ef4444');
    counter(ctx, `${Math.round(25 + 9.8 * d)} °C`, 'AL BAJAR', { color: heat > 0.5 ? '#fca5a5' : '#fde68a' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(3), c2 = cue(2);
    if (local < c1) {
      // Jurásico: el Golfo recién nacido era un salar; dinosaurios caminando sobre la sal.
      skyGrad(ctx, W, -80, HZ + 10, [[0, '#7c2d12'], [0.5, '#f97316'], [1, '#fde68a']]);
      hq.glow(ctx, 260, 560, 280, 'rgba(254,215,170,A)', 0.8); ctx.beginPath(); ctx.arc(260, 560, 66, 0, TAU); ctx.fillStyle = '#fff7d6'; ctx.fill();
      ridge(ctx, W, H, HZ + 4, 300, { seed: 12, top: '#7c2d12', bottom: '#9a3412', lw: 3, rough: 1 });
      ctx.save(); ctx.fillStyle = 'rgba(120,113,108,0.5)'; for (let i = 0; i < 4; i++) { const k = fr(t * 0.2 + i / 4); ctx.globalAlpha = 0.6 * (1 - k); ctx.beginPath(); ctx.arc(820 + 40 * k, 640 - 260 * k, 40 + 70 * k, 0, TAU); ctx.fill(); } ctx.restore();
      ctx.beginPath(); ctx.moveTo(700, HZ + 4); ctx.lineTo(800, 660); ctx.lineTo(850, 660); ctx.lineTo(960, HZ + 4); ctx.closePath(); ctx.fillStyle = '#57534e'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = hq.vgrad(ctx, 0, HZ - 120, HZ + 4, [[0, 'rgba(254,215,170,0)'], [1, 'rgba(254,215,170,0.6)']]); ctx.fillRect(-60, HZ - 120, W + 120, 124);
      saltFlat(ctx, W, H, HZ, t * 0.3, { base: ['#fbcfe8', '#fdf2f8', '#ffffff'] });
      // Charcos de salmuera rosada.
      for (const [x, y, rx] of [[250, 1080, 160], [760, 1250, 220], [180, 1500, 260]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.16, 0, 0, TAU); ctx.fillStyle = 'rgba(244,114,182,0.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke(); }
      for (let i = 0; i < 3; i++) ptero(ctx, fr(i * 0.37 + t * 0.06) * (W + 400) - 200, 520 + i * 90, 0.5 + 0.15 * i, t + i);
      dino(ctx, 860 - 40 * local, 1090, 0.55, t, '#a3a3a3', '#57534e', -1);
      dino(ctx, 260 + 70 * local, 1520, 1.15, t + 1, '#65a30d', '#3f6212', 1);
      // «…una capa de sal gruesísima»: el suelo se corta y se ve la sal debajo.
      const kc = ease(clamp((local - c2) / 0.6));
      if (kc > 0) {
        const y0 = lerp(H + 40, 1380, kc);
        ctx.fillStyle = '#9a3412'; ctx.fillRect(-60, y0 - 26, W + 120, 30);
        saltBand(ctx, -60, W + 60, y0, H + 60, 31);
        ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, y0); ctx.lineTo(W + 60, y0); ctx.stroke();
        hq.tag(ctx, 540, y0 + 230, 'CAPA DE SAL', { size: 50, fill: '#e2e8f0' });
      }
      counter(ctx, kc > 0 ? 'GRUESÍSIMA' : '160 MILLONES', kc > 0 ? 'UNA CAPA DE SAL' : 'HACE · DE AÑOS', { color: kc > 0 ? '#f8fafc' : '#fde68a' });
    } else {
      // Hoy: Tabasco encima; abajo, la sal de ese mar seco (domos que suben).
      const u = local - c1, g = ease(clamp(u / 1.1)), SURF = 760;
      skyGrad(ctx, W, -60, SURF, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      cloud(ctx, 260 + 20 * Math.sin(t * 0.3), 520, 0.9); cloud(ctx, 820 - 20 * Math.sin(t * 0.25), 600, 0.7);
      ctx.save(); ctx.beginPath(); ctx.rect(-60, SURF, W + 120, H); ctx.clip();
      strata(ctx, -60, W + 60, SURF, H + 60, ['#65a30d', '#a16207', '#92562a', '#b7793a', '#78350f', '#57534e'], 5);
      // Capa de sal al fondo y domos que suben.
      const domes = [[200, 1300, 230], [580, 1180, 260], [930, 1340, 200]];
      ctx.beginPath(); ctx.moveTo(-60, 1760); ctx.lineTo(-60, 1560);
      for (const [x, top, w] of domes) { const y = lerp(1560, top, g); ctx.lineTo(x - w * 0.9, 1560); ctx.bezierCurveTo(x - w * 0.3, 1540, x - w * 0.9, y, x, y); ctx.bezierCurveTo(x + w * 0.9, y, x + w * 0.3, 1540, x + w * 0.9, 1560); }
      ctx.lineTo(W + 60, 1560); ctx.lineTo(W + 60, 1760); ctx.closePath();
      ctx.save(); ctx.clip(); saltBand(ctx, -60, W + 60, 1000, 1760, 21); ctx.restore();
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      // Petróleo atrapado junto a los domos.
      ctx.fillStyle = 'rgba(17,24,39,0.85)'; for (const [x, top, w] of domes) { const y = lerp(1560, top, g); ctx.beginPath(); ctx.ellipse(x + w * 0.75, y + 120, 34 * g, 18 * g + 0.1, 0.5, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, SURF); ctx.lineTo(W + 60, SURF); ctx.stroke();
      casa(ctx, 150, SURF, 150, 120, { color: '#fca5a5', seed: 1 }); casa(ctx, 330, SURF, 130, 100, { color: '#fde68a', seed: 2 }); casa(ctx, 900, SURF, 140, 110, { color: '#a5b4fc', seed: 3 });
      palm(ctx, 470, SURF, 0.8); palm(ctx, 1030, SURF, 0.9);
      // Torre de petróleo en tierra (el petróleo se junta junto a la sal).
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(630, SURF); ctx.lineTo(680, SURF - 230); ctx.lineTo(730, SURF); ctx.moveTo(645, SURF - 70); ctx.lineTo(715, SURF - 70); ctx.moveTo(660, SURF - 150); ctx.lineTo(700, SURF - 150); ctx.stroke();
      hq.toon(ctx, 560, SURF, 150, { ...HEROC, t, seed: 7, armL: [0.3, 0.3], armR: [0.9, 0.2], eyes: 'wide', mouth: 'o', look: [0, 1] });
      hq.tag(ctx, 540, SURF - 300, 'VERACRUZ · TABASCO · CAMPECHE', { size: 40, fill: '#bbf7d0' });
      if (g > 0.5) hq.tag(ctx, 560, 1700, 'SAL DE AQUEL MAR SECO', { size: 40, fill: '#e2e8f0' });
      counter(ctx, 'SIGUE AHÍ', 'LA SAL, ENTERRADA', { color: '#f8fafc' });
    }
  },

  // Vuelta: termina exactamente en la imagen del gancho (mismo acercamiento y misma pregunta arriba).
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
