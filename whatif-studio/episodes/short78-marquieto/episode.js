// Short 78: ¿y si el mar dejara de moverse?  (SERIE EL MAR · 5)
// La corriente del Golfo nace en el Golfo de México (corriente del Lazo → estrecho de Florida) y lleva agua tibia al
// Atlántico Norte: es parte del gran «cinturón» de corrientes del Atlántico (AMOC) que templa el oeste de Europa.
// Sin movimiento, el agua no se mezcla: el fondo pierde oxígeno (zonas muertas). Real: Caesar et al. (Nature
// Geoscience, 2021): ese sistema de corrientes está en su punto más débil en más de mil años.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, fish, palm, HERO } from '../../engine2d/props.js';
import { drawGlobe, project, geoBlob } from '../../engine2d/earth.js';
import { base, sky2, water, stars, geoPath } from '../../engine2d/sea.js';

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

const GULF = [[-90, 24], [-84, 24.5], [-80, 25.5], [-79, 30], [-74, 36], [-62, 40], [-45, 44], [-30, 49], [-15, 54], [-5, 59], [5, 63]];

function surfboard(ctx, x, y, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 22, 0, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-140, 0); ctx.lineTo(140, 0); ctx.stroke();
  ctx.restore();
}

function sailboat(ctx, x, y, s, limp) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.lineTo(55, 30); ctx.lineTo(-55, 30); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -200); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -195); ctx.quadraticCurveTo(lerp(110, 20, limp), lerp(-120, -90, limp), lerp(90, 14, limp), -12); ctx.lineTo(4, -12); ctx.closePath(); ctx.fillStyle = '#fca5a5'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}

