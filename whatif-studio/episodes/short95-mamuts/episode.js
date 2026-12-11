// Short 95 (loop cerrado, con voz): ¿y si los mamuts volvieran a México? El final («Así que si los mamuts volvieran a
// México…») se lee de corrido con la primera frase («…verías una manada de mamuts cruzando la pista del aeropuerto»).
// Datos: mamut colombino ≈ 4 m de alto a la cruz y ≈ 10 t; un coche ≈ 1.4 t → 10 / 1.4 ≈ 7. Comía ≈ 150 kg al día
// (150 × 365 ≈ 55 t al año) y pasaba ≈ 16–18 h comiendo, como los elefantes. Colmillos de hasta ≈ 4 m (un coche ≈ 4.5 m).
// Tultepec (INAH, 2019): trampas de ≈ 1.7 m de hondo y ≈ 25 m de ancho, de hace ≈ 15,000 años. En la obra del aeropuerto
// Felipe Ángeles (Santa Lucía) el INAH reportó restos de más de 200 mamuts.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge, walkPose } from '../../engine2d/fx.js';
import { ruler } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const fr = (x) => x - Math.floor(x);
const WORKER = { ...HERO, shirt: '#f97316' };
const HUNTER = { skin: '#b07850', hair: '#1c1917', hairStyle: 'curly', shirt: '#92400e', pants: '#78350f', shoes: '#451a03', iris: '#3b2414' };

