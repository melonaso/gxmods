// Short 102: ¿y si la marea subiera 16 metros? Pregunta en la voz desde el segundo 0.
// Datos: en la bahía de Fundy (Canadá) la marea llega a ≈ 16 m, dos veces al día (cada ≈ 12 h 25 min); en marea baja se
// camina entre las rocas de Hopewell («macetas» con árboles arriba) y 6 h después se recorren en kayak. El río Petitcodiac
// recibe una ola de marea (mascareta) que la gente surfea. En cada marea entran ≈ 100 mil millones de toneladas de agua,
// más que el caudal de todos los ríos del mundo juntos en ese tiempo. Un piso ≈ 3.2 m → 16 m ≈ 5 pisos.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { pin } from '../../engine2d/maps.js';
import { boat, kayak } from '../../engine2d/boats.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const WATER = [[0, 'rgba(56,160,190,0.86)'], [1, 'rgba(14,64,92,0.95)']];

function gull(ctx, x, y, s, t) {
  const f = Math.sin(t * 8 + x) * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -10 * f); ctx.quadraticCurveTo(-20, -24 - 10 * f, 0, 0); ctx.quadraticCurveTo(20, -24 - 10 * f, 40, -10 * f); ctx.stroke(); ctx.restore();
}

function waterTo(ctx, W, H, wy, t, { x0 = -60, x1 = W + 60, amp = 10 } = {}) {
  const wv = (x) => wy + amp * Math.sin(x * 0.02 + t * 2.6);
  ctx.fillStyle = hq.vgrad(ctx, 0, wy, H, WATER);
  ctx.beginPath(); ctx.moveTo(x0, H + 60); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, wv(x)); ctx.lineTo(x1, H + 60); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, wv(x)); ctx.stroke();
}

// Muelle de Fundy. lvl 0 = marea baja (barco en el lodo), 1 = marea alta (16 m arriba, a la altura de un 5.º piso).
const LOW = 1800, HIGH = 700, FLOOR = (LOW - HIGH) / 5;
function harbor(ctx, o, lvl, t, { hero = true } = {}) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, 1000, [[0, '#7dd3fc'], [1, '#fef3c7']]);
  cloud(ctx, ((200 + t * 20) % 1400 + 1400) % 1400 - 200, 520, 0.9, '#ffffff', 0.9);
  ridge(ctx, W, H, 980, 300, { seed: 3, top: '#c2410c', bottom: '#7c2d12', lw: 4 });
  ridge(ctx, W, H, 760, 90, { seed: 8, top: '#15803d', bottom: '#166534', lw: 0, rough: 2 });
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(-60, 900, W + 120, 120);
  // Lodo del fondo.
  ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, 1000, W + 120, H);
  ctx.fillStyle = 'rgba(56,189,248,0.35)'; for (const [x, y, w] of [[140, 1850, 160], [520, 1880, 120], [300, 1700, 90]]) { ctx.beginPath(); ctx.ellipse(x, y, w, 16, 0, 0, TAU); ctx.fill(); }
  // Edificio de referencia, en fantasma: 5 pisos = 16 m.
  ctx.save(); ctx.globalAlpha = 0.55; ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(70, HIGH, 300, LOW - HIGH); ctx.strokeRect(70, HIGH, 300, LOW - HIGH); ctx.setLineDash([]);
  for (let f = 0; f < 5; f++) {
    const y = LOW - (f + 1) * FLOOR; ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(370, y); ctx.stroke();
    for (let i = 0; i < 3; i++) ctx.strokeRect(100 + i * 90, y + 50, 60, 90);
  }
  ctx.restore();
  for (let f = 0; f < 5; f++) kit.text(ctx, `${f + 1}°`, 40, LOW - (f + 0.5) * FLOOR, { size: 40, fill: '#ffffff' });
  // Muelle de piedra a la derecha, con escalera y marca verde de algas.
  ctx.fillStyle = hq.vgrad(ctx, 0, HIGH - 60, LOW, [[0, '#94a3b8'], [1, '#475569']]); ctx.fillRect(720, HIGH - 60, W, LOW - HIGH + 80);
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 4;
  for (let y = HIGH - 60, r = 0; y < LOW; y += 90, r++) { ctx.beginPath(); ctx.moveTo(720, y); ctx.lineTo(W + 60, y); ctx.stroke(); for (let x = 720 + (r % 2) * 80; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 90); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(21,128,61,0.55)'; ctx.fillRect(720, HIGH + 20, W, 50); ctx.fillStyle = 'rgba(20,83,45,0.45)'; ctx.fillRect(720, LOW - 380, W, 380);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(720, HIGH - 60, W, LOW - HIGH + 80);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 10; for (const x of [770, 850]) { ctx.beginPath(); ctx.moveTo(x, HIGH - 60); ctx.lineTo(x, LOW); ctx.stroke(); }
  for (let y = HIGH; y < LOW; y += 70) { ctx.beginPath(); ctx.moveTo(770, y); ctx.lineTo(850, y); ctx.stroke(); }
  ctx.fillStyle = '#92400e'; ctx.fillRect(700, HIGH - 84, W, 28); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(700, HIGH - 84, W, 28);
  // Regla de 16 m sobre la pared.
  ctx.lineWidth = 6; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(700, LOW); ctx.lineTo(700, HIGH); ctx.stroke();
  for (let m = 0; m <= 16; m++) { const y = LOW - m * (LOW - HIGH) / 16, l = m % 4 ? 18 : 36; ctx.beginPath(); ctx.moveTo(700 - l, y); ctx.lineTo(700, y); ctx.stroke(); }
  // Barco: en el lodo se ladea; al subir el agua, flota.
  const wy = lerp(LOW + 40, HIGH + 20, lvl), keel = Math.min(LOW + 10, wy + 40), stuck = clamp((keel - (LOW - 30)) / 40);
  boat(ctx, 430, keel + (1 - stuck) * 6 * Math.sin(t * 2), 380, { tilt: 0.2 * stuck + (1 - stuck) * 0.03 * Math.sin(t * 1.7), hull: '#dc2626' });
  if (stuck > 0.5) { ctx.fillStyle = '#713f12'; ctx.beginPath(); ctx.ellipse(430, LOW + 18, 230, 26, 0, 0, TAU); ctx.fill(); }
  waterTo(ctx, W, H, wy, t, { x1: 720 });
  ctx.save(); ctx.globalAlpha = 0.85; waterTo(ctx, W, H, wy, t + 0.5, { x0: 720, amp: 4 }); ctx.restore();
  if (hero) hq.toon(ctx, 950, HIGH - 84, 230, { ...HERO, t, seed: 6, armL: [0.4, 0.6], armR: [0.6, 0.9], eyes: lvl > 0.3 ? 'wide' : 'open', mouth: lvl > 0.3 ? 'o' : 'smile', look: [-0.8, 0.6], brows: lvl });
  gull(ctx, ((300 + t * 90) % 1300) - 100, 640 + 30 * Math.sin(t), 1, t); gull(ctx, ((900 + t * 70) % 1300) - 100, 560, 0.8, t + 2);
  return wy;
}

