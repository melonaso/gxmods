// Short 68: ¿y si el aire tuviera la mitad de oxígeno?  (SERIE EL AIRE · 2; gemelo del «doble de oxígeno», 3er mejor)
// Cuenta: a nivel del mar, la mitad de oxígeno equivale a respirar a ~5,500 m. En la CDMX (presión ~0.77 atm) quedaría
// 0.21 × 0.5 × 0.77 ≈ 0.08 atm de oxígeno, lo que hay cerca de los ~7,800 m (la cima del Everest está a 8,849 m).
// El fuego casi no prende (por debajo de ~15 % de oxígeno muchas llamas se apagan). Final: La Rinconada (Perú, ~5,100 m),
// donde cada respiro trae la mitad de oxígeno que a nivel del mar.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, cloud, tower, puff, HERO } from '../../engine2d/props.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.save();
  hq.camera(ctx, 1 + 0.05 * Math.min(1, local / s.dur), 540, 760);
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.06, vig: 0.3 });
  return {};
}

/** Molécula de oxígeno (dos bolitas rojas). */
function o2(ctx, x, y, s, rot = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  for (const dx of [-14, 14]) { ctx.beginPath(); ctx.arc(dx, 0, 18, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -18, 18, [[0, '#fca5a5'], [1, '#dc2626']]); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}

function molecules(ctx, W, y0, y1, t, n, keep = 1, seed = 2) {
  const R = kit.rng(seed);
  for (let i = 0; i < n; i++) { const x = (R() * W + t * 20 * (R() - 0.5)) % W, y = y0 + R() * (y1 - y0) + 10 * Math.sin(t * 1.5 + i); const alive = i % 2 === 0 ? 1 : keep; o2(ctx, x, y, 0.9, t * 0.5 + i, alive); }
}

function mountain(ctx, x, base, w, h, snow = true) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.08, base - h); ctx.lineTo(x + w * 0.1, base - h * 0.92); ctx.lineTo(x + w / 2, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  if (snow) { ctx.beginPath(); ctx.moveTo(x - w * 0.2, base - h * 0.7); ctx.lineTo(x - w * 0.08, base - h); ctx.lineTo(x + w * 0.1, base - h * 0.92); ctx.lineTo(x + w * 0.2, base - h * 0.68); ctx.lineTo(x + w * 0.05, base - h * 0.74); ctx.lineTo(x - w * 0.06, base - h * 0.66); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
}

function breath(ctx, x, y, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(t * 6)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + i * 22, y - i * 14, 10 + i * 4, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

function tank(c, x, y) {
  hq.roundRectPath(c, x - 26, y - 90, 52, 150, 22); c.fillStyle = '#e2e8f0'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#ef4444'; c.fillRect(x - 10, y - 104, 20, 16); c.strokeRect(x - 10, y - 104, 20, 16);
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: las moléculas de oxígeno revientan una tras otra (se va la mitad) y el protagonista se queda sin aire.
    const c1 = cue(1);
    sky(ctx, W, 0, 1150, '#7dd3fc', '#f0f9ff');
    sunDisc(ctx, 880, 560, 52, t);
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    const R = kit.rng(2);
    for (let i = 0; i < 24; i++) {
      const x = 60 + R() * 960, y = 480 + R() * 620 + 10 * Math.sin(t * 1.5 + i), rot = t * 0.6 + i, tp = 0.02 + (i >> 1) * 0.09;
      if (i % 2 === 0 || local < tp) o2(ctx, x, y, 1.05, rot, 1);
      else { const u = (local - tp) / 0.35; if (u < 1) { puff(ctx, x, y, u, 70, '#fecaca'); kit.text(ctx, 'POP', x, y - 30 * u, { size: 34, fill: '#ef4444' }); } }
    }
    const gasp = 0.5 + 0.5 * Math.sin(t * 9);
    hq.toon(ctx, 540, 1130, 380, { ...HERO, t, seed: 1, lean: 0.12, armL: [0.9, 1.9], armR: [0.9, 1.9], eyes: 'wide', mouth: 'o', brows: 1, blush: 0.6 + 0.3 * gasp });
    breath(ctx, 600, 760, t);
    if (local > c1 + 0.2) hq.bubble(ctx, 690, 590, 440, 96, 600, 740, '¿PUEDO RESPIRAR?', { size: 40 });
  },

  escalera(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Escaleras: sube y se queda sin aliento.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#fef3c7'], [1, '#fde68a']]); ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 7; i++) { ctx.lineTo(i * 150, 1100 - i * 90); ctx.lineTo((i + 1) * 150, 1100 - i * 90); } ctx.lineTo(W, H); ctx.closePath();
      ctx.fillStyle = hq.vgrad(ctx, 0, 700, H, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      const step = Math.min(3, Math.floor(local * 1.4));
      hq.toon(ctx, 220 + step * 150, 1100 - (step + 1) * 90, 300, { ...HERO, t, seed: 2, lean: 0.25, armL: [0.6, 0.6], armR: [0.6, 0.6], eyes: 'closed', mouth: 'o', brows: -1, blush: 0.8 });
      breath(ctx, 300 + step * 150, 1100 - (step + 1) * 90 - 300, t);
      hq.tag(ctx, 540, 410, 'SIN ALIENTO', { size: 52, fill: '#fca5a5' });
    } else {
      // Como vivir en lo alto de una montaña.
      sky(ctx, W, 0, 1200, '#38bdf8', '#e0f2fe');
      ground(ctx, W, H, 1150, '#a8a29e', '#57534e');
      mountain(ctx, 540, 1250, 1300, 720);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, 600); ctx.lineTo(1000, 600); ctx.stroke(); ctx.restore();
      kit.text(ctx, '5,000 M', 900, 560, { size: 56, fill: '#ffffff' });
      hq.toon(ctx, 470, 620, 160, { ...HERO, t, seed: 2, armL: [0.6, 0.6], armR: [0.6, 0.6], eyes: 'closed', mouth: 'o' });
      hq.tag(ctx, 540, 410, 'COMO A 5,000 METROS', { size: 48, fill: '#ffffff' });
    }
  },

  cdmx(ctx, o) {
    const { W, H, local, t } = o;
    // Ciudad con el Everest de fondo: el protagonista anda con tanque de oxígeno.
    const k = ease(local / 1.0);
    sky(ctx, W, 0, 1150, '#93c5fd', '#f0f9ff');
    ctx.save(); ctx.globalAlpha = 0.5 * k; mountain(ctx, 540, 1150, 1300, 650); ctx.restore();
    for (let i = 0; i < 7; i++) tower(ctx, 90 + i * 150, 1150, 120, 6 + (i * 5) % 8, ['#94a3b8', '#64748b', '#cbd5e1'][i % 3], 30);
    ground(ctx, W, H, 1150, '#64748b', '#334155');
    hq.toon(ctx, 540, 1130, 380, { ...HERO, t, seed: 3, armL: [0.3, 0.2], armR: [0.3, 0.2], eyes: 'open', mouth: 'flat', brows: -0.5,
      hold: (c, h) => { const [hx, hy] = h.L; tank(c, hx - 40, hy - 40); } });
    // Mascarilla.
    const hy = 1130 - 380 * 0.914 + 24; hq.roundRectPath(ctx, 510, hy, 60, 40, 12); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    hq.tag(ctx, 540, 410, 'CDMX ≈ CIMA DEL EVEREST', { size: 44, fill: '#fde68a' });
  },

  fuego(ctx, o) {
    const { W, H, local, t } = o;
    // La fogata no prende: la llama se encoge y se apaga.
    const die = ease((local - 0.6) / 1.6);
    sky(ctx, W, 0, 1020, '#1e1b4b', '#4338ca');
    ground(ctx, W, H, 1020, '#365314', '#1a2e05');
    ctx.lineCap = 'round';
    for (const [a, c] of [[-0.4, '#92400e'], [0.4, '#78350f'], [0, '#a16207']]) { ctx.save(); ctx.translate(600, 1010); ctx.rotate(a); ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 32; ctx.stroke(); ctx.restore(); }
    const fh = lerp(220, 30, die) * (0.9 + 0.1 * Math.sin(t * 18));
    if (fh > 35) { ctx.beginPath(); ctx.moveTo(530, 980); ctx.quadraticCurveTo(600, 980 - fh * 2, 670, 980); ctx.closePath(); ctx.fillStyle = '#f97316'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(565, 980); ctx.quadraticCurveTo(600, 980 - fh * 1.1, 635, 980); ctx.closePath(); ctx.fillStyle = '#fde047'; ctx.fill(); }
    for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; ctx.save(); ctx.globalAlpha = die * (1 - u); ctx.beginPath(); ctx.arc(600 + 30 * Math.sin(u * 6 + i), 960 - u * 300, 20 + u * 40, 0, TAU); ctx.fillStyle = '#9ca3af'; ctx.fill(); ctx.restore(); }
    hq.toon(ctx, 230, 1060, 340, { ...HERO, t, seed: 4, lean: 0.2, armL: [0.8, 0.5], armR: [0.8, 0.5], eyes: 'open', mouth: 'o', look: [1, 0.6] });
    hq.tag(ctx, 540, 410, 'EL FUEGO TAMBIÉN RESPIRA', { size: 46, fill: '#fdba74' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // La Rinconada: casitas en la ladera, glaciar arriba.
      sky(ctx, W, 0, 1150, '#38bdf8', '#e0f2fe');
      mountain(ctx, 540, 1150, 1400, 560);
      ctx.beginPath(); ctx.moveTo(0, 1060); ctx.quadraticCurveTo(540, 920, W, 1040); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 960, H, [[0, '#a8a29e'], [1, '#44403c']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      const R = kit.rng(6); for (let i = 0; i < 16; i++) { const x = 60 + R() * 960, y = 1010 + R() * 60; hq.roundRectPath(ctx, x, y - 36, 64, 40, 4); ctx.fillStyle = ['#94a3b8', '#cbd5e1', '#b45309'][i % 3]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
      hq.tag(ctx, 540, 410, 'LA RINCONADA, PERÚ', { size: 50, fill: '#ffffff' });
      hq.tag(ctx, 540, 510, '5,100 METROS', { size: 38, fill: '#fde68a' });
    } else {
      // Dos respiros: a la orilla del mar vs. en La Rinconada.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#e0f2fe'], [1, '#bae6fd']]); ctx.fillRect(0, 0, W, H);
      const k = ease((local - c1) / 0.8);
      for (const [cx, n, lab, col] of [[290, 10, 'ORILLA DEL MAR', '#0ea5e9'], [790, 5, 'LA RINCONADA', '#a16207']]) {
        ctx.beginPath(); ctx.arc(cx, 760, 210, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
        const m = cx === 290 ? n : Math.round(lerp(10, 5, k));
        for (let i = 0; i < m; i++) { const a = (i / 10) * TAU + 0.3, r = 70 + (i % 2) * 60; o2(ctx, cx + Math.cos(a) * r, 760 + Math.sin(a) * r, 0.9, a); }
        kit.text(ctx, lab, cx, 1020, { size: 38, fill: col });
      }
      hq.tag(ctx, 540, 410, 'MITAD DE OXÍGENO EN CADA RESPIRO', { size: 38, fill: '#ffffff' });
    }
  },
};
