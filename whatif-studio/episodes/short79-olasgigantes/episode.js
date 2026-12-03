// Short 79: ¿y si las olas fueran 10 veces más grandes?  (SERIE EL MAR · 6)
// Cuentas: una ola de 2 m → 20 m (un piso mide ~3.3 m: 20 ÷ 3.3 ≈ 6 pisos). La energía de una ola crece con el cuadrado
// de su altura: 10 × 10 = 100 veces más. Real: récord Guinness de la ola más grande surfeada: 26.21 m (Sebastian
// Steudtner, Nazaré, Portugal, 2020). Bahía Lituya, Alaska, 1958: un derrumbe provocó una ola que subió 524 m por la
// ladera de enfrente (el mayor «run-up» medido).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, palm, HERO } from '../../engine2d/props.js';
import { base, sky2, haze, water, bigWave } from '../../engine2d/sea.js';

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

function sand(ctx, W, H, y0, x1 = null) {
  ctx.beginPath(); ctx.moveTo(-40, y0); ctx.quadraticCurveTo(540, y0 - 24, (x1 ?? W) + 40, y0 + 8); ctx.lineTo((x1 ?? W) + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y0 - 24, H, [[0, '#fde68a'], [1, '#b45309']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}

function surfboard(ctx, x, y, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 120, 18, 0, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(110, 0); ctx.stroke();
  ctx.restore();
}

function building(ctx, x, base, floors, fh, w, color) {
  const h = floors * fh;
  hq.roundRectPath(ctx, x, base - h, w, h, 6); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let f = 0; f < floors; f++) for (let c = 0; c < 3; c++) { const wx = x + 20 + c * (w - 40) / 3, wy = base - (f + 1) * fh + fh * 0.25; hq.roundRectPath(ctx, wx, wy, (w - 80) / 3, fh * 0.45, 6); ctx.fillStyle = '#bae6fd'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); }
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 3; for (let f = 1; f < floors; f++) { ctx.beginPath(); ctx.moveTo(x, base - f * fh); ctx.lineTo(x + w, base - f * fh); ctx.stroke(); }
}

