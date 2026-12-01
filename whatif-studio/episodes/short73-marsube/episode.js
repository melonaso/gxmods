// Short 73 (prueba sin voz, ritmo rápido): ¿y si el mar subiera 1 metro cada segundo?
// Cada corte cae en el golpe de la música (132 pulsos por minuto) y el agua sube sin parar: el mundo se hunde y el
// protagonista flota en su flotador. A 1 m/s, el tiempo para cubrir algo = su altura sobre el mar en segundos:
//   casa de 3 pisos ~10 m → 10 s · Estatua de la Libertad 93 m → 1 min 33 s · Torre Eiffel (base a ~33 m + 330 m)
//   ≈ 360 m → 6 min · Monterrey ~540 m → 9 min · Guadalajara 1,566 m → 26 min · Ciudad de México 2,240 m → 37 min ·
//   Everest 8,849 m → 2 h 27 min. Final real: si se derritiera todo el hielo del mundo, el mar subiría unos 70 m
//   (USGS / NSIDC): a la Estatua de la Libertad le llegaría al pecho (pedestal 47 m, cabeza ~81 m, antorcha 93 m).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, sunDisc, cloud, palm, HERO } from '../../engine2d/props.js';
import { drawGlobe } from '../../engine2d/earth.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  // Fondo opaco en todo el cuadro (el agua es translúcida: sin esto se verían restos del cuadro anterior).
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, C.H, [[0, '#0e7490'], [1, '#082f49']]); ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save();
  hq.camera(ctx, 1 + 0.06 * Math.min(1, Math.max(0, local) / s.dur), 540, 820);
  SCENES[s.id](ctx, { ...C, t, local, s });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.05, vig: 0.32 });
  return {};
}

// ---------- Ambiente ----------

function sky2(ctx, W, y1, top, bottom, t, { sun = [860, 560], clouds = 2 } = {}) {
  sky(ctx, W, 0, y1, top, bottom);
  if (sun) { hq.glow(ctx, sun[0], sun[1], 280, 'rgba(255,237,160,A)', 0.55); sunDisc(ctx, sun[0], sun[1], 48, t); }
  if (clouds > 0) cloud(ctx, ((160 + t * 22) % 1360) - 140, 610, 95, '#ffffff', 0.95);
  if (clouds > 1) cloud(ctx, ((820 + t * 14) % 1360) - 140, 700, 70, '#f1f5f9', 0.85);
}

