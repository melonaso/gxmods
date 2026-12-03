// Short 76: ¿y si la Luna estuviera a la mitad de distancia?  (SERIE EL MAR · 3)
// Cuentas: a la mitad de distancia la Luna se ve el doble de ancha → 2 × 2 = 4 veces más área (y luz reflejada que nos
// llega). La fuerza de marea depende de 1 ÷ distancia³: (1 ÷ ½)³ = 2³ = 8 veces más fuerte. Hay dos mareas altas y dos
// bajas al día (cada ~6 h cambia). Real: hace ~3,200 millones de años la Luna estaba a ~70 % de la distancia de hoy
// (Sky at Night / estudio de rocas de Australia) → mareas (1 ÷ 0.7)³ ≈ 2.9 veces, «casi el triple»; hoy se aleja
// ~3.8 cm por año (láser a los reflectores que dejó el Apolo).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, palm, HERO } from '../../engine2d/props.js';
import { drawGlobe } from '../../engine2d/earth.js';
import { base, sky2, haze, water, moon, stars, skyline } from '../../engine2d/sea.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  base(ctx, C.W, C.H);
  ctx.save();
  hq.camera(ctx, 1 + 0.05 * Math.min(1, Math.max(0, local) / s.dur), 540, 780);
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.05, vig: 0.32 });
  return {};
}