function seaweed(ctx, x, y, h, t, sway = 1, col = '#16a34a') {
  ctx.save(); ctx.lineCap = 'round';
  for (const [w, c] of [[16, INK], [10, col]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 1; k <= 6; k++) ctx.lineTo(x + Math.sin(t * 1.5 + k * 0.8 + x) * 16 * sway * k / 6, y - (h * k) / 6); ctx.stroke(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: las olas ya se están apagando hasta quedar como espejo; el protagonista se queda parado en su tabla.
    const c1 = cue(1), calm = ease((local + 0.3) / 0.8);
    sky2(ctx, W, 880, '#38bdf8', '#e0f2fe', t, { sun: [820, 560], clouds: 2 });
    sailboat(ctx, 250, 880, 0.9, calm);
    hq.toon(ctx, 560, 868, 320, { ...HERO, t, seed: 1, armL: [1.4, -0.4], armR: [1.4, -0.4], legs: 0.12, eyes: 'wide', mouth: 'o', brows: 1, look: [0, 0.5] });
    water(ctx, W, H, 880, t, { calm });
    // Reflejo del Sol en el agua quieta.
    ctx.save(); ctx.globalAlpha = 0.55 * calm; ctx.fillStyle = '#fef9c3'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(820, 900 + i * 26, 70 - i * 6, 5, 0, 0, TAU); ctx.fill(); } ctx.restore();
    surfboard(ctx, 560, 880 + 4 * (1 - calm) * Math.sin(t * 3), 0.03 * (1 - calm) * Math.sin(t * 2));
    if (local > c1 + 0.2) hq.bubble(ctx, 360, 600, 360, 96, 500, 720, '¿Y LAS OLAS?', { size: 44 });
  },

  europa(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Atlántico: la corriente tibia que sale del Golfo de México ya no llega y Europa se cubre de hielo.
    const c1 = cue(1), lon0 = -40, lat0 = 36, R = 350, cx = 540, cy = 800;
    stars(ctx, W, H, t);
    const ice = ease(local / 1.4), stop = local < c1 ? 1 : 0;
    drawGlobe(ctx, cx, cy, R, { lon0, lat0, extra: (c, RR) => {
      geoBlob(c, 15, 54, 24 * ice, 11 * ice, lon0, lat0, RR, 'rgba(241,245,249,0.92)', 0.15);
      geoBlob(c, -3, 54, 6 * ice, 4 * ice, lon0, lat0, RR, 'rgba(241,245,249,0.92)', 0.1);
      c.save(); c.globalAlpha = stop ? 0.35 : 1; geoPath(c, GULF, lon0, lat0, RR, { color: stop ? '#94a3b8' : '#f97316', lw: 14 }); c.restore();
    } });
    if (stop) {
      const [x, y, v] = project(-45, 44, lon0, lat0, R);
      if (v) { ctx.save(); ctx.translate(cx + x, cy + y); ctx.lineCap = 'round'; for (const [w, col] of [[26, INK], [16, '#ef4444']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, 40); ctx.moveTo(40, -40); ctx.lineTo(-40, 40); ctx.stroke(); } ctx.restore(); }
    } else {
      const [x, y, v] = project(-90, 24, lon0, lat0, R);
      if (v) { hq.glow(ctx, cx + x, cy + y, 90, 'rgba(251,146,60,A)', 0.7); kit.text(ctx, 'GOLFO DE MÉXICO', cx + x + 40, cy + y + 60, { size: 38, fill: '#fed7aa' }); }
    }
    const [ex, ey, ev] = project(15, 54, lon0, lat0, R); if (ev) kit.text(ctx, 'EUROPA', cx + ex, cy + ey - 60, { size: 42, fill: '#ffffff' });
    hq.tag(ctx, 540, 410, stop ? 'EUROPA SE CONGELA' : 'LA CORRIENTE LLEVA CALOR', { size: 48, fill: stop ? '#bae6fd' : '#fdba74' });
  },

  peces(ctx, o) {
    const { W, H, local, t } = o;
    // Bajo el agua quieta: se pone turbia, se acaban las burbujas y los peces suben panza arriba.
    const k = ease((local - 0.2) / 2.2);
    sky(ctx, W, 0, 480, '#93c5fd', '#e0f2fe');
    ctx.fillStyle = hq.vgrad(ctx, 0, 1500, H, [[0, '#a16207'], [1, '#422006']]); ctx.fillRect(0, 1500, W, H - 1500);
    for (let i = 0; i < 7; i++) seaweed(ctx, 60 + i * 160, 1520, 260 + (i % 3) * 80, t, 1 - k, mixc('#16a34a', '#713f12', k));
    water(ctx, W, H, 480, t, { calm: 1, murky: 0.7 * k, dark: 0.2 });
    const F = [[260, 760, '#f97316', 1], [700, 880, '#facc15', -1], [420, 1020, '#38bdf8', 1], [820, 640, '#fb7185', -1]];
    F.forEach(([x, y, col, d], i) => { const sick = clamp(k * 1.3 - i * 0.08); fish(ctx, x + 30 * Math.sin(t + i) * (1 - sick), lerp(y, 570 + i * 30, sick * sick), 1.6, col, { sick, t, seed: i, dir: d }); });
    kit.text(ctx, 'O₂', 880, 1000, { size: 90, fill: mixc('#38bdf8', '#64748b', k) });
    if (k > 0.5) { ctx.save(); ctx.translate(880, 1000); ctx.lineCap = 'round'; ctx.globalAlpha = ease((k - 0.5) / 0.3); for (const [w, col] of [[22, INK], [13, '#ef4444']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(60, 50); ctx.stroke(); } ctx.restore(); }
    hq.tag(ctx, 540, 410, 'SIN OXÍGENO', { size: 56, fill: '#fecaca' });
  },

  playas(ctx, o) {
    const { W, H, local, t } = o;
    // Playa sin olas ni mareas: agua quieta, verdosa, como un charco; el protagonista aburrido en su tabla.
    sky2(ctx, W, 900, '#7dd3fc', '#f0f9ff', t, { sun: [860, 540] });
    palm(ctx, 120, 1000, 1.4, {});
    ctx.fillStyle = hq.vgrad(ctx, 0, 980, H, [[0, '#fde68a'], [1, '#b45309']]); ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.quadraticCurveTo(300, 960, 480, 1030); ctx.lineTo(480, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    hq.toon(ctx, 760, 900, 280, { ...HERO, t, seed: 3, armL: [0.3, 0.2], armR: [0.3, 0.2], eyes: 'bored', mouth: 'flat', look: [-1, 0.3] });
    water(ctx, W, H, 900, t, { calm: 1, murky: 0.35 });
    surfboard(ctx, 760, 906, 0);
    ctx.fillStyle = 'rgba(240,253,244,0.75)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(560 + i * 90, 930 + (i % 2) * 24, 40, 8, 0, 0, TAU); ctx.fill(); }
    hq.tag(ctx, 540, 410, 'COMO UN CHARCO GIGANTE', { size: 46, fill: '#bbf7d0' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hoy: la corriente sigue, pero cada vez más débil (flecha delgada y punteada).
      stars(ctx, W, H, t);
      const lon0 = -45, lat0 = 34, R = 350, thin = ease(local / 1.6);
      drawGlobe(ctx, 540, 800, R, { lon0, lat0, extra: (c, RR) => geoPath(c, GULF, lon0, lat0, RR, { color: '#fb923c', lw: lerp(16, 5, thin), dash: thin > 0.5 ? [14, 12] : null }) });
      hq.tag(ctx, 540, 410, 'YA SE ESTÁ FRENANDO', { size: 50, fill: '#fdba74' });
    } else {
      // Gráfica: fuerza de la corriente en los últimos mil años; cae al final.
      const k = ease((local - c1) / 1.6), x0 = 120, x1 = 960, y0 = 1060, y1 = 560;
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0f172a'], [1, '#1e293b']]); ctx.fillRect(0, 0, W, H);
      hq.roundRectPath(ctx, 70, 500, 940, 620, 30); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
      const f = (u) => (u < 0.82 ? 0.78 + 0.05 * Math.sin(u * 23) + 0.03 * Math.sin(u * 57) : 0.78 - 0.55 * Math.pow((u - 0.82) / 0.18, 1.4));
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [w, col] of [[16, INK], [9, '#fb923c']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 100 * k; i++) { const u = i / 100; ctx.lineTo(lerp(x0, x1, u), lerp(y0, y1, f(u))); } ctx.stroke(); }
      ctx.restore();
      kit.text(ctx, 'AÑO 1000', x0 + 80, y0 + 40, { size: 34, fill: '#cbd5e1' });
      kit.text(ctx, 'HOY', x1 - 30, y0 + 40, { size: 34, fill: '#cbd5e1' });
      if (k > 0.9) { ctx.beginPath(); ctx.arc(x1, lerp(y0, y1, f(1)), 18, 0, TAU); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
      hq.tag(ctx, 540, 410, 'LA MÁS DÉBIL EN MIL AÑOS', { size: 46, fill: '#fecaca' });
    }
  },
};
