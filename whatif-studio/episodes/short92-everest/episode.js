// Short 92 (El mar · 10): ¿y si metiéramos el Everest en el fondo del mar?
// Cuentas: fosa de las Marianas (abismo Challenger) ≈ 10,935 m; Everest ≈ 8,849 m → 10,935 − 8,849 = 2,086 m de agua
// encima de la cima («más de dos kilómetros»). Presión en el fondo: ≈ 1 atm cada 10 m → ~1,090 atm ≈ 1,100 kg por cm²
// (en la playa, ~1 kg por cm²): «mil veces más», como un coche sobre una uña (~1 cm²). La luz del Sol casi no pasa de
// ~200 m y no llega a 1,000 m. 23 ene 1960: Jacques Piccard y Don Walsh bajaron en el batiscafo Trieste en 4 h 47 min.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, fish } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, splash } from '../../engine2d/fx.js';
import { ruler } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

function everest(ctx, x, base, w, h) {
  const path = () => { ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.18, base - h * 0.62); ctx.lineTo(x - w * 0.06, base - h * 0.7); ctx.lineTo(x + w * 0.02, base - h); ctx.lineTo(x + w * 0.14, base - h * 0.78); ctx.lineTo(x + w * 0.24, base - h * 0.74); ctx.lineTo(x + w / 2, base); };
  path(); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#94a3b8'], [1, '#334155']]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x - w, base - h * 0.55); for (let xx = x - w; xx <= x + w; xx += 24) ctx.lineTo(xx, base - h * 0.55 + 22 * Math.sin(xx * 0.05)); ctx.lineTo(x + w, base - h - 20); ctx.lineTo(x - w, base - h - 20); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill();
  ctx.fillStyle = 'rgba(15,23,42,0.18)'; ctx.beginPath(); ctx.moveTo(x + w * 0.02, base - h); ctx.lineTo(x + w / 2, base); ctx.lineTo(x + w * 0.1, base); ctx.closePath(); ctx.fill();
  ctx.restore();
  path(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}
// Corte del mar: azul claro arriba, negro abajo.
function seaCol(ctx, W, y0, y1, { light = 1 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, '#38bdf8'], [0.25, '#0369a1'], [0.6, '#0c1e3e'], [1, '#020617']]); ctx.fillRect(-60, y0, W + 120, y1 - y0);
  if (light > 0) { ctx.save(); ctx.globalAlpha = 0.14 * light; ctx.fillStyle = '#e0f2fe'; for (let i = 0; i < 6; i++) { const x = 80 + i * 190; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 70, y0); ctx.lineTo(x - 80, y0 + (y1 - y0) * 0.45); ctx.lineTo(x - 150, y0 + (y1 - y0) * 0.45); ctx.closePath(); ctx.fill(); } ctx.restore(); }
}
function surfaceLine(ctx, W, y, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, y + 8 * Math.sin(x * 0.02 + t * 2)); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, y + 12 + 8 * Math.sin(x * 0.02 + t * 2)); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(224,242,254,0.7)'; ctx.stroke(); ctx.restore();
}
function boat(ctx, x, y, w, t, { rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y + 5 * Math.sin(t * 2)); ctx.rotate(rot + 0.04 * Math.sin(t * 1.7)); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-w / 2, -w * 0.16); ctx.lineTo(w / 2, -w * 0.16); ctx.lineTo(w * 0.38, 0); ctx.lineTo(-w * 0.4, 0); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444'; ctx.fillRect(-w / 2 + 10, -w * 0.09, w - 20, w * 0.04);
  ctx.restore();
}
function anglerfish(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  const lx = -150, ly = -120 + 10 * Math.sin(t * 2);
  ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(-120, -160, lx, ly); ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [r, a] of [[70, 0.12], [36, 0.3], [16, 0.9]]) { ctx.fillStyle = `rgba(190,242,100,${a * (0.8 + 0.2 * Math.sin(t * 5))})`; ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.fill(); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(160, -50); ctx.lineTo(160, 50); ctx.closePath(); ctx.fillStyle = '#334155'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 80, 0, 0, TAU); ctx.fillStyle = '#475569'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-110, -10); ctx.quadraticCurveTo(-60, 40, -20, 30); ctx.lineTo(-110, 30); ctx.closePath(); ctx.fillStyle = '#0f172a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 5; i++) { const xx = -104 + i * 18; ctx.beginPath(); ctx.moveTo(xx, -6); ctx.lineTo(xx + 7, 16); ctx.lineTo(xx + 14, -6); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.arc(-50, -30, 16, 0, TAU); ctx.fillStyle = '#fef9c3'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-54, -30, 7, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
