// Short 109: ¿y si se abriera un hoyo en medio del mar? (Taam Ja', bahía de Chetumal)
// Cuentas: en 2023 un sensor bajó 420 m y no tocó el fondo. La Torre Latinoamericana mide ≈ 182 m:
// 420 ÷ 182 ≈ 2.3 → caben dos torres completas, una encima de la otra, y sobra. Abajo de ≈ 400 m casi no hay oxígeno.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter, water } from '../../engine2d/sea.js';
import { skyGrad } from '../../engine2d/fx.js';
import { boat } from '../../engine2d/boats.js';
import { MEXICO, proj, landShape, mapSea, pin } from '../../engine2d/maps.js';
import { torreLatino, fishy, deep, arrow, pm } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
/** Mar bajito visto desde arriba (turquesa, con manchas de arena y arrecife). */
function shallowTop(ctx, W, H, t) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#5eead4'], [0.5, '#2dd4bf'], [1, '#14b8a6']]); ctx.fillRect(-60, -60, W + 120, H + 120);
  const R = kit.rng(4);
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = 30 + R() * 90; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, R() * 3, 0, TAU); ctx.fillStyle = R() > 0.5 ? 'rgba(254,243,199,0.25)' : 'rgba(13,148,136,0.3)'; ctx.fill(); }
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4;
  for (let i = 0; i < 30; i++) { const y = i * 70 + 20; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, y + 10 * Math.sin(x * 0.015 + t * 1.2 + i)); ctx.stroke(); }
  ctx.restore();
}