/** Agua translúcida desde el nivel y hacia abajo, encima de todo lo ya dibujado (lo de abajo queda «sumergido»). */
function water(ctx, W, H, y, t, { dark = 0 } = {}) {
  const surf = (x) => y + 9 * Math.sin(x * 0.018 + t * 2.6) + 5 * Math.sin(x * 0.047 - t * 3.7);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, H + 50); for (let x = 0; x <= W; x += 18) ctx.lineTo(x, surf(x)); ctx.lineTo(W, H + 50); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y, Math.max(y + 10, H), [[0, `rgba(56,189,248,${0.5 + dark * 0.2})`], [0.3, `rgba(14,116,144,${0.7 + dark * 0.15})`], [1, 'rgba(8,47,73,0.94)']]);
  ctx.fill(); ctx.clip();
  // Rayos de luz que entran al agua.
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x0 = ((i * 230 + t * 40) % (W + 300)) - 150;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 70, y); ctx.lineTo(x0 + 240, H); ctx.lineTo(x0 + 70, H); ctx.closePath();
    ctx.fillStyle = `rgba(186,230,253,${0.06 + 0.03 * Math.sin(t * 2 + i)})`; ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // Burbujas.
  const R = kit.rng(5); ctx.strokeStyle = 'rgba(224,242,254,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 28; i++) { const bx = R() * W, sp = 60 + R() * 90, ph = R() * 2000, by = H - (((t * sp + ph) % (H - y + 40)) + (H - y + 40)) % (H - y + 40); ctx.beginPath(); ctx.arc(bx + 6 * Math.sin(t * 3 + i), by, 4 + R() * 7, 0, TAU); ctx.stroke(); }
  ctx.restore();
  // Espuma y brillo de la superficie.
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let x = 0; x <= W; x += 18) ctx.lineTo(x, surf(x) + 2); ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.globalAlpha = 0.5; ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 9; i++) { const x = ((i * 137 + t * 60) % (W + 80)) - 40; ctx.beginPath(); ctx.ellipse(x, surf(x) + 16, 26, 4, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** El protagonista flotando: cadera a la altura del agua (yS). Se dibuja ANTES del agua; el flotador, DESPUÉS. */
function floater(ctx, x, yS, t, { wow = false, seed = 1, wave = false } = {}) {
  const y = yS + 6 * Math.sin(t * 3 + seed);
  const arm = wave ? [2.7 + 0.35 * Math.sin(t * 12), -0.2] : [1.25, -0.9];
  hq.toon(ctx, x, y + 136, 290, { ...HERO, t, seed, armL: [1.25, -0.9], armR: arm, legs: 0.1, eyes: wow ? 'wide' : 'happy', mouth: wow ? 'o' : 'smile', brows: wow ? 1 : 0, look: [0, -0.4] });
}
function ring(ctx, x, yS, t, seed = 1) {
  const y = yS + 6 * Math.sin(t * 3 + seed) + 6;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 128, 42, 0, 0, TAU); ctx.ellipse(x, y - 8, 76, 18, 0, 0, TAU, true);
  ctx.fillStyle = hq.vgrad(ctx, 0, y - 42, y + 42, [[0, '#f9a8d4'], [0.5, '#ec4899'], [1, '#9d174d']]); ctx.fill('evenodd');
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.clip('evenodd');
  ctx.fillStyle = '#ffffff'; for (const a of [-2.3, -0.9, 0.5, 1.9]) { ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 102, y + Math.sin(a) * 30, 16, 40, a, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - 50, y - 26, 40, 7, -0.1, 0, TAU); ctx.fill();
  ctx.restore();
}

function counter(ctx, val, chip) {
  hq.tag(ctx, 540, 172, chip, { size: 40, fill: '#ffffff' });
  kit.text(ctx, '+' + kit.nf(Math.max(0, Math.round(val))) + ' m', 540, 282, { size: 118, fill: kit.YELLOW, lw: 18 });
}
/** Valor del contador: sale rodando desde el anterior y sigue subiendo 1 m por segundo. */
const roll = (from, to, local) => lerp(from, to, ease(local / 0.35)) + Math.max(0, local);

function haze(ctx, W, y0, y1, color = 'rgba(224,242,254,0.35)') { ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, 'rgba(255,255,255,0)'], [1, color]]); ctx.fillRect(0, y0, W, y1 - y0); }

// ---------- Lugares ----------

