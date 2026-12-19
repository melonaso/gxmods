// Short 111: ¿y si un mar entero desapareciera? (mar de Aral, Kazajistán y Uzbekistán)
// Cuentas: en 1960 medía ≈ 68,000 km² (el 4.º lago más grande del mundo). La URSS desvió sus dos ríos (Amu Daria y
// Sir Daria) para regar algodón; hacia 2010 quedaba ≈ 10 % del agua. El puerto de Moynaq quedó a más de 100 km de la
// orilla; el fondo seco suelta tormentas de sal y polvo. Los barcos oxidados siguen en la arena.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge, walkPose } from '../../engine2d/fx.js';
import { boat } from '../../engine2d/boats.js';
import { blob, bone, fishy, pm, arrow } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function hazySky(ctx, W, y1, t) {
  skyGrad(ctx, W, -80, y1, [[0, '#7dd3fc'], [0.6, '#fde68a'], [1, '#fed7aa']]);
  hq.glow(ctx, 840, 560, 300, 'rgba(255,237,160,A)', 0.6); kit.sun(ctx, 840, 560, 64, { t });
}

/** Arena agrietada con conchas. */
function sand(ctx, W, H, y, { seed = 3, cracks = true } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#fcd9a0'], [1, '#c2884a']]); ctx.fillRect(-60, y, W + 120, H - y + 60);
  const R = kit.rng(seed);
  if (cracks) { ctx.strokeStyle = 'rgba(120,53,15,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { let x = R() * W, yy = y + 30 + R() * (H - y); ctx.beginPath(); ctx.moveTo(x, yy); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 80; yy += (R() - 0.3) * 30; ctx.lineTo(x, yy); } ctx.stroke(); } }
  ctx.fillStyle = '#fef3c7'; for (let i = 0; i < 18; i++) { const x = R() * W, yy = y + 40 + R() * (H - y); ctx.beginPath(); ctx.ellipse(x, yy, 8, 5, R() * 3, 0, TAU); ctx.fill(); }
}

/** Polvo y sal que vuelan con el viento. */
function dust(ctx, W, y0, y1, t, a = 1, n = 120) {
  const R = kit.rng(77);
  for (let i = 0; i < n; i++) { const sp = 500 + R() * 600, x = pm(R() * W + t * sp, W + 200) - 100, y = y0 + R() * (y1 - y0) + 20 * Math.sin(t * 3 + i); ctx.globalAlpha = a * (0.3 + 0.5 * R()); ctx.fillStyle = R() > 0.5 ? '#f8fafc' : '#d6d3d1'; ctx.beginPath(); ctx.ellipse(x, y, 10 + R() * 20, 3 + R() * 3, 0, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

function camel(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const c = '#b45309';
  ctx.strokeStyle = INK; ctx.lineWidth = s * 0.06; for (const lx of [-0.25, -0.12, 0.15, 0.28]) { ctx.beginPath(); ctx.moveTo(lx * s, -s * 0.45); ctx.lineTo(lx * s + 4 * Math.sin(t * 6 + lx * 10), 0); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.45); ctx.quadraticCurveTo(-s * 0.3, -s * 0.8, -s * 0.1, -s * 0.62); ctx.quadraticCurveTo(s * 0.05, -s * 0.85, s * 0.25, -s * 0.6); ctx.lineTo(s * 0.35, -s * 0.45); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = s * 0.025; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.55); ctx.quadraticCurveTo(s * 0.45, -s * 0.6, s * 0.48, -s * 0.85); ctx.lineWidth = s * 0.08; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.05; ctx.strokeStyle = c; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.52, -s * 0.88, s * 0.09, s * 0.05, 0.2, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = s * 0.025; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

// El mar de Aral (forma simplificada) en pantalla y lo que queda en 2010 (≈ 10 %).
const ARAL = [[300, 520], [520, 470], [720, 540], [800, 700], [780, 900], [700, 1060], [560, 1100], [420, 1040], [330, 900], [260, 720]];
const REST = [[[300, 700], [380, 640], [420, 760], [360, 900], [300, 860]], [[640, 600], [700, 640], [690, 720], [640, 700]]];

function aralMap(ctx, W, H, t, p) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#d9b27c'], [1, '#a16207']]); ctx.fillRect(-60, -60, W + 120, H + 120);
  // Fondo seco (blanco de sal) donde había agua.
  blob(ctx, ARAL, { fill: mixc('#0ea5e9', '#f5f5f4', p), fill2: mixc('#075985', '#d6d3d1', p), lw: 6 });
  if (p > 0) {
    ctx.save(); ctx.globalAlpha = p;
    for (const r of REST) blob(ctx, r, { fill: '#0ea5e9', fill2: '#075985', lw: 5 });
    ctx.setLineDash([14, 12]); blob(ctx, ARAL, { fill: 'rgba(0,0,0,0)', lw: 5, stroke: '#78350f' }); ctx.setLineDash([]);
    ctx.restore();
  }
}

function river(ctx, pts, k = 1, { color = '#38bdf8', w = 18, t = 0 } = {}) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + 10, INK], [w, color]]) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.globalAlpha = k; ctx.stroke(); }
  ctx.setLineDash([20, 26]); ctx.lineDashOffset = -t * 80; ctx.lineWidth = w * 0.35; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.restore();
}

