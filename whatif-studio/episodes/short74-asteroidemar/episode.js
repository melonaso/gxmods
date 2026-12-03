// Short 74: ¿y si cayera un asteroide en el mar?  (SERIE EL MAR · 1)
// Datos (Range et al., AGU Advances 2022; resumen de NOAA): a los ~10 minutos del impacto de Chicxulub la ola medía
// ~1.5 km de alto; en 48 horas las olas habían llegado a casi todas las costas; la energía inicial fue hasta 30,000 veces
// la del tsunami del océano Índico de 2004. El cráter (~180 km) está enterrado bajo la península de Yucatán.
// El edificio más alto (Burj Khalifa) mide 828 m: 1,500 ÷ 828 ≈ 1.8 → «casi el doble».
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, HERO } from '../../engine2d/props.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { base, sky2, haze, water, bigWave, skyline, geoRing, stars } from '../../engine2d/sea.js';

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

const YUC = [-89.5, 21.3];

/** Asteroide con su cola de fuego; (x, y) = cabeza, ang = dirección de vuelo. */
function asteroid(ctx, x, y, r, ang, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const tail = ctx.createLinearGradient(-r * 9, 0, 0, 0); tail.addColorStop(0, 'rgba(239,68,68,0)'); tail.addColorStop(0.5, 'rgba(249,115,22,0.9)'); tail.addColorStop(1, 'rgba(254,240,138,1)');
  ctx.fillStyle = tail; ctx.beginPath(); ctx.moveTo(-r * 9, 0); ctx.quadraticCurveTo(-r * 3, -r * 1.4, 0, -r * 1.05); ctx.lineTo(0, r * 1.05); ctx.quadraticCurveTo(-r * 3, r * 1.4, -r * 9, 0); ctx.fill();
  ctx.restore();
  hq.glow(ctx, x, y, r * 3.2, 'rgba(253,186,116,A)', 0.7);
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2);
  ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, rr = r * (0.85 + 0.15 * Math.sin(i * 2.7)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -r, r, [[0, '#a8a29e'], [1, '#44403c']]); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.08); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(28,25,23,0.35)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.3, -0.35, 0.12]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, rr * r, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function trex(ctx, x, y, s, t, look = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * look, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const G = '#4d7c0f', GL = '#84cc16';
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  // Cola, cuerpo y patas.
  ctx.beginPath(); ctx.moveTo(-40, -150); ctx.quadraticCurveTo(-160, -150, -240, -100 + 10 * Math.sin(t * 2)); ctx.quadraticCurveTo(-150, -110, -40, -110); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke();
  for (const [lx, ph] of [[-30, 0], [20, 1.5]]) { ctx.beginPath(); ctx.moveTo(lx, -120); ctx.lineTo(lx - 10, -50); ctx.lineTo(lx + 8 + 4 * Math.sin(t * 3 + ph), 0); ctx.lineTo(lx + 40, 0); ctx.lineTo(lx + 20, -55); ctx.lineTo(lx + 30, -120); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -150, 75, 55, -0.35, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -210, -100, [[0, GL], [1, G]]); ctx.fill(); ctx.stroke();
  // Cuello y cabeza mirando hacia arriba.
  ctx.beginPath(); ctx.moveTo(40, -190); ctx.quadraticCurveTo(70, -250, 70, -270); ctx.lineTo(110, -250); ctx.quadraticCurveTo(80, -200, 70, -150); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(90, -280); ctx.rotate(-0.4);
  hq.roundRectPath(ctx, -40, -30, 120, 52, 20); ctx.fillStyle = GL; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, 18); ctx.lineTo(70, 18); ctx.lineTo(60, 40); ctx.lineTo(-20, 40); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 16, 18); ctx.lineTo(-4 + i * 16, 28); ctx.lineTo(2 + i * 16, 18); ctx.fill(); }
  ctx.beginPath(); ctx.arc(10, -10, 9, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(13, -12, 4, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
  // Bracitos.
  ctx.beginPath(); ctx.moveTo(50, -150); ctx.lineTo(80, -135); ctx.lineTo(78, -122); ctx.stroke();
  ctx.restore();
}

function beach(ctx, x1, y0, H) {
  ctx.beginPath(); ctx.moveTo(-40, y0 - 20); ctx.quadraticCurveTo(x1 * 0.6, y0 - 30, x1, y0 + 40); ctx.lineTo(x1 + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y0 - 30, H, [[0, '#fde68a'], [1, '#b45309']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}

function towerNeedle(ctx, x, base, h) {
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - h * 0.07, base); ctx.lineTo(x - h * 0.045, base - h * 0.45); ctx.lineTo(x - h * 0.025, base - h * 0.75); ctx.lineTo(x, base - h); ctx.lineTo(x + h * 0.025, base - h * 0.75); ctx.lineTo(x + h * 0.045, base - h * 0.45); ctx.lineTo(x + h * 0.07, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#e2e8f0'], [1, '#64748b']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 3; for (let k = 1; k < 9; k++) { const yy = base - h * k * 0.09, w = h * (0.07 - k * 0.006); ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el asteroide ya cae envuelto en fuego; a los 0.5 s pega en el mar: destello, columna de agua y la ola crece.
    const c1 = cue(1), ti = 0.5, after = local - ti;
    sky2(ctx, W, 900, mixc('#1e3a8a', '#f97316', clamp(after + 0.4)), '#fdba74', t, { sun: null, clouds: 1 });
    water(ctx, W, H, 900, t, { dark: 0.3 });
    // Ola que crece desde el impacto (al fondo, a la derecha).
    if (after > 0) {
      const g = ease(after / 2.4), hw = lerp(20, 560, g);
      ctx.save(); ctx.globalAlpha = clamp(after * 3); bigWave(ctx, lerp(820, 640, g), 905, hw, t, { dir: -1 }); ctx.restore();
      const sp = clamp(after / 0.8); if (sp < 1) { ctx.save(); ctx.globalAlpha = 1 - sp; ctx.fillStyle = '#f0f9ff'; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 7.5) * 0.12; ctx.beginPath(); ctx.arc(800 + Math.cos(a) * 420 * sp, 900 + Math.sin(a) * 520 * sp + 300 * sp * sp, 24 * (1 - sp) + 6, 0, TAU); ctx.fill(); } ctx.restore(); }
    } else {
      const u = (local + 0.6) / (ti + 0.6), ax = lerp(1080, 790, u), ay = lerp(420, 890, u);
      asteroid(ctx, ax, ay, 66, Math.atan2(890 - 420, 790 - 1080), t);
    }
    beach(ctx, 420, 1010, H);
    hq.toon(ctx, 210, 1120, 360, { ...HERO, t, seed: 1, armL: [0.4, 0.3], armR: [2.6, 0.9], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -0.6] });
    if (after > 0 && after < 0.35) kit.flash(ctx, W, H, 0.85 * (1 - after / 0.35));
    if (local > c1 + 0.2) hq.bubble(ctx, 400, 620, 360, 96, 260, 760, '¿ME ALCANZA?', { size: 44 });
  },

  ola(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    // La ola de 1.5 km junto al edificio más alto del mundo (828 m), a escala.
    const k = 0.55, ground = 1120, wx = lerp(160, 420, ease(local / s.dur));
    sky2(ctx, W, ground, '#475569', '#cbd5e1', t, { sun: null, clouds: 1 });
    skyline(ctx, 520, ground, 6, 3, 0.5);
    towerNeedle(ctx, 880, ground, 828 * k);
    kit.text(ctx, '828 M', 880, ground - 828 * k - 40, { size: 44, fill: '#ffffff' });
    ctx.fillStyle = hq.vgrad(ctx, 0, ground, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(0, ground, W, H - ground);
    bigWave(ctx, wx, ground, 1500 * k, t, { dir: 1 });
    ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, ground - 1500 * k); ctx.lineTo(W - 40, ground - 1500 * k); ctx.stroke(); ctx.restore();
    kit.text(ctx, '1.5 KM', 560, ground - 1500 * k - 44, { size: 60, fill: '#fde047' });
    hq.toon(ctx, 980, ground, 90, { ...HERO, t: t * 2, seed: 2, armL: [2.6, 0.4], armR: [2.6, 0.4], legs: 0.18, eyes: 'wide', mouth: 'o' });
  },

  mundo(ctx, o) {
    const { W, H, local, t, s } = o;
    // Desde Yucatán, anillos de olas recorren el planeta (en dos días llegan a casi todas las costas).
    stars(ctx, W, H, t);
    const lon0 = -75 + 22 * (local / s.dur), lat0 = 18, R = 290;
    drawGlobe(ctx, 540, 800, R, { lon0, lat0, extra: (c, RR) => {
      for (let i = 0; i < 4; i++) { const r = ((local * 30 + i * 22) % 88) + 2; geoRing(c, YUC[0], YUC[1], r, lon0, lat0, RR, { color: `rgba(255,255,255,${0.9 * (1 - r / 90)})`, lw: 9 }); }
      const [x, y, v] = project(YUC[0], YUC[1], lon0, lat0, RR); if (v) { c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fillStyle = '#ef4444'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
    } });
    const hrs = Math.min(48, Math.round(lerp(0, 48, ease(local / (s.dur * 0.9)))));
    hq.tag(ctx, 540, 500, `⏱ ${hrs} HORAS`, { size: 44, fill: '#fde047' });
    hq.tag(ctx, 540, 410, 'A TODO EL PLANETA', { size: 52, fill: '#bae6fd' });
  },

  fuerza(ctx, o) {
    const { W, H, local, t } = o;
    // El peor tsunami del siglo (chiquito) y detrás, la ola del asteroide: 30,000 veces más fuerza.
    const g = ease((local - 0.25) / 1.2);
    sky2(ctx, W, 1000, '#1e293b', '#64748b', t, { sun: null, clouds: 0 });
    water(ctx, W, H, 1000, t, { dark: 0.5 });
    if (g > 0) bigWave(ctx, lerp(-200, 760, g), 1005, lerp(100, 720, g), t, { dir: 1, color: '#0284c7', deep: '#082f49' });
    bigWave(ctx, 860, 1005, 160, t, { dir: 1, color: '#38bdf8' });
    kit.text(ctx, 'PEOR TSUNAMI DEL SIGLO', 800, 800, { size: 36, fill: '#ffffff' });
    if (g > 0.3) { const k = 0.8 + 0.2 * ease((g - 0.3) / 0.4); ctx.save(); ctx.translate(380, 560); ctx.scale(k, k); kit.text(ctx, '×30,000', 0, 0, { size: 150, fill: '#fde047', lw: 22 }); ctx.restore(); }
    hq.tag(ctx, 540, 410, 'MÁS FUERZA', { size: 52, fill: '#fde68a' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hace 66 millones de años: un dinosaurio mira la bola de fuego sobre el mar de Yucatán.
      sky2(ctx, W, 960, '#7c2d12', '#fdba74', t, { sun: null, clouds: 0 });
      const u = ease(local / Math.max(1.5, c1)), ax = lerp(950, 700, u), ay = lerp(470, 820, u);
      asteroid(ctx, ax, ay, 40, Math.atan2(350, -250), t);
      water(ctx, W, H, 960, t, { dark: 0.4 });
      ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.quadraticCurveTo(300, 960, 520, 1060); ctx.lineTo(560, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 960, H, [[0, '#a3a35c'], [1, '#3f3f1a']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (const [px, sc] of [[90, 1.1], [470, 0.9]]) { ctx.save(); ctx.translate(px, 1010); ctx.scale(sc, sc); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -120, 40, -200); ctx.stroke(); ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#15803d'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.6; ctx.beginPath(); ctx.ellipse(40 + Math.cos(a) * 50, -200 + Math.sin(a) * 30, 55, 14, a, 0, TAU); ctx.fill(); } ctx.restore(); }
      trex(ctx, 250, 1110, 1.05, t, 1);
      hq.tag(ctx, 540, 410, 'HACE 66 MILLONES DE AÑOS', { size: 44, fill: '#fed7aa' });
    } else {
      // Hoy: el cráter sigue enterrado bajo Yucatán (corte del suelo).
      const k = ease((local - c1) / 0.8);
      sky2(ctx, W, 760, '#38bdf8', '#e0f2fe', t, { sun: [880, 520], clouds: 1 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 760, H, [[0, '#a16207'], [0.4, '#78350f'], [1, '#451a03']]); ctx.fillRect(0, 760, W, H - 760);
      ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 750, W, 26); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 750); ctx.lineTo(W, 750); ctx.stroke();
      for (let i = 0; i < 6; i++) { const x = 120 + i * 170; hq.roundRectPath(ctx, x, 690, 90, 62, 6); ctx.fillStyle = ['#fde68a', '#fecaca', '#bfdbfe'][i % 3]; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 8, 692); ctx.lineTo(x + 45, 660); ctx.lineTo(x + 98, 692); ctx.closePath(); ctx.fillStyle = '#b91c1c'; ctx.fill(); ctx.stroke(); }
      // Capas del suelo y el cráter enterrado.
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 830 + i * 60); ctx.quadraticCurveTo(540, 840 + i * 60 + 10 * Math.sin(i), W, 830 + i * 60); ctx.stroke(); }
      ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([20, 12]); ctx.lineWidth = 9; ctx.strokeStyle = '#fca5a5';
      ctx.beginPath(); ctx.moveTo(90, 860); ctx.quadraticCurveTo(200, 1110, 540, 1120); ctx.quadraticCurveTo(880, 1110, 990, 860); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
      if (k > 0.5) kit.text(ctx, 'CRÁTER DE 180 KM', 540, 960, { size: 52, fill: '#fecaca' });
      hq.tag(ctx, 540, 410, 'YUCATÁN, HOY', { size: 52, fill: '#bbf7d0' });
    }
  },
};