function umbrella(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12 + 0.03 * Math.sin(t * 2));
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = '#e5e7eb'; ctx.stroke();
  for (let i = 0; i < 6; i++) { const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI; ctx.beginPath(); ctx.moveTo(0, -260); ctx.arc(0, -230, 170, a0, a1); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffffff' : '#ef4444'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, -230, 170, Math.PI, TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

function beachBall(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const cols = ['#ef4444', '#ffffff', '#3b82f6', '#ffffff', '#facc15', '#ffffff'];
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

function house(ctx, x, base, w, floors, fh, color, roof) {
  const h = floors * fh;
  hq.roundRectPath(ctx, x, base - h, w, h, 6); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(x + w * 0.72, base - h, w * 0.28, h);
  for (let f = 0; f < floors; f++) for (let c = 0; c < 2; c++) {
    const wx = x + w * (0.18 + c * 0.42), wy = base - (f + 1) * fh + fh * 0.22;
    hq.roundRectPath(ctx, wx, wy, w * 0.24, fh * 0.5, 8); ctx.fillStyle = '#bae6fd'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(wx + 6, wy + 6, w * 0.07, fh * 0.2);
    ctx.fillStyle = INK; ctx.fillRect(wx - 6, wy + fh * 0.5, w * 0.24 + 12, 6);
  }
  ctx.beginPath(); ctx.moveTo(x - 14, base - h); ctx.lineTo(x + w / 2, base - h - 70); ctx.lineTo(x + w + 14, base - h); ctx.closePath(); ctx.fillStyle = roof; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}

function cat(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -10); ctx.quadraticCurveTo(70, -20 + 10 * Math.sin(t * 4), 60, -60); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -20, 40, 26, 0, 0, TAU); ctx.fillStyle = '#f97316'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(-34, -52, 22, 0, TAU); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-34 + s * 6, -70); ctx.lineTo(-34 + s * 20, -84); ctx.lineTo(-34 + s * 20, -62); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = INK; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-34 + s * 8, -54, 3.5, 6, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Estatua de la Libertad. footY = parte de arriba del pedestal (47 m sobre el suelo); s = píxeles por metro. */
function liberty(ctx, x, footY, s, t, { pedestal = false } = {}) {
  const M = (m) => footY - (m - 47) * s;   // altura sobre el suelo (m) → y en pantalla
  const G = '#5fa58b', GD = '#3f7f69';
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (pedestal) {
    ctx.beginPath(); ctx.moveTo(x - 13 * s, M(0)); ctx.lineTo(x - 9 * s, M(27)); ctx.lineTo(x - 6 * s, M(47)); ctx.lineTo(x + 6 * s, M(47)); ctx.lineTo(x + 9 * s, M(27)); ctx.lineTo(x + 13 * s, M(0)); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, M(47), M(0), [[0, '#e7dcc2'], [1, '#b8a77f']]); ctx.fill(); ctx.lineWidth = Math.max(3, s * 0.5); ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x - 6 * s, M(40), 12 * s, 2 * s);
  }
  const lw = Math.max(3, s * 0.35);
  // Túnica (de los pies a los hombros).
  ctx.beginPath(); ctx.moveTo(x - 4.2 * s, M(47)); ctx.quadraticCurveTo(x - 3.6 * s, M(60), x - 3.2 * s, M(72)); ctx.lineTo(x + 3.2 * s, M(72)); ctx.quadraticCurveTo(x + 3.8 * s, M(60), x + 4.4 * s, M(47)); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, M(72), M(47), [[0, G], [1, GD]]); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,60,45,0.45)'; ctx.lineWidth = lw * 0.6; for (const dx of [-1.6, 0.2, 1.8]) { ctx.beginPath(); ctx.moveTo(x + dx * s, M(70)); ctx.quadraticCurveTo(x + (dx + 0.4) * s, M(58), x + (dx - 0.2) * s, M(48)); ctx.stroke(); }
  // Tabla (brazo izquierdo).
  ctx.save(); ctx.translate(x - 2.6 * s, M(64)); ctx.rotate(0.25); hq.roundRectPath(ctx, -1.4 * s, -3.6 * s, 2.8 * s, 7 * s, 0.4 * s); ctx.fillStyle = '#6fb59a'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  // Brazo derecho levantado con la antorcha.
  ctx.beginPath(); ctx.moveTo(x + 2.2 * s, M(71.5)); ctx.quadraticCurveTo(x + 3.6 * s, M(80), x + 3.4 * s, M(88.5)); ctx.lineWidth = 2.4 * s + 2 * lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.4 * s; ctx.strokeStyle = G; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 3.4 * s, M(88.6), 1.3 * s, 0, TAU); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2.4 * s, M(89.6)); ctx.lineTo(x + 4.4 * s, M(89.6)); ctx.lineTo(x + 4.9 * s, M(91.2)); ctx.lineTo(x + 1.9 * s, M(91.2)); ctx.closePath(); ctx.fillStyle = '#d4a017'; ctx.fill(); ctx.stroke();
  hq.glow(ctx, x + 3.4 * s, M(92.2), 6 * s, 'rgba(253,224,71,A)', 0.6);
  const fl = 1 + 0.08 * Math.sin(t * 14);
  ctx.beginPath(); ctx.moveTo(x + 2.2 * s, M(91.2)); ctx.quadraticCurveTo(x + 2.6 * s, M(92.5 * fl > 93.5 ? 93.5 : 92.5), x + 3.4 * s, M(91.2 + 2.6 * fl)); ctx.quadraticCurveTo(x + 4.2 * s, M(92.5), x + 4.6 * s, M(91.2)); ctx.closePath();
  ctx.fillStyle = '#fbbf24'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  // Cabeza y corona.
  const hx = x + 0.2 * s, hy = M(77.6), r = 2.7 * s;
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.33; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a - 0.08) * r * 0.9, hy - r * 0.35 + Math.sin(a - 0.08) * r * 0.9); ctx.lineTo(hx + Math.cos(a) * r * 2.1, hy - r * 0.35 + Math.sin(a) * r * 2.1); ctx.lineTo(hx + Math.cos(a + 0.08) * r * 0.9, hy - r * 0.35 + Math.sin(a + 0.08) * r * 0.9); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(hx, hy, r, r * 1.12, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, hy - r, hy + r, [[0, '#7cc4a8'], [1, G]]); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = GD; ctx.fillRect(hx - r * 1.02, hy - r * 0.55, r * 2.04, r * 0.32);
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + sx * r * 0.38, hy + r * 0.05, r * 0.12, r * 0.07, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Torre Eiffel: punta en (x, tipY), s = píxeles por metro (330 m de alto). */
function eiffel(ctx, x, tipY, s) {
  const Y = (m) => tipY + (330 - m) * s, half = (m) => (m > 276 ? 4 + (300 - Math.min(m, 300)) * 0.12 : m > 116 ? 7 + (276 - m) * 0.1 : m > 57 ? 23 + (116 - m) * 0.42 : 48 + (57 - m) * 1.05) * s;
  ctx.save(); ctx.lineJoin = 'round';
  const col = '#9a6b4b', dark = '#6b4630';
  // Silueta.
  ctx.beginPath(); ctx.moveTo(x, Y(330)); for (let m = 300; m >= 0; m -= 6) ctx.lineTo(x + half(m), Y(m)); ctx.lineTo(x - half(0), Y(0)); for (let m = 0; m <= 300; m += 6) ctx.lineTo(x - half(m), Y(m)); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(4, s * 1.4); ctx.strokeStyle = INK; ctx.stroke();
  // Celosía (cruces) y plataformas.
  ctx.save(); ctx.clip(); ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2, s * 0.6);
  for (let m = 0; m < 300; m += 12) { ctx.beginPath(); ctx.moveTo(x - half(m), Y(m)); ctx.lineTo(x + half(m + 12), Y(m + 12)); ctx.moveTo(x + half(m), Y(m)); ctx.lineTo(x - half(m + 12), Y(m + 12)); ctx.stroke(); }
  ctx.restore();
  for (const m of [57, 116, 276]) { const w = half(m) + 6 * s; hq.roundRectPath(ctx, x - w, Y(m) - 3 * s, w * 2, 6 * s, 2 * s); ctx.fillStyle = dark; ctx.fill(); ctx.lineWidth = Math.max(3, s); ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.lineWidth = Math.max(3, s * 1.2); ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, Y(330)); ctx.lineTo(x, Y(345)); ctx.stroke();
  ctx.restore();
}