function lighthouse(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  hq.roundRectPath(ctx, -90, -60, 180, 60, 6); ctx.fillStyle = '#e7e5e4'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = -80; i < 90; i += 32) { ctx.fillStyle = '#e7e5e4'; ctx.fillRect(i, -80, 18, 22); ctx.strokeRect(i, -80, 18, 22); }
  hq.roundRectPath(ctx, -26, -170, 52, 112, 4); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -34, -205, 68, 38, 6); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -205); ctx.lineTo(0, -235); ctx.lineTo(36, -205); ctx.closePath(); ctx.fillStyle = '#b91c1c'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function pine(ctx, x, y, h, stripped = false) {
  ctx.save(); ctx.lineJoin = 'round';
  ctx.fillStyle = '#78350f'; ctx.fillRect(x - h * 0.04, y - h * 0.3, h * 0.08, h * 0.3);
  if (!stripped) for (let i = 0; i < 3; i++) { const yy = y - h * (0.25 + i * 0.22), w = h * (0.32 - i * 0.07); ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x, yy - h * 0.32); ctx.lineTo(x + w, yy); ctx.closePath(); ctx.fillStyle = '#166534'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: una ola enorme ya se levanta detrás de la playa y el protagonista abraza su tabla.
    const c1 = cue(1), g = ease((local + 0.45) / 1.4), hw = lerp(300, 760, g);
    sky2(ctx, W, 1000, '#38bdf8', '#e0f2fe', t, { sun: [200, 560] });
    water(ctx, W, H, 1000, t);
    bigWave(ctx, lerp(900, 640, g), 1005, hw, t, { dir: -1 });
    sand(ctx, W, H, 1060, 520);
    // Sombrilla.
    ctx.save(); ctx.translate(120, 1100); ctx.rotate(-0.1); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -220); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, -220); ctx.arc(0, -195, 140, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffffff' : '#3b82f6'; ctx.fill(); } ctx.beginPath(); ctx.arc(0, -195, 140, Math.PI, TAU); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    surfboard(ctx, 440, 1000, -1.48, 1.05);
    hq.toon(ctx, 330, 1110, 340, { ...HERO, t, seed: 1, armL: [0.3, 0.2], armR: [0.75, 0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -0.6] });
    if (local > c1 + 0.2) hq.bubble(ctx, 300, 600, 380, 96, 330, 740, '¿ME METO?', { size: 46 });
  },

  playa(ctx, o) {
    const { W, H, local, cue, t } = o;
    // A escala: la ola de 20 m junto a un edificio de 6 pisos; la ola de hoy (2 m) punteada.
    const c1 = cue(1), ground = 1100, px = 30, g = ease(local / 1.0);
    sky2(ctx, W, ground, '#7dd3fc', '#f0f9ff', t, { sun: [880, 520], clouds: 1 });
    building(ctx, 690, ground, 6, 100, 300, '#fca5a5');
    ctx.fillStyle = hq.vgrad(ctx, 0, ground, H, [[0, '#fde68a'], [1, '#b45309']]); ctx.fillRect(0, ground, W, H - ground);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(W, ground); ctx.stroke();
    bigWave(ctx, lerp(260, 460, g), ground, lerp(2, 20, g) * px, t, { dir: 1 });
    ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, ground - 2 * px); ctx.lineTo(220, ground - 2 * px); ctx.stroke(); ctx.restore();
    kit.text(ctx, '2 M', 130, ground - 2 * px - 34, { size: 40, fill: '#ffffff' });
    if (g > 0.6) kit.text(ctx, '20 M', 300, ground - 20 * px - 50, { size: 64, fill: '#fde047' });
    if (local > c1) kit.text(ctx, '6 PISOS', 840, ground - 6 * 100 - 40, { size: 50, fill: '#ffffff' });
    hq.toon(ctx, 990, ground, 100, { ...HERO, t: t * 2, seed: 2, armL: [2.6, 0.4], armR: [2.6, 0.4], eyes: 'wide', mouth: 'o' });
  },

  fuerza(ctx, o) {
    const { W, H, local, cue, t } = o;
    // La ola revienta contra un muelle: tablas volando y «×100».
    const c1 = cue(1), hit = local - 0.4;
    sky2(ctx, W, 960, '#475569', '#cbd5e1', t, { sun: null, clouds: 1 });
    water(ctx, W, H, 960, t, { dark: 0.3, amp: 1.6 });
    // Muelle con caseta.
    ctx.fillStyle = '#92400e'; for (let i = 0; i < 6; i++) ctx.fillRect(560 + i * 90, 900, 16, 140);
    hq.roundRectPath(ctx, 540, 880, 520, 26, 6); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (hit < 0.1) { hq.roundRectPath(ctx, 820, 760, 160, 120, 8); ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.stroke(); }
    const g = ease((local + 0.2) / 0.7);
    bigWave(ctx, lerp(100, 720, g), 965, 520, t, { dir: 1 });
    if (hit > 0) {
      const R = kit.rng(3); ctx.save();
      for (let i = 0; i < 14; i++) { const vx = 300 + R() * 600, vy = -500 - R() * 500, x = 820 + vx * hit, y = 820 + vy * hit + 900 * hit * hit; ctx.save(); ctx.translate(x, y); ctx.rotate(hit * (3 + R() * 6)); hq.roundRectPath(ctx, -40, -8, 80, 16, 4); ctx.fillStyle = i % 3 ? '#b45309' : '#e0f2fe'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
      ctx.restore();
      if (hit < 0.2) kit.flash(ctx, W, H, 0.5 * (1 - hit / 0.2));
    }
    if (local > 0.6) { const k = 0.85 + 0.15 * ease((local - 0.6) / 0.3); ctx.save(); ctx.translate(540, 600); ctx.scale(k, k); kit.text(ctx, '×100', 0, 0, { size: 170, fill: '#fde047', lw: 24 }); ctx.restore(); }
    hq.tag(ctx, 540, 410, local < c1 ? '100 VECES MÁS FUERTE' : '10 × MÁS ALTA → 100 × MÁS FUERZA', { size: local < c1 ? 50 : 38, fill: '#fde68a' });
  },

  barcos(ctx, o) {
    const { W, H, local, t } = o;
    // Puerto con un muro gigante: afuera las olas revientan y salpican por encima; adentro los barcos no pueden salir.
    sky2(ctx, W, 940, '#64748b', '#e2e8f0', t, { sun: null, clouds: 2 });
    water(ctx, W, H, 1000, t, { calm: 0.7 });
    for (const [x, c] of [[180, '#ef4444'], [380, '#3b82f6']]) { ctx.save(); ctx.translate(x, 990 + 4 * Math.sin(t * 2 + x)); ctx.beginPath(); ctx.moveTo(-80, -26); ctx.lineTo(80, -26); ctx.quadraticCurveTo(70, 16, 44, 22); ctx.lineTo(-52, 22); ctx.quadraticCurveTo(-74, 8, -80, -26); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); hq.roundRectPath(ctx, -26, -70, 52, 44, 6); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
    // Muro.
    hq.roundRectPath(ctx, 560, 560, 110, 620, 10); ctx.fillStyle = hq.vgrad(ctx, 0, 560, 1180, [[0, '#d6d3d1'], [1, '#78716c']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(15,23,42,0.3)'; ctx.lineWidth = 4; for (let y = 620; y < 1180; y += 60) { ctx.beginPath(); ctx.moveTo(560, y); ctx.lineTo(670, y); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.rect(670, 0, W - 670, H); ctx.clip();
    const p = (local * 0.8) % 1; bigWave(ctx, lerp(1300, 700, p), 1005, 480, t, { dir: -1 }); ctx.restore();
    if (p > 0.85) { const u = (p - 0.85) / 0.15; ctx.fillStyle = 'rgba(240,249,255,0.9)'; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 - 0.6 + i * 0.08; ctx.beginPath(); ctx.arc(615 + Math.cos(a) * 300 * u, 560 + Math.sin(a) * 260 * u + 200 * u * u, 18 * (1 - u) + 4, 0, TAU); ctx.fill(); } }
    hq.roundRectPath(ctx, -20, 930, 470, 30, 6); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#92400e'; for (let i = 0; i < 5; i++) ctx.fillRect(20 + i * 100, 958, 16, 90);
    hq.toon(ctx, 280, 934, 240, { ...HERO, t, seed: 3, armL: [0.3, 0.2], armR: [2.4, 0.8], eyes: 'wide', mouth: 'flat', brows: -1, look: [1, -0.5] });
    hq.tag(ctx, 540, 410, 'MUROS GIGANTES', { size: 56, fill: '#e2e8f0' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Nazaré, Portugal: ola de 26 m con el protagonista surfeándola junto al faro.
      const ground = 1040, px = 22;
      sky2(ctx, W, ground, '#475569', '#cbd5e1', t, { sun: null, clouds: 2 });
      water(ctx, W, H, ground, t, { dark: 0.3 });
      bigWave(ctx, 640, ground + 5, 26 * px, t, { dir: 1 });
      const sx = 500, sy = ground - 26 * px * 0.55;
      surfboard(ctx, sx, sy + 8, -0.45, 0.6);
      hq.toon(ctx, sx, sy, 150, { ...HERO, t, seed: 4, armL: [1.9, -0.3], armR: [1.9, -0.3], legs: 0.16, lean: -0.35, eyes: 'happy', mouth: 'laugh' });
      ctx.beginPath(); ctx.moveTo(W + 40, 1060); ctx.lineTo(820, 1060); ctx.lineTo(860, 900); ctx.lineTo(W + 40, 880); ctx.closePath(); ctx.fillStyle = '#a8a29e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      lighthouse(ctx, 960, 885, 0.9);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, ground - 26 * px); ctx.lineTo(W - 40, ground - 26 * px); ctx.stroke(); ctx.restore();
      kit.text(ctx, '26 M', 920, ground - 26 * px + 50, { size: 64, fill: '#fde047' });
      hq.tag(ctx, 540, 410, 'PORTUGAL: RÉCORD MUNDIAL', { size: 46, fill: '#ffffff' });
    } else {
      // Bahía Lituya, Alaska (1958): la ola subió 524 m por la ladera y arrancó el bosque.
      const k = ease((local - c1) / 1.6), ground = 1060, px = 0.95, run = 524 * px * k;
      sky2(ctx, W, ground, '#93c5fd', '#f1f5f9', t, { sun: null, clouds: 1 });
      const slope = (x) => ground - (x - 300) * 0.95;
      ctx.beginPath(); ctx.moveTo(300, ground); ctx.lineTo(W + 40, ground - (W + 40 - 300) * 0.95); ctx.lineTo(W + 40, H + 40); ctx.lineTo(300, H + 40); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 300, ground, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      for (let x = 340; x < W; x += 46) { const y = slope(x); pine(ctx, x, y, 80, ground - y < run); }
      ctx.save(); ctx.beginPath(); ctx.moveTo(300, ground); ctx.lineTo(300 + run / 0.95, ground - run); ctx.lineTo(300 + run / 0.95 + 40, ground - run + 20); ctx.lineTo(W + 40, ground + 60); ctx.lineTo(-40, ground + 60); ctx.closePath();
      ctx.fillStyle = 'rgba(56,189,248,0.75)'; ctx.fill(); ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
      water(ctx, W, H, ground, t);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, ground - 524 * px); ctx.lineTo(W - 40, ground - 524 * px); ctx.stroke(); ctx.restore();
      kit.text(ctx, '524 M', 240, ground - 524 * px - 44, { size: 64, fill: '#fde047' });
      hq.tag(ctx, 540, 410, 'ALASKA, 1958', { size: 54, fill: '#ffffff' });
    }
  },
};
