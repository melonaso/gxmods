// Piezas compartidas de la tanda del mar 108–115: Torre Latinoamericana, mamut, venado, cangrejo, almeja, pájaro,
// remolino visto desde arriba, columna de vapor volcánico, choza, hueso, submarino Nautilus, fondo marino y huesos.
// Coordenadas lógicas (1080×1920). Todo funciona con t negativo (tramo de bucle del gancho).
import * as hq from './hq.js';
import * as kit from './kit.js';
import { TAU, INK, clamp, ease, lerp, mixc } from './props.js';

const pm = (a, m) => ((a % m) + m) % m;

/** Torre Latinoamericana (182 m sin antena): vidrio azul con remates escalonados. */
export function torreLatino(ctx, x, base, hh, { a = 1 } = {}) {
  if (a <= 0) return;
  const w = hh * 0.2;
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = Math.max(3, hh * 0.008); ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const seg = [[0, 0.78, 1], [0.78, 0.88, 0.8], [0.88, 0.95, 0.6], [0.95, 1, 0.4]];
  for (const [p, q, k] of seg) { const ww = w * k, y0 = base - hh * q, y1 = base - hh * p; ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, '#93c5fd'], [1, '#1d4ed8']]); ctx.fillRect(x - ww / 2, y0, ww, y1 - y0); ctx.strokeRect(x - ww / 2, y0, ww, y1 - y0); }
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let y = base - 6; y > base - hh * 0.78; y -= Math.max(4, hh * 0.022)) { ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); } for (const f of [-0.25, 0, 0.25]) { ctx.moveTo(x + f * w, base); ctx.lineTo(x + f * w, base - hh * 0.78); } ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, base - hh); ctx.lineTo(x, base - hh * 1.08); ctx.lineWidth = Math.max(3, hh * 0.01); ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

/** Mamut lanudo de perfil (mira a la derecha con dir 1). (x, y) = suelo bajo el centro; s ≈ alto total. */
export function mammoth(ctx, x, y, s, t, { dir = 1, walk = 1, color = '#7c4a24' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const L = Math.max(3, s * 0.018), dark = hq.shade(color, -0.25), sw = Math.sin(t * 5) * walk;
  // Patas (las de atrás, más oscuras).
  const leg = (lx, ph, c) => { const d = 0.05 * s * Math.sin(t * 5 + ph) * walk; hq.roundRectPath(ctx, lx - s * 0.075 + d, -s * 0.42, s * 0.15, s * 0.42, s * 0.05); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke(); };
  leg(-s * 0.3, 0, dark); leg(s * 0.2, Math.PI, dark);
  // Cuerpo con joroba.
  ctx.beginPath(); ctx.moveTo(-s * 0.52, -s * 0.38); ctx.bezierCurveTo(-s * 0.6, -s * 0.85, -s * 0.15, -s * 1.02, s * 0.12, -s * 0.95);
  ctx.bezierCurveTo(s * 0.38, -s * 0.9, s * 0.45, -s * 0.6, s * 0.38, -s * 0.36); ctx.quadraticCurveTo(0, -s * 0.28, -s * 0.52, -s * 0.38); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -s, -s * 0.3, [[0, hq.shade(color, 0.15)], [1, dark]]); ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  // Pelo largo colgando.
  ctx.strokeStyle = 'rgba(41,22,10,0.55)'; ctx.lineWidth = L * 0.8;
  for (let i = 0; i < 9; i++) { const px = lerp(-s * 0.45, s * 0.3, i / 8); ctx.beginPath(); ctx.moveTo(px, -s * 0.5); ctx.lineTo(px + s * 0.02 * Math.sin(t * 3 + i), -s * 0.3); ctx.stroke(); }
  leg(-s * 0.18, Math.PI, color); leg(s * 0.3, 0, color);
  // Cabeza en domo.
  ctx.beginPath(); ctx.ellipse(s * 0.42, -s * 0.82, s * 0.2, s * 0.22, 0.2, 0, TAU); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  // Trompa.
  ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.72); ctx.bezierCurveTo(s * 0.68, -s * 0.5, s * 0.6, -s * 0.25, s * (0.66 + 0.03 * sw), -s * 0.12);
  ctx.lineWidth = s * 0.09; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.09 - L * 2; ctx.strokeStyle = color; ctx.stroke();
  // Colmillo curvo.
  ctx.beginPath(); ctx.moveTo(s * 0.52, -s * 0.66); ctx.bezierCurveTo(s * 0.62, -s * 0.38, s * 0.9, -s * 0.4, s * 0.88, -s * 0.62);
  ctx.lineWidth = s * 0.05; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.05 - L * 1.6; ctx.strokeStyle = '#fef3c7'; ctx.stroke();
  // Oreja y ojo.
  ctx.beginPath(); ctx.ellipse(s * 0.32, -s * 0.8, s * 0.07, s * 0.09, 0, 0, TAU); ctx.fillStyle = dark; ctx.fill(); ctx.lineWidth = L * 0.8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.47, -s * 0.86, s * 0.022, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