/** Cerro de la Silla (Monterrey) de base y a 1,800 m de altura sobre el mar en y(1800). */
function silla(ctx, W, Y) {
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, Y(500)); ctx.lineTo(80, Y(1100)); ctx.lineTo(260, Y(1750)); ctx.lineTo(330, Y(1700)); ctx.quadraticCurveTo(470, Y(1300), 610, Y(1600)); ctx.lineTo(700, Y(1800)); ctx.lineTo(780, Y(1720)); ctx.lineTo(960, Y(1150)); ctx.lineTo(W + 40, Y(600)); ctx.lineTo(W + 40, Y(0)); ctx.lineTo(-40, Y(0)); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, Y(1800), Y(300), [[0, '#9ca3af'], [0.5, '#6b7f5e'], [1, '#3f5a3a']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(260, Y(1750)); ctx.lineTo(200, Y(1300)); ctx.moveTo(700, Y(1800)); ctx.lineTo(760, Y(1350)); ctx.stroke();
  ctx.restore();
}

function skyline(ctx, x0, base, n, seed, hs = 1) {
  const R = kit.rng(seed);
  for (let i = 0; i < n; i++) {
    const w = 70 + R() * 60, h = (120 + R() * 260) * hs, x = x0 + i * 95;
    hq.roundRectPath(ctx, x, base - h, w, h, 4); ctx.fillStyle = ['#94a3b8', '#cbd5e1', '#64748b', '#a5b4fc'][i % 4]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = 'rgba(254,240,138,0.8)'; for (let f = 14; f < h - 10; f += 30) for (let c = 10; c < w - 14; c += 22) ctx.fillRect(x + c, base - h + f, 10, 12);
  }
}