// Batiscafo Trieste: flotador grande arriba y la esfera de los pasajeros abajo.
function trieste(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + 6 * Math.sin(t * 1.3)); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, -260, -150, 520, 150, 75); ctx.fillStyle = hq.vgrad(ctx, 0, -150, 0, [[0, '#e5e7eb'], [1, '#94a3b8']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(-60, -200, 120, 52); ctx.strokeRect(-60, -200, 120, 52);
  ctx.fillStyle = '#475569'; ctx.fillRect(-20, 0, 40, 30); ctx.strokeRect(-20, 0, 40, 30);
  ctx.beginPath(); ctx.arc(0, 110, 90, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, 20, 200, [[0, '#cbd5e1'], [1, '#64748b']]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-24, 106, 30, 0, TAU); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = HERO.skin; ctx.beginPath(); ctx.arc(-30, 108, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-14, 104, 12, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(254,240,138,0.16)'; ctx.beginPath(); ctx.moveTo(60, 120); ctx.lineTo(420, 40); ctx.lineTo(420, 300); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // El Everest baja del cielo y se hunde en el mar; el agua salta a los lados y el barco se mece.
    const c1 = cue(1), S0 = 820, k = ease(clamp((local + 0.3) / 3.6)), peak = lerp(250, 760, k);
    ctx.save(); kit.shake(ctx, 5 * (1 - k * 0.5), t); hq.camera(ctx, 1.06 + 0.03 * clamp(local / 4), 540, 900);
    skyGrad(ctx, W, -60, S0, [[0, '#0ea5e9'], [1, '#e0f2fe']]);
    cloudBands(ctx, W, t, 420, { a: 0.5, seed: 3 });
    seaCol(ctx, W, S0, H + 60);
    ctx.save(); ctx.globalAlpha = 0.92; everest(ctx, 520, peak + 1500, 1300, 1500); ctx.restore();
    ctx.fillStyle = 'rgba(14,116,144,0.38)'; ctx.fillRect(-60, S0, W + 120, H);
    surfaceLine(ctx, W, S0, t);
    for (let i = 0; i < 4; i++) { const kk = clamp((local + 0.3 - i * 0.6) / 1.4), sd = i % 2 ? 1 : -1; splash(ctx, 520 + sd * (220 + 60 * i), S0, kk, 320, { seed: 2 + i }); }
    ctx.restore();
    // Él en un barquito, mirando la punta.
    boat(ctx, 790, 1800, 420, t, { rot: -0.05 });
    hq.toon(ctx, 790, 1740 + 5 * Math.sin(t * 2), 360, { ...HEROC, t, seed: 3, armL: [1.4, 0.5], armR: [2.2, 0.6], eyes: 'wide', mouth: 'o', look: [-0.8, -0.8] });
    ctx.fillStyle = 'rgba(14,116,144,0.55)'; ctx.fillRect(-60, 1800, W + 120, H);
    surfaceLine(ctx, W, 1800, t, 0.8);
    if (peak < 700) hq.tag(ctx, 210, 600, 'EVEREST', { size: 42, fill: '#e2e8f0' });
    if (local > c1 - 0.1) hq.bubble(ctx, 330, 1520, 380, 96, 640, 1480, '¿LA PUNTA?', { size: 48 });
  },

  cubre(ctx, o) {
    const { W, H, local, t } = o;
    // Corte de la fosa: el Everest cabe entero y aún le sobran más de 2 km de agua encima.
    const S0 = 480, B = 1860, k = ease(clamp(local / 1.2)), mPx = (B - S0) / 10935, eh = 8849 * mPx, peak = B - eh;
    skyGrad(ctx, W, -60, S0, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    seaCol(ctx, W, S0, B + 60, { light: 0.6 });
    // Paredes de la fosa.
    ctx.fillStyle = hq.vgrad(ctx, 0, S0, H, [[0, '#57534e'], [1, '#1c1917']]);
    ctx.beginPath(); ctx.moveTo(-60, 1050); ctx.lineTo(180, 1200); ctx.lineTo(300, B); ctx.lineTo(-60, B); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W + 60, 1000); ctx.lineTo(880, 1160); ctx.lineTo(780, B); ctx.lineTo(W + 60, B); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(-60, B, W + 120, H); ctx.beginPath(); ctx.moveTo(-60, B); ctx.lineTo(W + 60, B); ctx.stroke();
    everest(ctx, 540, B + lerp(-120, 0, k) + 0, 760, eh);
    surfaceLine(ctx, W, S0, t);
    boat(ctx, 540, S0 + 4, 150, t);
    // Regla del agua que sobra.
    const g = ease(clamp((local - 0.5) / 0.9)), len = (peak - S0) * g;
    if (g > 0) { ruler(ctx, 760, peak, len, 40, '', { w: 50, color: '#fde047' }); ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(560, peak); ctx.lineTo(760, peak); ctx.stroke(); ctx.restore(); }
    if (g > 0.6) hq.tag(ctx, 900, (S0 + peak) / 2, '+2 km', { size: 46, fill: '#fde047' });
    hq.tag(ctx, 300, peak + 60, 'EVEREST', { size: 38, fill: '#e2e8f0' });
    counter(ctx, 'NO SE ASOMA', 'LE SOBRA AGUA ENCIMA');
  },

  presion(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#0c1e3e'], [1, '#020617']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    if (local < c1) {
      // Un vaso de unicel se encoge con la presión; el medidor sube.
      const k = ease(clamp((local - 0.3) / 2.2)), s = lerp(1, 0.45, k), cx = 540, cy = 980;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.2, d = lerp(470, 300, fr(t * 0.8 + i * 0.1)); ctx.save(); ctx.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9); ctx.rotate(a + Math.PI); ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(0, -30); ctx.lineTo(0, -12); ctx.lineTo(-60, -12); ctx.lineTo(-60, 12); ctx.lineTo(0, 12); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineWidth = 6 / s; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-130, -170); ctx.lineTo(130, -170); ctx.lineTo(95, 170); ctx.lineTo(-95, 170); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-120, -100, 240, 30);
      kit.text(ctx, 'HOLA', 0, 40, { size: 56, fill: '#16a34a' });
      ctx.restore();
      // Medidor.
      const gx = 830, gy = 520, ang = lerp(-2.4, 0.9, k) + 0.04 * Math.sin(t * 20) * k;
      ctx.beginPath(); ctx.arc(gx, gy, 120, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy, 96, -2.4 - Math.PI / 2 + Math.PI / 2, 0.9); ctx.lineWidth = 14; ctx.strokeStyle = '#fca5a5'; ctx.stroke();
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(0, -100); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(gx, gy, 14, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      if (k > 0.4) hq.tag(ctx, 280, 1520, 'SE ENCOGE', { size: 44, fill: '#fca5a5' });
      counter(ctx, `×${Math.round(1000 * clamp((local - 0.3) / 2.2)).toLocaleString('en-US')}`, 'APRIETA MÁS QUE EN LA PLAYA', { color: '#fca5a5' });
    } else {
      // Como un coche sobre tu uña.
      const u = local - c1, k = ease(clamp(u / 0.5)), sq = 6 * k;
      ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#fef3c7'], [1, '#fde68a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      // Dedo.
      ctx.lineWidth = 7; ctx.strokeStyle = INK;
      hq.roundRectPath(ctx, 420, 1000 + sq, 240, 1100, 110); ctx.fillStyle = HERO.skin; ctx.fill(); ctx.stroke();
      hq.roundRectPath(ctx, 455, 1030 + sq, 170, 170, 70); ctx.fillStyle = '#fecdd3'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(11,15,26,0.4)'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(460, 1320 + i * 22); ctx.quadraticCurveTo(540, 1310 + i * 22, 620, 1320 + i * 22); ctx.stroke(); }
      // Coche que cae y se queda parado encima.
      const cy = lerp(300, 1030 + sq, ease(clamp(u / 0.45)));
      kit.car(ctx, 540, cy, 420, { color: '#2563eb' });
      if (u > 0.45) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 160, 1060 + Math.sin(a) * 60); ctx.lineTo(540 + Math.cos(a) * 230, 1060 + Math.sin(a) * 90); ctx.stroke(); } }
      hq.toon(ctx, 860, 1890, 460, { ...HEROC, t, seed: 5, armL: [0.6, 0.6], armR: [0.3, 0.3], eyes: u > 0.45 ? 'closed' : 'wide', mouth: 'o', look: [-1, -0.4], brows: 1 });
      if (u > 0.45) hq.tag(ctx, 860, 1360, '¡AU!', { size: 50, fill: '#fca5a5' });
      counter(ctx, 'UN COCHE', 'SOBRE TU UÑA', { color: '#fca5a5' });
    }
  },

  oscuro(ctx, o) {
    const { W, H, local, t } = o;
    // La cámara baja: la luz se acaba antes de 1 km; abajo, solo brilla el pez linterna junto a la cima.
    const dy = -lerp(0, 1500, ease(clamp((local - 0.2) / 2.6)));
    ctx.save(); ctx.translate(0, dy);
    ctx.fillStyle = hq.vgrad(ctx, 0, 300, 1700, [[0, '#38bdf8'], [0.3, '#0369a1'], [0.65, '#0c1e3e'], [1, '#020617']]); ctx.fillRect(-60, 300, W + 120, 1400);
    ctx.fillStyle = '#020617'; ctx.fillRect(-60, 1700, W + 120, 2000);
    skyGrad(ctx, W, -200, 300, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
    surfaceLine(ctx, W, 300, t);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#e0f2fe'; for (let i = 0; i < 6; i++) { const x = 60 + i * 200 + 20 * Math.sin(t * 0.5 + i); ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x + 80, 300); ctx.lineTo(x - 60, 1300); ctx.lineTo(x - 120, 1300); ctx.closePath(); ctx.fill(); } ctx.restore();
    for (let i = 0; i < 5; i++) fish(ctx, fr(i * 0.31 + t * 0.05) * (W + 200) - 100, 420 + i * 120, 0.8, ['#f97316', '#facc15', '#38bdf8', '#f472b6', '#a3e635'][i], { t, seed: i, dir: -1 });
    ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.lineTo(W + 60, 1500); ctx.stroke(); ctx.restore();
    hq.tag(ctx, 540, 1460, '1 km: SE ACABA LA LUZ', { size: 40, fill: '#fde047' });
    everest(ctx, 560, 3900, 900, 1100);
    ctx.fillStyle = 'rgba(2,6,23,0.82)'; ctx.fillRect(-60, 2700, W + 120, 1400);
    anglerfish(ctx, 760, 2620, 1.1, t);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(190,242,100,0.12)'; ctx.beginPath(); ctx.arc(600, 2510, 240, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
    counter(ctx, 'OSCURO', 'SIN LUZ DEL SOL', { color: '#cbd5e1' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // 1960: el batiscafo Trieste baja a la fosa de las Marianas con dos personas; casi 5 horas.
      const k = clamp((local - 0.2) / 5.2), mins = Math.round(287 * k);
      ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#0c1e3e'], [1, '#020617']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      // Paredes de la fosa que suben (él baja).
      const off = fr(t * 0.25) * 400;
      ctx.fillStyle = '#292524'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
      for (const sd of [-1, 1]) { ctx.beginPath(); const x0 = sd < 0 ? -60 : W + 60; ctx.moveTo(x0, -60); for (let y = -460; y <= H + 460; y += 100) { const yy = y - off; ctx.lineTo(sd < 0 ? 150 + 40 * Math.sin(yy * 0.013 + 1) : W - 150 + 40 * Math.sin(yy * 0.011), yy); } ctx.lineTo(x0, H + 60); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      for (let i = 0; i < 20; i++) { const r = kit.rng(i + 3), x = 200 + r() * 680, y = fr(r() - t * 0.12) * H; ctx.fillStyle = 'rgba(226,232,240,0.5)'; ctx.beginPath(); ctx.arc(x, y, 2 + r() * 3, 0, TAU); ctx.fill(); }
      trieste(ctx, 520, 860, 0.95, t);
      hq.tag(ctx, 540, 420, 'FOSA DE LAS MARIANAS', { size: 42, fill: '#bae6fd' });
      hq.tag(ctx, 540, 1480, '1960 · 2 PERSONAS', { size: 42, fill: '#fde68a' });
      counter(ctx, k >= 1 ? 'CASI 5 HORAS' : `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')} min`, 'BAJANDO', { color: '#bae6fd' });
    } else {
      // Pruébalo: la mano en una bolsa dentro de una cubeta; la bolsa se pega.
      const u = local - c1, k = ease(clamp((u - 0.3) / 1.0)), cx = 540;
      ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#fef3c7'], [1, '#fde68a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1080, H, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fillRect(-60, 1080, W + 120, H);
      // Cubeta.
      ctx.lineWidth = 7; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(cx - 300, 520); ctx.lineTo(cx + 300, 520); ctx.lineTo(cx + 240, 1100); ctx.lineTo(cx - 240, 1100); ctx.closePath(); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 276, 600); ctx.lineTo(cx + 276, 600); ctx.lineTo(cx + 230, 1080); ctx.lineTo(cx - 230, 1080); ctx.closePath(); ctx.fillStyle = 'rgba(125,211,252,0.85)'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, 520, 300, 40, 0, 0, TAU); ctx.fillStyle = '#1d4ed8'; ctx.fill(); ctx.stroke();
      // Brazo con bolsa que baja al agua.
      const hy = lerp(560, 860, k);
      ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 92; ctx.beginPath(); ctx.moveTo(960, -60); ctx.quadraticCurveTo(cx + 30, 200, cx + 20, hy); ctx.stroke(); ctx.strokeStyle = HERO.skin; ctx.lineWidth = 80; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 116; ctx.beginPath(); ctx.moveTo(1000, -80); ctx.lineTo(900, 40); ctx.stroke(); ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 104; ctx.stroke();
      // Bolsa: holgada arriba, pegada a la mano abajo.
      const loose = 1 - k * 0.7;
      ctx.beginPath(); ctx.moveTo(cx + 20 - 90 * loose - 40, hy - 330); ctx.quadraticCurveTo(cx + 20 - 80 * loose - 40, hy, cx + 20 - 50, hy + 90); ctx.quadraticCurveTo(cx + 20, hy + 130, cx + 20 + 50, hy + 90); ctx.quadraticCurveTo(cx + 20 + 80 * loose + 40, hy, cx + 20 + 90 * loose + 40, hy - 330); ctx.closePath();
      ctx.fillStyle = 'rgba(241,245,249,0.45)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(11,15,26,0.6)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 40 + i * 26, hy - 200 + i * 40); ctx.quadraticCurveTo(cx - 20 + i * 26, hy - 120 + i * 30, cx - 30 + i * 26, hy - 60 + i * 30); ctx.stroke(); }
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 276, 600); ctx.lineTo(cx + 276, 600); ctx.lineTo(cx + 230, 1080); ctx.lineTo(cx - 230, 1080); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.fillRect(cx - 300, 600, 600, 500); ctx.restore();
      // Flechas que aprietan.
      if (k > 0.3) for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, y = 720 + Math.floor(i / 2) * 110, x = cx + 20 + sd * (190 - 30 * fr(t * 1.5 + i * 0.2)); ctx.save(); ctx.translate(x, y); ctx.scale(-sd, 1); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(10, -26); ctx.lineTo(10, -10); ctx.lineTo(-40, -10); ctx.lineTo(-40, 10); ctx.lineTo(10, 10); ctx.lineTo(10, 26); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
      hq.tag(ctx, 540, 400, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      hq.toon(ctx, 220, 1890, 460, { ...HEROC, t, seed: 6, armL: [0.4, 0.3], armR: [2.3, 0.6], eyes: 'happy', mouth: 'smile', look: [1, -0.6] });
      counter(ctx, 'APRIETA', 'MANO, BOLSA Y CUBETA');
    }
  },
};