/** Venado de perfil (mira a la derecha con dir 1). s ≈ alto hasta los cuernos. */
export function deer(ctx, x, y, s, t, { dir = 1, run = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const L = Math.max(3, s * 0.02), c = '#b45309', d = '#78350f';
  const leg = (lx, ph, col) => { const a = run ? 0.5 * Math.sin(t * 12 + ph) : 0.06 * Math.sin(t * 2 + ph); ctx.save(); ctx.translate(lx, -s * 0.42); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.42); ctx.lineWidth = s * 0.05; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.05 - L * 1.4; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
  leg(-s * 0.22, 0, d); leg(s * 0.16, 1.6, d);
  ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.3, s * 0.13, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(-s * 0.29, -s * 0.55, s * 0.05, s * 0.04, 0, 0, TAU); ctx.fill();
  leg(-s * 0.15, 3.1, c); leg(s * 0.22, 4.7, c);
  // Cuello y cabeza.
  ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.55); ctx.lineTo(s * 0.3, -s * 0.8); ctx.lineWidth = s * 0.1; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.1 - L * 2; ctx.strokeStyle = c; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(s * 0.36, -s * 0.82, s * 0.11, s * 0.065, 0.35, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.36, -s * 0.85, s * 0.016, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  // Cuernos.
  ctx.strokeStyle = '#57534e'; ctx.lineWidth = L * 1.2;
  ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.88); ctx.lineTo(s * 0.22, -s * 1.05); ctx.lineTo(s * 0.12, -s * 1.12); ctx.moveTo(s * 0.22, -s * 1.05); ctx.lineTo(s * 0.28, -s * 1.15); ctx.moveTo(s * 0.26, -s * 0.97); ctx.lineTo(s * 0.36, -s * 1.04); ctx.stroke();
  ctx.restore();
}