function hookView(ctx, o, u) {
  const c2 = o.s.cueTimes[2][0];
  const lvl = u < c2 ? 0 : ease(clamp((u - c2) / 1.8));
  harbor(ctx, o, lvl, u);
  if (lvl > 0.95) hq.tag(ctx, 540, 610, '5.° PISO', { size: 46, fill: '#fde047' });
}

// Rocas de Hopewell: columnas angostas abajo y anchas arriba, con árboles encima.
const ROCKS = [[180, 1780, 1080, 260], [560, 1800, 1200, 330], [930, 1760, 1000, 250]];
function flowerpot(ctx, x, base, h, w, t, seed) {
  const top = base - h;
  ctx.save(); ctx.lineJoin = 'round';
  const shape = () => { ctx.beginPath(); ctx.moveTo(x - w * 0.22, base); ctx.bezierCurveTo(x - w * 0.18, base - h * 0.4, x - w * 0.6, top + h * 0.25, x - w * 0.5, top + 40);
    ctx.quadraticCurveTo(x, top - 10, x + w * 0.5, top + 40); ctx.bezierCurveTo(x + w * 0.6, top + h * 0.25, x + w * 0.2, base - h * 0.4, x + w * 0.24, base); ctx.closePath(); };
  shape();
  ctx.fillStyle = hq.vgrad(ctx, 0, top, base, [[0, '#b9765a'], [0.5, '#8f4a32'], [1, '#5b3420']]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(60,30,20,0.35)'; ctx.lineWidth = 4;
  for (let y = top + 60; y < base; y += 70) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y + 10 * Math.sin(y + seed)); ctx.stroke(); }
  ctx.fillStyle = 'rgba(30,41,59,0.45)'; ctx.fillRect(x - w, base - h * 0.55, w * 2, h);
  ctx.restore();
  shape(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#4d7c0f'; ctx.beginPath(); ctx.ellipse(x, top + 30, w * 0.5, 26, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = -1; i <= 1; i++) kit.tree(ctx, x + i * w * 0.3, top + 36, 120 + 40 * (i === 0) - 15 * (seed % 2), { pine: i !== 0, leaf: i ? '#166534' : '#15803d', lw: 5, lean: 0.03 * Math.sin(t + i + seed) });
  ctx.restore();
}

