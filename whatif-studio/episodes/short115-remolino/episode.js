// Short 115: ¿y si hubiera un remolino gigante en el mar? (Saltstraumen y el Maelstrom, Noruega)
// Datos: en Saltstraumen la marea mete y saca ≈ 400 millones de m³ por un estrecho de 150 m; la corriente llega a
// ≈ 40 km/h (en la ciudad un coche va a 30–50 km/h) y forma remolinos de hasta ≈ 10 m de ancho y 5 m de hondo.
// La marea sube y baja dos veces al día, así que se «prende» y se «apaga» unas cuatro veces. El Moskstraumen, en las
// islas Lofoten, es el Maelstrom de Julio Verne («Veinte mil leguas de viaje submarino», 1870): casi se traga al Nautilus.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { kayak } from '../../engine2d/boats.js';
import { whirl, nautilus, blob, arrow, pm } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function seaTop(ctx, W, H, t) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0e7490'], [1, '#164e63']]); ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.save(); ctx.strokeStyle = 'rgba(186,230,253,0.16)'; ctx.lineWidth = 4;
  for (let i = 0; i < 30; i++) { const y = i * 68; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, y + 10 * Math.sin(x * 0.014 + t * 1.3 + i)); ctx.stroke(); }
  ctx.restore();
}