/** Torres de la catedral de Guadalajara: base de las torres en y = base, s = escala. */
function catedral(ctx, x, base, s) {
  ctx.save(); ctx.lineJoin = 'round';
  hq.roundRectPath(ctx, x - 230 * s, base - 120 * s, 460 * s, 260 * s, 10 * s); ctx.fillStyle = '#efe2c4'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (const sx of [-1, 1]) {
    const tx = x + sx * 165 * s;
    hq.roundRectPath(ctx, tx - 55 * s, base - 300 * s, 110 * s, 300 * s, 6 * s); ctx.fillStyle = '#f5ead2'; ctx.fill(); ctx.stroke();
    for (const f of [0, 1]) { const wy = base - (250 - f * 120) * s; ctx.beginPath(); ctx.moveTo(tx - 20 * s, wy + 60 * s); ctx.lineTo(tx - 20 * s, wy + 10 * s); ctx.arc(tx, wy + 10 * s, 20 * s, Math.PI, 0); ctx.lineTo(tx + 20 * s, wy + 60 * s); ctx.closePath(); ctx.fillStyle = '#475569'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
    // Aguja amarilla de azulejo.
    ctx.beginPath(); ctx.moveTo(tx - 62 * s, base - 300 * s); ctx.lineTo(tx, base - 560 * s); ctx.lineTo(tx + 62 * s, base - 300 * s); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, base - 560 * s, base - 300 * s, [[0, '#fde047'], [1, '#ca8a04']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(30,64,175,0.55)'; ctx.lineWidth = 5; for (let k = 1; k < 6; k++) { const yy = base - (300 + k * 45) * s; ctx.beginPath(); ctx.moveTo(tx - 70 * s, yy); ctx.lineTo(tx + 70 * s, yy + 10 * s); ctx.stroke(); } ctx.restore();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tx, base - 560 * s); ctx.lineTo(tx, base - 610 * s); ctx.moveTo(tx - 14 * s, base - 592 * s); ctx.lineTo(tx + 14 * s, base - 592 * s); ctx.stroke();
  }
  ctx.restore();
}

/** Ángel de la Independencia: los pies del ángel en (x, y), s = escala. */
function angel(ctx, x, y, s, t) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // Columna.
  hq.roundRectPath(ctx, x - 46 * s, y + 40 * s, 92 * s, 1400 * s, 6 * s); ctx.fillStyle = hq.vgrad(ctx, 0, y, y + 900 * s, [[0, '#f8fafc'], [1, '#cbd5e1']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  hq.roundRectPath(ctx, x - 70 * s, y + 10 * s, 140 * s, 40 * s, 8 * s); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(100,116,139,0.6)'; ctx.lineWidth = 4; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x - 46 * s, y + (140 + k * 140) * s); ctx.lineTo(x + 46 * s, y + (140 + k * 140) * s); ctx.stroke(); }
  hq.glow(ctx, x, y - 120 * s, 260 * s, 'rgba(253,224,71,A)', 0.45);
  const GOLD = hq.vgrad(ctx, 0, y - 260 * s, y, [[0, '#fde68a'], [0.5, '#f5b301'], [1, '#b45309']]);
  // Alas.
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * 10 * s, y - 170 * s); ctx.quadraticCurveTo(x + sx * 120 * s, y - 260 * s, x + sx * 150 * s, y - 330 * s); ctx.quadraticCurveTo(x + sx * 110 * s, y - 210 * s, x + sx * 60 * s, y - 120 * s); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  // Cuerpo (túnica) y cabeza.
  ctx.beginPath(); ctx.moveTo(x - 30 * s, y); ctx.quadraticCurveTo(x - 36 * s, y - 110 * s, x - 18 * s, y - 190 * s); ctx.lineTo(x + 20 * s, y - 190 * s); ctx.quadraticCurveTo(x + 34 * s, y - 110 * s, x + 26 * s, y); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 215 * s, 26 * s, 0, TAU); ctx.fillStyle = GOLD; ctx.fill(); ctx.stroke();
  // Brazo arriba con la corona de laurel.
  ctx.lineWidth = 16 * s + 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x + 14 * s, y - 180 * s); ctx.lineTo(x + 40 * s, y - 300 * s); ctx.stroke(); ctx.lineWidth = 16 * s; ctx.strokeStyle = '#f5b301'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 44 * s, y - 330 * s, 28 * s, 0, TAU); ctx.lineWidth = 12 * s + 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 12 * s; ctx.strokeStyle = '#84cc16'; ctx.stroke();
  ctx.restore();
}