/** Cangrejo visto de frente. */
export function crab(ctx, x, y, s, t, { color = '#ef4444', seed = 0 } = {}) {
  ctx.save(); ctx.translate(x + 6 * Math.sin(t * 2 + seed), y); ctx.lineCap = 'round';
  const L = Math.max(3, s * 0.05);
  ctx.strokeStyle = INK; ctx.lineWidth = L * 1.4;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const k = Math.sin(t * 8 + i + seed) * 0.1; ctx.beginPath(); ctx.moveTo(sd * s * 0.3, -s * 0.15 + i * s * 0.1); ctx.lineTo(sd * s * 0.62, -s * 0.2 + i * s * 0.14 + k * s); ctx.lineTo(sd * s * 0.72, s * 0.08 + i * s * 0.05); ctx.stroke(); }
  for (const sd of [-1, 1]) { const k = 0.15 * Math.sin(t * 4 + sd + seed); ctx.beginPath(); ctx.moveTo(sd * s * 0.3, -s * 0.3); ctx.lineTo(sd * s * 0.55, -s * (0.6 + k)); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * s * 0.58, -s * (0.7 + k), s * 0.16, s * 0.12, sd * 0.4, 0, TAU); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = L; ctx.stroke(); ctx.lineWidth = L * 1.4; }
  ctx.beginPath(); ctx.ellipse(0, -s * 0.2, s * 0.38, s * 0.24, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -s * 0.44, s * 0.04, [[0, hq.shade(color, 0.2)], [1, hq.shade(color, -0.25)]]); ctx.fill(); ctx.lineWidth = L; ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * 0.1, -s * 0.38); ctx.lineTo(sd * s * 0.13, -s * 0.52); ctx.stroke(); ctx.beginPath(); ctx.arc(sd * s * 0.13, -s * 0.55, s * 0.06, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(sd * s * 0.13, -s * 0.55, s * 0.025, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}

/** Almeja / mejillón cerrado. */
export function mussel(ctx, x, y, s, rot = 0, color = '#334155') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -s * 0.5, s * 0.5, [[0, hq.shade(color, 0.3)], [1, color]]); ctx.fill(); ctx.lineWidth = Math.max(3, s * 0.12); ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(2, s * 0.06); for (const k of [0.4, 0.7]) { ctx.beginPath(); ctx.ellipse(0, 0, s * k, s * 0.5 * k, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.restore();
}

/** Pájaro en vuelo (gaviota simple). */
export function bird(ctx, x, y, s, t, { color = '#f8fafc', seed = 0 } = {}) {
  const f = Math.sin(t * 9 + seed) * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-s, -s * (0.2 + f)); ctx.quadraticCurveTo(-s * 0.45, -s * (0.45 + f * 0.5), 0, 0); ctx.quadraticCurveTo(s * 0.45, -s * (0.45 + f * 0.5), s, -s * (0.2 + f));
  ctx.lineWidth = s * 0.28; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.16; ctx.strokeStyle = color; ctx.stroke();
  ctx.restore();
}