// Mamut colombino de lado. base = suelo, h = altura a la cruz (px). dir 1 = mira a la derecha.
function mammoth(ctx, x, base, h, t, { dir = 1, walk = 1, chew = 0, fur = '#8b5a2b', dark = '#5b3a1e', trunkUp = 0, seed = 0 } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const L = Math.max(2.5, h * 0.018), ph = t * 4.2 * walk + seed, bob = walk ? Math.abs(Math.sin(ph)) * h * 0.012 : 0;
  hq.groundShadow(ctx, 0, 0, h * 0.75, 0.3);
  ctx.translate(0, -bob);
  const leg = (lx, k, col) => {
    const sw = walk ? Math.sin(ph + k * Math.PI) * h * 0.08 : 0, lift = walk ? Math.max(0, Math.cos(ph + k * Math.PI)) * h * 0.03 : 0;
    hq.roundRectPath(ctx, lx - h * 0.085, -h * 0.62, h * 0.17, h * 0.62 - lift + bob, h * 0.06);
    ctx.save(); ctx.translate(sw, 0); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(lx, -lift + bob - h * 0.01, h * 0.09, h * 0.025, 0, 0, TAU); ctx.fillStyle = '#d6c7a1'; ctx.fill(); ctx.stroke(); ctx.restore();
  };
  leg(-0.4 * h, 1, dark); leg(0.25 * h, 0, dark);
  // Cuerpo con joroba y cabeza en domo.
  const body = () => {
    ctx.beginPath(); ctx.moveTo(-0.62 * h, -0.5 * h);
    ctx.bezierCurveTo(-0.68 * h, -0.85 * h, -0.45 * h, -1.02 * h, -0.1 * h, -1.08 * h);
    ctx.bezierCurveTo(0.12 * h, -1.16 * h, 0.22 * h, -1.2 * h, 0.32 * h, -1.14 * h);
    ctx.bezierCurveTo(0.38 * h, -1.42 * h, 0.66 * h, -1.42 * h, 0.7 * h, -1.12 * h);
    ctx.bezierCurveTo(0.74 * h, -0.98 * h, 0.7 * h, -0.86 * h, 0.66 * h, -0.8 * h);
    ctx.bezierCurveTo(0.56 * h, -0.62 * h, 0.5 * h, -0.5 * h, 0.4 * h, -0.42 * h);
    ctx.bezierCurveTo(0.1 * h, -0.34 * h, -0.3 * h, -0.34 * h, -0.62 * h, -0.5 * h); ctx.closePath();
  };
  body(); ctx.fillStyle = hq.vgrad(ctx, 0, -1.4 * h, -0.35 * h, [[0, hq.shade(fur, 0.12)], [1, dark]]); ctx.fill();
  ctx.save(); body(); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = L * 0.8;
  for (let i = 0; i < 16; i++) { const xx = -0.6 * h + i * 0.08 * h; ctx.beginPath(); ctx.moveTo(xx, -1.1 * h); ctx.quadraticCurveTo(xx + 0.04 * h, -0.8 * h, xx - 0.02 * h, -0.45 * h); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(-0.05 * h, -1.02 * h, 0.4 * h, 0.08 * h, -0.08, 0, TAU); ctx.fill();
  ctx.restore();
  body(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  // Flecos de pelo bajo la panza.
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const xx = lerp(-0.58 * h, 0.4 * h, i / 12), yy = -0.42 * h + Math.sin((i / 12) * Math.PI) * 0.06 * h; ctx.moveTo(xx, yy); ctx.lineTo(xx - 0.02 * h, yy + 0.07 * h + 0.02 * h * Math.sin(t * 3 + i)); }
  ctx.lineWidth = L * 1.4; ctx.strokeStyle = dark; ctx.stroke();
  leg(-0.25 * h, 0, fur); leg(0.4 * h, 1, fur);
  // Cola.
  ctx.beginPath(); ctx.moveTo(-0.62 * h, -0.82 * h); ctx.quadraticCurveTo(-0.74 * h, -0.7 * h + 0.03 * h * Math.sin(t * 3), -0.7 * h, -0.56 * h); ctx.lineWidth = L * 1.6; ctx.strokeStyle = dark; ctx.stroke();
  // Oreja, ojo.
  ctx.beginPath(); ctx.ellipse(0.42 * h, -1.02 * h, 0.07 * h, 0.1 * h, 0.2, 0, TAU); ctx.fillStyle = dark; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0.6 * h, -1.04 * h, h * 0.022, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.arc(0.594 * h, -1.048 * h, h * 0.008, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  // Trompa (se mece; trunkUp la sube).
  const sw = Math.sin(t * 1.8 + seed) * 0.06 * h, tx = 0.72 * h + sw + trunkUp * 0.25 * h, ty = lerp(-0.12 * h, -0.62 * h, trunkUp);
  for (const [w, c] of [[0.13 * h + L * 2, INK], [0.13 * h, fur]]) { ctx.beginPath(); ctx.moveTo(0.66 * h, -0.9 * h); ctx.quadraticCurveTo(0.8 * h, -0.55 * h, tx, ty); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  for (const [w, c] of [[0.07 * h + L * 2, INK], [0.07 * h, fur]]) { ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + 0.02 * h, ty + 0.07 * h, tx - 0.05 * h, ty + 0.06 * h); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  // Boca que mastica.
  if (chew > 0) { const m = Math.abs(Math.sin(t * 9)) * 0.03 * h; ctx.beginPath(); ctx.ellipse(0.6 * h, -0.8 * h, 0.04 * h, 0.012 * h + m, 0, 0, TAU); ctx.fillStyle = '#7f1d1d'; ctx.fill(); ctx.lineWidth = L * 0.8; ctx.stroke(); }
  // Colmillos curvos.
  const tusk = (dx, a) => { for (const [w, c] of [[0.075 * h + L * 2, INK], [0.075 * h, a]]) { ctx.beginPath(); ctx.moveTo(0.6 * h + dx, -0.8 * h); ctx.bezierCurveTo(0.78 * h + dx, -0.42 * h, 1.18 * h + dx, -0.46 * h, 1.1 * h + dx, -0.9 * h); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } };
  tusk(-0.04 * h, '#e7dcc0'); tusk(0, '#fdf6e3');
  ctx.restore();
}

// Camión de caja (≈ 4 m de alto como el mamut).
function truck(ctx, x, base, h, { color = '#e2e8f0', cab = '#2563eb' } = {}) {
  const w = h * 2.1;
  ctx.save(); ctx.lineWidth = Math.max(3, h * 0.016); ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  hq.roundRectPath(ctx, x - w / 2, base - h, w * 0.72, h * 0.86, h * 0.03); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, color], [1, hq.shade(color, -0.15)]]); ctx.fill(); ctx.stroke();
  kit.text(ctx, 'MUDANZAS', x - w / 2 + w * 0.36, base - h * 0.58, { size: h * 0.12, fill: '#ef4444' });
  ctx.beginPath(); ctx.moveTo(x + w * 0.24, base - h * 0.14); ctx.lineTo(x + w * 0.24, base - h * 0.66); ctx.lineTo(x + w * 0.38, base - h * 0.66); ctx.lineTo(x + w * 0.5, base - h * 0.38); ctx.lineTo(x + w * 0.5, base - h * 0.14); ctx.closePath(); ctx.fillStyle = cab; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w * 0.27, base - h * 0.4); ctx.lineTo(x + w * 0.27, base - h * 0.6); ctx.lineTo(x + w * 0.36, base - h * 0.6); ctx.lineTo(x + w * 0.45, base - h * 0.4); ctx.closePath(); ctx.fillStyle = '#bfdbfe'; ctx.fill(); ctx.stroke();
  for (const f of [-0.32, -0.1, 0.38]) { ctx.beginPath(); ctx.arc(x + f * w, base - h * 0.12, h * 0.12, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + f * w, base - h * 0.12, h * 0.05, 0, TAU); ctx.fillStyle = '#9ca3af'; ctx.fill(); }
  ctx.restore();
}