/** El hoyo azul visto desde arriba: círculo azul marino con borde claro (como un ojo). */
function blueHole(ctx, x, y, r, t, { k = 1 } = {}) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.18);
  g.addColorStop(0, '#020617'); g.addColorStop(0.45, '#0b1e5b'); g.addColorStop(0.82, '#1d4ed8'); g.addColorStop(0.92, '#67e8f9'); g.addColorStop(1, 'rgba(94,234,212,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.18, 0, TAU); ctx.fill();
  // Ondas que se mueven hacia adentro.
  for (let j = 0; j < 3; j++) { const p = pm(t * 0.25 + j / 3, 1); ctx.strokeStyle = `rgba(186,230,253,${0.35 * (1 - p) * k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r * (1.05 - 0.6 * p), 0, TAU); ctx.stroke(); }
  ctx.restore();
}

/** Lancha vista desde arriba. */
function boatTop(ctx, x, y, s, ang, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  // Estela.
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.12); ctx.lineTo(-s * 1.6, -s * 0.45); ctx.lineTo(-s * 1.6, s * 0.45); ctx.lineTo(-s * 0.4, s * 0.12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.18); ctx.lineTo(s * 0.25, -s * 0.2); ctx.quadraticCurveTo(s * 0.55, 0, s * 0.25, s * 0.2); ctx.lineTo(-s * 0.45, s * 0.18); ctx.closePath();
  ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  hq.roundRectPath(ctx, -s * 0.25, -s * 0.11, s * 0.24, s * 0.22, 6); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.12, 0, s * 0.06, 0, TAU); ctx.fillStyle = '#22c55e'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Corte de lado: mar bajito con un pozo que baja a la oscuridad. top = superficie, bed = fondo bajito, x0..x1 = pozo. */
function section(ctx, W, H, top, bed, x0, x1, t, { sky = true } = {}) {
  void x0; void x1;
  if (sky) { skyGrad(ctx, W, -80, top, [[0, '#38bdf8'], [1, '#e0f2fe']]); if (top > 600) cloud(ctx, ((260 + t * 16) % 1400 + 1400) % 1400 - 160, top - 160, 90); }
  // Agua del pozo, cada vez más oscura.
  ctx.fillStyle = hq.vgrad(ctx, 0, top, H, [[0, '#22d3ee'], [(bed - top) / (H - top), '#0e7490'], [Math.min(1, (bed - top) / (H - top) + 0.25), '#1e3a8a'], [1, '#020617']]); ctx.fillRect(-60, top, W + 120, H - top + 60);
}

/** Roca y arena a los lados del pozo (dibujar después del agua, para que queden opacas). */
function walls(ctx, W, H, bed, x0, x1) {
  const rock = (a, b) => { ctx.beginPath(); ctx.moveTo(a, bed); ctx.lineTo(b, bed); ctx.lineTo(b, H + 60); ctx.lineTo(a, H + 60); ctx.closePath(); };
  for (const [a, b, e] of [[-60, x0, x0], [x1, W + 60, x1]]) {
    ctx.beginPath(); ctx.moveTo(a, bed); ctx.lineTo(b, bed);
    for (let y = bed; y <= H + 60; y += 40) ctx.lineTo(e + (e === x0 ? -1 : 1) * (10 * Math.sin(y * 0.05) + 6 * Math.sin(y * 0.13)), y);
    ctx.lineTo(a, H + 60); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, bed, H, [[0, '#e7d7a8'], [0.08, '#a8a29e'], [1, '#292524']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  }
  void rock;
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], z = 1 + 0.18 * ease(clamp((u - c1) / 1.2));
  shallowTop(ctx, W, H, u);
  ctx.save(); hq.camera(ctx, z, 540, 860);
  blueHole(ctx, 540, 860, 300, u);
  const a = u * 0.35; boatTop(ctx, 540 + Math.cos(a) * 420, 860 + Math.sin(a) * 420 * 0.9, 110, a + Math.PI / 2, u);
  ctx.restore();
  if (u > c1) hq.tag(ctx, 540, 1430, 'COMO UN OJO', { size: 40, fill: '#7dd3fc' });
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  asoma(ctx, o) {
    const { W, H, local, t } = o;
    const top = 760, bed = 1000;
    section(ctx, W, H, top, bed, 470, 900, t);
    // Pez que se asoma y se va hacia lo oscuro.
    fishy(ctx, 680 + 30 * Math.sin(t), 1100 + local * 120, 60, t, { color: '#f59e0b', rot: 1.2 });
    water(ctx, W, H, top, t, { amp: 0.6 }); walls(ctx, W, H, bed, 470, 900);
    const bob = 6 * Math.sin(t * 2);
    boat(ctx, 330, top + 30 + bob, 420, { tilt: 0.06 });
    hq.toon(ctx, 400, top - 60 + bob, 240, { ...HERO, t, seed: 3, lean: 0.35, armL: [0.6, 0.3], armR: [0.6, 0.3], eyes: 'wide', mouth: 'o', brows: 1, look: [1, 1] });
    kit.text(ctx, '?', 690, 1650, { size: 130, fill: '#93c5fd' });
    counter(ctx, '¿EL FONDO?', 'NO SE VE', { color: '#93c5fd' });
  },

  torres(ctx, o) {
    const { W, H, local, t } = o;
    const top = 440, bed = 520, x0 = 360, x1 = 720, px = 3.24;
    section(ctx, W, H, top, bed, x0, x1, t);
    water(ctx, W, H, top, t, { amp: 0.4 }); walls(ctx, W, H, bed, x0, x1);
    const hh = 182 * px, k1 = ease(clamp(local / 0.7)), k2 = ease(clamp((local - 0.9) / 0.7));
    const b1 = 1880, b2 = b1 - hh;
    torreLatino(ctx, 540, lerp(H + hh + 40, b1, k1), hh * 0.98);
    if (k2 > 0) torreLatino(ctx, 540, lerp(H + 2 * hh, b2, k2), hh * 0.98);
    // Regla de 420 m.
    ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(850, bed); ctx.lineTo(850, bed + 420 * px * 0.97); ctx.stroke(); ctx.restore();
    hq.tag(ctx, 880, 900, '+420 M', { size: 36, fill: '#fde047' });
    counter(ctx, k2 > 0.5 ? '2 TORRES' : '1 TORRE', 'CABRÍAN', { color: '#fde047' });
  },

  oxigeno(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), top = 460, bed = 560;
    section(ctx, W, H, top, bed, 330, 750, t);
    water(ctx, W, H, top, t, { amp: 0.4 }); walls(ctx, W, H, bed, 330, 750);
    // Burbujas de oxígeno arriba; desaparecen con la profundidad.
    for (let i = 0; i < 40; i++) { const R = kit.rng(i + 3), x = 340 + R() * 400, y = 560 + pm(R() * 1400 - t * 90, 1400); const a = clamp(1 - (y - 560) / 600); if (a <= 0) continue; ctx.globalAlpha = a; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 7 + R() * 8, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) fishy(ctx, 360 + pm(i * 120 + t * 70, 380), 620 + i * 70, 50, t, { color: ['#f59e0b', '#f472b6', '#facc15', '#34d399'][i], seed: i });
    hq.tag(ctx, 180, 680, 'CON OXÍGENO', { size: 28, fill: '#86efac' });
    if (local >= c1) {
      const k = ease(clamp((local - c1) / 0.6));
      ctx.save(); ctx.globalAlpha = k;
      fishy(ctx, 540, lerp(1400, 1700, ease(clamp((local - c1) / 1.6))), 70, t, { color: '#94a3b8', dead: true, rot: 0.6 });
      hq.tag(ctx, 540, 1500, 'SIN OXÍGENO', { size: 34, fill: '#fca5a5' });
      ctx.restore();
      counter(ctx, 'CASI NADA', 'ABAJO VIVE', { color: '#fca5a5' });
    } else counter(ctx, 'SIN OXÍGENO', 'ADENTRO, CASI', { color: '#fca5a5' });
  },

  existe(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp((local - c1) / 0.6));
    mapSea(ctx, W, H, t);
    const sc = lerp(34, 150, k), P = proj(540, 820, sc, lerp(-101, -88.6, k), lerp(23, 19.2, k));
    landShape(ctx, MEXICO, P);
    const [x, y] = P(-88.25, 18.65);
    if (k > 0.4) blueHole(ctx, x, y, 34, t);
    pin(ctx, x, y - 20, null, { t });
    hq.tag(ctx, x, y + 70, k > 0.5 ? 'BAHÍA DE CHETUMAL' : 'CHETUMAL', { size: 32 });
    counter(ctx, local < c1 ? 'MÉXICO' : "TAAM JA'", local < c1 ? 'Y YA EXISTE, EN' : 'SE LLAMA', { color: '#86efac' });
  },

  hondo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), top = 440, bed = 520;
    section(ctx, W, H, top, bed, 330, 750, t);
    water(ctx, W, H, top, t, { amp: 0.4 }); walls(ctx, W, H, bed, 330, 750);
    // Sensor colgando de un cable que baja y baja.
    const p = ease(clamp(local / (c1 + 0.6))), sy = lerp(560, 1780, p), d = Math.round(420 * p);
    boat(ctx, 540, top + 30 + 5 * Math.sin(t * 2), 220, { hull: '#f97316' });
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(560, top + 20); ctx.lineTo(540, sy); ctx.stroke();
    hq.glow(ctx, 540, sy, 90, 'rgba(253,224,71,A)', 0.6);
    hq.roundRectPath(ctx, 515, sy - 30, 50, 70, 12); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (sy < 1080 || sy > 1380) hq.tag(ctx, 760, sy, `${d} M`, { size: 34, fill: '#fde047' });
    if (local >= c1) { const k = ease(clamp((local - c1) / 0.5)); ctx.globalAlpha = k; kit.text(ctx, '?', 540, 1650 + 10 * Math.sin(t * 3), { size: 150, fill: '#93c5fd' }); ctx.globalAlpha = 1; }
    counter(ctx, local < c1 ? 'EL MÁS HONDO' : 'SIN FONDO', local < c1 ? 'DEL MUNDO' : 'TODAVÍA', { color: '#fde047' });
  },
};
