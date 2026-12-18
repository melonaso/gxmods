// Short 113: ¿y si naciera una isla en medio del mar? (Surtsey, Islandia, 14 nov 1963)
// Datos: la erupción empezó a ≈ 130 m bajo el agua; en días la isla salió del mar y en 1967 medía ≈ 2.7 km².
// Primero llegaron semillas en el agua y el viento, insectos sobre troncos y pájaros (que traen semillas en las patas
// y el excremento). Desde 1965 es reserva: solo la pisan científicos con permiso, para estudiar cómo llega la vida.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter, water } from '../../engine2d/sea.js';
import { skyGrad } from '../../engine2d/fx.js';
import { boat } from '../../engine2d/boats.js';
import { plume, bird, blob, pm, fishy } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function greySky(ctx, W, y1, k = 0) {
  skyGrad(ctx, W, -80, y1, [[0, mixc('#475569', '#38bdf8', k)], [1, mixc('#cbd5e1', '#e0f2fe', k)]]);
}

function sea(ctx, W, H, y, t, amp = 1) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#0e7490'], [1, '#082f49']]); ctx.fillRect(-60, y, W + 120, H - y + 60);
  if (y < 1200) for (let i = 0; i < 5; i++) fishy(ctx, pm(i * 260 + t * (60 + i * 15), 1300) - 110, 1450 + i * 85, 46, t, { color: ['#f59e0b', '#38bdf8', '#f472b6', '#facc15', '#34d399'][i], seed: i });
  water(ctx, W, H, y, t, { amp });
}

/** Isla volcánica: cono negro con base en el agua. hot = grietas rojas; green = 0..1 cubierta de plantas. */
function island(ctx, cx, base, w, h, t, { hot = 0, green = 0 } = {}) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(cx - w, base + 30); ctx.quadraticCurveTo(cx - w * 0.55, base - h * 0.4, cx - w * 0.18, base - h); ctx.lineTo(cx + w * 0.12, base - h * 0.97); ctx.quadraticCurveTo(cx + w * 0.55, base - h * 0.45, cx + w, base + 30); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, mixc('#292524', '#65a30d', green)], [1, mixc('#0c0a09', '#365314', green)]]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.clip();
  if (hot > 0) { ctx.strokeStyle = `rgba(249,115,22,${hot * (0.7 + 0.3 * Math.sin(t * 5))})`; ctx.lineWidth = 7; ctx.lineCap = 'round'; const R = kit.rng(3); for (let i = 0; i < 9; i++) { let x = cx + (R() - 0.5) * w * 1.2, y = base - R() * h * 0.8; ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (R() - 0.5) * 70; y += 30 + R() * 30; ctx.lineTo(x, y); } ctx.stroke(); } }
  if (green > 0) { const R = kit.rng(8); for (let i = 0; i < 40; i++) { const x = cx + (R() - 0.5) * w * 1.6, y = base - R() * h * 0.85, r = (10 + R() * 18) * green; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = R() > 0.5 ? '#84cc16' : '#22c55e'; ctx.fill(); if (R() > 0.7) { ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x, y - r * 0.4, r * 0.3, 0, TAU); ctx.fill(); } } }
  ctx.restore();
}