function rustStreaks(ctx, x, y, w, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = 'rgba(69,26,3,0.45)';
  for (let i = 0; i < 12; i++) ctx.fillRect(-w * 0.42 + i * w * 0.07, -w * 0.2, w * 0.015, w * 0.09 + (i % 3) * w * 0.03);
  ctx.restore();
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.6));
  hazySky(ctx, W, 1000, u);
  ridge(ctx, W, H, 960, 60, { seed: 3, top: '#e7c48f', bottom: '#c08a52', lw: 3 });
  sand(ctx, W, H, 980);
  camel(ctx, 930 - 10 * u, 1000, 130, u);
  boat(ctx, 920, 1010, 280, { tilt: 0.1, hull: '#78716c', stripe: '#a8a29e', cabin: '#d6d3d1' });
  boat(ctx, 470, 1110, 720, { tilt: -0.07, hull: '#9a3412', stripe: '#a8a29e', cabin: '#d6d3d1' });
  rustStreaks(ctx, 470, 1110, 720, -0.07);
  boat(ctx, 220, 1720, 340, { tilt: 0.3, hull: '#9a3412', stripe: '#d6d3d1' });
  const wp = walkPose(u);
  hq.toon(ctx, 760 + 15 * Math.sin(u * 0.5), 1870 - wp.bob, 300, { ...HERO, t: u, seed: 2, legs: wp.legs, armL: wp.armL, armR: wp.armR, eyes: 'wide', mouth: 'o', brows: 1, look: [-1, -0.4] });
  dust(ctx, W, 980, 1500, u, 0.6, 40);
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 540, 1460, 'BARCOS EN EL DESIERTO', { size: 36, fill: '#fdba74' }); ctx.globalAlpha = 1; }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  puerto(ctx, o) {
    const { W, H, local, t, s } = o;
    const p = ease(clamp(local / Math.max(1, s.dur - 0.7))), km = Math.round(100 * p);
    hazySky(ctx, W, 960, t);
    sand(ctx, W, H, 960, { seed: 5 });
    // El agua, lejísimos: una rayita azul en el horizonte.
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(lerp(500, 820, p), 946, lerp(400, 140, p), 22); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(lerp(500, 820, p), 946, lerp(400, 140, p), 22);
    hq.tag(ctx, lerp(700, 890, p), 880, 'EL MAR', { size: 30, fill: '#7dd3fc' });
    // Muelle de madera que termina en la arena.
    ctx.save(); ctx.fillStyle = '#92400e'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-60, 1980); ctx.lineTo(480, 1980); ctx.lineTo(340, 1400); ctx.lineTo(-60, 1400); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(41,22,10,0.6)'; for (let i = 1; i < 12; i++) { const y = 1400 + i * 50; ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(340 + 140 * (i / 12), y); ctx.stroke(); }
    ctx.restore();
    hq.tag(ctx, 190, 1450, 'PUERTO', { size: 34 });
    ctx.setLineDash([18, 14]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(340, 1420); ctx.lineTo(lerp(700, 880, p), 960); ctx.stroke(); ctx.setLineDash([]);
    hq.toon(ctx, 240, 1840, 280, { ...HERO, t, seed: 3, armL: [0.3, 0.2], armR: [2.0, 0.1], eyes: 'bored', mouth: 'flat', look: [1, -0.5] });
    counter(ctx, `${km} KM`, 'EL MAR QUEDA A', { color: '#7dd3fc' });
  },

  sal(ctx, o) {
    const { W, H, local, t } = o;
    const k = ease(clamp(local / 1.0));
    skyGrad(ctx, W, -80, 1300, [[0, mixc('#7dd3fc', '#a8a29e', k)], [1, mixc('#fde68a', '#e7e5e4', k)]]);
    sand(ctx, W, H, 1240, { seed: 7 });
    // Esqueletos de pescado en la arena.
    for (const [x, y, s] of [[300, 1500, 1], [760, 1640, 0.8], [520, 1800, 0.9]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(90, 0); ctx.stroke();
      for (let i = 0; i < 6; i++) { const xx = -90 + i * 30; ctx.beginPath(); ctx.moveTo(xx, -40); ctx.quadraticCurveTo(xx + 10, 0, xx, 40); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(120, 0, 34, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-170, -36); ctx.moveTo(-120, 0); ctx.lineTo(-170, 36); ctx.stroke();
      ctx.restore();
    }
    // Nube de polvo blanco (sal) que se viene encima.
    ctx.save(); ctx.globalAlpha = 0.85 * k;
    for (let i = 0; i < 9; i++) { const x = pm(i * 160 + t * 180, W + 400) - 200, y = 760 + 120 * Math.sin(i * 1.7) ; ctx.fillStyle = i % 2 ? '#e7e5e4' : '#f5f5f4'; ctx.beginPath(); ctx.arc(x, y, 190 + 30 * Math.sin(t + i), 0, TAU); ctx.fill(); }
    ctx.restore();
    dust(ctx, W, 500, 1800, t, k);
    hq.toon(ctx, 840, 1880, 300, { ...HERO, t, seed: 4, armL: [2.3, 1.6], armR: [0.4, 0.3], eyes: 'closed', mouth: 'flat', brows: -1, lean: -0.08 });
    counter(ctx, 'SAL Y POLVO', 'TORMENTAS DE', { color: '#f5f5f4' });
  },

  rios(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp((local - c1) / 1.0));
    aralMap(ctx, W, H, t, k * 0.6);
    // Dos ríos llegan desde abajo; luego se desvían a los campos de algodón.
    const r1 = [[420, 1880], [460, 1600], [520, 1380], [560, 1100]], r2 = [[980, 1700], [900, 1300], [800, 1000], [760, 880]];
    river(ctx, r1, 1 - 0.85 * k, { t }); river(ctx, r2, 1 - 0.85 * k, { t });
    if (k > 0) {
      ctx.save(); ctx.globalAlpha = k;
      for (const [x, y] of [[120, 1420], [120, 1600], [700, 1500], [700, 1680]]) { ctx.fillStyle = '#65a30d'; ctx.fillRect(x, y, 240, 140); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, y, 240, 140); const R = kit.rng(x + y); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(x + 14 + R() * 212, y + 14 + R() * 112, 8, 0, TAU); ctx.fill(); } }
      river(ctx, [[460, 1600], [360, 1520]], 1, { t, w: 12 }); river(ctx, [[460, 1640], [360, 1680]], 1, { t, w: 12 });
      river(ctx, [[900, 1500], [940, 1570]], 1, { t, w: 12 }); river(ctx, [[930, 1640], [940, 1680]], 1, { t, w: 12 });
      hq.tag(ctx, 540, 1830, 'ALGODÓN', { size: 34 });
      ctx.restore();
    }
    counter(ctx, local < c1 ? '¿SOLO?' : 'NOSOTROS', local < c1 ? 'NO SE SECARÍA' : 'LO SECARÍAMOS', { color: local < c1 ? '#7dd3fc' : '#fca5a5' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    aralMap(ctx, W, H, t, 0);
    river(ctx, [[420, 1880], [460, 1600], [520, 1380], [560, 1100]], 1, { t }); river(ctx, [[980, 1700], [900, 1300], [800, 1000], [760, 880]], 1, { t });
    boat(ctx, 520 + 30 * Math.sin(t * 0.6), 820, 200, { tilt: 0.04 * Math.sin(t * 2) });
    for (let i = 0; i < 4; i++) fishy(ctx, 380 + pm(i * 110 + t * 50, 340), 660 + i * 90, 40, t, { color: ['#f59e0b', '#38bdf8', '#f472b6', '#facc15'][i], seed: i });
    hq.tag(ctx, 900, 420, 'ASIA', { size: 34 });
    if (local < c1) counter(ctx, 'MAR DE ARAL', 'Y YA PASÓ: EL', { color: '#7dd3fc' });
    else { hq.tag(ctx, 540, 1500, 'DE LOS 4 MÁS GRANDES', { size: 36, fill: '#fde047' }); counter(ctx, 'GIGANTE', 'ERA UN LAGO', { color: '#7dd3fc' }); }
  },

  hoy(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      const p = ease(clamp(local / (c1 + 0.2)));
      aralMap(ctx, W, H, t, p);
      counter(ctx, `AÑO ${Math.round(lerp(1960, 2010, p))}`, 'EN 50 AÑOS SE SECÓ', { color: '#fdba74' });
      hq.tag(ctx, 540, 1500, `QUEDA ${Math.round(lerp(100, 10, p))} %`, { size: 40, fill: '#7dd3fc' });
    } else {
      // Regresa a la imagen del gancho (los barcos en la arena), para el bucle.
      hookView(ctx, o, local - o.s.dur - 0.45);
      hq.tag(ctx, 540, 1460, 'SIGUEN AHÍ', { size: 36, fill: '#fdba74' });
      counter(ctx, 'HOY', 'LOS BARCOS SIGUEN', { color: '#fdba74' });
    }
  },
};
