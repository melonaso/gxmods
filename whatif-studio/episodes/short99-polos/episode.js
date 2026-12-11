// Short 99 (loop cerrado, con voz): ¿y si el norte y el sur magnéticos se voltearan? El final («Así que si el norte y el sur
// se voltearan…») se lee de corrido con la primera frase («…tu brújula apuntaría al sur, y verías auroras en el cielo de
// Monterrey»). Datos: durante una inversión el campo magnético puede bajar a ≈ 10 % de su fuerza durante miles de años
// (la transición dura de ≈ 1,000 a 10,000 años). Con el escudo débil, las partículas del Sol entran a latitudes bajas
// (auroras cerca del ecuador) y aumenta la radiación a la altura de los aviones; los satélites y el GPS fallan más, y una
// tormenta solar fuerte puede tumbar redes eléctricas (Quebec, 1989). Tortugas marinas y aves migratorias se orientan con
// el campo magnético. La última inversión (Brunhes–Matuyama) fue hace ≈ 780,000 años y ha habido cientos en la historia
// de la Tierra (las rayas magnéticas del fondo del mar las registran).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { drawGlobe, project } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const fr = (x) => x - Math.floor(x);
const HEROC = { ...HERO, shirt: '#8b5cf6' };

function stars(ctx, W, H, seed, t, n = 120) {
  const r = kit.rng(seed); ctx.save(); ctx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = 2 + 3 * r(); ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * (0.5 + r()) + i)); ctx.fillRect(x, y, s, s); }
  ctx.restore();
}

// Cortinas de aurora: bandas onduladas que brillan hacia abajo, con rayas verticales.
function aurora(ctx, W, y0, h, t, a = 1) {
  const bands = [['74,222,128', 0, 1], ['45,212,191', 2.1, 0.75], ['232,121,249', 4.2, 0.55]];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [rgb, ph, k] of bands) {
    const yb = (x) => y0 + 70 * Math.sin(x * 0.005 + t * 0.6 + ph) + 30 * Math.sin(x * 0.013 - t * 0.9 + ph);
    const hh = (x) => h * k * (0.65 + 0.35 * Math.sin(x * 0.02 + t * 1.3 + ph));
    const g = ctx.createLinearGradient(0, y0 - h * k - 80, 0, y0 + 80);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.75, `rgba(${rgb},${0.45 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, yb(x) - hh(x)); for (let x = W + 40; x >= -40; x -= 20) ctx.lineTo(x, yb(x) + 30); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},${0.12 * a})`; ctx.lineWidth = 5;
    for (let x = -20; x <= W + 20; x += 26) { const y = yb(x); ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x, y - hh(x) * (0.6 + 0.4 * Math.sin(x * 0.7 + t * 4))); ctx.stroke(); }
  }
  ctx.restore();
}

function cerroSilla(ctx, W, base) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(220, base);
  ctx.lineTo(380, base - 170); ctx.lineTo(500, base - 260); ctx.lineTo(600, base - 370); ctx.lineTo(650, base - 330); ctx.lineTo(720, base - 250);
  ctx.quadraticCurveTo(800, base - 220, 850, base - 300); ctx.lineTo(910, base - 400); ctx.lineTo(960, base - 350); ctx.lineTo(W + 60, base - 200); ctx.lineTo(W + 60, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - 400, base, [[0, '#4c4a9e'], [1, '#1e1b4b']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, base); ctx.lineTo(-60, base - 120); ctx.lineTo(120, base - 180); ctx.lineTo(260, base - 90); ctx.lineTo(320, base); ctx.closePath(); ctx.fillStyle = '#1e1b4b'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function skyline(ctx, W, base, t, on = 1, seed = 3) {
  const r = kit.rng(seed); ctx.save();
  let x = -40;
  while (x < W + 40) {
    const w = 70 + 70 * r(), h = 80 + 220 * r();
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x, base - h, w, h + 200); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x, base - h, w, h + 200);
    for (let wy = base - h + 16; wy < base - 10; wy += 30) for (let wx = x + 12; wx < x + w - 14; wx += 22) {
      const lit = r() < 0.55, th = r();
      if (lit && th < on) { ctx.fillStyle = '#fde68a'; ctx.fillRect(wx, wy, 10, 14); }
    }
    x += w + 6;
  }
  ctx.restore();
}