function nightSky(ctx, W, y1, t, k = 0) {
  sky(ctx, W, 0, y1, mixc('#0b1026', '#1e3a8a', k), mixc('#1e1b4b', '#64748b', k));
  const R = kit.rng(4); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * y1, r = 1.3 + R() * 2.4, ph = R() * 6; ctx.globalAlpha = (0.5 + 0.4 * Math.sin(t * 1.4 + ph)) * (1 - k * 0.7); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

function beachNight(ctx, W, H, y0) {
  ctx.beginPath(); ctx.moveTo(-40, y0); ctx.quadraticCurveTo(540, y0 - 30, W + 40, y0 + 10); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y0 - 30, H, [[0, '#d6c28a'], [1, '#78562e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}

/** Barca de pesca; tilt = cuánto se ladea cuando queda en el lodo. */
function boat(ctx, x, y, s, tilt, color = '#ef4444') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -30); ctx.lineTo(90, -30); ctx.quadraticCurveTo(80, 20, 50, 26); ctx.lineTo(-60, 26); ctx.quadraticCurveTo(-85, 10, -90, -30); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-80, -30, 160, 10);
  hq.roundRectPath(ctx, -30, -80, 60, 50, 6); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#7dd3fc'; ctx.fillRect(-18, -70, 36, 18);
  ctx.restore();
}

function clock(ctx, x, y, r, h) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.lineWidth = 4; ctx.stroke(); }
  const a = -Math.PI / 2 + (h / 12) * TAU; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); ctx.stroke();
  const m = -Math.PI / 2 + (h % 1) * TAU; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(m) * r * 0.78, y + Math.sin(m) * r * 0.78); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = INK; ctx.fill();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: una Luna enorme ya está saliendo del mar y la marea sube hacia la playa.
    const c1 = cue(1), my = 860 - 120 * Math.max(-0.4, local) * 0.5, tide = 960 - 40 * ease((local + 0.4) / 2.4);
    nightSky(ctx, W, 960, t, 0.25);
    moon(ctx, 540, Math.min(860, my), 300, { glowK: 1.3 });
    water(ctx, W, H, tide, t, { dark: 0.4 });
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 9; i++) { const y = tide + 30 + i * 30; ctx.beginPath(); ctx.ellipse(540, y, 160 - i * 14, 6, 0, 0, TAU); ctx.fill(); } ctx.restore();
    beachNight(ctx, W, H, 1080);
    palm(ctx, 920, 1100, 1.4, {});
    hq.toon(ctx, 260, 1110, 360, { ...HERO, t, seed: 1, armL: [0.3, 0.2], armR: [2.5, 0.6], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -1] });
    if (local > c1 + 0.2) hq.bubble(ctx, 400, 600, 400, 96, 300, 740, '¡QUÉ ENORME!', { size: 44 });
  },

  luna(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Comparación: la Luna de hoy (punteada) y la de la mitad de distancia (el doble de ancha).
      nightSky(ctx, W, H, t, 0);
      const k = ease(local / 0.8);
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(250, 760, 120, 0, TAU); ctx.stroke(); ctx.restore();
      kit.text(ctx, 'HOY', 250, 940, { size: 46, fill: '#cbd5e1' });
      moon(ctx, 720, 760, lerp(120, 240, k));
      kit.text(ctx, '×2 DE ANCHO', 720, 1060, { size: 46, fill: '#fde047' });
      hq.tag(ctx, 540, 410, '4 VECES MÁS LUZ', { size: 52, fill: '#fde68a' });
    } else {
      // Noche de luna llena casi como de día: el protagonista lee un libro afuera.
      const k = ease((local - c1) / 0.7);
      nightSky(ctx, W, 1050, t, 0.7 * k);
      moon(ctx, 760, 580, 230, { glowK: 1.6 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 1050, H, [[0, mixc('#14532d', '#4d7c0f', k)], [1, '#052e16']]); ctx.fillRect(0, 1050, W, H - 1050);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 1050); ctx.lineTo(W, 1050); ctx.stroke();
      hq.toon(ctx, 360, 1080, 360, { ...HERO, t, seed: 2, armL: [0.7, 1.5], armR: [0.7, 1.5], eyes: 'happy', mouth: 'smile', look: [0, 1],
        hold: (c, h) => { const hx = (h.L[0] + h.R[0]) / 2, hy = (h.L[1] + h.R[1]) / 2; c.save(); c.translate(hx, hy - 10); c.rotate(-0.1); hq.roundRectPath(c, -60, -40, 120, 80, 6); c.fillStyle = '#f8fafc'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(0, -40); c.lineTo(0, 40); c.stroke(); c.fillStyle = '#94a3b8'; for (let i = 0; i < 4; i++) { c.fillRect(-50, -26 + i * 16, 40, 5); c.fillRect(10, -26 + i * 16, 40, 5); } c.restore(); } });
      hq.tag(ctx, 540, 410, 'NOCHES CASI DE DÍA', { size: 50, fill: '#fde68a' });
    }
  },

  mareas(ctx, o) {
    const { W, H, local, cue, t } = o;
    // La marea sube y baja en grande (acelerado): el agua llega hasta las casas y luego se va lejos.
    const c1 = cue(1), lv = 980 + 190 * Math.cos(local * 2.3);
    sky2(ctx, W, 960, '#38bdf8', '#e0f2fe', t, { sun: null });
    moon(ctx, 220, 600, 120, { glowK: 0.4 });
    ctx.beginPath(); ctx.moveTo(-40, 900); ctx.lineTo(300, 900); ctx.quadraticCurveTo(600, 980, W + 40, 1240); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, 900, 1400, [[0, '#fde68a'], [1, '#b45309']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 3; i++) { const x = 30 + i * 110; hq.roundRectPath(ctx, x, 800, 90, 100, 6); ctx.fillStyle = ['#fecaca', '#fde68a', '#bfdbfe'][i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 8, 802); ctx.lineTo(x + 45, 760); ctx.lineTo(x + 98, 802); ctx.closePath(); ctx.fillStyle = '#b91c1c'; ctx.fill(); ctx.stroke(); }
    // Torre de salvavidas.
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(560, 1000); ctx.lineTo(600, 820); ctx.moveTo(700, 1060); ctx.lineTo(660, 820); ctx.stroke();
    hq.roundRectPath(ctx, 570, 740, 120, 80, 8); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    hq.toon(ctx, 630, 744, 200, { ...HERO, t, seed: 3, armL: [2.4, 0.6], armR: [2.4, 0.6], eyes: 'wide', mouth: 'o' });
    water(ctx, W, H, lv, t);
    kit.text(ctx, '×8', 880, 640, { size: 130, fill: '#fde047', lw: 20 });
    hq.tag(ctx, 540, 410, local < c1 ? 'MAREAS 8 VECES MÁS FUERTES' : 'ENTRA Y SALE 2 VECES AL DÍA', { size: 44, fill: '#ffffff' });
  },

  puertos(ctx, o) {
    const { W, H, local, t, s } = o;
    // Un puerto: barcos en el lodo con marea baja y el muelle bajo el agua con marea alta; el reloj avanza 6 h.
    const ph = (Math.sin(local * 2.6 - 1.2) + 1) / 2, lv = lerp(1140, 830, ph);
    sky2(ctx, W, 900, '#7dd3fc', '#f0f9ff', t, { sun: null });
    skyline(ctx, 40, 900, 11, 7, 0.45);
    ctx.fillStyle = hq.vgrad(ctx, 0, 900, H, [[0, '#78716c'], [1, '#44403c']]); ctx.fillRect(0, 900, W, H - 900);
    hq.roundRectPath(ctx, -20, 880, 380, 60, 6); ctx.fillStyle = '#a8a29e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (const [x, c] of [[520, '#ef4444'], [780, '#3b82f6']]) { const floatY = Math.min(1110, lv - 4), grounded = lv > 1100; boat(ctx, x, floatY, 1.1, grounded ? 0.28 : 0.04 * Math.sin(t * 2 + x), c); }
    water(ctx, W, H, lv, t, { dark: 0.2 });
    clock(ctx, 900, 640, 90, (local / s.dur) * 12);
    kit.text(ctx, lv > 1000 ? 'EN SECO' : 'INUNDADO', 330, 640, { size: 64, fill: lv > 1000 ? '#fde68a' : '#93c5fd' });
    hq.tag(ctx, 540, 410, 'CADA 6 HORAS', { size: 52, fill: '#ffffff' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hace 3,000 millones de años: costa de roca volcánica, Luna más grande y mareas casi el triple.
      sky(ctx, W, 0, 1000, '#7c2d12', '#f97316');
      moon(ctx, 560, 640, 210, { glowK: 0.8 });
      ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.lineTo(120, 860); ctx.lineTo(220, 920); ctx.lineTo(300, 820); ctx.lineTo(420, 1000); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.moveTo(290, 830); ctx.lineTo(300, 820); ctx.lineTo(312, 834); ctx.closePath(); ctx.fill();
      hq.glow(ctx, 300, 820, 80, 'rgba(251,146,60,A)', 0.6);
      water(ctx, W, H, 980 + 120 * Math.cos(local * 2.2), t, { dark: 0.5 });
      kit.text(ctx, '×3', 860, 860, { size: 120, fill: '#fde047', lw: 20 });
      hq.tag(ctx, 540, 410, 'HACE 3,000 MILLONES DE AÑOS', { size: 42, fill: '#fed7aa' });
    } else {
      // Hoy: un láser desde la Tierra rebota en la Luna y mide que se aleja casi 4 cm al año.
      stars(ctx, W, H, t);
      drawGlobe(ctx, 260, 860, 190, { lon0: -100 + t * 10, lat0: 15 });
      const mx = lerp(780, 820, ease((local - c1) / 3)); moon(ctx, mx, 640, 95, { glowK: 0.5 });
      const p = ((local - c1) * 1.2) % 1;
      ctx.save(); ctx.strokeStyle = 'rgba(248,113,113,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(330, 720); ctx.lineTo(mx - 80, 660); ctx.stroke();
      ctx.fillStyle = '#fecaca'; const bx = p < 0.5 ? lerp(330, mx - 80, p * 2) : lerp(mx - 80, 330, (p - 0.5) * 2), by = p < 0.5 ? lerp(720, 660, p * 2) : lerp(660, 720, (p - 0.5) * 2); ctx.beginPath(); ctx.arc(bx, by, 12, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx - 20, 780); ctx.lineTo(mx + 120, 780); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 120, 780); ctx.lineTo(mx + 96, 764); ctx.lineTo(mx + 96, 796); ctx.closePath(); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.restore();
      kit.text(ctx, '+3.8 CM POR AÑO', 640, 900, { size: 54, fill: '#fde047' });
      hq.tag(ctx, 540, 410, 'SE SIGUE ALEJANDO', { size: 50, fill: '#e2e8f0' });
    }
  },
};