function rockScene(ctx, o, wy, t) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, 1100, [[0, '#60a5fa'], [1, '#e0f2fe']]);
  cloud(ctx, ((100 + t * 18) % 1400 + 1400) % 1400 - 200, 480, 1, '#ffffff', 0.9);
  ctx.fillStyle = '#334155'; ctx.fillRect(-60, 1040, W + 120, 30);
  ctx.fillStyle = hq.vgrad(ctx, 0, 1060, H, [[0, '#a16207'], [1, '#78350f']]); ctx.fillRect(-60, 1060, W + 120, H);
  ctx.fillStyle = 'rgba(186,230,253,0.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(100 + i * 180, 1500 + 120 * (i % 3), 110, 14, 0, 0, TAU); ctx.fill(); }
  ROCKS.forEach(([x, b, h, w], i) => flowerpot(ctx, x, b, h, w, t, i));
  if (wy < H) waterTo(ctx, W, H, wy, t);
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  fondo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // El mar se va hacia el horizonte y deja kilómetros de arena mojada.
      const k = ease(clamp(local / (c1 - 0.2)));
      skyGrad(ctx, W, -80, 820, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 800, H, [[0, '#a8a29e'], [0.3, '#a16207'], [1, '#78350f']]); ctx.fillRect(-60, 800, W + 120, H);
      for (let i = 0; i < 9; i++) { const y = 860 + i * i * 14; ctx.strokeStyle = 'rgba(253,230,138,0.35)'; ctx.lineWidth = 3 + i; ctx.beginPath(); ctx.moveTo(-60, y); for (let x = -60; x <= W + 60; x += 30) ctx.lineTo(x, y + 6 * Math.sin(x * 0.02 + i)); ctx.stroke(); }
      const wl = lerp(1700, 830, k);
      ctx.fillStyle = hq.vgrad(ctx, 0, 800, wl, [[0, '#1e40af'], [1, '#38bdf8']]);
      ctx.beginPath(); ctx.moveTo(-60, 800); ctx.lineTo(W + 60, 800); for (let x = W + 60; x >= -60; x -= 20) ctx.lineTo(x, wl + 8 * Math.sin(x * 0.03 + t * 3)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, wl + 8 * Math.sin(x * 0.03 + t * 3)); ctx.stroke();
      // Flechas: el mar se aleja.
      ctx.save(); ctx.globalAlpha = clamp(local / 0.3) * (1 - k * 0.6); for (const x of [260, 540, 820]) { const y = lerp(1500, 900, (t * 0.6 + x * 0.001) % 1); kit.text(ctx, '↑', x, y, { size: 90, fill: '#ffffff' }); } ctx.restore();
      boat(ctx, 300, 1760, 300, { tilt: 0.22, hull: '#2563eb' });
      hq.toon(ctx, 800, 1880, 400, { ...HERO, t, seed: 7, armL: [0.3, 0.6], armR: [2.6, 0.3], eyes: 'wide', mouth: 'o', look: [0, -1], brows: 1 });
      counter(ctx, '×2 AL DÍA', 'EL MAR SE RETIRA KILÓMETROS', { color: '#7dd3fc' });
    } else {
      rockScene(ctx, o, H + 100, t);
      const k = (local - c1) / 2.6;
      hq.toon(ctx, lerp(300, 760, clamp(k)), 1860, 260, { ...HERO, t, seed: 8, legs: 0.3 * Math.sin(t * 7), armL: [0.2, 0.3], armR: [2.7, 0.3], eyes: 'wide', mouth: 'o', look: [0.3, -1], brows: 1 });
      counter(ctx, '¡A PIE!', 'ENTRE ROCAS GIGANTES', { color: '#fdba74' });
    }
  },

  rocas(ctx, o) {
    const { local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp(local / 1.3)), wy = lerp(2000, 1000, k);
    rockScene(ctx, o, wy, t);
    if (k > 0.6) { kayak(ctx, lerp(360, 760, clamp((local - 0.8) / 2.4)), wy + 6, 300, t, { color: '#f97316', shirt: HERO.shirt }); kayak(ctx, lerp(880, 1000, clamp(local / 3)), wy + 4, 220, t + 1, { color: '#facc15', shirt: '#3b82f6' }); }
    if (local < c1) counter(ctx, '6 HORAS', 'DESPUÉS', { color: '#ffffff' });
    else counter(ctx, 'BAJO EL AGUA', 'LAS MISMAS ROCAS', { color: '#7dd3fc' });
  },

  rios(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), HZ = 760;
    skyGrad(ctx, W, -80, HZ, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    ctx.fillStyle = '#1e40af'; ctx.fillRect(400, HZ - 18, 280, 18);
    kit.text(ctx, 'MAR', 540, HZ - 50, { size: 40, fill: '#ffffff' });
    ctx.fillStyle = hq.vgrad(ctx, 0, HZ, H, [[0, '#4d7c0f'], [1, '#365314']]); ctx.fillRect(-60, HZ, W + 120, H);
    const hw = (y) => lerp(70, 680, (y - HZ) / (H - HZ));
    ctx.fillStyle = hq.vgrad(ctx, 0, HZ, H, [[0, '#a16207'], [1, '#92400e']]);
    ctx.beginPath(); ctx.moveTo(540 - hw(HZ) - 20, HZ); ctx.lineTo(540 + hw(HZ) + 20, HZ); ctx.lineTo(540 + hw(H) + 40, H); ctx.lineTo(540 - hw(H) - 40, H); ctx.closePath(); ctx.fill();
    const river = (y0, y1, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(540 - hw(y0), y0); ctx.lineTo(540 + hw(y0), y0); ctx.lineTo(540 + hw(y1), y1); ctx.lineTo(540 - hw(y1), y1); ctx.closePath(); ctx.fill(); };
    for (const [x, y, s] of [[120, 900, 0.6], [980, 950, 0.7], [60, 1500, 1.2], [1030, 1650, 1.3]]) kit.tree(ctx, x, y, 260 * s, { leaf: '#16a34a' });
    if (local < c1) {
      river(HZ, H, 'rgba(14,116,144,0.92)');
      // Flechas que van del mar hacia nosotros: el río corre al revés.
      for (let i = 0; i < 9; i++) {
        const p = ((t * 0.35 + i / 9) % 1), y = lerp(HZ + 20, H, p * p), s = lerp(0.3, 1.6, p), x = 540 + ((i % 3) - 1) * hw(y) * 0.5;
        ctx.save(); ctx.globalAlpha = 0.85; kit.text(ctx, '↓', x, y, { size: 80 * s, fill: '#ffffff' }); ctx.restore();
      }
      counter(ctx, 'AL REVÉS', 'LOS RÍOS CORRERÍAN', { color: '#7dd3fc' });
    } else {
      // La ola de marea sube por el río con surfistas.
      const k = clamp((local - c1) / 3.2), wy = lerp(HZ + 40, 1780, k * k), s = lerp(0.25, 1.4, (wy - HZ) / (H - HZ));
      river(HZ, wy, 'rgba(30,64,175,0.95)'); river(wy, H, 'rgba(14,116,144,0.9)');
      const bh = 90 * s;
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(540 - hw(wy) - 10, wy); for (let x = -hw(wy); x <= hw(wy); x += 20) ctx.lineTo(540 + x, wy - bh * (0.7 + 0.3 * Math.sin(x * 0.05 + t * 8))); ctx.lineTo(540 + hw(wy) + 10, wy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      [[-0.45, '#f59e0b'], [0.05, HERO.shirt], [0.5, '#ef4444']].forEach(([f, sh], i) => {
        const x = 540 + f * hw(wy), y = wy - bh * 0.85;
        ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.ellipse(0, 0, 70 * s, 14 * s, 0.1, 0, TAU); ctx.fillStyle = ['#facc15', '#f8fafc', '#22d3ee'][i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
        hq.toon(ctx, x, y - 6, 200 * s, { ...(i === 1 ? HERO : { shirt: sh, pants: '#1e293b', hair: '#1f2937' }), t, seed: 10 + i, armL: [1.6, 0.2], armR: [1.4, 0.3], legs: 0.3, lean: 0.1, eyes: 'open', mouth: 'smile' });
      });
      counter(ctx, '¡A SURFEAR!', 'EL MAR SUBE POR EL RÍO', { color: '#fde047' });
    }
  },

  caudal(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // La bahía vista desde arriba, como embudo: el mar entra.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#4d7c0f'], [1, '#3f6212']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      const bay = () => { ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.bezierCurveTo(200, 1500, 380, 1000, 480, 520); ctx.lineTo(600, 520); ctx.bezierCurveTo(700, 1000, 880, 1500, W + 60, H + 60); ctx.closePath(); };
      bay(); ctx.fillStyle = '#a16207'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      const k = ease(clamp(local / (c1 - 0.1))), wy = lerp(H, 560, k);
      ctx.save(); bay(); ctx.clip(); ctx.fillStyle = hq.vgrad(ctx, 0, wy, H, [[0, '#38bdf8'], [1, '#1e3a8a']]); ctx.fillRect(-60, wy, W + 120, H);
      for (let i = 0; i < 10; i++) { const p = (t * 0.8 + i / 10) % 1, y = lerp(H, wy + 40, p); if (y > wy) kit.text(ctx, '↑', 540 + ((i % 3) - 1) * 160 * (y / H), y, { size: 70, fill: 'rgba(255,255,255,0.85)' }); }
      ctx.restore();
      counter(ctx, 'CADA MAREA', 'ENTRARÍA AL MISMO TIEMPO', { color: '#7dd3fc' });
    } else {
      // Dos chorros: todos los ríos del mundo contra una marea de Fundy.
      const k = clamp((local - c1) / 2.2);
      skyGrad(ctx, W, -80, H, [[0, '#0f172a'], [1, '#1e3a5f']]);
      drawGlobe(ctx, 270, 520, 120, { lon0: -50 + t * 10, lat0: 10 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 380, 640, [[0, '#38bdf8'], [1, '#1d4ed8']]); hq.roundRectPath(ctx, 630, 390, 330, 250, 30); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 650; x <= 940; x += 10) ctx.lineTo(x, 430 + i * 50 + 8 * Math.sin(x * 0.05 + t * 4 + i)); ctx.stroke(); }
      const stream = (x, w, y0, y1) => { ctx.fillStyle = 'rgba(56,189,248,0.9)'; ctx.fillRect(x - w / 2, y0, w, y1 - y0); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const xx = x - w / 2 + (i + 0.5) * w / 4; ctx.beginPath(); ctx.moveTo(xx, y0 + ((t * 400 + i * 60) % 120)); ctx.lineTo(xx, y0 + ((t * 400 + i * 60) % 120) + 50); ctx.stroke(); } };
      stream(270, 26, 640, 1800 - 360 * k * 0.3); stream(795, 210, 640, 1800 - 360 * k);
      for (const [x, f, label, col] of [[270, 0.3, 'TODOS LOS RÍOS', '#e2e8f0'], [795, 1, 'UNA MAREA', '#fde047']]) {
        ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x - 200, 1440, 400, 380); ctx.strokeRect(x - 200, 1440, 400, 380);
        const ly = 1820 - 360 * k * f; ctx.fillStyle = hq.vgrad(ctx, 0, ly, 1820, [[0, '#38bdf8'], [1, '#1e40af']]); ctx.fillRect(x - 196, ly, 392, 1816 - ly);
        hq.tag(ctx, x, 1395, label, { size: 34, fill: col });
      }
      counter(ctx, 'MÁS AGUA', 'QUE TODOS LOS RÍOS DEL MUNDO', { color: '#fde047' });
    }
  },

  yapasa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < 1.6) {
      skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
      const R = 420, lon0 = -72 + 4 * local, lat0 = 38, cy = 820;
      drawGlobe(ctx, 540, cy, R, { lon0, lat0 });
      const [x, y] = project(-65.5, 45.2, lon0, lat0, R);
      pin(ctx, 540 + x, cy + y, '', { t, size: 34 });
      hq.tag(ctx, 540 + x, cy + y - 100, 'BAHÍA DE FUNDY', { size: 40, fill: '#fde047' });
      counter(ctx, 'CANADÁ', 'Y YA PASA', { color: '#fde047' });
    } else if (local < c1) {
      const lvl = ease(clamp((local - 1.6) / 1.8));
      harbor(ctx, o, lvl, t);
      if (lvl > 0.95) hq.tag(ctx, 540, 610, '16 m', { size: 52, fill: '#fde047' });
      counter(ctx, '16 m', 'EL MAR SUBE', { color: '#fde047' });
    } else {
      // Dos mareas por día: el agua sube y baja como reloj.
      const p = (local - c1) / 1.5, lvl = 0.5 + 0.5 * Math.cos(TAU * p);
      harbor(ctx, o, lvl, t);
      kit.sun(ctx, lerp(120, 960, (p * 0.5) % 1), 520 - 140 * Math.sin(Math.PI * ((p * 0.5) % 1)), 60, { t });
      counter(ctx, '×2', 'CADA DÍA', { color: '#fde047' });
    }
  },
};
