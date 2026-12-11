// Short 97 (loop cerrado, con voz): ¿y si Baja California se separara de México? El final («Así que si Baja California se
// separara de México…») se lee de corrido con la primera frase («…Baja California sería una isla, y Tijuana quedaría junto
// a San Francisco»). Datos: la península va sobre la placa del Pacífico, que se mueve al noroeste ≈ 5 cm al año respecto a
// Norteamérica (las uñas crecen ≈ 0.1 mm al día ≈ 3.6 cm al año). 5 cm × 1,000,000 años = 5,000,000 cm = 50 km (≈ de
// Tijuana a Tecate). Hace ≈ 6 millones de años el sur de la península estaba junto a Jalisco y al separarse se abrió el mar
// de Cortés. De Tijuana a San Francisco hay ≈ 750 km = 75,000,000 cm; ÷ 5 cm al año = 15 millones de años.
// En el mapa la península se dibuja como una pieza rígida que se traslada (simplificado: en la realidad también viajan la
// costa de San Diego y Los Ángeles, que están del mismo lado de la falla).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { MEXICO, proj, polyPath, landShape, mapSea, pin, casa } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const fr = (x) => x - Math.floor(x);
const HEROC = { ...HERO, shirt: '#22c55e' };
const iD = MEXICO.findIndex(([lo, la]) => lo === -114.75 && la === 31.75);
const MX_MAIN = MEXICO.slice(1, iD + 1);
const BAJA = [MEXICO[0], MEXICO[1], ...MEXICO.slice(iD)];
const US_W = [
  [-117.1, 32.53], [-117.25, 32.9], [-117.9, 33.6], [-118.5, 34.0], [-119.5, 34.4], [-120.6, 34.6], [-120.9, 35.4], [-121.9, 36.6],
  [-122.4, 37.2], [-122.5, 37.8], [-123.0, 38.0], [-123.7, 39.0], [-123.8, 39.8], [-124.4, 40.4], [-124.1, 41.5], [-124.3, 42.5],
  [-124.5, 46], [-98, 46], [-98, 28.3], [-100.5, 28.3], [-101.4, 29.77], [-102.4, 29.78], [-103.2, 28.98], [-104.4, 29.57],
  [-104.9, 30.6], [-106.5, 31.76], [-108.21, 31.78], [-108.21, 31.33], [-111.07, 31.33], [-114.72, 32.72],
];
const DX = -6.5, DY = 5.2;                        // traslado de la península en 15 millones de años (k = 1)
const TJ = [-117.03, 32.52], SF = [-122.42, 37.77], CABO = [-109.9, 22.95], PV = [-105.23, 20.65], TECATE = [-116.63, 32.57];
const shift = (pts, k) => pts.map(([lo, la]) => [lo + k * DX, la + k * DY]);

