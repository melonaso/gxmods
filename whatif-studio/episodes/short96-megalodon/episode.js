// Short 96 (loop cerrado, con voz): ¿y si volviera el megalodón? El final («Así que si el megalodón volviera…») se lee de
// corrido con la primera frase («…verías una aleta más alta que tú junto a tu lancha, en Baja California»).
// Datos: largo ≈ 16 m (Cooper et al. 2022; otras estimaciones dan 14–20 m); un tráiler con caja mide 16–20 m. Mordida:
// tiburón blanco ≈ 18,000 N; megalodón hasta ≈ 182,000 N → 182,000 / 18,000 ≈ 10. Nado de crucero ≈ 1.4 m/s
// × 3.6 = ≈ 5 km/h. Una ballena de 8 m le daba energía para ≈ 2 meses (mismo estudio). Se extinguió hace ≈ 3.6 millones de
// años; sus dientes (hasta ≈ 18 cm, como una mano) aparecen en las costas de México.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const fr = (x) => x - Math.floor(x);
const HEROC = { ...HERO, shirt: '#f43f5e' };

// Tiburón de lado (mira a la derecha con dir = 1). L = largo en px. mouth 0..1 abre la boca. fin = alto extra de la aleta.
function shark(ctx, x, y, L, t, { dir = 1, mouth = 0, fin = 0.17, back = '#475569', belly = '#f1f5f9', swim = 1, scar = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const lw = Math.max(3, L * 0.006), sw = Math.sin(t * 3.2) * 0.14 * swim;
  // Cola (gira sobre su base).
  ctx.save(); ctx.translate(-0.38 * L, 0); ctx.rotate(sw);
  ctx.beginPath(); ctx.moveTo(0.02 * L, -0.03 * L); ctx.quadraticCurveTo(-0.08 * L, -0.1 * L, -0.17 * L, -0.24 * L); ctx.quadraticCurveTo(-0.1 * L, -0.06 * L, -0.07 * L, 0); ctx.quadraticCurveTo(-0.1 * L, 0.06 * L, -0.15 * L, 0.16 * L); ctx.quadraticCurveTo(-0.06 * L, 0.07 * L, 0.02 * L, 0.03 * L); ctx.closePath();
  ctx.fillStyle = back; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  // Aletas de abajo y la segunda dorsal (detrás del cuerpo).
  const tri = (pts, c) => { ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a * L, b * L) : ctx.moveTo(a * L, b * L))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); };
  tri([[-0.22, 0.05], [-0.27, 0.11], [-0.3, 0.04]], back); tri([[-0.24, -0.05], [-0.28, -0.1], [-0.31, -0.035]], back);
  // Cuerpo.
  const body = () => { ctx.beginPath(); ctx.moveTo(0.5 * L, 0.01 * L); ctx.bezierCurveTo(0.45 * L, -0.1 * L, 0.2 * L, -0.12 * L, -0.05 * L, -0.11 * L); ctx.bezierCurveTo(-0.25 * L, -0.09 * L, -0.34 * L, -0.04 * L, -0.4 * L, -0.025 * L); ctx.lineTo(-0.4 * L, 0.025 * L); ctx.bezierCurveTo(-0.3 * L, 0.06 * L, -0.15 * L, 0.11 * L, 0.1 * L, 0.11 * L); ctx.bezierCurveTo(0.32 * L, 0.11 * L, 0.46 * L, 0.08 * L, 0.5 * L, 0.01 * L); ctx.closePath(); };
  body(); ctx.fillStyle = back; ctx.fill();
  ctx.save(); body(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(0.52 * L, 0.03 * L); ctx.bezierCurveTo(0.3 * L, 0.0, 0.0, 0.02 * L, -0.42 * L, 0.0); ctx.lineTo(-0.42 * L, 0.2 * L); ctx.lineTo(0.52 * L, 0.2 * L); ctx.closePath(); ctx.fillStyle = belly; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.ellipse(0.1 * L, -0.08 * L, 0.3 * L, 0.02 * L, -0.02, 0, TAU); ctx.fill();
  if (scar) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = lw; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.05 * L + i * 0.03 * L, -0.08 * L); ctx.lineTo(-0.02 * L + i * 0.03 * L, -0.03 * L); ctx.stroke(); } }
  ctx.restore();
  body(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  // Aleta dorsal (fin = alto sobre el lomo, en fracción del largo) y pectoral.
  tri([[0.09, -0.105], [-0.03, -0.105 - fin], [-0.12, -0.1]], back);
  tri([[0.17, 0.07], [0.03, 0.22], [0.07, 0.08]], hq.shade(back, -0.1));
  // Agallas, ojo.
  ctx.strokeStyle = 'rgba(15,23,42,0.6)'; ctx.lineWidth = lw * 0.8; for (let i = 0; i < 5; i++) { const gx = 0.29 * L - i * 0.022 * L; ctx.beginPath(); ctx.moveTo(gx, -0.04 * L); ctx.quadraticCurveTo(gx - 0.01 * L, 0.0, gx, 0.05 * L); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0.39 * L, -0.035 * L, 0.011 * L, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(0.387 * L, -0.038 * L, 0.004 * L, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  // Boca: línea cerrada o mandíbula abierta con dientes.
  const m = clamp(mouth);
  if (m > 0.02) {
    ctx.beginPath(); ctx.moveTo(0.47 * L, 0.035 * L); ctx.lineTo(0.27 * L, 0.06 * L); ctx.lineTo(0.42 * L, 0.06 * L + 0.11 * L * m); ctx.closePath(); ctx.fillStyle = '#7f1d1d'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) { const f = i / 6, ax = lerp(0.45, 0.29, f) * L, ay = lerp(0.038, 0.058, f) * L; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 0.012 * L, ay); ctx.lineTo(ax - 0.006 * L, ay + 0.022 * L); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const f = i / 5, bx = lerp(0.41, 0.31, f) * L, by = lerp(0.06 + 0.11 * m, 0.07, f) * L; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 0.012 * L, by); ctx.lineTo(bx - 0.006 * L, by - 0.02 * L); ctx.closePath(); ctx.fill(); }
  } else { ctx.beginPath(); ctx.moveTo(0.46 * L, 0.04 * L); ctx.quadraticCurveTo(0.38 * L, 0.07 * L, 0.29 * L, 0.06 * L); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}