function compass(ctx, x, y, r, ang) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 8; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(0, 0, r + 22, 0, TAU); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#fef9c3'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, l = i % 4 ? 12 : 24; ctx.beginPath(); ctx.moveTo(Math.sin(a) * (r - 6), -Math.cos(a) * (r - 6)); ctx.lineTo(Math.sin(a) * (r - 6 - l), -Math.cos(a) * (r - 6 - l)); ctx.stroke(); }
  for (const [l, a] of [['N', 0], ['E', 0.25], ['S', 0.5], ['O', 0.75]]) kit.text(ctx, l, Math.sin(a * TAU) * (r - 50), -Math.cos(a * TAU) * (r - 50), { size: r * 0.26, fill: l === 'S' ? '#dc2626' : INK, stroke: 'rgba(0,0,0,0)' });
  ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, -r * 0.78); ctx.lineTo(r * 0.12, 0); ctx.lineTo(-r * 0.12, 0); ctx.closePath(); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, r * 0.78); ctx.lineTo(r * 0.12, 0); ctx.lineTo(-r * 0.12, 0); ctx.closePath(); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.35, r * 0.4, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(); ctx.restore();
}

// Imagen del gancho (y del final): auroras sobre Monterrey y la brújula apuntando al sur. u = tiempo propio.
function hookView(ctx, o, u) {
  const { W, H } = o;
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, 1300, [[0, '#020617'], [0.6, '#1e1b4b'], [1, '#312e81']]); ctx.fillRect(-60, -60, W + 120, 1400);
  stars(ctx, W, 1000, 5, u);
  aurora(ctx, W, 780, 400, u, 0.75);
  cerroSilla(ctx, W, 1180);
  skyline(ctx, W, 1300, u, 1, 7);
  ctx.fillStyle = hq.vgrad(ctx, 0, 1290, H, [[0, '#1e293b'], [1, '#0f172a']]); ctx.fillRect(-60, 1290, W + 120, H);
  // Reflejo verde de la aurora en el suelo.
  ctx.fillStyle = 'rgba(74,222,128,0.10)'; ctx.fillRect(-60, 1290, W + 120, H);
  hq.toon(ctx, 230, 1890, 430, { ...HEROC, t: u, seed: 2, eyes: 'wide', mouth: 'o', armR: [1.5, 0.6], armL: [0.3, 0.2], look: [1, -0.2], brows: 1 });
  const ang = Math.PI + 0.12 * Math.sin(u * 2.3) + 0.05 * Math.sin(u * 7);
  compass(ctx, 720, 1600, 210, ang);
  hq.tag(ctx, 720, 1880, '¿AL SUR?', { size: 44, fill: '#fca5a5' });
}