/** Lancha vista desde arriba. */
function boatTop(ctx, x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.12); ctx.lineTo(-s * 1.4, -s * 0.4); ctx.lineTo(-s * 1.4, s * 0.4); ctx.lineTo(-s * 0.4, s * 0.12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.18); ctx.lineTo(s * 0.25, -s * 0.2); ctx.quadraticCurveTo(s * 0.55, 0, s * 0.25, s * 0.2); ctx.lineTo(-s * 0.45, s * 0.18); ctx.closePath();
  ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  hq.roundRectPath(ctx, -s * 0.25, -s * 0.11, s * 0.24, s * 0.22, 6); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.12, 0, s * 0.06, 0, TAU); ctx.fillStyle = '#22c55e'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function carSide(ctx, x, y, w) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  hq.roundRectPath(ctx, -w * 0.5, -w * 0.28, w, w * 0.22, 12); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.3, -w * 0.28); ctx.lineTo(-w * 0.18, -w * 0.46); ctx.lineTo(w * 0.18, -w * 0.46); ctx.lineTo(w * 0.32, -w * 0.28); ctx.closePath(); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#bae6fd'; ctx.fillRect(-w * 0.15, -w * 0.42, w * 0.13, w * 0.12); ctx.fillRect(w * 0.02, -w * 0.42, w * 0.14, w * 0.12);
  for (const s of [-0.3, 0.3]) { ctx.beginPath(); ctx.arc(w * s, -w * 0.06, w * 0.1, 0, TAU); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// Mapa dibujado a mano: Noruega (costa larga) y Suecia.
const NOR = [[120, 1900], [150, 1650], [120, 1450], [200, 1250], [260, 1050], [360, 850], [500, 650], [680, 480], [880, 380], [1100, 330], [1100, 420], [900, 470], [740, 560], [600, 700], [480, 880], [400, 1080], [330, 1300], [300, 1550], [320, 1900]];
const SWE = [[320, 1900], [300, 1550], [330, 1300], [400, 1080], [480, 880], [600, 700], [740, 560], [900, 470], [1100, 420], [1100, 1900]];

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.6));
  seaTop(ctx, W, H, u);
  whirl(ctx, 540, 880, 520, u, { k: 1 });
  const a = -u * 1.1, r = 330 + 30 * Math.sin(u * 0.6);
  boatTop(ctx, 540 + Math.cos(a) * r, 880 + Math.sin(a) * r, 110, a - Math.PI / 2);
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 540, 1500, 'COMO UNA COLADERA', { size: 40, fill: '#7dd3fc' }); ctx.globalAlpha = 1; }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  corriente(ctx, o) {
    const { W, H, local, t } = o;
    // Arriba, la ciudad: un coche a 30 km/h. Abajo, el agua a 40 km/h, más rápido.
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, 900, [[0, '#7dd3fc'], [1, '#e0f2fe']]); ctx.fillRect(-60, -60, W + 120, 980);
    for (let i = 0; i < 7; i++) { const bx = i * 170 - 20, bh = 160 + (i * 73) % 160; ctx.fillStyle = ['#94a3b8', '#cbd5e1', '#64748b'][i % 3]; ctx.fillRect(bx, 760 - bh, 140, bh); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(bx, 760 - bh, 140, bh); }
    ctx.fillStyle = '#334155'; ctx.fillRect(-60, 760, W + 120, 160); ctx.fillStyle = '#fde047'; for (let i = 0; i < 8; i++) ctx.fillRect(pm(i * 160 - t * 200, 1280) - 100, 836, 80, 10);
    const cx = pm(200 + local * 260, 1400) - 160;
    carSide(ctx, cx, 900, 220); hq.tag(ctx, cx, 640, '30 KM/H', { size: 30 });
    ctx.save(); ctx.beginPath(); ctx.rect(-60, 1350, W + 120, H); ctx.clip();
    ctx.fillStyle = hq.vgrad(ctx, 0, 1350, H, [[0, '#0e7490'], [1, '#164e63']]); ctx.fillRect(-60, 1350, W + 120, H);
    ctx.strokeStyle = 'rgba(240,249,255,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 8;
    for (let i = 0; i < 14; i++) { const R = kit.rng(i + 2), y = 1400 + R() * 480, x = pm(R() * 1400 + t * 700, 1400) - 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160 + R() * 120, y); ctx.stroke(); }
    ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1350); ctx.lineTo(W + 60, 1350); ctx.stroke();
    // Ocultar la parte de seaTop entre la calle y el agua.
    ctx.fillStyle = '#57534e'; ctx.fillRect(-60, 920, W + 120, 430); ctx.strokeRect(-60, 920, W + 120, 430);
    arrow(ctx, 160, 1640, 900, 1640, { color: '#7dd3fc', lw: 22 });
    hq.tag(ctx, 540, 1760, 'EL AGUA: 40 KM/H', { size: 36, fill: '#7dd3fc' });
    counter(ctx, '40 KM/H', 'MÁS RÁPIDO QUE UN COCHE', { color: '#7dd3fc' });
  },

  ancho(ctx, o) {
    const { W, H, local, t } = o;
    seaTop(ctx, W, H, t);
    whirl(ctx, 540, 820, 380, t, { k: 1 });
    // Regla a lo ancho del remolino.
    const k = ease(clamp(local / 0.8)), R = 330;
    ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(540 - R * k, 820); ctx.lineTo(540 + R * k, 820); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(540 - R * k, 790); ctx.lineTo(540 - R * k, 850); ctx.moveTo(540 + R * k, 790); ctx.lineTo(540 + R * k, 850); ctx.stroke(); ctx.restore();
    hq.tag(ctx, 540, 760, '10 M', { size: 40, fill: '#fde047' });
    kayak(ctx, 540 + 20 * Math.sin(t), 1560, 300, t);
    hq.tag(ctx, 540, 1700, 'TU KAYAK: 3 M', { size: 32 });
    counter(ctx, '10 METROS', 'DE ANCHO', { color: '#fde047' });
  },

  marea(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = local < c1 ? ease(clamp(local / 0.8)) : 1 - ease(clamp((local - c1) / 0.6));
    seaTop(ctx, W, H, t);
    whirl(ctx, 540, 860, 440, t, { k });
    // Reloj de marea: la manecilla da vueltas.
    const cx = 880, cy = 520, r = 90;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); ctx.lineWidth = 4; ctx.stroke(); }
    const a = t * 2.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7); ctx.lineWidth = 8; ctx.stroke();
    hq.tag(ctx, 540, 1500, local < c1 ? 'SUBE LA MAREA' : 'MAREA QUIETA', { size: 36, fill: local < c1 ? '#7dd3fc' : '#e2e8f0' });
    counter(ctx, local < c1 ? 'SE PRENDE' : 'SE APAGA', 'DOS VECES AL DÍA', { color: local < c1 ? '#7dd3fc' : '#e2e8f0' });
  },

  existe(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0c4a6e'], [1, '#082f49']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    blob(ctx, SWE, { fill: '#d9f99d', fill2: '#84cc16' });
    blob(ctx, NOR, { fill: '#86efac', fill2: '#15803d' });
    hq.tag(ctx, 250, 1500, 'NORUEGA', { size: 32 }); hq.tag(ctx, 720, 1100, 'SUECIA', { size: 30 });
    // Islas Lofoten y el remolino.
    for (const [x, y, r] of [[300, 880, 26], [250, 930, 20], [210, 975, 16]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#86efac'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
    const k = ease(clamp((local - c1 + 0.3) / 0.6));
    whirl(ctx, 175, 1015, 60 + 40 * k, t, { k: 1 });
    if (local >= c1) hq.tag(ctx, 280, 1080, 'MAELSTROM', { size: 32, fill: '#7dd3fc' });
    counter(ctx, local < c1 ? 'NORUEGA' : 'MAELSTROM', local < c1 ? 'Y YA EXISTE, EN' : 'LO LLAMAN EL', { color: '#7dd3fc' });
  },

  verne(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Libro abierto con el submarino dibujado.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#78350f'], [1, '#451a03']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.04);
      ctx.fillStyle = '#7f1d1d'; hq.roundRectPath(ctx, -440, -330, 880, 640, 20); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -300); ctx.quadraticCurveTo(sd * 200, -330, sd * 410, -300); ctx.lineTo(sd * 410, 290); ctx.quadraticCurveTo(sd * 200, 260, 0, 290); ctx.closePath(); ctx.fillStyle = '#fef3c7'; ctx.fill(); ctx.stroke(); }
      kit.text(ctx, 'VEINTE MIL', -205, -200, { size: 44, fill: '#78350f', stroke: null }); kit.text(ctx, 'LEGUAS DE', -205, -140, { size: 44, fill: '#78350f', stroke: null }); kit.text(ctx, 'VIAJE SUBMARINO', -205, -80, { size: 36, fill: '#78350f', stroke: null });
      kit.text(ctx, 'JULIO VERNE · 1870', -205, 40, { size: 30, fill: '#92400e', stroke: null });
      ctx.restore();
      nautilus(ctx, 760, 820, 300, { t, rot: -0.1 });
      whirl(ctx, 760, 1000, 110, t, { k: 1, sy: 0.4 });
      counter(ctx, 'JULIO VERNE', 'LO USÓ EN SU NOVELA', { color: '#fde68a' });
    } else {
      seaTop(ctx, W, H, t);
      whirl(ctx, 540, 860, 520, t, { k: 1 });
      const a = -t * 1.6, r = lerp(380, 220, ease(clamp((local - c1) / 1.8)));
      nautilus(ctx, 540 + Math.cos(a) * r, 860 + Math.sin(a) * r, 300, { t, rot: a - Math.PI / 2 });
      hq.tag(ctx, 540, 1500, 'CASI SE LO TRAGA', { size: 38, fill: '#fde68a' });
      counter(ctx, 'NAUTILUS', 'CASI SE TRAGA AL', { color: '#fde68a' });
    }
  },
};