// Mapa: mar, EE. UU., México continental y la península trasladada k (0 hoy, 1 dentro de 15 millones de años).
function bajaMap(ctx, o, P, k, u, { ghost = 0, labels = true } = {}) {
  const { W, H } = o;
  mapSea(ctx, W, H, u, { top: '#0e7490', bottom: '#083344' });
  landShape(ctx, US_W, P, { fill: ['#d9f99d', '#65a30d'] });
  landShape(ctx, MX_MAIN, P, { fill: ['#bbf7d0', '#15803d'] });
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.setLineDash([12, 10]); ctx.beginPath(); const [ax, ay] = P(-114.72, 32.72), [bx, by] = P(-111.07, 31.33), [cx, cy] = P(-108.21, 31.33); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
  if (ghost > 0) { ctx.save(); polyPath(ctx, BAJA, P); ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,255,255,${ghost})`; ctx.stroke(); ctx.restore(); }
  if (k > 0.3) { polyPath(ctx, shift(BAJA, k), P); ctx.lineJoin = 'round'; ctx.lineWidth = 34 * clamp((k - 0.3) / 0.4); ctx.strokeStyle = '#0c6a80'; ctx.stroke(); }
  landShape(ctx, shift(BAJA, k), P, { fill: ['#fde68a', '#d97706'] });
  if (labels) {
    const [lx, ly] = P(-113.2 + k * DX, 27.6 + k * DY);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(0.95); kit.text(ctx, 'BAJA CALIFORNIA', 0, 0, { size: 34, fill: '#78350f', stroke: 'rgba(255,255,255,0.7)', lw: 6 }); ctx.restore();
    kit.text(ctx, 'EE. UU.', ...P(-112, 37.5), { size: 40 });
    kit.text(ctx, 'MÉXICO', ...P(-104.8, 26.5), { size: 40 });
    kit.text(ctx, 'OCÉANO PACÍFICO', ...P(-122, 27), { size: 36, fill: 'rgba(186,230,253,0.85)', stroke: 'rgba(0,0,0,0)' });
  }
}

function goldenGate(ctx, x0, x1, deckY, towerH) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const t1 = lerp(x0, x1, 0.28), t2 = lerp(x0, x1, 0.72);
  ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, deckY - towerH * 0.15); ctx.quadraticCurveTo((x0 + t1) / 2, deckY - towerH * 0.2, t1, deckY - towerH);
  ctx.quadraticCurveTo((t1 + t2) / 2, deckY + towerH * 0.1, t2, deckY - towerH); ctx.quadraticCurveTo((t2 + x1) / 2, deckY - towerH * 0.2, x1, deckY - towerH * 0.15); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let x = t1 + 14; x < t2; x += 16) { const f = (x - t1) / (t2 - t1), y = deckY - towerH + towerH * 1.1 * 4 * f * (1 - f) * 0.92; ctx.moveTo(x, y); ctx.lineTo(x, deckY); } ctx.stroke();
  for (const tx of [t1, t2]) { ctx.fillStyle = '#dc2626'; ctx.fillRect(tx - 9, deckY - towerH, 18, towerH + 40); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(tx - 9, deckY - towerH, 18, towerH + 40); ctx.fillStyle = '#7f1d1d'; ctx.fillRect(tx - 9, deckY - towerH * 0.7, 18, 6); ctx.fillRect(tx - 9, deckY - towerH * 0.4, 18, 6); }
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(x0 - 20, deckY, x1 - x0 + 40, 12); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(x0 - 20, deckY, x1 - x0 + 40, 12);
  ctx.restore();
}

function cardon(ctx, x, base, h, c = '#3f6212') {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col] of [[h * 0.12 + 6, INK], [h * 0.12, c]]) {
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h);
    ctx.moveTo(x, base - h * 0.4); ctx.quadraticCurveTo(x - h * 0.28, base - h * 0.4, x - h * 0.28, base - h * 0.75);
    ctx.moveTo(x, base - h * 0.5); ctx.quadraticCurveTo(x + h * 0.24, base - h * 0.5, x + h * 0.24, base - h * 0.85); ctx.stroke();
  }
  ctx.restore();
}

function ferry(ctx, x, y, s, a = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(44, -6); ctx.lineTo(34, 10); ctx.lineTo(-34, 10); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444'; ctx.fillRect(-20, -22, 34, 16); ctx.strokeRect(-20, -22, 34, 16);
  ctx.restore();
}

// Imagen del gancho (y del final): la península convertida en isla con Tijuana pegada a San Francisco. u = tiempo propio.
function hookView(ctx, o, u) {
  const { W, H } = o;
  const P = proj(540, 860, 50, -116, 31);
  ctx.save(); hq.camera(ctx, 1.0 + 0.012 * Math.sin(u * 0.6), 540, 860);
  bajaMap(ctx, o, P, 1, u, { ghost: 0.35 + 0.25 * Math.sin(u * 2.5) });
  // Ferri que ahora cruza un mar abierto entre la isla y Sinaloa.
  const A = P(-106.6, 23.4), B = P(-110.2 + DX, 24.2 + DY), f = fr(u * 0.12 + 0.3);
  ctx.save(); ctx.setLineDash([10, 10]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke(); ctx.restore();
  ferry(ctx, lerp(A[0], B[0], f), lerp(A[1], B[1], f), 0.9, Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI);
  kit.text(ctx, 'MAR DE CORTÉS', ...P(-111.2, 27.0), { size: 34, fill: 'rgba(186,230,253,0.9)', stroke: 'rgba(0,0,0,0)' });
  const [sx, sy] = P(...SF), [tx, ty] = P(TJ[0] + DX, TJ[1] + DY);
  pin(ctx, sx + 6, sy, '', { t: u, color: '#ef4444', size: 34 }); pin(ctx, tx - 6, ty, '', { t: u + 1, color: '#22c55e', size: 34 });
  hq.tag(ctx, sx + 150, sy - 60, 'SAN FRANCISCO', { size: 32, fill: '#fecaca' }); hq.tag(ctx, tx - 70, ty + 60, 'TIJUANA', { size: 32, fill: '#bbf7d0' });
  ctx.restore();
  // Viñeta: desde la playa de Tijuana se ve el Golden Gate.
  ctx.save(); hq.roundRectPath(ctx, 50, 1370, 980, 500, 40); ctx.clip();
  skyGrad(ctx, W, 1370, 1640, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
  cloud(ctx, 260 + 14 * u, 1450, 0.5);
  ridge(ctx, W, H, 1620, 90, { seed: 3, top: '#86efac', bottom: '#15803d', lw: 3 });
  ctx.fillStyle = hq.vgrad(ctx, 0, 1610, 1720, [[0, '#0ea5e9'], [1, '#38bdf8']]); ctx.fillRect(40, 1610, 1000, 120);
  goldenGate(ctx, 430, 1060, 1612, 150);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 40; x <= 1040; x += 20) ctx.lineTo(x, 1712 + 5 * Math.sin(x * 0.04 + u * 3)); ctx.stroke(); ctx.restore();
  ctx.fillStyle = hq.vgrad(ctx, 0, 1710, 1870, [[0, '#fde68a'], [1, '#eab308']]); ctx.fillRect(40, 1712, 1000, 170);
  // Letrero.
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = '#78350f'; ctx.fillRect(744, 1640, 12, 200); ctx.strokeRect(744, 1640, 12, 200);
  hq.roundRectPath(ctx, 600, 1600, 330, 110, 12); ctx.fillStyle = '#15803d'; ctx.fill(); ctx.stroke();
  kit.text(ctx, 'SAN FRANCISCO', 765, 1638, { size: 34, stroke: 'rgba(0,0,0,0)' }); kit.text(ctx, '5 km →', 765, 1680, { size: 34, fill: '#fde68a', stroke: 'rgba(0,0,0,0)' });
  hq.toon(ctx, 300, 1868, 330, { ...HEROC, t: u, seed: 5, armR: [2.6 + 0.3 * Math.sin(u * 5), 0.4], armL: [0.3, 0.2], eyes: 'happy', mouth: 'laugh', look: [1, 0] });
  ctx.restore();
  hq.roundRectPath(ctx, 50, 1370, 980, 500, 40); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
}

function arrow(ctx, x0, y0, x1, y1, { color = '#fde047', lw = 16 } = {}) {
  const a = Math.atan2(y1 - y0, x1 - x0), s = lw * 2.4;
  ctx.save(); ctx.lineCap = 'round';
  for (const [w, c] of [[lw + 8, INK], [lw, color]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * s * 0.6, y1 - Math.sin(a) * s * 0.6); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.cos(a + 2.5) * s, y1 + Math.sin(a + 2.5) * s); ctx.lineTo(x1 + Math.cos(a - 2.5) * s, y1 + Math.sin(a - 2.5) * s); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

const P0 = proj(540, 960, 64, -112.5, 28.5);

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  mueve(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c2) {
      const wob = 0.004 * Math.sin(t * 6);
      bajaMap(ctx, o, P0, wob + 0.01 * ease(clamp(local / c2)), t);
      const g = ease(clamp((local - 0.3) / 0.8)), [x0, y0] = P0(-112.6, 27.4), [x1, y1] = P0(-112.6 + DX * 0.35, 27.4 + DY * 0.35);
      if (g > 0) arrow(ctx, x0, y0, lerp(x0, x1, g), lerp(y0, y1, g));
      if (local >= c1) {
        const k = ease(clamp((local - c1) / 0.3));
        ctx.save(); ctx.translate(780, 1500); ctx.scale(k, k);
        hq.roundRectPath(ctx, -220, -60, 440, 120, 16); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.lineWidth = 4; for (let i = 0; i <= 5; i++) { const x = -200 + i * 80; ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x, -60 + (i % 5 ? 40 : 60)); ctx.stroke(); kit.text(ctx, String(i), x, 30, { size: 34, fill: INK, stroke: 'rgba(0,0,0,0)' }); }
        ctx.restore();
        counter(ctx, '5 cm', 'CADA AÑO', { color: '#fde047' });
      } else counter(ctx, 'NOROESTE', 'TODA LA PENÍNSULA SE MUEVE AL', { color: '#fde68a' });
    } else {
      // Uña que crece junto a la regla.
      const u = local - c2, g = ease(clamp(u / (o.s.dur - c2 - 0.2)));
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#fef3c7'], [1, '#fdba74']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = INK;
      hq.roundRectPath(ctx, 300, 700, 300, 1400, 150); ctx.fillStyle = '#e8b48a'; ctx.fill(); ctx.stroke();
      const top = 760 - 160 * g;
      hq.roundRectPath(ctx, 340, top, 220, 380 + (760 - top) - 60, 100); ctx.fillStyle = '#fce7f3'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(340, top + 20, 220, 30);
      ctx.restore();
      ctx.save(); hq.roundRectPath(ctx, 690, 500, 110, 900, 12); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i <= 18; i++) { const y = 1380 - i * 48; ctx.lineWidth = i % 2 ? 3 : 5; ctx.beginPath(); ctx.moveTo(690, y); ctx.lineTo(690 + (i % 2 ? 30 : 55), y); ctx.stroke(); } ctx.restore();
      kit.text(ctx, '≈ 4 cm al año', 540, 1640, { size: 56, fill: '#fde68a' });
      counter(ctx, 'TUS UÑAS', 'LO MISMO QUE CRECEN', { color: '#f9a8d4' });
    }
  },

  millon(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), g = ease(clamp((local - c1) / (o.s.dur - c1 - 0.25)));
    // Carretera de Tijuana a Tecate (≈ 50 km) como regla.
    skyGrad(ctx, W, -60, 1100, [[0, '#7dd3fc'], [1, '#fef3c7']]);
    kit.sun(ctx, 820, 420, 80, { t });
    cloud(ctx, 260 + 10 * local, 560, 0.7);
    ridge(ctx, W, H, 1100, 240, { seed: 22, top: '#d6b38a', bottom: '#a16207', lw: 3 });
    ctx.fillStyle = hq.vgrad(ctx, 0, 1100, H, [[0, '#e7c9a0'], [1, '#c2884d']]); ctx.fillRect(-60, 1100, W + 120, H);
    ctx.fillStyle = '#334155'; ctx.fillRect(-60, 1480, W + 120, 150); ctx.fillStyle = '#fde047'; for (let x = -40; x < W + 40; x += 110) ctx.fillRect(x, 1550, 55, 10);
    for (const [x, name] of [[110, 'TIJUANA'], [970, 'TECATE']]) { ctx.fillStyle = '#78350f'; ctx.fillRect(x - 6, 1300, 12, 180); hq.tag(ctx, x, 1290, name, { size: 34, fill: '#bbf7d0' }); }
    for (const [cx, ch] of [[300, 200], [420, 150], [640, 220], [760, 160]]) cardon(ctx, cx, 1440, ch);
    casa(ctx, 20, 1480, 120, 100, { color: '#fca5a5' }); casa(ctx, 900, 1480, 110, 90, { color: '#a5b4fc' });
    // La «península» avanza por la regla.
    const x = lerp(110, 970, g);
    ctx.lineWidth = 14; ctx.strokeStyle = '#f59e0b'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, 1700); ctx.lineTo(x, 1700); ctx.stroke();
    ctx.save(); ctx.translate(x, 1700); ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    if (local < c1) { hq.tag(ctx, 540, 1000, '5 cm… casi nada', { size: 46 }); counter(ctx, '5 cm', 'PARECE POCO', { color: '#fde68a' }); }
    else {
      hq.tag(ctx, 540, 1000, `${kit.nf(Math.round(1e6 * g))} AÑOS`, { size: 50, fill: '#fde68a' });
      counter(ctx, `${Math.round(50 * g)} km`, 'EN UN MILLÓN DE AÑOS', { color: '#fdba74' });
    }
  },

  placa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), jt = local - c1 - 0.3, jolt = jt > 0 ? Math.max(0, 1 - jt / 0.8) : 0, slide = 40 * clamp(jt / 0.15);
    const sh = jolt > 0 ? 16 * jolt * Math.sin(t * 70) : 0;
    ctx.save(); ctx.translate(sh, sh * 0.4);
    // Vista de arriba: placa del Pacífico (izq.) y placa Norteamericana (der.) separadas por la falla.
    const fault = [[600, -80], [620, 300], [560, 700], [640, 1000], [580, 1350], [660, 1700], [600, 2000]];
    const drift = t * 18 + slide;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-60, -60); fault.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(-60, 2000); ctx.closePath(); ctx.clip();
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#155e75'], [1, '#164e63']]); ctx.fillRect(-60, -60, W, H + 120);
    ctx.strokeStyle = 'rgba(165,243,252,0.25)'; ctx.lineWidth = 4; for (let i = -4; i < 30; i++) { const y = i * 90 - (drift % 90); ctx.beginPath(); ctx.moveTo(-60, y + 60); ctx.lineTo(700, y - 60); ctx.stroke(); }
    // Baja encima de la placa, avanzando con ella.
    const Pb = proj(330, 880 - 14 * local - 40 * clamp(jt / 0.15), 70, -112.5, 28);
    landShape(ctx, BAJA, Pb, { fill: ['#fde68a', '#d97706'] });
    ctx.save(); ctx.translate(...Pb(-113.6, 28.6)); ctx.rotate(0.95); kit.text(ctx, 'BAJA', 0, 0, { size: 40, fill: '#78350f', stroke: 'rgba(255,255,255,0.7)', lw: 6 }); ctx.restore();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 60, -60); fault.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W + 60, 2000); ctx.closePath(); ctx.clip();
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#a16207'], [1, '#854d0e']]); ctx.fillRect(500, -60, W, H + 120);
    ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = jolt > 0 ? '#ef4444' : INK; ctx.beginPath(); fault.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    arrow(ctx, 190, 1120, 120, 860, { color: '#67e8f9' }); arrow(ctx, 840, 760, 900, 1040, { color: '#fcd34d' });
    hq.tag(ctx, 280, 520, 'PLACA DEL PACÍFICO', { size: 36, fill: '#a5f3fc' }); hq.tag(ctx, 860, 520, 'NORTEAMÉRICA', { size: 36, fill: '#fde68a' });
    ctx.restore();
    if (jolt > 0) { ctx.fillStyle = `rgba(239,68,68,${0.25 * jolt})`; ctx.fillRect(-60, -60, W + 120, H + 120); }
    // Sismógrafo.
    ctx.save(); hq.roundRectPath(ctx, 80, 1640, 920, 200, 20); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.rect(80, 1640, 920, 200); ctx.clip(); ctx.lineWidth = 4; ctx.strokeStyle = '#dc2626'; ctx.beginPath();
    for (let x = 90; x <= 990; x += 4) { const tt = local - (990 - x) / 500, amp = tt > c1 + 0.3 ? 80 * Math.max(0, 1 - (tt - c1 - 0.3) / 0.9) : 4; ctx.lineTo(x, 1740 + amp * Math.sin(tt * 60 + x * 0.3)); } ctx.stroke(); ctx.restore();
    if (local < c1) counter(ctx, 'PACÍFICO', 'VA MONTADA EN LA PLACA DEL', { color: '#67e8f9' });
    else counter(ctx, '¡JALÓN!', 'CADA UNO ES UN TERREMOTO', { color: '#fca5a5' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2), K = -0.62;
    const k = local < c2 ? lerp(0, K, ease(clamp(local / (c1 - 0.2)))) : lerp(K, 0, ease(clamp((local - c2) / (o.s.dur - c2 - 0.2))));
    const P = proj(540, 1000, 58, -110.5, 26);
    bajaMap(ctx, o, P, k, t, { labels: false });
    kit.text(ctx, 'MÉXICO', ...P(-103.5, 25), { size: 40 });
    const [jx, jy] = P(...PV);
    pin(ctx, jx, jy, local >= c1 && local < c2 + 0.6 ? 'JALISCO' : '', { t, color: '#a855f7', size: 38 });
    if (local >= c2) { const a = clamp((local - c2 - 0.5) / 0.4); kit.text(ctx, 'MAR DE CORTÉS', ...P(-110.2, 26.0), { size: 40, fill: `rgba(186,230,253,${a})`, stroke: `rgba(11,15,26,${a})` }); }
    const yrs = 6 * (k / K);
    if (local < c1) counter(ctx, `${yrs.toFixed(1)} MILLONES`, 'HACE · DE AÑOS', { color: '#fde68a' });
    else if (local < c2) counter(ctx, 'JALISCO', 'ESTABA PEGADA A', { color: '#d8b4fe' });
    else counter(ctx, 'CORTÉS', 'Y NACIÓ EL MAR DE', { color: '#7dd3fc' });
  },

  futuro(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp((local - 0.05) / (c1 + 0.6)));
    const P = proj(540, 860, 50, -116, 31);
    bajaMap(ctx, o, P, k, t, { ghost: 0.5 });
    const [sx, sy] = P(...SF), [tx, ty] = P(TJ[0] + k * DX, TJ[1] + k * DY);
    pin(ctx, sx + 6, sy, '', { t, color: '#ef4444', size: 34 }); pin(ctx, tx - 6, ty, '', { t: t + 1, color: '#22c55e', size: 34 });
    hq.tag(ctx, sx + 150, sy - 60, 'SAN FRANCISCO', { size: 32, fill: '#fecaca' }); hq.tag(ctx, tx - 70, ty + 60, 'TIJUANA', { size: 32, fill: '#bbf7d0' });
    if (local < c1) counter(ctx, `${Math.round(15 * k)} MILLONES`, 'EN · DE AÑOS', { color: '#fde68a' });
    else counter(ctx, '¡VECINOS!', 'TIJUANA Y SAN FRANCISCO', { color: '#bbf7d0' });
  },

  vuelta(ctx, o) {
    const { W, H, local, s, script } = o;
    const lh = local - s.dur - (script.loop ?? 0.45);
    const k = Math.min(2.2, 1 + script.hookZoom * Math.pow(Math.max(0, 1 - lh / 0.6), 2));
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.42);
    hookView(ctx, o, lh);
    ctx.restore();
    const a = clamp((lh + 1.3) / 0.12), kk = 1.07 + 0.5 * Math.pow(1 - clamp((lh + 1.3) / 0.22), 2);
    return { hookTitle: { k: kk, a } };
  },
};
