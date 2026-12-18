// Short 114: ¿y si hubiera un lago en el fondo del mar? («jacuzzi de la desesperación», Golfo de México)
// Datos: laguna de salmuera a ≈ 1,000 m de profundidad, de ≈ 30 m de diámetro y 3–4 m de hondo; su agua es ≈ 4 veces
// más salada que el mar (más pesada: no se mezcla), sin oxígeno y con metano. Los animales que caen adentro mueren;
// en la orilla viven mejillones, cangrejos y gusanos. Le pusieron el nombre los científicos que la exploraron (2015).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { MEXICO, CUBA, proj, landShape, mapSea, pin } from '../../engine2d/maps.js';
import { deep, seabed, crab, mussel, fishy, pm } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
/** Laguna de salmuera vista en perspectiva: orilla de mejillones, superficie plateada con olitas. */
function pool(ctx, cx, cy, rx, ry, t, { rim = 1 } = {}) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 26, ry + 16, 0, 0, TAU); ctx.fillStyle = '#57534e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  ctx.fillStyle = hq.vgrad(ctx, 0, cy - ry, cy + ry, [[0, '#94a3b8'], [0.5, '#475569'], [1, '#1e293b']]); ctx.fill();
  ctx.save(); ctx.clip();
  hq.glow(ctx, cx - rx * 0.3, cy - ry * 0.2, rx * 0.6, 'rgba(226,232,240,A)', 0.35);
  ctx.strokeStyle = 'rgba(241,245,249,0.6)'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { const yy = cy - ry + (i + 0.5) * (2 * ry / 6); ctx.beginPath(); for (let x = cx - rx; x <= cx + rx; x += 20) ctx.lineTo(x, yy + 4 * Math.sin(x * 0.04 + t * 3 + i)); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#f1f5f9'; ctx.stroke();
  // Mejillones en la orilla.
  if (rim > 0) for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, x = cx + Math.cos(a) * (rx + 14), y = cy + Math.sin(a) * (ry + 9); mussel(ctx, x, y, 14 * rim, a + Math.PI / 2, i % 3 ? '#334155' : '#78716c'); }
  ctx.restore();
}