/** Remolino visto desde arriba (o en perspectiva con sy < 1). k = fuerza 0..1 (0 = agua quieta). */
export function whirl(ctx, cx, cy, R, t, { k = 1, sy = 1, dark = '#0c4a6e', light = '#38bdf8' } = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, sy);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, mixc('#0e7490', '#020617', k)); g.addColorStop(0.35, mixc('#0e7490', dark, k)); g.addColorStop(1, 'rgba(14,116,144,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  if (k > 0) {
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 5; arm++) {
      const a0 = arm * TAU / 5 - t * 2.2 * k;
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const u = i / 60, r = R * (0.05 + 0.95 * u), a = a0 + (1 - u) * 5.2 * k; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.lineWidth = pass ? R * 0.025 : R * 0.05; ctx.strokeStyle = pass ? `rgba(240,249,255,${0.75 * k})` : `rgba(56,189,248,${0.45 * k})`; ctx.stroke();
      }
    }
    // Espuma que gira.
    const Rn = kit.rng(9); ctx.fillStyle = `rgba(255,255,255,${0.85 * k})`;
    for (let i = 0; i < 40; i++) { const r = R * (0.2 + 0.75 * Rn()), a = Rn() * TAU - t * (2.6 * k) * (R / r) * 0.5; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, R * 0.03, R * 0.012, a + Math.PI / 2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = `rgba(2,6,23,${0.9 * k})`; ctx.beginPath(); ctx.arc(0, 0, R * 0.1 * k, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = light;
}

/** Columna de vapor y ceniza que sale del mar (erupción submarina). (x, y) = base en la superficie; h = alto. */
export function plume(ctx, x, y, h, t, { a = 1, ash = 0.5 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 26; i++) {
    const u = pm(t * 0.22 + i / 26, 1), py = y - u * h, px = x + Math.sin(i * 1.7 + t * 0.8) * 30 * u + u * u * 120, r = 40 + u * 170;
    const c = mixc('#f8fafc', '#475569', clamp(ash * (1 - u) + 0.15 * (i % 3)));
    ctx.globalAlpha = a * (0.95 - 0.55 * u); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15,23,42,0.25)'; ctx.stroke();
  }
  // Rocas que salen volando.
  ctx.globalAlpha = a; ctx.fillStyle = '#1c1917';
  for (let i = 0; i < 8; i++) { const u = pm(t * 0.7 + i / 8, 1), dx = (i % 2 ? 1 : -1) * (60 + i * 25) * u, py = y - 700 * u + 900 * u * u; ctx.beginPath(); ctx.arc(x + dx, py, 9 + (i % 3) * 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Choza de pieles/ramas (prehistoria). */
export function hut(ctx, x, base, s, { smoke = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.55, 0); ctx.quadraticCurveTo(-s * 0.4, -s * 0.7, 0, -s * 0.9); ctx.quadraticCurveTo(s * 0.4, -s * 0.7, s * 0.55, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -s * 0.9, 0, [[0, '#d6a46c'], [1, '#92400e']]); ctx.fill(); ctx.lineWidth = Math.max(3, s * 0.03); ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.12, 0); ctx.quadraticCurveTo(0, -s * 0.5, s * 0.12, 0); ctx.closePath(); ctx.fillStyle = '#3f1d0b'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.08, -s * 0.86); ctx.lineTo(-s * 0.18, -s * 1.05); ctx.moveTo(s * 0.08, -s * 0.86); ctx.lineTo(s * 0.18, -s * 1.05); ctx.stroke();
  if (smoke) for (let i = 0; i < 5; i++) { const u = pm(t * 0.4 + i / 5, 1); ctx.globalAlpha = smoke * 0.5 * (1 - u); ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(s * 0.05 + 20 * Math.sin(t + i) * u, -s * 1.05 - u * s * 0.9, 12 + u * 30, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Hueso de caricatura. */
export function bone(ctx, x, y, s, rot = 0, color = '#f5f5f4') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineWidth = Math.max(3, s * 0.08); ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.rect(-s * 0.5, -s * 0.09, s, s * 0.18); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * s * 0.52, sy * s * 0.1, s * 0.13, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillRect(-s * 0.5, -s * 0.07, s, s * 0.14);
  ctx.restore();
}

/** Submarino al estilo del Nautilus (casco de hierro con aleta y ojos de buey). */
export function nautilus(ctx, x, y, w, { rot = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round'; const L = Math.max(4, w * 0.012);
  ctx.beginPath(); ctx.moveTo(-w * 0.5, 0); ctx.bezierCurveTo(-w * 0.35, -w * 0.16, w * 0.3, -w * 0.16, w * 0.5, 0); ctx.bezierCurveTo(w * 0.3, w * 0.14, -w * 0.35, w * 0.14, -w * 0.5, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -w * 0.15, w * 0.13, [[0, '#94a3b8'], [0.5, '#475569'], [1, '#1e293b']]); ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  // Remaches.
  ctx.fillStyle = 'rgba(15,23,42,0.5)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-w * 0.38 + i * w * 0.07, w * 0.02, w * 0.007, 0, TAU); ctx.fill(); }
  // Torre y aleta dentada en el lomo.
  hq.roundRectPath(ctx, -w * 0.06, -w * 0.2, w * 0.16, w * 0.09, w * 0.02); ctx.fillStyle = '#334155'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.35, -w * 0.09); for (let i = 0; i < 6; i++) { ctx.lineTo(-w * 0.32 + i * w * 0.045, -w * 0.15); ctx.lineTo(-w * 0.29 + i * w * 0.045, -w * 0.1); } ctx.fillStyle = '#334155'; ctx.fill(); ctx.stroke();
  // Ojos de buey encendidos.
  for (let i = 0; i < 4; i++) { const px = -w * 0.15 + i * w * 0.11; hq.glow(ctx, px, -w * 0.03, w * 0.05, 'rgba(253,224,71,A)', 0.5); ctx.beginPath(); ctx.arc(px, -w * 0.03, w * 0.025, 0, TAU); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.stroke(); }
  // Hélice.
  const sp = Math.sin(t * 20); ctx.beginPath(); ctx.ellipse(-w * 0.53, 0, w * 0.015, w * 0.07 * Math.abs(sp) + 2, 0, 0, TAU); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.stroke();
  // Espolón al frente.
  ctx.beginPath(); ctx.moveTo(w * 0.48, -w * 0.02); ctx.lineTo(w * 0.62, 0); ctx.lineTo(w * 0.48, w * 0.02); ctx.closePath(); ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Fondo del mar profundo (oscuro, con nieve marina). */
export function deep(ctx, W, H, t, { top = '#0c4a6e', bottom = '#020617', snow = 1 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, top], [1, bottom]]); ctx.fillRect(-60, -60, W + 120, H + 120);
  if (snow > 0) { const R = kit.rng(31); ctx.fillStyle = `rgba(226,232,240,${0.45 * snow})`; for (let i = 0; i < 70; i++) { const x = R() * W, sp = 20 + R() * 30, y = pm(R() * H + t * sp, H); ctx.beginPath(); ctx.arc(x + 8 * Math.sin(t + i), y, 2 + R() * 3, 0, TAU); ctx.fill(); } }
}

/** Fondo de arena con piedras (desde y hasta abajo). */
export function seabed(ctx, W, H, y, { seed = 4, top = '#a8a29e', bottom = '#44403c', wav = 18 } = {}) {
  const f = (x) => y + wav * Math.sin(x * 0.006 + seed) + wav * 0.5 * Math.sin(x * 0.017 + seed * 2);
  ctx.beginPath(); ctx.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 24) ctx.lineTo(x, f(x)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y - wav, H, [[0, top], [1, bottom]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  const R = kit.rng(seed); for (let i = 0; i < 14; i++) { const x = R() * W, r = 10 + R() * 26; ctx.beginPath(); ctx.ellipse(x, f(x) + 30 + R() * 160, r, r * 0.6, 0, 0, TAU); ctx.fillStyle = 'rgba(41,37,36,0.35)'; ctx.fill(); }
}

/** Pez muy simple (silueta con ojo). dead = ojos de X. */
export function fishy(ctx, x, y, s, t, { color = '#f59e0b', dir = 1, dead = false, seed = 0, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir, 1); const L = Math.max(3, s * 0.08), w = dead ? 0 : Math.sin(t * 10 + seed) * 0.25;
  ctx.beginPath(); ctx.moveTo(-s * 0.45, 0); ctx.lineTo(-s * 0.8, -s * (0.28 + w)); ctx.lineTo(-s * 0.8, s * (0.28 - w)); ctx.closePath(); ctx.fillStyle = hq.shade(color, -0.2); ctx.fill(); ctx.lineWidth = L; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.5, s * 0.28, 0, 0, TAU); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  if (dead) { ctx.lineWidth = L * 0.8; ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.1); ctx.lineTo(s * 0.34, s * 0.02); ctx.moveTo(s * 0.34, -s * 0.1); ctx.lineTo(s * 0.22, s * 0.02); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(s * 0.28, -s * 0.05, s * 0.07, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 0.3, -s * 0.05, s * 0.03, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}

/** Tache rojo (para «no es el viento», etc.). */
export function cross(ctx, x, y, r, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [w, c] of [[r * 0.32, INK], [r * 0.2, '#ef4444']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
  ctx.restore();
}

/** Flecha gruesa con borde. */
export function arrow(ctx, x0, y0, x1, y1, { color = '#fde047', lw = 16 } = {}) {
  const a = Math.atan2(y1 - y0, x1 - x0), hl = lw * 2.4;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[lw + 10, INK], [lw, color]]) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * hl * 0.6, y1 - Math.sin(a) * hl * 0.6); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.5) * hl, y1 - Math.sin(a - 0.5) * hl); ctx.lineTo(x1 - Math.cos(a + 0.5) * hl, y1 - Math.sin(a + 0.5) * hl); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (w > lw) { ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  ctx.restore();
}

/** Polígono suavizado en coordenadas de pantalla (para mapas dibujados a mano). */
export function blob(ctx, pts, { fill = '#86efac', fill2 = null, lw = 6, stroke = INK } = {}) {
  ctx.beginPath(); const n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); }
  const p = pts[0], q = pts[1 % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); ctx.closePath();
  if (fill2) { const ys = pts.map((v) => v[1]); ctx.fillStyle = hq.vgrad(ctx, 0, Math.min(...ys), Math.max(...ys), [[0, fill], [1, fill2]]); } else ctx.fillStyle = fill;
  ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export { TAU, INK, clamp, ease, lerp, mixc, pm };