// Líneas del campo magnético (dipolo): r = L·sin²θ. s = fuerza (0..1).
function fieldLines(ctx, cx, cy, R, s, t) {
  ctx.save(); ctx.lineWidth = 5; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 40;
  for (const L of [1.7, 2.4, 3.3, 4.4]) {
    const a = s * (L < 3 ? 0.9 : 0.6);
    if (a <= 0.02) continue;
    ctx.strokeStyle = `rgba(125,211,252,${a})`;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const th = 0.2 + (i / 60) * (Math.PI - 0.4), r = L * R * Math.sin(th) ** 2 * (0.5 + 0.5 * s); const x = cx + side * r * Math.sin(th), y = cy - r * Math.cos(th); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Viento solar: partículas que vienen de la izquierda y rodean un escudo de radio b.
function solarWind(ctx, W, cx, cy, b, t, n = 70, color = '#fde047') {
  const r = kit.rng(13); ctx.save(); ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const y0 = cy + (r() - 0.5) * 1400, sp = 0.25 + 0.2 * r(), x = -60 + fr(t * sp + r()) * (W + 120);
    let y = y0; const dx = x - cx, dy = y0 - cy;
    if (Math.abs(dx) < b && Math.abs(dy) < b) { const lim = b * Math.sqrt(Math.max(0, 1 - (dx / b) ** 2)); if (Math.abs(dy) < lim) y = cy + Math.sign(dy || 1) * lim; }
    ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.3; ctx.fillRect(x - 40, y - 2, 34, 4);
  }
  ctx.restore();
}

function satellite(ctx, x, y, s, a, glitch = 0, t = 0) {
  ctx.save(); ctx.translate(x + (glitch ? 6 * Math.sin(t * 60) * glitch : 0), y); ctx.rotate(a); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  for (const sx of [-1, 1]) { ctx.fillStyle = '#1d4ed8'; ctx.fillRect(sx > 0 ? 40 : -130, -24, 90, 48); ctx.strokeRect(sx > 0 ? 40 : -130, -24, 90, 48); ctx.beginPath(); for (let k = 1; k < 4; k++) { const xx = (sx > 0 ? 40 : -130) + k * 22.5; ctx.moveTo(xx, -24); ctx.lineTo(xx, 24); } ctx.stroke(); }
  ctx.fillStyle = glitch > 0.5 && fr(t * 6) < 0.5 ? '#ef4444' : '#e2e8f0'; ctx.fillRect(-40, -34, 80, 68); ctx.strokeRect(-40, -34, 80, 68);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -60); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -66, 9, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
  ctx.restore();
  if (glitch > 0.5) { ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const an = i * 1.6 + t * 9; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * 70 * s, y + Math.sin(an) * 70 * s); ctx.lineTo(x + Math.cos(an) * 105 * s, y + Math.sin(an) * 105 * s); ctx.stroke(); } ctx.restore(); }
}

function plane(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(60, -90); ctx.lineTo(100, -90); ctx.lineTo(40, -10); ctx.closePath(); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-230, -20); ctx.quadraticCurveTo(-240, -46, -200, -46); ctx.lineTo(180, -46); ctx.quadraticCurveTo(250, -40, 250, -14); ctx.quadraticCurveTo(250, 6, 180, 8); ctx.lineTo(-200, 8); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-200, -46); ctx.lineTo(-240, -120); ctx.lineTo(-200, -120); ctx.lineTo(-150, -46); ctx.closePath(); ctx.fillStyle = '#3b82f6'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-140 + i * 34, -24, 8, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(70, 70); ctx.lineTo(110, 70); ctx.lineTo(40, 0); ctx.closePath(); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function radiation(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + i * TAU / 3 - 0.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.85, a0, a0 + 1); ctx.closePath(); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

function turtle(ctx, x, y, s, a, t, { spin = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + spin); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const fl = Math.sin(t * 4) * 0.4;
  for (const [fx, fy, rot] of [[50, -60, -0.6 - fl], [50, 60, 0.6 + fl], [-60, -40, -0.3 + fl], [-60, 40, 0.3 - fl]]) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, Math.sign(fy) * 26, 18, 44, 0, 0, TAU); ctx.fillStyle = '#84cc16'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.ellipse(110, 0, 36, 28, 0, 0, TAU); ctx.fillStyle = '#a3e635'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(124, -12, 7, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 100, 76, 0, 0, TAU); ctx.fillStyle = '#65a30d'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(40, -30); ctx.lineTo(60, 0); ctx.lineTo(40, 30); ctx.lineTo(-40, 30); ctx.lineTo(-60, 0); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(-70, -56); ctx.moveTo(40, -30); ctx.lineTo(70, -56); ctx.moveTo(40, 30); ctx.lineTo(70, 56); ctx.moveTo(-40, 30); ctx.lineTo(-70, 56); ctx.stroke();
  ctx.restore();
}