/** Minisubmarino de investigación con reflector. */
function minisub(ctx, x, y, w, t, { beam = [0.9, 380] } = {}) {
  ctx.save(); ctx.translate(x, y + 8 * Math.sin(t * 1.4));
  ctx.save(); ctx.rotate(beam[0]); ctx.beginPath(); ctx.moveTo(w * 0.4, 0); ctx.lineTo(w * 0.4 + beam[1] * 3, -beam[1]); ctx.lineTo(w * 0.4 + beam[1] * 3, beam[1]); ctx.closePath();
  const g = ctx.createLinearGradient(w * 0.4, 0, w * 0.4 + beam[1] * 3, 0); g.addColorStop(0, 'rgba(254,249,195,0.45)'); g.addColorStop(1, 'rgba(254,249,195,0)'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  hq.roundRectPath(ctx, -w * 0.5, -w * 0.22, w, w * 0.44, w * 0.2); ctx.fillStyle = hq.vgrad(ctx, 0, -w * 0.22, w * 0.22, [[0, '#fde047'], [1, '#ca8a04']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(w * 0.28, -w * 0.02, w * 0.14, 0, TAU); ctx.fillStyle = '#7dd3fc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444'; ctx.fillRect(-w * 0.1, -w * 0.34, w * 0.18, w * 0.12); ctx.strokeRect(-w * 0.1, -w * 0.34, w * 0.18, w * 0.12);
  ctx.beginPath(); ctx.arc(w * 0.42, w * 0.12, w * 0.05, 0, TAU); ctx.fillStyle = '#fef9c3'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

/** Corte de lado: agua de mar arriba, salmuera abajo (más pesada), sin mezclarse. */
function layers(ctx, W, H, y, t) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#334155'], [1, '#0f172a']]); ctx.fillRect(-60, y, W + 120, H - y + 60);
  ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = '#e2e8f0'; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, y + 6 * Math.sin(x * 0.02 + t * 2)); ctx.stroke(); ctx.restore();
}

const USA = [[-98, 26], [-97.2, 27.8], [-94, 29.6], [-91.5, 29.3], [-89.4, 29], [-89, 30.3], [-85, 29.7], [-83, 29], [-82.5, 27.5], [-81, 25.2], [-80.1, 26], [-80.5, 28.5], [-81.5, 31], [-81, 33], [-75, 36], [-75, 45], [-110, 45], [-110, 32], [-106, 31.8], [-103, 29], [-100, 28], [-99.5, 27]];

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.6));
  deep(ctx, W, H, u, { top: '#0c4a6e', bottom: '#020617' });
  seabed(ctx, W, H, 800, { seed: 3, top: '#57534e', bottom: '#1c1917', wav: 12 });
  pool(ctx, 540, 930, 430, 92, u);
  minisub(ctx, 230, 560, 230, u, { beam: [0.85, 300] });
  for (let i = 0; i < 2; i++) crab(ctx, 160 + i * 760, 1060 + i * 10, 60, u, { seed: i });
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 540, 1500, 'A 1,000 M DE HONDO', { size: 40, fill: '#7dd3fc' }); ctx.globalAlpha = 1; }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  salada(ctx, o) {
    const { W, H, local, t } = o;
    deep(ctx, W, H, t, { top: '#0e7490', bottom: '#0c4a6e' });
    layers(ctx, W, H, 1000, t);
    hq.tag(ctx, 540, 820, 'AGUA DE MAR', { size: 34, fill: '#7dd3fc' });
    hq.tag(ctx, 540, 1500, 'SALMUERA', { size: 34, fill: '#e2e8f0' });
    // Cubos de sal cayendo a la capa de abajo.
    for (let i = 0; i < 12; i++) { const R = kit.rng(i + 4), x = 80 + R() * 920, y = 1060 + pm(R() * 800 + t * 60, 800); ctx.save(); ctx.translate(x, y); ctx.rotate(t + i); ctx.fillStyle = '#f8fafc'; ctx.fillRect(-12, -12, 24, 24); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.strokeRect(-12, -12, 24, 24); ctx.restore(); }
    // Una gota de agua de mar que rebota sobre la salmuera (no se mezcla).
    const b = Math.abs(Math.sin(t * 3)) * 160; ctx.beginPath(); ctx.arc(540, 980 - b, 30, 0, TAU); ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    void local;
    counter(ctx, '4 VECES', 'MÁS SALADA QUE EL MAR', { color: '#e2e8f0' });
  },

  trampa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    deep(ctx, W, H, t);
    seabed(ctx, W, H, 800, { seed: 5, top: '#57534e', bottom: '#1c1917', wav: 10 });
    pool(ctx, 540, 930, 460, 100, t);
    if (local < c1) {
      fishy(ctx, 540 + 120 * Math.sin(t), 620, 70, t, { color: '#f59e0b' });
      counter(ctx, 'SIN OXÍGENO', 'EL LAGO NO TENDRÍA', { color: '#fca5a5' });
    } else {
      const k = ease(clamp((local - c1) / 1.2));
      fishy(ctx, 540, lerp(620, 940, k), 70, t, { color: k > 0.8 ? '#94a3b8' : '#f59e0b', dead: k > 0.8, rot: lerp(0, 0.6, k) });
      if (k > 0.8) hq.tag(ctx, 540, 1500, 'YA NO SALE', { size: 38, fill: '#fca5a5' });
      counter(ctx, 'NO SALE', 'EL PEZ QUE CAE', { color: '#fca5a5' });
    }
  },

  orilla(ctx, o) {
    const { W, H, t } = o;
    deep(ctx, W, H, t);
    seabed(ctx, W, H, 800, { seed: 7, top: '#57534e', bottom: '#1c1917', wav: 10 });
    pool(ctx, 540, 1060, 520, 120, t, { rim: 1.5 });
    // Comida que cae desde arriba (nieve marina) y cangrejos que la atrapan.
    ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 16; i++) { const R = kit.rng(i + 50), x = 80 + R() * 920, y = 400 + pm(R() * 600 + t * 80, 560); ctx.beginPath(); ctx.arc(x, y, 6 + R() * 6, 0, TAU); ctx.fill(); }
    crab(ctx, 180, 960, 110, t, { seed: 1 }); crab(ctx, 900, 980, 100, t, { seed: 2, color: '#f97316' }); crab(ctx, 640, 900, 80, t, { seed: 3 });
    crab(ctx, 300, 1560, 140, t, { seed: 4 });
    for (let i = 0; i < 8; i++) mussel(ctx, 620 + i * 50, 1600 + (i % 2) * 30, 30, 0.2 * i, '#334155');
    counter(ctx, 'CANGREJOS', 'EN LA ORILLA VIVIRÍAN', { color: '#fdba74' });
  },

  existe(ctx, o) {
    const { W, H, local, t } = o;
    mapSea(ctx, W, H, t);
    const P = proj(540, 820, 40, -91, 25);
    landShape(ctx, MEXICO, P); landShape(ctx, CUBA, P); landShape(ctx, USA, P, { fill: ['#bef264', '#4d7c0f'] });
    { const [ux, uy] = P(-92, 31.5); hq.tag(ctx, ux, uy, 'EE. UU.', { size: 30 }); }
    const [x, y] = P(-91.3, 27.7), k = ease(clamp(local / 0.6));
    ctx.save(); ctx.globalAlpha = k; pin(ctx, x, y, null, { t }); hq.tag(ctx, x, y + 60, 'AQUÍ, A 1,000 M', { size: 32, fill: '#7dd3fc' }); ctx.restore();
    { const [mx, my] = P(-101, 22.5); hq.tag(ctx, mx, my, 'MÉXICO', { size: 34 }); }
    counter(ctx, 'EL GOLFO', 'Y YA EXISTE, EN', { color: '#86efac' });
  },

  nombre(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    deep(ctx, W, H, t);
    seabed(ctx, W, H, 800, { seed: 3, top: '#57534e', bottom: '#1c1917', wav: 12 });
    pool(ctx, 540, 930, 430, 92, t);
    // Burbujas de metano, como un jacuzzi.
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; for (let i = 0; i < 22; i++) { const R = kit.rng(i + 9), x = 200 + R() * 680, u = pm(t * 0.7 + R(), 1); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x + 10 * Math.sin(t * 3 + i), 920 - u * 420, 8 + R() * 10, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    minisub(ctx, 820, 560, 220, t, { beam: [2.3, 280] });
    if (local < c1) counter(ctx, 'UN NOMBRE', 'LOS CIENTÍFICOS LE PUSIERON', { color: '#fde047' });
    else {
      const k = ease(clamp((local - c1) / 0.5));
      ctx.save(); ctx.globalAlpha = k; hq.tag(ctx, 540, 1460, 'JACUZZI DE LA', { size: 46, fill: '#fde047' }); hq.tag(ctx, 540, 1560, 'DESESPERACIÓN', { size: 46, fill: '#fde047' }); ctx.restore();
      counter(ctx, 'JACUZZI', 'LE DICEN EL', { color: '#fde047' });
    }
  },
};