function plane(ctx, x, y, s, { color = '#f8fafc', tail = '#0f766e' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-220, -40); ctx.lineTo(-250, -130); ctx.lineTo(-200, -130); ctx.lineTo(-140, -50); ctx.closePath(); ctx.fillStyle = tail; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -240, -70, 460, 62, 31); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(190, -64); ctx.quadraticCurveTo(235, -60, 238, -38); ctx.lineTo(196, -38); ctx.closePath(); ctx.fillStyle = '#1e293b'; ctx.fill();
  ctx.fillStyle = '#334155'; for (let i = 0; i < 12; i++) ctx.fillRect(-150 + i * 28, -56, 12, 12);
  ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(60, -30); ctx.lineTo(-10, 30); ctx.lineTo(-60, 30); ctx.closePath(); ctx.fillStyle = hq.shade(color, -0.12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#94a3b8'; hq.roundRectPath(ctx, -10, -18, 70, 26, 12); ctx.fill(); ctx.stroke();
  for (const xx of [-160, 150]) { ctx.beginPath(); ctx.moveTo(xx, -8); ctx.lineTo(xx, 14); ctx.stroke(); ctx.beginPath(); ctx.arc(xx, 18, 9, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

function controlTower(ctx, x, base, h, t) {
  ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(x - h * 0.07, base); ctx.lineTo(x - h * 0.05, base - h * 0.8); ctx.lineTo(x + h * 0.05, base - h * 0.8); ctx.lineTo(x + h * 0.07, base); ctx.closePath(); ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, x - h * 0.13, base - h * 0.96, h * 0.26, h * 0.16, 6); ctx.fillStyle = '#0f766e'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#99f6e4'; ctx.fillRect(x - h * 0.11, base - h * 0.93, h * 0.22, h * 0.07);
  const b = 0.5 + 0.5 * Math.sin(t * 6); hq.glow(ctx, x, base - h, 30, 'rgba(239,68,68,A)', b); ctx.beginPath(); ctx.arc(x, base - h, 7, 0, TAU); ctx.fillStyle = '#ef4444'; ctx.fill();
  ctx.restore();
}

function hayBale(ctx, x, y, w) {
  const h = w * 0.55;
  ctx.save(); hq.roundRectPath(ctx, x - w / 2, y - h, w, h, 10); ctx.fillStyle = hq.vgrad(ctx, 0, y - h, y, [[0, '#fde68a'], [1, '#ca8a04']]); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(161,98,7,0.6)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y - h + (i * h) / 6); ctx.lineTo(x + w / 2 - 6, y - h + (i * h) / 6 + 4); ctx.stroke(); }
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 5; for (const f of [-0.25, 0.25]) { ctx.beginPath(); ctx.moveTo(x + f * w, y - h); ctx.lineTo(x + f * w, y); ctx.stroke(); }
  ctx.restore();
}