function whale(ctx, x, y, L, t, { dir = 1, color = '#64748b' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = 'round'; const lw = Math.max(3, L * 0.008);
  ctx.save(); ctx.translate(-0.42 * L, 0); ctx.rotate(Math.sin(t * 2.4) * 0.2);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.1 * L, -0.02 * L, -0.16 * L, -0.12 * L); ctx.quadraticCurveTo(-0.12 * L, 0, -0.16 * L, 0.12 * L); ctx.quadraticCurveTo(-0.1 * L, 0.02 * L, 0, 0); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(0.5 * L, 0); ctx.bezierCurveTo(0.48 * L, -0.15 * L, 0.1 * L, -0.17 * L, -0.42 * L, -0.02 * L); ctx.lineTo(-0.42 * L, 0.02 * L); ctx.bezierCurveTo(0.1 * L, 0.16 * L, 0.46 * L, 0.14 * L, 0.5 * L, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -0.16 * L, 0.15 * L, [[0, color], [1, '#cbd5e1']]); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0.42 * L - i * 0.04 * L, 0.06 * L); ctx.lineTo(0.3 * L - i * 0.04 * L, 0.11 * L); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0.36 * L, -0.02 * L, 0.012 * L, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.18 * L, 0.08 * L); ctx.quadraticCurveTo(0.08 * L, 0.24 * L, 0.0, 0.25 * L); ctx.quadraticCurveTo(0.06 * L, 0.14 * L, 0.1 * L, 0.08 * L); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function panga(ctx, x, y, w, t) {
  ctx.save(); ctx.translate(x, y + 6 * Math.sin(t * 2)); ctx.rotate(0.03 * Math.sin(t * 1.7)); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-w / 2, -w * 0.16); ctx.lineTo(w / 2 + w * 0.08, -w * 0.2); ctx.quadraticCurveTo(w * 0.46, w * 0.02, w * 0.3, w * 0.04); ctx.lineTo(-w * 0.44, w * 0.04); ctx.closePath();
  ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-w * 0.46, -w * 0.08, w * 0.9, w * 0.04);
  hq.roundRectPath(ctx, -w * 0.6, -w * 0.24, w * 0.12, w * 0.2, 8); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke();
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