function everest(ctx, W, Y) {
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, Y(8300)); ctx.lineTo(180, Y(8650)); ctx.lineTo(430, Y(8815)); ctx.lineTo(540, Y(8849)); ctx.lineTo(660, Y(8800)); ctx.lineTo(900, Y(8620)); ctx.lineTo(W + 40, Y(8350)); ctx.lineTo(W + 40, Y(0)); ctx.lineTo(-40, Y(0)); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, Y(8849), Y(6500), [[0, '#94a3b8'], [1, '#475569']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(120, Y(8610)); ctx.lineTo(430, Y(8815)); ctx.lineTo(540, Y(8849)); ctx.lineTo(660, Y(8800)); ctx.lineTo(960, Y(8590)); ctx.lineTo(800, Y(8640)); ctx.lineTo(700, Y(8600)); ctx.lineTo(600, Y(8700)); ctx.lineTo(480, Y(8620)); ctx.lineTo(330, Y(8680)); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(148,163,184,0.45)'; ctx.beginPath(); ctx.moveTo(540, Y(8849)); ctx.lineTo(660, Y(8800)); ctx.lineTo(960, Y(8590)); ctx.lineTo(700, Y(8600)); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Banderitas de oración en la cumbre.
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(540, Y(8849)); ctx.lineTo(540, Y(8849) - 70); ctx.stroke();
  const cols = ['#3b82f6', '#ffffff', '#ef4444', '#22c55e', '#facc15'];
  for (let i = 0; i < 5; i++) { const px = 540 + 20 + i * 26, py = Y(8849) - 66 + i * 12; ctx.fillStyle = cols[i]; ctx.fillRect(px, py, 20, 16); ctx.strokeRect(px, py, 20, 16); }
  ctx.restore();
}

// ---------- Escenas ----------