function bone(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.fillStyle = '#f5f0dc';
  hq.roundRectPath(ctx, -len / 2, -len * 0.06, len, len * 0.12, len * 0.06); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(s * len * 0.5, d * len * 0.07, len * 0.08, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function skull(ctx, x, y, s, a = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-60, 20); ctx.bezierCurveTo(-70, -60, 30, -80, 50, -20); ctx.lineTo(60, 30); ctx.quadraticCurveTo(0, 50, -60, 20); ctx.closePath(); ctx.fillStyle = '#efe6cc'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(10, -10, 12, 0, TAU); ctx.fillStyle = '#57534e'; ctx.fill();
  for (const [w, c] of [[22, INK], [16, '#fdf6e3']]) { ctx.beginPath(); ctx.moveTo(40, 25); ctx.bezierCurveTo(90, 90, 200, 70, 190, -10); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.restore();
}

// Imagen del gancho (y del final): la manada cruza la pista; un camión de mudanzas da la escala. u = tiempo propio.
function hookView(ctx, o, u) {
  const { W, H } = o, HZ = 860;
  skyGrad(ctx, W, -80, HZ + 10, [[0, '#38bdf8'], [0.7, '#bae6fd'], [1, '#f0f9ff']]);
  kit.sun(ctx, 880, 470, 62, { t: u });
  cloud(ctx, 220 + 12 * u, 560, 0.8); cloud(ctx, 700 + 8 * u, 650, 0.55);
  ridge(ctx, W, H, HZ, 70, { seed: 7, top: '#a5b4fc', bottom: '#818cf8', lw: 3, rough: 0.6 });
  // Terminal y torre de control en el horizonte.
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(560, HZ - 70, 420, 70); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(560, HZ - 70, 420, 70);
  ctx.fillStyle = '#7dd3fc'; ctx.fillRect(575, HZ - 58, 390, 26);
  controlTower(ctx, 470, HZ, 260, u);
  // Pasto y pista en perspectiva.
  ctx.fillStyle = hq.vgrad(ctx, 0, HZ, H, [[0, '#a3e635'], [1, '#4d7c0f']]); ctx.fillRect(-60, HZ, W + 120, H - HZ + 60);
  ctx.beginPath(); ctx.moveTo(470, HZ); ctx.lineTo(610, HZ); ctx.lineTo(1500, H + 40); ctx.lineTo(-420, H + 40); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, HZ, H, [[0, '#94a3b8'], [1, '#475569']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#f8fafc'; ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  for (let i = 0; i < 9; i++) { const f0 = (i + 0.2) / 9, f1 = (i + 0.6) / 9, y0 = HZ + (H - HZ) * f0 * f0, y1 = HZ + (H - HZ) * f1 * f1, w0 = 4 + 30 * f0 * f0, w1 = 4 + 30 * f1 * f1; ctx.beginPath(); ctx.moveTo(540 - w0, y0); ctx.lineTo(540 + w0, y0); ctx.lineTo(540 + w1 * 1.2, y1); ctx.lineTo(540 - w1 * 1.2, y1); ctx.closePath(); ctx.fill(); }
  plane(ctx, 300, HZ + 40, 0.55);
  // La manada cruza de izquierda a derecha.
  const herd = [[860, 1010, 150, 3.0], [560, 1050, 190, 2.1], [-30, 1400, 330, 0.2], [380, 1440, 350, 1.1]];
  for (const [x0, by, h, sd] of herd) mammoth(ctx, x0 + 30 * u, by, h, u, { seed: sd, dir: 1 });
  truck(ctx, 930, 1560, 350);
  // Trabajador de pista con las paletas.
  const wv = Math.sin(u * 4);
  const hd = hq.toon(ctx, 170, 1900, 400, { ...WORKER, t: u, seed: 4, legs: 0.08, armL: [2.4 + 0.3 * wv, 0.3], armR: [2.4 - 0.3 * wv, 0.3], eyes: 'wide', mouth: 'o', look: [0.7, -0.4], brows: 1 });
  for (const [hx, hy] of [hd.L, hd.R]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.2); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, -46, 30, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1f2937'; ctx.fillRect(-5, -18, 10, 22); ctx.restore(); }
}

function steppe(ctx, W, H, t, gy, { sky = ['#7dd3fc', '#e0f2fe'], ground = ['#bef264', '#65a30d'] } = {}) {
  skyGrad(ctx, W, -60, gy, [[0, sky[0]], [1, sky[1]]]);
  ctx.fillStyle = hq.vgrad(ctx, 0, gy, H, [[0, ground[0]], [1, ground[1]]]); ctx.fillRect(-60, gy, W + 120, H - gy + 60);
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  peso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), n = Math.min(7, Math.floor(7 * clamp((local - c1 + 0.05) / 1.2)) + (local >= c1 ? 1 : 0));
    const tilt = lerp(0.2, 0, n / 7) + 0.01 * Math.sin(t * 3), PX = 540, PY = 1180, arm = 360;
    steppe(ctx, W, H, t, 1700, { ground: ['#e7e5e4', '#a8a29e'] });
    // Báscula de balanza.
    ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(PX - 120, 1700); ctx.lineTo(PX, PY); ctx.lineTo(PX + 120, 1700); ctx.closePath(); ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();
    ctx.translate(PX, PY); ctx.rotate(-tilt);
    hq.roundRectPath(ctx, -arm - 30, -16, 2 * arm + 60, 32, 14); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
    ctx.restore();
    const L = [PX - arm * Math.cos(tilt), PY + arm * Math.sin(tilt)], Rr = [PX + arm * Math.cos(tilt), PY - arm * Math.sin(tilt)];
    for (const [x, y] of [L, Rr]) { ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 150, y + 260); ctx.moveTo(x, y); ctx.lineTo(x + 150, y + 260); ctx.stroke(); hq.roundRectPath(ctx, x - 190, y + 250, 380, 26, 12); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke(); }
    mammoth(ctx, L[0] - 40, L[1] + 252, 220, t, { walk: 0, seed: 1 });
    const cols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6'];
    for (let i = 0; i < n; i++) { const row = Math.floor(i / 2), col = i % 2, drop = ease(clamp((local - c1 - i * 0.16) / 0.2)); kit.car(ctx, Rr[0] - 82 + col * 164 - (row % 2) * 0, Rr[1] + 250 - row * 72 - (1 - drop) * 400, 150, { color: cols[i], lw: 4 }); }
    if (local < c1) counter(ctx, '10 t', 'CADA UNO PESARÍA', { color: '#fde68a' });
    else counter(ctx, `${Math.max(1, n)} COCHES`, 'LO MISMO QUE', { color: '#93c5fd' });
  },

  come(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), eat = ease(clamp(local / (c1 - 0.2)));
    skyGrad(ctx, W, -60, 1300, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
    cloud(ctx, 250 + 10 * Math.sin(t * 0.3), 540, 0.8);
    ridge(ctx, W, H, 1300, 120, { seed: 4, top: '#a5b4fc', bottom: '#6366f1', lw: 3 });
    ctx.fillStyle = hq.vgrad(ctx, 0, 1300, H, [[0, '#bef264'], [1, '#65a30d']]); ctx.fillRect(-60, 1300, W + 120, H);
    // Pacas de pasto que se van acabando.
    const bales = 10, left = Math.round(bales * (1 - eat * 0.9));
    for (let i = 0; i < left; i++) { const row = Math.floor(i / 4), col = i % 4; hayBale(ctx, 660 + col * 135 + row * 60, 1720 - row * 82, 150); }
    mammoth(ctx, 300, 1720, 420, t, { walk: 0, chew: 1, trunkUp: 0.4 + 0.3 * Math.sin(t * 3), seed: 2 });
    if (local >= c1) {
      // Reloj de 24 h que se llena casi entero.
      const k = ease(clamp((local - c1) / 1.2)), cx = 820, cy = 760, r = 170;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r - 14, -Math.PI / 2, -Math.PI / 2 + TAU * 0.75 * k); ctx.closePath(); ctx.fillStyle = '#86efac'; ctx.fill();
      for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (i / 24) * TAU; ctx.lineWidth = i % 6 ? 3 : 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10)); ctx.lineTo(cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30)); ctx.stroke(); }
      const a = -Math.PI / 2 + TAU * 0.75 * k; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40)); ctx.stroke();
      kit.text(ctx, '24 h', cx, cy + r + 44, { size: 38 }); ctx.restore();
      counter(ctx, '≈ 18 h', 'MASTICANDO CADA DÍA', { color: '#86efac' });
    } else counter(ctx, `${Math.round(150 * eat)} kg`, 'DE PASTO AL DÍA', { color: '#fde68a' });
  },

  colmillos(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), m = 4 * ease(clamp((local - 0.15) / (c1 - 0.5))), GY = 1620;
    steppe(ctx, W, H, t, GY, { sky: ['#fde68a', '#fff7ed'], ground: ['#d9f99d', '#84cc16'] });
    ctx.save(); hq.camera(ctx, 1.0 + 0.04 * Math.sin(t * 0.4), 540, 1100);
    mammoth(ctx, 150, GY, 820, t, { walk: 0, seed: 3 });
    // Cinta métrica a lo largo del colmillo (la curva del colmillo de enfrente).
    const h = 820, P = (k) => { const x0 = 150 + 0.6 * h, y0 = GY - 0.8 * h, b = [[x0, y0], [150 + 0.78 * h, GY - 0.42 * h], [150 + 1.18 * h, GY - 0.46 * h], [150 + 1.1 * h, GY - 0.9 * h]]; const u = 1 - k; return [0, 1].map((j) => u * u * u * b[0][j] + 3 * u * u * k * b[1][j] + 3 * u * k * k * b[2][j] + k * k * k * b[3][j]); };
    ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#facc15'; ctx.setLineDash([22, 8]);
    ctx.beginPath(); for (let i = 0; i <= 40 * (m / 4); i++) { const [x, y] = P(i / 40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    if (m > 0.05) { const [x, y] = P(m / 4); hq.tag(ctx, x - 60, y - 70, `${m.toFixed(1)} m`, { size: 46, fill: '#fde68a' }); }
    ctx.restore();
    if (local >= c1) { const k = ease(clamp((local - c1) / 0.45)); kit.car(ctx, lerp(1400, 760, k), GY, 330, { color: '#ef4444' }); hq.tag(ctx, lerp(1400, 760, k), GY + 90, 'COCHE ≈ 4.5 m', { size: 34 }); }
    if (local < c1) counter(ctx, '4 m', 'CADA COLMILLO', { color: '#fef3c7' });
    else counter(ctx, 'UN COCHE', 'CASI LO QUE MIDE', { color: '#fca5a5' });
  },

  trampas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c2) {
      // Hace 15,000 años: la cuenca de México con lago, volcanes y una manada; luego llegan los cazadores.
      const GY = 1250;
      steppe(ctx, W, H, t, GY, { sky: ['#93c5fd', '#e0f2fe'], ground: ['#d9f99d', '#a16207'] });
      for (const [x, w, hh] of [[260, 520, 360], [760, 600, 430]]) { ctx.beginPath(); ctx.moveTo(x - w / 2, GY); ctx.lineTo(x - w * 0.08, GY - hh); ctx.lineTo(x + w * 0.08, GY - hh); ctx.lineTo(x + w / 2, GY); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, GY - hh, GY, [[0, '#f1f5f9'], [0.25, '#94a3b8'], [1, '#64748b']]); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(540, GY + 40, 620, 70, 0, 0, TAU); ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
      kit.text(ctx, 'LAGO DE XALTOCAN', 540, GY + 40, { size: 32, fill: '#e0f2fe' });
      const hunt = local >= c1, k = ease(clamp((local - c1) / 0.8));
      mammoth(ctx, 360 + 30 * local + (hunt ? 60 * k : 0), 1640, 360, t, { seed: 4, walk: hunt ? 1.6 : 1 });
      mammoth(ctx, 760 + 22 * local, 1500, 220, t, { seed: 5 });
      if (hunt) {
        for (let i = 0; i < 3; i++) {
          const x = lerp(-120, 80 + i * 120, k), y = 1820 - i * 30, wp = walkPose(t + i, 1.3);
          const hd = hq.toon(ctx, x, y, 260, { ...HUNTER, t, seed: 10 + i, legs: wp.legs, armL: wp.armL, armR: [2.0, 1.2], eyes: 'open', mouth: 'o', look: [1, -0.3] });
          ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = '#78350f'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hd.R[0] - 90, hd.R[1] + 40); ctx.lineTo(hd.R[0] + 120, hd.R[1] - 50); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hd.R[0] + 120, hd.R[1] - 50); ctx.lineTo(hd.R[0] + 96, hd.R[1] - 30); ctx.lineTo(hd.R[0] + 102, hd.R[1] - 54); ctx.closePath(); ctx.fillStyle = '#57534e'; ctx.fill(); ctx.restore();
        }
      }
      if (!hunt) counter(ctx, '15,000 AÑOS', 'HACE', { color: '#fde68a' });
      else counter(ctx, 'TULTEPEC', 'LOS CAZABAN EN', { color: '#fdba74' });
    } else {
      // La trampa en corte: un hoyo de 1.7 m con una persona al lado para la escala.
      const u = local - c2, GY = 1020, PX = 300, D = 1.7 * PX, k = ease(clamp(u / 0.6));
      skyGrad(ctx, W, -60, GY, [[0, '#93c5fd'], [1, '#fef3c7']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, GY, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, GY, W + 120, H);
      ctx.strokeStyle = 'rgba(69,26,3,0.3)'; ctx.lineWidth = 5; for (let i = 1; i < 8; i++) { ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, GY + i * 110 + 8 * Math.sin(x * 0.02 + i)); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(240, GY); ctx.lineTo(300, GY + D); ctx.lineTo(980, GY + D); ctx.lineTo(1040, GY); ctx.closePath(); ctx.fillStyle = '#451a03'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      mammoth(ctx, 640, lerp(GY - 10, GY + D, k), 330, t, { walk: 0, seed: 6, trunkUp: 0.8 * k });
      hq.toon(ctx, 130, GY, 1.7 * PX, { ...HUNTER, t, seed: 12, eyes: 'wide', mouth: 'o', look: [1, 0.6], armR: [0.6, 0.3] });
      ruler(ctx, 1000, GY + D, D, PX * 0.5, '', { w: 50 });
      kit.text(ctx, '1.7 m', 1030, GY + D / 2, { size: 44, fill: '#fde68a' });
      counter(ctx, '1.7 m', 'TRAMPAS DE', { color: '#fdba74' });
    }
  },

  aifa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), GY = 1060, n = Math.round(200 * ease(clamp((local - c1) / 1.6)));
    skyGrad(ctx, W, -60, GY, [[0, '#7dd3fc'], [1, '#f0f9ff']]);
    // Terminal del aeropuerto al fondo.
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(80, GY); ctx.lineTo(80, GY - 150); ctx.quadraticCurveTo(540, GY - 260, 1000, GY - 150); ctx.lineTo(1000, GY); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(120, GY - 120, 840, 50);
    controlTower(ctx, 900, GY, 360, t);
    ctx.fillStyle = hq.vgrad(ctx, 0, GY, H, [[0, '#d6a46b'], [1, '#92562a']]); ctx.fillRect(-60, GY, W + 120, H);
    // Excavación: hueco con huesos que van apareciendo.
    ctx.beginPath(); ctx.ellipse(540, 1520, 520, 260, 0, 0, TAU); ctx.fillStyle = '#a16207'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(69,26,3,0.6)'; ctx.stroke();
    const R = kit.rng(8), vis = local >= c1 ? clamp((local - c1) / 1.4) : 0.15;
    const items = []; for (let i = 0; i < 22; i++) items.push([140 + R() * 800, 1340 + R() * 360, R() * 3, R()]);
    items.forEach(([x, y, a, r], i) => { if (i / 22 > vis) return; if (r < 0.25) skull(ctx, x, y, 0.55, a * 0.3 - 0.4); else bone(ctx, x, y, 80 + r * 60, a); });
    // Excavadora.
    ctx.save(); ctx.translate(lerp(820, 860, 0.5 + 0.5 * Math.sin(t)), GY + 60); ctx.lineWidth = 5; ctx.strokeStyle = INK;
    hq.roundRectPath(ctx, -90, -110, 180, 90, 12); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(-60, -98, 60, 50); ctx.strokeRect(-60, -98, 60, 50);
    hq.roundRectPath(ctx, -110, -24, 220, 36, 18); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke();
    const ba = -0.6 + 0.2 * Math.sin(t * 1.5); ctx.save(); ctx.translate(-80, -80); ctx.rotate(ba); ctx.fillStyle = '#eab308'; ctx.fillRect(-200, -14, 200, 28); ctx.strokeRect(-200, -14, 200, 28); ctx.restore();
    ctx.restore();
    // Paleontóloga con brocha.
    const hd = hq.toon(ctx, 230, 1820, 360, { skin: '#d6a77a', hair: '#1c1917', hairStyle: 'long', shirt: '#0d9488', pants: '#334155', t, seed: 9, armR: [2.0 + 0.2 * Math.sin(t * 8), 1.4], eyes: local >= c1 ? 'wide' : 'open', mouth: local >= c1 ? 'o' : 'smile', look: [1, 0.5] });
    ctx.save(); ctx.translate(hd.R[0], hd.R[1]); ctx.rotate(0.6); ctx.fillStyle = '#a16207'; ctx.fillRect(-4, -40, 8, 40); ctx.fillStyle = '#fde68a'; ctx.fillRect(-9, -60, 18, 22); ctx.restore();
    if (local < c1) counter(ctx, 'AIFA', 'AL CONSTRUIR EL AEROPUERTO', { color: '#bae6fd' });
    else counter(ctx, `+${n}`, 'MAMUTS', { color: '#fef3c7' });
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