function tooth(ctx, x, y, s, a = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-90, 40); ctx.quadraticCurveTo(-60, 70, 0, 66); ctx.quadraticCurveTo(60, 70, 90, 40); ctx.quadraticCurveTo(70, 90, 0, 96); ctx.quadraticCurveTo(-70, 90, -90, 40); ctx.closePath(); ctx.fillStyle = '#78350f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90, 40);
  for (let i = 0; i <= 14; i++) { const f = i / 14; ctx.lineTo(lerp(-90, -4, f) + (i % 2 ? 4 : -2), lerp(40, -150, f * f * 0.3 + f * 0.7)); }
  for (let i = 14; i >= 0; i--) { const f = i / 14; ctx.lineTo(lerp(90, 4, f) + (i % 2 ? -4 : 2), lerp(40, -150, f * f * 0.3 + f * 0.7)); }
  ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, -150, 50, [[0, '#94a3b8'], [0.6, '#475569'], [1, '#334155']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-24, -30, 12, 60, 0.15, 0, TAU); ctx.fill();
  ctx.restore();
}

function hand(ctx, x, y, s, skin = '#e8b48a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = skin;
  for (const [fx, fl, w] of [[-52, 120, 34], [-16, 150, 36], [20, 140, 36], [55, 112, 32]]) { hq.roundRectPath(ctx, fx - w / 2, -60 - fl, w, fl + 30, w / 2); ctx.fill(); ctx.stroke(); }
  ctx.save(); ctx.translate(-80, 0); ctx.rotate(-0.7); hq.roundRectPath(ctx, -18, -100, 36, 110, 18); ctx.fill(); ctx.stroke(); ctx.restore();
  hq.roundRectPath(ctx, -80, -80, 160, 170, 50); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(120,53,15,0.12)'; ctx.beginPath(); ctx.ellipse(20, 10, 60, 70, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

function underwater(ctx, W, H, y0, t, { top = '#0ea5e9', bottom = '#0c4a6e' } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, top], [1, bottom]]); ctx.fillRect(-60, y0, W + 120, H - y0 + 60);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) { const x = 80 + i * 160 + 40 * Math.sin(t * 0.5 + i); ctx.fillStyle = 'rgba(186,230,253,0.07)'; ctx.beginPath(); ctx.moveTo(x - 30, y0); ctx.lineTo(x + 30, y0); ctx.lineTo(x + 140, H); ctx.lineTo(x - 10, H); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function bubbles(ctx, x, y, t, n = 10, seed = 3) {
  const R = kit.rng(seed); ctx.save(); ctx.strokeStyle = 'rgba(224,242,254,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) { const k = fr(t * (0.3 + R() * 0.3) + R()), bx = x + (R() - 0.5) * 120 + 10 * Math.sin(t * 3 + i), by = y - 400 * k; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(bx, by, 6 + R() * 10, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

// Imagen del gancho (y del final): la aleta gigante pasa junto a la lancha; abajo se ve el cuerpo. u = tiempo propio.
function hookView(ctx, o, u) {
  const { W, H } = o, WL = 1010;
  skyGrad(ctx, W, -80, WL, [[0, '#38bdf8'], [0.7, '#bae6fd'], [1, '#fef3c7']]);
  kit.sun(ctx, 870, 470, 60, { t: u });
  cloud(ctx, 240 + 10 * u, 560, 0.75);
  ridge(ctx, W, H, WL - 20, 170, { seed: 13, top: '#e7c9a0', bottom: '#c2884d', lw: 3, rough: 0.8 });
  for (const [x, h] of [[90, 120], [180, 80], [930, 110], [1010, 70]]) cardon(ctx, x, WL - 30 + (x % 3) * 4, h);
  ctx.fillStyle = '#fde68a'; ctx.fillRect(-60, WL - 34, W + 120, 34);
  // Mar: abajo se ve el tiburón (tinte de agua encima); su aleta sale del agua.
  underwater(ctx, W, H, WL, u, { top: '#22d3ee', bottom: '#075985' });
  const sx = 640 - 26 * u;
  shark(ctx, sx, WL + 360, 1500, u, { dir: -1, fin: 0.33, back: '#64748b', swim: 0.6 });
  ctx.fillStyle = hq.vgrad(ctx, 0, WL, H, [[0, 'rgba(14,116,144,0.35)'], [1, 'rgba(8,47,73,0.6)']]); ctx.fillRect(-60, WL + 6, W + 120, H - WL + 60);
  // Superficie: ola y estela en la aleta.
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, WL + 5 * Math.sin(x * 0.03 + u * 3)); ctx.stroke(); ctx.restore();
  const fx = sx + 0.03 * 1500;
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 8; i++) { const k = fr(u * 0.9 + i / 8); ctx.globalAlpha = (1 - k) * 0.9; ctx.beginPath(); ctx.ellipse(fx + 70 + 260 * k, WL + 4, 40 + 60 * k, 10 + 6 * k, 0, 0, TAU); ctx.fill(); } ctx.restore();
  // La lancha y el protagonista (más bajo que la aleta).
  panga(ctx, 300, WL - 6, 400, u);
  const by = WL - 70 + 6 * Math.sin(u * 2);
  hq.toon(ctx, 300, by, 300, { ...HEROC, t: u, seed: 2, legs: 0.07, armL: [2.6, 0.4], armR: [0.9, 1.2], eyes: 'wide', mouth: 'o', look: [1, -0.3], brows: 1, lean: -0.05 });
  bubbles(ctx, sx, WL + 600, u, 8);
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  tamano(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), PX = 58, k = ease(clamp((local - c1) / 0.5));
    underwater(ctx, W, H, -60, t, { top: '#38bdf8', bottom: '#0369a1' });
    shark(ctx, 540 + 10 * Math.sin(t), 820, 16 * PX, t, { back: '#64748b' });
    // Regla de 16 m bajo el tiburón.
    const x0 = 540 - 8 * PX, x1 = 540 + 8 * PX, ry = 1080, g = ease(clamp(local / 1.2));
    ctx.lineWidth = 6; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(lerp(x0, x1, g), ry); ctx.stroke();
    for (let i = 0; i <= 16 * g; i++) { const x = x0 + i * PX; ctx.beginPath(); ctx.moveTo(x, ry - (i % 4 ? 10 : 22)); ctx.lineTo(x, ry + (i % 4 ? 10 : 22)); ctx.stroke(); }
    // Carretera con el tráiler que entra.
    ctx.fillStyle = '#334155'; ctx.fillRect(-60, 1560, W + 120, 400); ctx.fillStyle = '#facc15'; for (let x = -40; x < W; x += 120) ctx.fillRect(x, 1700, 60, 10);
    if (k > 0) {
      const tx = lerp(1700, 540, k), base = 1640, len = 16.5 * PX;
      ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      hq.roundRectPath(ctx, tx - len / 2, base - 250, len * 0.76, 210, 8); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.stroke();
      kit.text(ctx, 'TRÁILER 16 m', tx - len / 2 + len * 0.38, base - 145, { size: 52, fill: '#ef4444' });
      ctx.beginPath(); ctx.moveTo(tx + len * 0.28, base - 40); ctx.lineTo(tx + len * 0.28, base - 230); ctx.lineTo(tx + len * 0.42, base - 230); ctx.lineTo(tx + len * 0.5, base - 120); ctx.lineTo(tx + len * 0.5, base - 40); ctx.closePath(); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bfdbfe'; ctx.fillRect(tx + len * 0.31, base - 210, len * 0.1, 70); ctx.strokeRect(tx + len * 0.31, base - 210, len * 0.1, 70);
      for (const f of [-0.42, -0.34, 0.08, 0.16, 0.33, 0.45]) { ctx.beginPath(); ctx.arc(tx + f * len, base - 30, 32, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    if (local < c1) counter(ctx, '16 m', 'DE LARGO', { color: '#bae6fd' });
    else counter(ctx, 'UN TRÁILER', 'TAN LARGO COMO', { color: '#fca5a5' });
  },

  mordida(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), snap = (tt) => { const p = fr(tt / 1.6); return p < 0.55 ? ease(p / 0.55) : 1 - ease((p - 0.55) / 0.1); };
    underwater(ctx, W, H, -60, t, { top: '#0ea5e9', bottom: '#082f49' });
    shark(ctx, 380, 760, 1250, t, { mouth: snap(local + 0.6), back: '#64748b', swim: 0.4 });
    // Barras de fuerza: blanco (1) contra megalodón (hasta 10).
    const g = ease(clamp((local - 0.2) / 1.2)), BX = 160, BY = 1520, unit = 70;
    hq.roundRectPath(ctx, BX, BY - 50, unit * 10 * g, 70, 16); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    kit.text(ctx, 'MEGALODÓN', BX + 10, BY - 90, { size: 40, align: 'left' });
    if (local >= c1 - 0.2) {
      const k = ease(clamp((local - c1 + 0.2) / 0.4));
      hq.roundRectPath(ctx, BX, BY + 130, unit * k, 70, 16); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
      kit.text(ctx, 'TIBURÓN BLANCO', BX + 10, BY + 90, { size: 40, align: 'left' });
      shark(ctx, 700, 1800, 380, t, { back: '#94a3b8', swim: 1 });
    }
    counter(ctx, `×${Math.max(1, Math.round(10 * g))}`, local < c1 ? 'MORDIDA HASTA' : 'MÁS QUE UN TIBURÓN BLANCO', { color: '#fca5a5' });
  },

  ballena(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    underwater(ctx, W, H, -60, t, { top: '#38bdf8', bottom: '#0c4a6e' });
    if (local < c1) {
      const k = ease(clamp(local / 1.2)), bite = clamp((local - 1.15) / 0.5);
      if (bite < 1) { ctx.save(); ctx.globalAlpha = 1 - bite; whale(ctx, 700 + 30 * local, 900, 8 * 58, t); ctx.restore(); }
      shark(ctx, lerp(-500, 380, k), 940, 16 * 58, t, { mouth: local > 0.7 && local < 1.3 ? 1 : 0.1, swim: 1.5 });
      if (bite > 0) { bubbles(ctx, 720, 1000, t, 16, 5); ctx.save(); ctx.globalAlpha = 0.5 * (1 - bite); ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(740, 920, 200 * bite + 40, 0, TAU); ctx.fill(); ctx.restore(); }
      counter(ctx, '8 m', 'UNA BALLENA DE', { color: '#cbd5e1' });
    } else {
      // Dos meses sin comer: el calendario corre mientras nada tranquilo.
      const u = local - c1, d = Math.min(60, Math.round(60 * ease(clamp(u / 1.4))));
      shark(ctx, 540 + 40 * Math.sin(t * 0.4), 1500, 16 * 50, t, { swim: 0.5 });
      ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.04);
      hq.roundRectPath(ctx, -230, -230, 460, 460, 30); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      hq.roundRectPath(ctx, -230, -230, 460, 110, 30); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
      kit.text(ctx, 'DÍA', 0, -175, { size: 54 });
      kit.text(ctx, String(d), 0, 40, { size: 190, fill: '#0f172a', stroke: 'rgba(0,0,0,0)' });
      ctx.restore();
      counter(ctx, '2 MESES', 'SIN COMER', { color: '#fde68a' });
    }
  },

  nada(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), lon0 = -150 + 12 * ease(clamp(local / o.s.dur)), R = 470;
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#0f172a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const R2 = kit.rng(3); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.3 + 0.7 * R2(); ctx.fillRect(R2() * W, R2() * H, 3, 3); } ctx.globalAlpha = 1;
    const k = ease(clamp((local - 0.1) / (o.s.dur - 0.3)));
    // Ruta: de Baja California cruzando el Pacífico hasta Japón.
    const path = [[-112, 26], [-125, 28], [-140, 30], [-155, 28], [-170, 30], [175, 32], [160, 33], [145, 34]].map(([lo, la]) => [lo < 0 ? lo : lo - 360, la]);
    drawGlobe(ctx, 540, 1000, R, { lon0, lat0: 18, extra: (c) => {
      const pts = path.map(([lo, la]) => project(lo, la, lon0, 18, R)), n = Math.max(1, Math.floor(k * (pts.length - 1) * 10));
      c.save(); c.setLineDash([18, 12]); c.lineWidth = 8; c.strokeStyle = '#fde047'; c.beginPath();
      for (let i = 0; i <= n; i++) { const f = i / 10, a = Math.floor(f), b = Math.min(pts.length - 1, a + 1), q = f - a, x = lerp(pts[a][0], pts[b][0], q), y = lerp(pts[a][1], pts[b][1], q); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
      const f = n / 10, a = Math.floor(f), b = Math.min(pts.length - 1, a + 1), q = f - a, x = lerp(pts[a][0], pts[b][0], q), y = lerp(pts[a][1], pts[b][1], q);
      shark(c, x, y, 150, t, { dir: -1, swim: 2 });
    } });
    if (local < c1) counter(ctx, '5 km/h', 'SIN PARAR', { color: '#fde047' });
    else counter(ctx, 'OCÉANOS', 'CRUZANDO', { color: '#7dd3fc' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c1) {
      // Hace millones de años, frente a Baja California.
      const WL = 640;
      skyGrad(ctx, W, -80, WL, [[0, '#fb923c'], [1, '#fde68a']]);
      ridge(ctx, W, H, WL - 10, 140, { seed: 6, top: '#d6a46b', bottom: '#a16207', lw: 3 });
      underwater(ctx, W, H, WL, t, { top: '#0891b2', bottom: '#083344' });
      whale(ctx, 820 - 30 * local, 1550, 360, t, { dir: -1, color: '#475569' });
      shark(ctx, 200 + 70 * local, 1080, 900, t, { swim: 1.2, back: '#57534e' });
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, WL + 5 * Math.sin(x * 0.03 + t * 3)); ctx.stroke(); ctx.restore();
      counter(ctx, '3.5 MILLONES', 'HASTA HACE · DE AÑOS', { color: '#fde68a' });
    } else if (local < c2) {
      // Hoy: en la playa aparece un diente.
      const GY = 1250, k = ease(clamp((local - c1) / 0.6));
      skyGrad(ctx, W, -60, 900, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 820, 980, [[0, '#0ea5e9'], [1, '#22d3ee']]); ctx.fillRect(-60, 820, W + 120, 180);
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 8; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, 990 + 10 * Math.sin(x * 0.02 + t * 2)); ctx.stroke(); ctx.restore();
      ctx.fillStyle = hq.vgrad(ctx, 0, 980, H, [[0, '#fde68a'], [1, '#d6a46b']]); ctx.fillRect(-60, 990, W + 120, H);
      for (const [x, h] of [[90, 140], [990, 110]]) cardon(ctx, x, 990, h);
      const hd = hq.toon(ctx, 380, 1780, 420, { ...HEROC, t, seed: 4, armR: [2.7 - 0.6 * k, 0.4], armL: [0.6, 0.6], eyes: 'wide', mouth: 'o', look: [1, -0.6], brows: 1 });
      tooth(ctx, lerp(hd.R[0] + 30, 700, 1 - k), lerp(1600, hd.R[1] - 80, k), 0.9, 0.2);
      counter(ctx, 'DIENTES', 'EN LAS COSTAS DE MÉXICO', { color: '#e2e8f0' });
    } else {
      // Del tamaño de tu mano.
      const k = ease(clamp((local - c2) / 0.5));
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#fef3c7'], [1, '#d6a46b']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      hand(ctx, 330, 1300, 1.7);
      tooth(ctx, lerp(1300, 770, k), 1180, 1.75, 0.05);
      ctx.lineWidth = 6; ctx.strokeStyle = '#0f172a'; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(80, 900); ctx.lineTo(1000, 900); ctx.moveTo(80, 1460); ctx.lineTo(1000, 1460); ctx.stroke(); ctx.setLineDash([]);
      hq.tag(ctx, 540, 1560, 'HASTA 18 cm', { size: 48, fill: '#fde68a' });
      counter(ctx, 'TU MANO', 'DEL TAMAÑO DE', { color: '#fde68a' });
    }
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