function seed(ctx, x, y, s, t, i) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.3 * Math.sin(t * 2 + i)); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
  for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + (k - 3.5) * 0.25; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.6); ctx.stroke(); ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(0, s * 0.7, 4, 7, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

function bug(ctx, x, y, s, t, i) {
  ctx.save(); ctx.translate(x, y + 2 * Math.sin(t * 10 + i)); ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sx * s * 0.2, -s * 0.1 + k * s * 0.15); ctx.lineTo(sx * s * 0.55, k * s * 0.2 + s * 0.05 * Math.sin(t * 14 + k + i)); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.4, 0, 0, TAU); ctx.fillStyle = i % 2 ? '#dc2626' : '#1d4ed8'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -s * 0.45, s * 0.16, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.6));
  greySky(ctx, W, 1500);
  cloud(ctx, pm(150 + u * 12, 1400) - 160, 620, 120, '#94a3b8');
  sea(ctx, W, H, 1460, u, 1.2);
  // Agua que hierve alrededor de la columna.
  hq.glow(ctx, 560, 1470, 260, 'rgba(249,115,22,A)', 0.35);
  ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 26; i++) { const R = kit.rng(i + 1), x = 560 + (R() - 0.5) * 420, ph = pm(u * 3 + R() * 10, 1); ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(x, 1475 - ph * 50, 10 + ph * 22, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  plume(ctx, 560, 1470, 900, u, { ash: 1 });
  boat(ctx, 190, 1500 + 6 * Math.sin(u * 2), 280, { tilt: 0.05 * Math.sin(u * 1.7), hull: '#1d4ed8' });
  hq.toon(ctx, 150, 1410 + 6 * Math.sin(u * 2), 170, { ...HERO, t: u, seed: 2, armL: [2.5, 0.3], armR: [0.4, 0.3], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -0.5] });
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 800, 1620, 'EL MAR HIERVE', { size: 38, fill: '#fdba74' }); ctx.globalAlpha = 1; }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  sale(ctx, o) {
    const { W, H, local, t, s } = o;
    const p = ease(clamp(local / Math.max(1, s.dur - 0.4)));
    greySky(ctx, W, 1040);
    plume(ctx, 540, 1000 - 260 * p, 800, t, { ash: 0.8, a: 0.9 });
    sea(ctx, W, H, 1000, t, 1);
    island(ctx, 540, 1010, 330, lerp(-20, 300, p), t, { hot: 1 });
    ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 10; i++) { const u = pm(t * 1.5 + i / 10, 1); ctx.globalAlpha = 0.8 * (1 - u); ctx.beginPath(); ctx.arc(220 + i * 70, 1010 - u * 40, 14 + 20 * u, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    counter(ctx, `DÍA ${1 + Math.floor(p * 6.99)}`, 'SALE UNA MONTAÑA NEGRA', { color: '#fdba74' });
  },

  ceniza(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    greySky(ctx, W, 1040, 0.2);
    plume(ctx, 560, 700, 400, t, { ash: 0.4, a: 0.6 });
    sea(ctx, W, H, 1020, t, 0.8);
    island(ctx, 540, 1030, 460, 360, t, { hot: 1 });
    if (local < c1) counter(ctx, 'CENIZA', 'PURA ROCA CALIENTE Y', { color: '#fdba74' });
    else { hq.tag(ctx, 540, 1640, 'NI UNA PLANTA', { size: 40, fill: '#fca5a5' }); counter(ctx, '0 PLANTAS', 'NI UNA', { color: '#fca5a5' }); }
  },

  llegan(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    greySky(ctx, W, 1040, 0.6);
    sea(ctx, W, H, 1020, t, 0.8);
    island(ctx, 680, 1030, 420, 320, t, { green: 0.15 });
    if (local < c1) {
      for (let i = 0; i < 9; i++) { const R = kit.rng(i + 20), x = pm(R() * 1200 + t * (160 + R() * 80), 1300) - 120, y = 520 + R() * 500 + 30 * Math.sin(t * 2 + i); seed(ctx, x, y, 34, t, i); }
      for (let i = 0; i < 4; i++) bird(ctx, pm(i * 300 + t * 140, 1300) - 120, 600 + i * 80 + 20 * Math.sin(t + i), 46, t, { seed: i });
      counter(ctx, 'SEMILLAS', 'LLEGARÍAN CON EL VIENTO', { color: '#bef264' });
    } else {
      // Tronco flotando con insectos encima, llegando a la orilla.
      const k = ease(clamp((local - c1) / 1.4)), lx = lerp(60, 330, k);
      ctx.save(); ctx.translate(lx, 1040 + 6 * Math.sin(t * 2)); ctx.rotate(0.04 * Math.sin(t * 1.5));
      hq.roundRectPath(ctx, -170, -34, 340, 60, 28); ctx.fillStyle = '#92400e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(170, -4, 18, 28, 0, 0, TAU); ctx.fillStyle = '#d6a46c'; ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) bug(ctx, -110 + i * 70, -52, 30, t, i);
      ctx.restore();
      hq.tag(ctx, lx, 1420, 'INSECTOS', { size: 34, fill: '#fde047' });
      counter(ctx, 'INSECTOS', 'Y HASTA LLEGARÍAN', { color: '#fde047' });
    }
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      greySky(ctx, W, 1040);
      plume(ctx, 560, 980, 900, t, { ash: 0.9 });
      sea(ctx, W, H, 1000, t, 1.2);
      island(ctx, 560, 1010, 300, 120, t, { hot: 1 });
      counter(ctx, '1963', 'Y YA PASÓ, EN', { color: '#fdba74' });
    } else {
      // Mapa: Islandia y la isla nueva al sur.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0c4a6e'], [1, '#082f49']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      blob(ctx, [[180, 620], [360, 520], [560, 560], [760, 500], [940, 600], [980, 760], [860, 900], [640, 960], [420, 940], [260, 880], [140, 760]], { fill: '#e2e8f0', fill2: '#86efac' });
      hq.tag(ctx, 560, 740, 'ISLANDIA', { size: 36 });
      const k = ease(clamp((local - c1) / 0.5));
      hq.glow(ctx, 470, 1450, 90 * k, 'rgba(249,115,22,A)', 0.6);
      ctx.beginPath(); ctx.arc(470, 1450, 24 * k, 0, TAU); ctx.fillStyle = '#292524'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      if (k > 0.5) hq.tag(ctx, 470, 1550, 'SURTSEY', { size: 36, fill: '#fdba74' });
      counter(ctx, 'SURTSEY', 'FRENTE A ISLANDIA', { color: '#fdba74' });
    }
  },

  hoy(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    greySky(ctx, W, 1040, 1);
    sea(ctx, W, H, 1020, t, 0.6);
    island(ctx, 540, 1030, 520, 380, t, { green: 1 });
    for (let i = 0; i < 4; i++) bird(ctx, 300 + pm(i * 200 + t * 60, 600), 640 + i * 60 + 20 * Math.sin(t + i), 40, t, { seed: i });
    if (local < c1) counter(ctx, 'LLENA DE VIDA', 'HOY ESTÁ', { color: '#86efac' });
    else {
      // Científico con bata y letrero, en la orilla de la isla.
      ctx.fillStyle = hq.vgrad(ctx, 0, 1560, H, [[0, '#65a30d'], [1, '#365314']]); ctx.beginPath(); ctx.moveTo(-60, 1600); ctx.quadraticCurveTo(540, 1520, W + 60, 1600); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      const sign = (c, hs) => { const [x, y] = hs.R; c.save(); c.translate(x, y); c.fillStyle = '#92400e'; c.fillRect(-6, -150, 12, 170); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-6, -150, 12, 170);
        hq.roundRectPath(c, -150, -260, 300, 120, 14); c.fillStyle = '#fef3c7'; c.fill(); c.lineWidth = 6; c.stroke();
        kit.text(c, 'SOLO', 0, -228, { size: 38, fill: '#b91c1c', stroke: null }); kit.text(c, 'CIENTÍFICOS', 0, -178, { size: 36, fill: '#b91c1c', stroke: null }); c.restore(); };
      hq.toon(ctx, 560, 1880, 300, { skin: '#e8b48a', hair: '#78716c', hairStyle: 'curly', shirt: '#f8fafc', pants: '#334155', t, seed: 6, armL: [0.3, 0.3], armR: [1.4, 1.4], eyes: 'happy', mouth: 'smile', hold: sign });
      counter(ctx, 'CIENTÍFICOS', 'SOLO LA PISAN', { color: '#e0f2fe' });
    }
  },
};