function bird(ctx, x, y, s, t, ph = 0) {
  const f = Math.sin(t * 8 + ph);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-50, -20 * f); ctx.quadraticCurveTo(-24, -30 * f - 10, 0, 0); ctx.quadraticCurveTo(24, -30 * f - 10, 50, -20 * f); ctx.stroke();
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  escudo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    const s = lerp(1, 0.1, ease(clamp((local - c1) / 1.0)));
    ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
    stars(ctx, W, H, 8, t, 90);
    kit.sun(ctx, -60, 860, 180, { t });
    const R = 230, cx = 600, cy = 860;
    const b = lerp(R * 1.12, R * 3.0, s);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, b, 0, TAU); ctx.fillStyle = `rgba(56,189,248,${0.10 + 0.1 * s})`; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(125,211,252,${0.3 + 0.5 * s})`; ctx.stroke(); ctx.restore();
    fieldLines(ctx, cx, cy, R, s, t);
    solarWind(ctx, W, cx, cy, b, t);
    drawGlobe(ctx, cx, cy, R, { lon0: -100, lat0: 20 });
    // Barra de fuerza.
    ctx.save(); hq.roundRectPath(ctx, 190, 1460, 700, 70, 35); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    hq.roundRectPath(ctx, 196, 1466, Math.max(60, 688 * s), 58, 29); ctx.fillStyle = s > 0.4 ? '#38bdf8' : '#ef4444'; ctx.fill(); ctx.restore();
    kit.text(ctx, 'FUERZA DEL ESCUDO', 540, 1580, { size: 40, fill: '#bae6fd' });
    if (local < c1) counter(ctx, 'ESCUDO', 'MAGNÉTICO DE LA TIERRA', { color: '#7dd3fc' });
    else if (local < c2) counter(ctx, `${Math.round(100 * s)} %`, 'BAJARÍA HASTA', { color: '#fca5a5' });
    else counter(ctx, 'MILES', 'DURANTE · DE AÑOS', { color: '#fde68a' });
  },

  particulas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c2) {
      const g = ease(clamp((local - c1 + 0.2) / 1.1)), lat = lerp(66, 8, g);
      ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
      stars(ctx, W, H, 9, t, 90);
      const lon0 = -95, lat0 = 22, R = 420, cx = 540, cy = 880;
      solarWind(ctx, W, cx, cy, R * 1.05, t, 60);
      drawGlobe(ctx, cx, cy, R, {
        lon0, lat0, night: 0.75,
        extra: (c, RR) => {
          // Óvalo de aurora (norte y sur) a la latitud lat.
          c.save(); c.globalCompositeOperation = 'lighter';
          for (const sg of [1, -1]) for (const [w, al] of [[46, 0.25], [20, 0.6]]) {
            c.beginPath(); let started = false;
            for (let i = 0; i <= 120; i++) { const lo = -180 + i * 3, la = sg * (lat + 2 * Math.sin(i * 0.5 + t * 3)); const [x, y, v] = project(lo, la, lon0, lat0, RR); if (!v) { started = false; continue; } started ? c.lineTo(x, y) : c.moveTo(x, y); started = true; }
            c.lineWidth = w; c.strokeStyle = `rgba(74,222,128,${al})`; c.stroke();
          }
          c.restore();
          const [mx, my, mv] = project(-100.3, 25.7, lon0, lat0, RR);
          if (mv) { c.beginPath(); c.arc(mx, my, 10, 0, TAU); c.fillStyle = '#fde047'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); hq.tag(c, mx + 10, my - 44, 'MONTERREY', { size: 28 }); }
          const [ex, ey] = project(-95, 0, lon0, lat0, RR); c.setLineDash([12, 10]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.beginPath();
          for (let i = 0; i <= 60; i++) { const [x, y, v] = project(-180 + i * 6, 0, lon0, lat0, RR); if (v) c.lineTo(x, y); } c.stroke(); c.setLineDash([]);
          kit.text(c, 'ECUADOR', ex + 140, ey + 26, { size: 28, fill: 'rgba(255,255,255,0.8)' });
        },
      });
      if (local < c1) counter(ctx, 'PARTÍCULAS', 'DEL SOL ENTRARÍAN', { color: '#fde047' });
      else counter(ctx, 'ECUADOR', 'CASI HASTA EL', { color: '#86efac' });
    } else {
      const u = local - c2, g = ease(clamp(u / 1.4));
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0c4a6e'], [1, '#7dd3fc']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      for (const [cx, cy, cs] of [[200, 1450, 1.2], [800, 1550, 1.0], [520, 1700, 1.4]]) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(cx, cy, 160 * cs, 50 * cs, 0, 0, TAU); ctx.fill(); }
      const r = kit.rng(5);
      for (let i = 0; i < 18; i++) { const x = r() * W, f = fr(t * (0.3 + 0.2 * r()) + r()); if (r() > 0.3 + 0.7 * g) continue; radiation(ctx, x, -60 + f * 1500, 22 + 10 * r(), 0.9); }
      plane(ctx, 540 + 20 * Math.sin(t), 820 + 10 * Math.sin(t * 1.3), 1.5);
      // Dosímetro.
      ctx.save(); hq.roundRectPath(ctx, 340, 1460, 400, 220, 24); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.translate(540, 1650); ctx.lineWidth = 14; ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.arc(0, 0, 140, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 0, 140, Math.PI * 1.1, Math.PI * (1.1 + 0.8 * lerp(0.2, 0.95, g))); ctx.stroke();
      const na = Math.PI * (1.1 + 0.8 * lerp(0.2, 0.95, g)) + 0.03 * Math.sin(t * 20); ctx.lineWidth = 8; ctx.strokeStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(na) * 120, Math.sin(na) * 120); ctx.stroke();
      ctx.restore();
      counter(ctx, 'RADIACIÓN', 'MÁS EN LOS AVIONES', { color: '#fde047' });
    }
  },

  gps(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    if (local < c1) {
      ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
      stars(ctx, W, H, 11, t, 90);
      ctx.save(); ctx.beginPath(); ctx.arc(540, 2500, 1300, 0, TAU); ctx.fillStyle = '#2b7bd6'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.clip(); ctx.fillStyle = '#4fbf5a'; ctx.beginPath(); ctx.ellipse(380, 1300, 300, 120, -0.2, 0, TAU); ctx.fill(); ctx.restore();
      const gl = clamp((local - 0.6) / 0.3);
      for (const [x0, y0, ph] of [[220, 520, 0], [820, 420, 1], [560, 760, 2]]) satellite(ctx, x0 + 30 * Math.sin(t * 0.5 + ph), y0, 0.9, 0.2 * Math.sin(t + ph), gl * (fr(t * 1.3 + ph * 0.3) < 0.6 ? 1 : 0), t);
      // Teléfono con el punto del GPS saltando.
      ctx.save(); ctx.translate(540, 1500); hq.roundRectPath(ctx, -150, -260, 300, 520, 40); ctx.fillStyle = '#0f172a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      hq.roundRectPath(ctx, -128, -230, 256, 440, 20); ctx.fillStyle = '#e2e8f0'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-140, i * 70); ctx.lineTo(140, i * 70 + 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 60, -240); ctx.lineTo(i * 60 - 30, 220); ctx.stroke(); }
      const jx = gl ? 80 * Math.sin(Math.floor(t * 5) * 2.3) : 0, jy = gl ? 120 * Math.cos(Math.floor(t * 5) * 1.7) : 0;
      ctx.beginPath(); ctx.arc(jx, jy, 22, 0, TAU); ctx.fillStyle = '#3b82f6'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
      if (gl > 0 && fr(t * 2) < 0.6) kit.text(ctx, 'SIN SEÑAL', 0, 180, { size: 40, fill: '#ef4444' });
      ctx.restore();
      counter(ctx, gl ? 'FALLAS' : 'GPS', 'GPS Y SATÉLITES', { color: '#fca5a5' });
    } else if (local < c2) {
      const u = local - c1, g = ease(clamp(u / 1.0));
      ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
      stars(ctx, W, H, 12, t, 70);
      kit.sun(ctx, 120, 760, 260, { t });
      // Eyección de masa coronal hacia la Tierra.
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rx = lerp(260, 900, g);
      const cg = ctx.createRadialGradient(120, 760, 200, 120, 760, rx);
      cg.addColorStop(0, 'rgba(251,146,60,0)'); cg.addColorStop(0.8, 'rgba(251,146,60,0.55)'); cg.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(120, 760); ctx.arc(120, 760, rx, -0.55, 0.55); ctx.closePath(); ctx.fill();
      ctx.restore();
      drawGlobe(ctx, 900, 820, 120, { lon0: -100, lat0: 20 });
      counter(ctx, 'TORMENTA', 'SOLAR FUERTE', { color: '#fdba74' });
    } else {
      const u = local - c2, off = u > 0.3 ? 0 : 1, flash = u > 0.3 ? Math.max(0, 1 - (u - 0.3) / 0.25) : 0;
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      stars(ctx, W, 1100, 14, t, off ? 30 : 110);
      ctx.beginPath(); ctx.arc(820, 420, 70, 0, TAU); ctx.fillStyle = '#f1f5f9'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      skyline(ctx, W, 1500, t, off, 21);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-60, 1500, W + 120, H);
      // Torre de luz con chispas.
      ctx.save(); ctx.translate(860, 1500); ctx.lineWidth = 8; ctx.strokeStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(0, -380); ctx.lineTo(60, 0); ctx.moveTo(-90, -300); ctx.lineTo(90, -300); ctx.moveTo(-70, -220); ctx.lineTo(70, -220); ctx.stroke();
      if (flash > 0) { ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 20; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(Math.cos(a) * 120, -300 + Math.sin(a) * 120); ctx.stroke(); } }
      ctx.restore();
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${0.6 * flash})`; ctx.fillRect(-60, -60, W + 120, H + 120); }
      counter(ctx, off ? 'CIUDADES' : '¡APAGÓN!', 'PODRÍA APAGAR', { color: off ? '#fde68a' : '#fca5a5' });
    }
  },

  tortugas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2), lost = ease(clamp((local - c2) / 0.4));
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, 900, [[0, '#7dd3fc'], [1, '#e0f2fe']]); ctx.fillRect(-60, -60, W + 120, 1000);
    ctx.fillStyle = hq.vgrad(ctx, 0, 900, H, [[0, '#0891b2'], [1, '#164e63']]); ctx.fillRect(-60, 900, W + 120, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, 900 + 6 * Math.sin(x * 0.03 + t * 2)); ctx.stroke();
    // Líneas guía del campo (punteadas) que se enredan al final.
    ctx.save(); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 50; ctx.lineWidth = 5; ctx.strokeStyle = `rgba(250,204,21,${0.8 - 0.4 * lost})`;
    for (const y0 of [420, 1360, 1640]) { ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, y0 + 30 * Math.sin(x * 0.006) + lost * 90 * Math.sin(x * 0.03 + t * 5 + y0)); ctx.stroke(); }
    ctx.restore();
    // Aves en V.
    for (let i = 0; i < 5; i++) {
      const lt = Math.min(local, c2) + 0.4 * lost, x0 = 220 + 140 * i - 60 + 60 * lt, y0 = 420 + Math.abs(i - 2) * 50;
      const bx = lerp(x0, 540 + 260 * Math.cos(t * 2 + i * 1.25), lost), by = lerp(y0, 520 + 120 * Math.sin(t * 2.4 + i * 1.25), lost);
      bird(ctx, bx, by, 1.25, t, i);
    }
    // Tortuga.
    const tx = local < c2 ? 260 + 80 * local : 260 + 80 * c2, ty = 1500;
    turtle(ctx, tx, ty, 1.1, 0, t, { spin: lost * (t - c2) * 4 });
    if (local < c2) { ctx.save(); ctx.translate(850, 1380); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.ellipse(80, 0, 170, 60, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); hq.tag(ctx, 930, 1300, 'PLAYA', { size: 34 }); }
    if (lost > 0) { for (const [qx, qy, ph] of [[tx - 60, 1340, 0], [tx + 120, 1310, 1], [540, 380, 2], [760, 450, 3]]) kit.text(ctx, '?', qx, qy + 10 * Math.sin(t * 4 + ph), { size: 90, fill: '#fde047' }); }
    if (local < c1) counter(ctx, 'TORTUGAS', 'LAS AVES Y LAS', { color: '#86efac' });
    else if (local < c2) counter(ctx, 'MAGNETISMO', 'SE GUÍAN CON EL', { color: '#fde047' });
    else counter(ctx, '¡PERDIDAS!', 'SE PERDERÍAN', { color: '#fca5a5' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Rayas magnéticas del fondo del mar a cada lado de la dorsal: negro = normal, blanco = invertido.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0c4a6e'], [1, '#082f49']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      const g = ease(clamp(local / 2.6)), widths = [70, 40, 90, 30, 60, 110, 45, 80, 35, 70];
      ctx.save(); ctx.translate(540, 0);
      let x = 0;
      for (let i = 0; i < widths.length; i++) {
        const w = widths[i] * lerp(0, 1, clamp(g * widths.length - i));
        if (w <= 0) break;
        for (const sd of [-1, 1]) { ctx.fillStyle = i % 2 ? '#f8fafc' : '#1e293b'; ctx.fillRect(sd > 0 ? x : -x - w, 520, w, 860); }
        x += w;
      }
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-x, 520, 2 * x, 860);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-8, 500, 16, 900);
      ctx.restore();
      hq.tag(ctx, 540, 470, 'FONDO DEL MAR', { size: 36, fill: '#bae6fd' });
      kit.text(ctx, 'NORMAL', 300, 1460, { size: 38, fill: '#cbd5e1' }); kit.text(ctx, 'INVERTIDO', 780, 1460, { size: 38, fill: '#f8fafc' });
      counter(ctx, '780,000 AÑOS', 'LA ÚLTIMA VEZ FUE HACE', { color: '#fde68a' });
    } else {
      // Código de barras de inversiones que se desliza y un globo cuyas etiquetas N y S se voltean.
      const u = local - c1;
      ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, W + 120, H + 120);
      stars(ctx, W, H, 17, t, 80);
      const r = kit.rng(77); let x = -((u * 400) % 4000);
      ctx.save(); while (x < W + 60) { const w = 14 + 60 * r(); ctx.fillStyle = r() < 0.5 ? '#f8fafc' : '#1e293b'; ctx.fillRect(x, 1420, w, 160); x += w; } ctx.restore();
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-20, 1420, W + 40, 160);
      const flip = Math.floor(u * 3) % 2;
      drawGlobe(ctx, 540, 860, 300, { lon0: -100 + 40 * u, lat0: 15 });
      for (const [lab, y, c] of [[flip ? 'S' : 'N', 500, flip ? '#60a5fa' : '#ef4444'], [flip ? 'N' : 'S', 1220, flip ? '#ef4444' : '#60a5fa']]) { ctx.beginPath(); ctx.arc(540, y, 50, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); kit.text(ctx, lab, 540, y + 2, { size: 60 }); }
      counter(ctx, 'CIENTOS', 'DE VECES', { color: '#c4b5fd' });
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
