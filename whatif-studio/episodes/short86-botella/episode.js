// Short 86 (El agua · 13): ¿y si toda el agua del mundo cupiera en una botella de un litro?
// Datos (USGS, Shiklomanov): agua total ~1,386 millones de km³. Salada 96.5 % → 965 mL de 1,000 mL. Dulce 2.5 % → 25 mL
// = 5 cucharaditas de 5 mL; de ella ~68.7 % es hielo y ~30.1 % agua subterránea. Lagos de agua dulce (~91,000 km³) +
// ríos (~2,120 km³) = 93,120 km³ → 93,120 ÷ 1,386,000,000 = 0.0067 % → 0.067 mL de 1 L ≈ 1.3 gotas (gota ≈ 0.05 mL).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, fish } from '../../engine2d/props.js';
import { drawGlobe } from '../../engine2d/earth.js';
import { counter, stars } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, iceBlock, splash, lightWash } from '../../engine2d/fx.js';
import { gota } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

// Botella de plástico de 1 L con la base centrada en (x, base). level 0..1 (lleno hasta el hombro = 1).
function bottlePath(ctx, x, base, h) {
  const w = h * 0.34, nw = w * 0.36, sh = base - h * 0.66, nk = base - h * 0.86, tp = base - h * 0.93;
  ctx.beginPath(); ctx.moveTo(x - nw / 2, tp); ctx.lineTo(x - nw / 2, nk); ctx.bezierCurveTo(x - nw / 2, nk + h * 0.06, x - w / 2, sh - h * 0.06, x - w / 2, sh);
  ctx.lineTo(x - w / 2, base - h * 0.05); ctx.quadraticCurveTo(x - w / 2, base, x - w / 2 + h * 0.05, base); ctx.lineTo(x + w / 2 - h * 0.05, base); ctx.quadraticCurveTo(x + w / 2, base, x + w / 2, base - h * 0.05);
  ctx.lineTo(x + w / 2, sh); ctx.bezierCurveTo(x + w / 2, sh - h * 0.06, x + nw / 2, nk + h * 0.06, x + nw / 2, nk); ctx.lineTo(x + nw / 2, tp); ctx.closePath();
}
function bottle(ctx, x, base, h, level, t, { water = ['#38bdf8', '#0369a1'], inside = null, cap = true } = {}) {
  const w = h * 0.34, tp = base - h * 0.93, top = base - h * 0.88;
  bottlePath(ctx, x, base, h); ctx.fillStyle = 'rgba(224,242,254,0.35)'; ctx.fill();
  if (level > 0) {
    ctx.save(); bottlePath(ctx, x, base, h); ctx.clip();
    const ly = lerp(base, top, level);
    ctx.beginPath(); ctx.moveTo(x - w, base + 10); for (let xx = x - w; xx <= x + w; xx += 10) ctx.lineTo(xx, ly + 6 * Math.sin(xx * 0.05 + t * 4)); ctx.lineTo(x + w, base + 10); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, ly, base, [[0, water[0]], [1, water[1]]]); ctx.fill();
    if (inside) inside(ly);
    ctx.restore();
  }
  // Reflejos, anillos y etiqueta.
  ctx.save(); bottlePath(ctx, x, base, h); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - w * 0.36, tp, w * 0.1, h);
  ctx.strokeStyle = 'rgba(15,23,42,0.18)'; ctx.lineWidth = 3; for (const k of [0.12, 0.42]) { ctx.beginPath(); ctx.moveTo(x - w / 2, base - h * k); ctx.lineTo(x + w / 2, base - h * k); ctx.stroke(); }
  ctx.restore();
  bottlePath(ctx, x, base, h); ctx.lineWidth = Math.max(5, h * 0.009); ctx.strokeStyle = INK; ctx.stroke();
  if (cap) { hq.roundRectPath(ctx, x - w * 0.22, tp - h * 0.06, w * 0.44, h * 0.07, 8); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.stroke(); }
}
function spoon(ctx, x, y, s, fill, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, 40, -10, 150, 20, 10); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 38, 0, 0, TAU); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.stroke();
  if (k > 0 && fill) { ctx.beginPath(); ctx.ellipse(0, 2, 46 * k, 28 * k, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-14, -6, 12 * k, 5 * k, -0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function dropper(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-14, -200); ctx.lineTo(14, -200); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fillStyle = 'rgba(224,242,254,0.7)'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(-9, -70, 18, 66);
  ctx.beginPath(); ctx.ellipse(0, -250, 34, 58, 0, 0, TAU); ctx.fillStyle = '#f97316'; ctx.fill(); ctx.stroke();
  ctx.restore(); void t;
}
function kitchen(ctx, W, H, ty) {
  ctx.fillStyle = hq.vgrad(ctx, 0, -60, ty, [[0, '#fef3c7'], [1, '#fde68a']]); ctx.fillRect(-60, -60, W + 120, ty + 60);
  ctx.strokeStyle = 'rgba(180,83,9,0.15)'; ctx.lineWidth = 3; for (let y = 60; y < ty; y += 90) for (let x = (y / 90) % 2 ? 0 : 45; x < W; x += 90) ctx.strokeRect(x, y, 90, 90);
  ctx.fillStyle = hq.vgrad(ctx, 0, ty, H, [[0, '#b45309'], [1, '#78350f']]); ctx.fillRect(-60, ty, W + 120, H);
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, ty); ctx.lineTo(W + 60, ty); ctx.stroke();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Toda el agua de la Tierra sale en un chorro que gira y cae dentro de una botella de 1 L; los mares se secan.
    const c1 = cue(1), k = ease(clamp((local + 0.6) / 3.2));
    skyGrad(ctx, W, -60, H, [[0, '#020617'], [0.6, '#0f172a'], [1, '#1e3a8a']]);
    stars(ctx, W, 1200, t, 70);
    const gx = 290, gy = 780, R = 220;
    drawGlobe(ctx, gx, gy, R, { lon0: -95 + local * 10, lat0: 15, ocean: lerpC('#2b7bd6', '#a8a29e', k * 0.85) });
    // Chorro: del globo a la boca de la botella.
    const bx = 790, base = 1120, bh = 640, mouthY = base - bh * 0.99;
    const p0 = [gx + R * 0.6, gy - R * 0.6], p1 = [610, 400], p2 = [bx, mouthY - 30];
    ctx.save(); ctx.lineCap = 'round';
    for (const [lw, col] of [[64, INK], [52, '#0ea5e9'], [20, 'rgba(224,242,254,0.8)']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; if (lw === 20) { ctx.setLineDash([40, 50]); ctx.lineDashOffset = -t * 400; } ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke(); }
    ctx.restore();
    // Chorro que entra por la boca.
    ctx.fillStyle = '#0ea5e9'; ctx.fillRect(bx - 18, mouthY - 30, 36, 60);
    bottle(ctx, bx, base, bh, 0.15 + 0.85 * k, t, { cap: false });
    splash(ctx, bx, lerp(base, base - bh * 0.88, 0.15 + 0.85 * k), fr(t * 2), 120, { n: 10, seed: 3 });
    hq.tag(ctx, bx, base - bh * 0.3, '1 LITRO', { size: 44, fill: '#fde047' });
    // Protagonista con un vaso, abajo.
    hq.toon(ctx, 330, 1890, 540, { ...HEROC, t, seed: 3, armL: [0.6, 0.3], armR: [1.6, 1.3], eyes: 'wide', mouth: 'o', look: [1, -1],
      hold: (c, hands) => { const [hx, hy] = hands.R; c.save(); c.translate(hx, hy); c.beginPath(); c.moveTo(-30, -70); c.lineTo(30, -70); c.lineTo(22, 10); c.lineTo(-22, 10); c.closePath(); c.fillStyle = 'rgba(224,242,254,0.6)'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore(); } });
    if (local > c1 - 0.1) hq.bubble(ctx, 680, 1450, 580, 96, 400, 1390, '¿CUÁNTA PUEDO BEBER?', { size: 44 });
  },

  mar(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp((local - c1 + 0.2) / 0.8));
    // La botella llena de mar (con peces y sal); la marca de 965 mL.
    skyGrad(ctx, W, -60, H, [[0, '#0c4a6e'], [1, '#082f49']]);
    lightWash(ctx, W, H, { x: 540, y: 200, r: 1000, a: 0.18 });
    const bx = 540, base = 1130, bh = 820, top = base - bh * 0.88;
    bottle(ctx, bx, base, bh, 1, t, { water: ['#0ea5e9', '#0c4a6e'], inside: () => {
      for (let i = 0; i < 4; i++) fish(ctx, bx - 100 + fr(i * 0.3 + t * 0.08) * 200, 700 + i * 90, 0.55, ['#f97316', '#facc15', '#f472b6', '#a3e635'][i], { t, seed: i, dir: i % 2 ? -1 : 1 });
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 20; i++) { const u = fr(t * 0.2 + i * 0.137), y = base - u * bh * 0.8; ctx.save(); ctx.translate(bx - 120 + ((i * 53) % 240), y); ctx.rotate(i); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
    } });
    // Marca de 965 mL: casi arriba (la parte dulce, una franja delgadita).
    const y965 = lerp(base, top, 0.965);
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([16, 10]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx - 170, y965); ctx.lineTo(bx + 230, y965); ctx.stroke(); ctx.restore(); hq.tag(ctx, bx + 300, y965, '965 mL', { size: 44, fill: '#fde047' }); hq.tag(ctx, bx - 290, (y965 + base) / 2, 'SALADA', { size: 44, fill: '#bae6fd' }); }
    // Protagonista prueba un sorbo: ¡guácala!
    hq.toon(ctx, 270, 1890, 480, { ...HEROC, t, seed: 4, armL: [0.4, 0.3], armR: [2.2, 1.6], eyes: 'wide', mouth: 'o', brows: -1, look: [0.6, 0] });
    if (local > 0.6) hq.bubble(ctx, 720, 1500, 380, 96, 360, 1420, '¡GUÁCALA!', { size: 50 });
    counter(ctx, local < c1 ? 'CASI TODA' : '965 mL', local < c1 ? 'SERÍA MAR' : 'DE AGUA SALADA');
  },

  dulce(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -60, H, [[0, '#e0f2fe'], [1, '#bae6fd']]);
    // Botella a la izquierda, 5 cucharaditas a la derecha.
    const bx = 200, base = 1100, bh = 560;
    bottle(ctx, bx, base, bh, 0.965 + 0.035 * (1 - clamp(local / 1.6)), t, { water: ['#0ea5e9', '#0c4a6e'] });
    const n = Math.min(5, Math.floor(local / 0.3));
    const fz = ease(clamp((local - c1) / 1.0));
    for (let i = 0; i < 5; i++) {
      const x = 560, y = 560 + i * 125;
      const col = local < c1 ? '#38bdf8' : (i < 3 ? lerpC('#38bdf8', '#e0f2fe', fz) : i === 3 ? lerpC('#38bdf8', '#a16207', fz) : lerpC('#38bdf8', '#a16207', fz * 0.85));
      spoon(ctx, x, y, 1.2, col, i < n ? 1 : 0);
      if (local >= c1 && i < 3 && fz > 0.3) iceBlock(ctx, [[x - 26, y + 14], [x - 18, y - 22], [x + 22, y - 18], [x + 24, y + 14]], { lines: 2, seed: i });
    }
    if (local < c1) hq.tag(ctx, 900, 800, 'AGUA DULCE', { size: 44, fill: '#bae6fd' });
    else { hq.tag(ctx, 920, 680, 'CONGELADA', { size: 42, fill: '#e0f2fe' }); hq.tag(ctx, 920, 1000, 'BAJO TIERRA', { size: 40, fill: '#fde68a' }); }
    // Abajo: hielo de los polos y agua bajo tierra (corte con pozo).
    if (local >= c1) {
      const a = fz; ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = hq.vgrad(ctx, 0, 1360, H, [[0, '#a16207'], [1, '#422006']]); ctx.fillRect(540, 1360, 600, H);
      ctx.fillStyle = 'rgba(56,189,248,0.6)'; const R = kit.rng(4); for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.arc(560 + R() * 520, 1560 + R() * 340, 6 + R() * 8, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(780, 1330, 60, 600); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(780, 1330, 60, 600);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1360, H, [[0, '#ffffff'], [1, '#93c5fd']]); ctx.fillRect(-60, 1360, 600, H);
      iceBlock(ctx, [[20, 1600], [120, 1420], [300, 1380], [480, 1460], [520, 1700], [40, 1720]], { lines: 6, seed: 9 });
      ctx.restore();
    }
    counter(ctx, local < c1 ? '25 mL' : 'CASI TODA', local < c1 ? 'DE AGUA DULCE: 5 CUCHARADITAS' : 'CONGELADA O BAJO TIERRA');
  },

  gota(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Paisaje con río, cascada y lago; toda su agua sube y se junta en una gota.
      const k = ease(clamp((local - 0.5) / 1.6));
      skyGrad(ctx, W, -60, 900, [[0, '#38bdf8'], [1, '#bae6fd']]);
      ridge(ctx, W, H, 860, 260, { seed: 3, top: '#86efac', bottom: '#15803d', rough: 0.8 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 860, H, [[0, '#4ade80'], [1, '#166534']]); ctx.fillRect(-60, 860, W + 120, H);
      const wa = 1 - k;
      ctx.save(); ctx.globalAlpha = Math.max(0.15, wa);
      ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.ellipse(700, 1000, 300 * (0.3 + 0.7 * wa), 70 * (0.3 + 0.7 * wa), 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 40 * (0.3 + 0.7 * wa); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, 900); ctx.bezierCurveTo(200, 960, 260, 1040, 420, 1010); ctx.stroke();
      ctx.restore();
      hq.tag(ctx, 700, 900, 'LAGOS', { size: 40, fill: '#bfdbfe' }); hq.tag(ctx, 190, 840, 'RÍOS', { size: 40, fill: '#bfdbfe' });
      // Gotitas que suben y se juntan.
      for (let i = 0; i < 12; i++) { const u = clamp(k * 1.4 - i * 0.03), sx = 100 + i * 80, sy = 1000; const x = lerp(sx, 540, u), y = lerp(sy, 560, u) - Math.sin(u * Math.PI) * 120; if (u < 1) gota(ctx, x, y, 16); }
      gota(ctx, 540, 560, 20 + 60 * k);
      counter(ctx, '¿Y LOS RÍOS', 'Y LAGOS DEL PLANETA?');
    } else {
      // Una gota (y un poquito) colgando de la botella, gigante.
      const k = ease(clamp((local - c1) / 0.5));
      skyGrad(ctx, W, -60, H, [[0, '#0c4a6e'], [1, '#020617']]);
      hq.glow(ctx, 540, 760, 360, 'rgba(56,189,248,A)', 0.5);
      gota(ctx, 540, 760, 140 + 20 * k + 4 * Math.sin(t * 6));
      ctx.save(); ctx.globalAlpha = 0.9; gota(ctx, 720, 920, 40 * k); ctx.restore();
      hq.tag(ctx, 540, 1040, '1 GOTA (Y UN POQUITO)', { size: 44, fill: '#bae6fd' });
      counter(ctx, 'POCO MÁS', 'DE UNA GOTA');
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Cocina: botella de 1 L y un gotero que saca una sola gota a un platito.
      const k = clamp(local / 2.2), drop = fr(local / 1.4);
      kitchen(ctx, W, H, 1000);
      bottle(ctx, 300, 1010, 640, 0.98, t, { cap: false });
      dropper(ctx, 640, 700, 1.3, t);
      const dy = 700 + drop * drop * 260; if (drop > 0.2) gota(ctx, 640, dy, 20);
      ctx.beginPath(); ctx.ellipse(640, 990, 150, 26, 0, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      hq.toon(ctx, 840, 1890, 520, { ...HEROC, t, seed: 5, armL: [2.0, 1.4], armR: [0.4, 0.3], eyes: 'open', mouth: 'smile', look: [-1, -1] });
      hq.tag(ctx, 290, 1065, 'PRUÉBALO EN CASA', { size: 40, fill: '#fde047' });
      counter(ctx, 'SACA UNA GOTA', 'DE UNA BOTELLA DE 1 LITRO');
      void k;
    } else {
      // La gota, gigante: adentro, todos los ríos y lagos del mundo (un mini planeta azul).
      const k = ease(clamp((local - c1) / 0.6));
      skyGrad(ctx, W, -60, H, [[0, '#0f172a'], [1, '#1e3a8a']]);
      stars(ctx, W, H, t, 60);
      const r = 160 + 200 * k, cx = 540, cy = 760;
      hq.glow(ctx, cx, cy, r * 1.5, 'rgba(56,189,248,A)', 0.5);
      gota(ctx, cx, cy, r);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy + r * 0.12, r * 0.62, 0, TAU); ctx.clip();
      drawGlobe(ctx, cx, cy + r * 0.12, r * 0.62, { lon0: -80 + t * 15, lat0: 10, glow: false, ocean: '#0c4a6e' });
      // Ríos y lagos (líneas azules brillantes).
      ctx.strokeStyle = 'rgba(125,211,252,0.95)'; ctx.lineWidth = 6; const R = kit.rng(3); for (let i = 0; i < 9; i++) { ctx.beginPath(); let x = cx + (R() - 0.5) * r, y = cy + (R() - 0.5) * r * 0.9; ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (R() - 0.5) * 60; y += 20 + R() * 30; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.restore();
      counter(ctx, 'ESA GOTA', 'SON TODOS LOS RÍOS Y LAGOS');
    }
  },
};

function lerpC(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, k)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