const SCENES = {
  hook(ctx, o) {
    const { W, H, t, local } = o;
    // Playa: el agua ya está entrando desde el cuadro 1 y sube rápido. El protagonista se para y luego flota.
    const lv = 1060 - 92 * local;
    sky2(ctx, W, 1000, '#38bdf8', '#e0f2fe', t);
    ctx.fillStyle = hq.vgrad(ctx, 0, 940, 1000, [[0, '#0ea5e9'], [1, '#0284c7']]); ctx.fillRect(0, 940, W, 70);
    ctx.fillStyle = hq.vgrad(ctx, 0, 990, H, [[0, '#fde68a'], [1, '#d97706']]);
    ctx.beginPath(); ctx.moveTo(0, 1010); ctx.quadraticCurveTo(540, 980, W, 1010); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    palm(ctx, 930, 1060, 1.5, {});
    umbrella(ctx, 230, 1090, t);
    const feet = Math.min(1080, lv + 136);
    hq.toon(ctx, 580, feet, 290, { ...HERO, t, seed: 1, armL: [1.25, -0.9], armR: [1.25, -0.9], legs: 0.1, eyes: 'wide', mouth: 'o', brows: 1, look: [-1, 0.3] });
    water(ctx, W, H, lv, t);
    beachBall(ctx, 360 + 30 * Math.sin(t * 1.3), lv - 26 + 6 * Math.sin(t * 3), 40, t * 0.8);
    ring(ctx, 580, feet - 136, t);
    // Salpicaduras donde el agua le pega.
    ctx.fillStyle = 'rgba(240,249,255,0.9)'; for (let i = 0; i < 10; i++) { const u = ((t * 1.6 + i / 10) % 1 + 1) % 1, a = -Math.PI / 2 + (i - 4.5) * 0.22; ctx.beginPath(); ctx.arc(580 + Math.cos(a) * 160 * u, lv + Math.sin(a) * 120 * u + 90 * u * u, 9 * (1 - u), 0, TAU); ctx.fill(); }
  },

  casas(ctx, o) {
    const { W, H, t, local } = o;
    const sink = 32 * local, lv = 860, base = 1175 + sink, fh = 105;
    sky2(ctx, W, 900, '#38bdf8', '#e0f2fe', t, { sun: [880, 520] });
    haze(ctx, W, 700, 900);
    const cols = [['#f472b6', '#b91c1c'], ['#fde047', '#c2410c'], ['#2dd4bf', '#1d4ed8'], ['#fb923c', '#7c2d12']];
    for (let i = 0; i < 4; i++) house(ctx, -30 + i * 280, base + (i % 2) * 30, 240, 4, fh, cols[i][0], cols[i][1]);
    cat(ctx, 660, base + 30 - 4 * fh - 46, t);
    floater(ctx, 300, lv, t, { wow: true, wave: true });
    water(ctx, W, H, lv, t);
    ring(ctx, 300, lv, t);
    counter(ctx, roll(0, 10, local), '⏱ 10 SEGUNDOS');
    hq.tag(ctx, 540, 410, '3 PISOS BAJO EL AGUA', { size: 46, fill: '#bae6fd' });
  },

  estatua(ctx, o) {
    const { W, H, t, local } = o;
    // Solo asoma la antorcha; la cabeza y la corona se ven bajo el agua.
    const s = 28, sink = 26 * local, headY = 1060 + sink, footY = headY + (77.6 - 47) * s, lv = 800;
    sky2(ctx, W, 860, '#60a5fa', '#e0f2fe', t, { sun: [200, 560] });
    haze(ctx, W, 640, 860);
    liberty(ctx, 470, footY, s, t);
    floater(ctx, 800, lv, t, { wow: false, wave: true });
    water(ctx, W, H, lv, t);
    ring(ctx, 800, lv, t);
    counter(ctx, roll(10, 93, local), '⏱ 1 MIN 33 S');
    hq.tag(ctx, 540, 410, 'ESTATUA DE LA LIBERTAD', { size: 44, fill: '#bbf7d0' });
  },

  eiffel(ctx, o) {
    const { W, H, t, local } = o;
    const s = 3.6, lv = 980, wl = 200 + 40 * local, tipY = lv - (330 - wl) * s;
    sky2(ctx, W, 960, '#93c5fd', '#fef3c7', t, { sun: [860, 600] });
    haze(ctx, W, 720, 960, 'rgba(254,243,199,0.5)');
    eiffel(ctx, 460, tipY, s);
    floater(ctx, 830, lv, t, { wow: true });
    water(ctx, W, H, lv, t);
    ring(ctx, 830, lv, t);
    counter(ctx, roll(93, 360, local), '⏱ 6 MINUTOS');
    hq.tag(ctx, 540, 410, 'TORRE EIFFEL', { size: 50, fill: '#fde68a' });
  },

  monterrey(ctx, o) {
    const { W, H, t, local } = o;
    const lv = 940, k = 0.52, wl = 900 + 40 * local, Y = (m) => lv - (m - wl) * k;
    sky2(ctx, W, 1000, '#7dd3fc', '#fef9c3', t, { sun: [900, 520], clouds: 1 });
    silla(ctx, W, Y);
    skyline(ctx, 20, Y(540), 11, 4, 0.42);
    floater(ctx, 760, lv, t, { wow: false, wave: true, seed: 3 });
    water(ctx, W, H, lv, t);
    ring(ctx, 760, lv, t, 3);
    counter(ctx, roll(360, 900, local), '⏱ 15 MINUTOS');
    hq.tag(ctx, 540, 410, 'MONTERREY', { size: 52, fill: '#e2e8f0' });
  },

  guadalajara(ctx, o) {
    const { W, H, t, local } = o;
    const lv = 900, base = lv + 70 + 40 * local;
    sky2(ctx, W, 960, '#38bdf8', '#e0f2fe', t, { sun: [880, 540] });
    haze(ctx, W, 720, 960);
    catedral(ctx, 470, base, 1.0);
    floater(ctx, 860, lv, t, { wow: true, seed: 4 });
    water(ctx, W, H, lv, t);
    ring(ctx, 860, lv, t, 4);
    counter(ctx, roll(900, 1566, local), '⏱ 26 MINUTOS');
    hq.tag(ctx, 540, 410, 'GUADALAJARA', { size: 52, fill: '#fde047' });
  },

  cdmx(ctx, o) {
    const { W, H, t, local } = o;
    const lv = 900, feetY = lv - 20 + 36 * local;
    sky2(ctx, W, 960, '#0ea5e9', '#fde68a', t, { sun: [210, 600] });
    haze(ctx, W, 700, 960, 'rgba(253,230,138,0.45)');
    skyline(ctx, -20, 1500, 12, 9);
    angel(ctx, 560, feetY, 0.9, t);
    floater(ctx, 840, lv, t, { wow: true, wave: true, seed: 5 });
    water(ctx, W, H, lv, t);
    ring(ctx, 840, lv, t, 5);
    counter(ctx, roll(1566, 2240, local), '⏱ 37 MINUTOS');
    hq.tag(ctx, 540, 410, 'CIUDAD DE MÉXICO', { size: 48, fill: '#fde68a' });
  },

  everest(ctx, o) {
    const { W, H, t, local, s } = o;
    if (local < s.dur * 0.62) {
      // La cumbre del Everest, ya casi tapada; el protagonista flota a su lado.
      const lv = 980, wl = 8700 + 60 * local, Y = (m) => lv - (m - wl) * 2.4;
      sky2(ctx, W, 1040, '#1e3a8a', '#93c5fd', t, { sun: [880, 520], clouds: 1 });
      everest(ctx, W, Y);
      floater(ctx, 780, lv, t, { wow: true, seed: 6 });
      water(ctx, W, H, lv, t, { dark: 0.4 });
      ring(ctx, 780, lv, t, 6);
      counter(ctx, roll(2240, 8849, local), '⏱ 2 H 27 MIN');
      hq.tag(ctx, 540, 410, 'EVEREST', { size: 56, fill: '#ffffff' });
    } else {
      // Toda la Tierra, océano.
      const u = (local - s.dur * 0.62) / (s.dur * 0.38);
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 80; i++) { const R = kit.rng(i + 3); ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * R()})`; ctx.beginPath(); ctx.arc(R() * W, R() * H, 1.5 + R() * 2, 0, TAU); ctx.fill(); }
      drawGlobe(ctx, 540, 760, lerp(250, 320, ease(u)), { lon0: -100 + t * 20, lat0: 15, northCap: false, polyColor: () => null });
      counter(ctx, 8849 + local, '⏱ 2 H 27 MIN');
      hq.tag(ctx, 540, 410, 'PLANETA OCÉANO', { size: 52, fill: '#7dd3fc' });
    }
  },

  rewind(ctx, o) {
    const { W, H, t, local, s } = o;
    // Rebobinado: los lugares pasan al revés, rapidísimo, y el contador baja.
    const order = ['everest', 'cdmx', 'guadalajara', 'monterrey', 'eiffel', 'estatua', 'casas'];
    const seg = (s.dur - 0.15) / order.length, i = Math.min(order.length - 1, Math.floor(local / seg));
    SCENES[order[i]](ctx, { ...o, local: Math.max(0, seg - (local - i * seg)) + 0.4 });
    ctx.save(); ctx.fillStyle = 'rgba(15,23,42,0.28)'; ctx.fillRect(0, 0, W, H);
    const R = kit.rng(Math.floor(local * 20)); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 6; k++) ctx.fillRect(0, R() * H, W, 4 + R() * 10);
    ctx.restore();
    // Ícono de rebobinar.
    ctx.save(); ctx.translate(900, 520); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const dx of [0, 52]) { ctx.beginPath(); ctx.moveTo(dx - 30, 0); ctx.lineTo(dx + 22, -34); ctx.lineTo(dx + 22, 34); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  },

  final(ctx, o) {
    const { W, H, t, local } = o;
    // La Estatua completa: con TODO el hielo derretido, el agua le llega al pecho (+70 m).
    const s = 9, ground = 1250, footY = ground - 47 * s, rise = ease(local / 1.3), wlv = lerp(0, 70, rise), lv = ground - wlv * s;
    sky2(ctx, W, 1110, '#38bdf8', '#e0f2fe', t, { sun: [860, 520] });
    haze(ctx, W, 860, 1110);
    skyline(ctx, 700, 1080, 4, 12);
    ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, ground, W, H - ground);
    liberty(ctx, 330, footY, s, t, { pedestal: true });
    floater(ctx, 830, lv, t, { wow: false, wave: true, seed: 7 });
    water(ctx, W, H, lv, t);
    ring(ctx, 830, lv, t, 7);
    const ly = ground - 70 * s;
    if (rise > 0.95) {
      ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(40, ly); ctx.lineTo(W - 40, ly); ctx.stroke(); ctx.restore();
      kit.text(ctx, '+70 M', 590, ly - 44, { size: 60, fill: '#fde047' });
    }
    counter(ctx, wlv, 'TODO EL HIELO DERRETIDO');
  },
};
