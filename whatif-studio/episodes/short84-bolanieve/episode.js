// Short 84 (El hielo · 5): ¿y si toda la Tierra se congelara?
// Datos: «Tierra bola de nieve» (criogénico, glaciaciones sturtiana y marinoana, hace ~720–635 millones de años): el hielo
// llegó cerca del ecuador. El hielo y la nieve reflejan ~50–90 % de la luz del Sol (albedo); el mar abierto, ~6 %: por
// eso, una vez blanca, la Tierra se quedaba fría (retroalimentación hielo-albedo). La salida: los volcanes siguieron
// echando CO₂ durante millones de años (sin lluvia ni rocas expuestas que lo absorbieran) hasta calentar el aire.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, palm } from '../../engine2d/props.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { counter, stars } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, snowfall, penguin, iceBlock, lightWash } from '../../engine2d/fx.js';
import { tower, volcano } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.32 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

// Casquetes de hielo hasta la latitud L (90 = sin hielo, 0 = todo congelado). Dentro de opts.extra del globo.
function iceCaps(ctx, R, L, lon0, lat0) {
  if (L >= 89) return;
  const g = ctx.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bfdbfe');
  for (const sgn of [1, -1]) {
    if (!capPath(ctx, R, sgn * L, lon0, lat0, sgn)) continue;
    ctx.fillStyle = g; ctx.fill();
    // Frente de hielo: línea brillante en la parte visible.
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); let on = false;
    for (let i = 0; i <= 120; i++) { const [x, y, v] = project(-180 + i * 3, sgn * L, lon0, lat0, R); if (v) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
    ctx.stroke();
  }
  // Grietas.
  ctx.strokeStyle = 'rgba(96,165,250,0.45)'; ctx.lineWidth = 3; const Rr = kit.rng(5);
  for (let i = 0; i < 14; i++) { const lo = Rr() * 360 - 180, la = (Rr() < 0.5 ? 1 : -1) * (L + Rr() * (90 - L)); const a = project(lo, la, lon0, lat0, R), b = project(lo + 12, la + (Rr() - 0.5) * 8, lon0, lat0, R); if (a[2] && b[2]) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
}
// Trayecto del casquete al sur/norte de la latitud lat: arco visible del paralelo + borde del disco por el lado del polo.
function capPath(ctx, R, lat, lon0, lat0, sgn) {
  const N = 180, pts = []; for (let i = 0; i < N; i++) pts.push(project(-180 + i * 2, lat, lon0, lat0, R));
  const pole = project(0, sgn * 90, lon0, lat0, R);
  ctx.beginPath();
  if (pts.every((p) => p[2])) { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); return pole[2]; }
  if (pts.every((p) => !p[2])) { if (!pole[2]) return false; ctx.arc(0, 0, R + 2, 0, TAU); return true; }
  const st = pts.findIndex((p, i) => p[2] && !pts[(i - 1 + N) % N][2]), run = [];
  for (let j = 0; j < N; j++) { const p = pts[(st + j) % N]; if (!p[2]) break; run.push(p); }
  run.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  const e = run[run.length - 1], a1 = Math.atan2(e[1], e[0]), a0 = Math.atan2(run[0][1], run[0][0]), ap = Math.atan2(pole[1], pole[0]);
  const m = (v) => ((v % TAU) + TAU) % TAU, cw = m(ap - a1) < m(a0 - a1);
  ctx.arc(0, 0, R + 2, a1, a0, !cw); ctx.closePath(); return true;
}
function equator(ctx, R, lon0, lat0, a = 1) {
  ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = `rgba(239,68,68,${a})`; ctx.lineWidth = 7; ctx.beginPath(); let on = false;
  for (let i = 0; i <= 120; i++) { const [x, y, v] = project(-180 + i * 3, 0, lon0, lat0, R); if (v) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
  ctx.stroke(); ctx.restore();
}
function iceGround(ctx, W, H, y, { seed = 3 } = {}) {
  ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.lineTo(-60, y); for (let x = -60; x <= W + 60; x += 30) ctx.lineTo(x, y + 8 * Math.sin(x * 0.02 + seed)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#ffffff'], [0.4, '#e0f2fe'], [1, '#93c5fd']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(11,15,26,0.6)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(59,130,246,0.35)'; ctx.lineWidth = 3; const R = kit.rng(seed); for (let i = 0; i < 12; i++) { const x = R() * W, yy = y + 60 + R() * (H - y - 60); ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 60 + R() * 80, yy + (R() - 0.5) * 30); ctx.lineTo(x + 120 + R() * 80, yy + (R() - 0.5) * 40); ctx.stroke(); }
}
function frozenPalm(ctx, x, y, s) {
  palm(ctx, x, y, s, {});
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; for (let j = 1; j <= 3; j++) { const u = j / 3.6; ctx.beginPath(); ctx.ellipse(50 + Math.cos(a) * 120 * u, -170 + Math.sin(a) * 120 * u - 14 + u * u * 30, 16 - j * 2, 9, a + Math.PI / 2, 0, TAU); ctx.fill(); } }
  ctx.fillStyle = 'rgba(191,219,254,0.6)'; ctx.fillRect(-4, -150, 22, 150); // escarcha en el tronco
  ctx.restore();
}
function hairDryer(c, k, t) {
  c.save(); c.rotate(-0.1); c.lineWidth = 5; c.strokeStyle = INK;
  hq.roundRectPath(c, -20, -34, 150, 60, 28); c.fillStyle = '#ec4899'; c.fill(); c.stroke();
  hq.roundRectPath(c, -6, 20, 36, 80, 12); c.fillStyle = '#db2777'; c.fill(); c.stroke();
  c.fillStyle = '#1f2937'; c.beginPath(); c.ellipse(130, -4, 12, 30, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(251,146,60,0.8)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const u = fr(t * 2 + i / 4); c.globalAlpha = 1 - u; c.beginPath(); for (let j = 0; j <= 8; j++) c.lineTo(150 + u * 260 + j * 14, -20 + i * 12 + 8 * Math.sin(j + t * 10)); c.stroke(); } c.globalAlpha = 1;
  c.restore(); void k;
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // La Tierra se congela de los polos al ecuador frente a la cámara. Abajo, el protagonista en una playa helada.
    const c1 = cue(1), L = lerp(38, 0, ease(clamp(local / 2.3))), lon0 = -92 + 6 * clamp(local / 3), lat0 = 14;
    skyGrad(ctx, W, -60, H, [[0, '#020617'], [0.6, '#0f172a'], [1, '#1e3a8a']]);
    stars(ctx, W, 1100, t, 70);
    const gy = 800, R = 340;
    hq.glow(ctx, 540, gy, R * 1.5, 'rgba(191,219,254,A)', 0.25 + 0.3 * (1 - L / 38));
    drawGlobe(ctx, 540, gy, R, { lon0, lat0, extra: (c, r) => { iceCaps(c, r, L, lon0, lat0); equator(c, r, lon0, lat0, local > c1 - 0.2 ? 1 : 0.55); } });
    if (local > c1 - 0.2) hq.tag(ctx, 540 + R + 10 > W - 120 ? 860 : 900, gy + 40, 'ECUADOR', { size: 36, fill: '#fca5a5' });
    // Primer plano: playa congelada con palmera, protagonista abrigado temblando.
    iceGround(ctx, W, H, 1360);
    frozenPalm(ctx, 860, 1620, 1.5);
    hq.toon(ctx, 330 + 3 * Math.sin(t * 40), 1890, 520, { ...HEROC, t, seed: 2, armL: [1.9, 1.6], armR: [1.9, 1.6], eyes: 'wide', mouth: 'o', brows: 1, look: [0.5, -1] });
    ctx.fillStyle = '#ef4444'; hq.roundRectPath(ctx, 270, 1890 - 520 * 0.8, 120, 34, 14); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    snowfall(ctx, W, H, t, { n: 90, wind: 50 });
    if (local > c1 - 0.1) hq.bubble(ctx, 720, 1560, 440, 96, 430, 1440, '¿HASTA EL ECUADOR?', { size: 46 });
  },

  mar(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Corte del mar: la costra de hielo crece encima; abajo, agua oscura y peces que miran hacia arriba.
      const k = ease(clamp(local / 1.5)), top = 700, th = lerp(30, 260, k);
      skyGrad(ctx, W, -60, top, [[0, '#94a3b8'], [1, '#e2e8f0']]);
      cloudBands(ctx, W, t, 380, { a: 0.5, seed: 4, color: '241,245,249' });
      ctx.fillStyle = hq.vgrad(ctx, 0, top, H, [[0, '#1e3a8a'], [1, '#020617']]); ctx.fillRect(-60, top, W + 120, H);
      iceBlock(ctx, [[-60, top], [W + 60, top - 10], [W + 60, top + th], [-60, top + th + 12]], { light: '#ffffff', mid: '#dbeafe', dark: '#93c5fd', lines: 8, seed: 3 });
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(-60, top - 18, W + 120, 22);
      // Luz muy tenue que pasa.
      ctx.fillStyle = 'rgba(147,197,253,0.08)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(150 + i * 250, top + th); ctx.lineTo(220 + i * 250, top + th); ctx.lineTo(300 + i * 250, H); ctx.lineTo(120 + i * 250, H); ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < 5; i++) { const x = fr(i * 0.23 + t * 0.03) * (W + 200) - 100, y = 1450 + i * 90; ctx.save(); ctx.translate(x, y); ctx.fillStyle = ['#f97316', '#facc15', '#38bdf8', '#f472b6', '#a3e635'][i]; ctx.beginPath(); ctx.ellipse(0, 0, 46, 24, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-74, -22); ctx.lineTo(-74, 22); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(24, -6, 8, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(26, -9, 4, 0, TAU); ctx.fill(); ctx.restore(); }
      // Protagonista caminando sobre el mar congelado.
      hq.toon(ctx, 300 + 60 * clamp(local / 2), top - 6, 330, { ...HEROC, t, seed: 4, armL: [0.6, 0.3], armR: [0.3, 0.3], legs: 0.05 * Math.sin(t * 9), eyes: 'wide', mouth: 'o', look: [0.2, 1] });
      hq.tag(ctx, 760, top + th / 2 + 6, 'COSTRA DE HIELO', { size: 40, fill: '#e0f2fe' });
      hq.tag(ctx, 540, 1650, 'EL MAR, ABAJO', { size: 40, fill: '#93c5fd' });
      snowfall(ctx, W, top, t, { n: 40, wind: 30, y1: top });
      counter(ctx, 'EL MAR', 'BAJO UNA COSTRA DE HIELO', { color: '#bae6fd' });
    } else {
      // Cancún congelado: hoteles con hielo, palmeras blancas, mar blanco y pingüinos en la playa.
      const k = clamp((local - c1) / 1.5), wy = 960;
      ctx.save(); hq.camera(ctx, 1.02 + 0.04 * k, 540, 1000);
      skyGrad(ctx, W, -60, wy, [[0, '#64748b'], [1, '#e2e8f0']]);
      for (const [x, w, h, col] of [[20, 120, 300, '#fde68a'], [150, 100, 380, '#a5f3fc'], [260, 130, 260, '#fecaca'], [690, 120, 340, '#e2e8f0'], [820, 110, 420, '#fde68a'], [940, 120, 300, '#a5f3fc']]) { tower(ctx, x, wy - 30, w, h, { color: col, seed: x, lit: 0, win: '#bfdbfe' }); ctx.fillStyle = '#ffffff'; hq.roundRectPath(ctx, x - 8, wy - 30 - h - 14, w + 16, 22, 10); ctx.fill(); ctx.fillStyle = 'rgba(191,219,254,0.8)'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.moveTo(x + 10 + j * (w / 4), wy - 30 - h + 6); ctx.lineTo(x + 18 + j * (w / 4), wy - 30 - h + 40 + j * 8); ctx.lineTo(x + 26 + j * (w / 4), wy - 30 - h + 6); ctx.fill(); } }
      // Mar congelado (blanco con crestas de presión).
      ctx.fillStyle = hq.vgrad(ctx, 0, wy - 30, 1180, [[0, '#f8fafc'], [1, '#cbd5e1']]); ctx.fillRect(-60, wy - 30, W + 120, 260);
      for (let i = 0; i < 5; i++) iceBlock(ctx, [[60 + i * 210, wy + 60 + (i % 2) * 40], [110 + i * 210, wy + 20 + (i % 2) * 40], [170 + i * 210, wy + 60 + (i % 2) * 40]], { lines: 2, seed: i });
      iceGround(ctx, W, H, 1180, { seed: 7 });
      frozenPalm(ctx, 90, 1500, 1.6); frozenPalm(ctx, 930, 1460, 1.4);
      for (let i = 0; i < 4; i++) penguin(ctx, 330 + i * 140 + 20 * Math.sin(t + i), 1780 + (i % 2) * 70, 1.25, t, { dir: i % 2 ? -1 : 1, seed: i, flap: i === 2 ? 0.5 : 0 });
      snowfall(ctx, W, H, t, { n: 130, wind: 120 });
      ctx.restore();
      counter(ctx, 'CANCÚN', 'COMO LA ANTÁRTIDA', { color: '#bae6fd' });
    }
  },

  trampa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // El protagonista intenta derretir un bloque de hielo con una secadora: no pasa nada.
      skyGrad(ctx, W, -60, 1000, [[0, '#475569'], [1, '#cbd5e1']]);
      iceGround(ctx, W, H, 1000, { seed: 9 });
      iceBlock(ctx, [[600, 1040], [620, 520], [1000, 480], [1040, 1050]], { lines: 9, seed: 6 });
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; hq.roundRectPath(ctx, 600, 470, 420, 40, 18); ctx.fill();
      // Gotita que no llega a caer.
      ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(640, 800 + 6 * Math.sin(t * 3), 10, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      hq.toon(ctx, 280, 1060, 560, { ...HEROC, t, seed: 6, armL: [1.5, 0.2], armR: [1.4, 0.1], eyes: 'wide', mouth: 'o', look: [1, 0], hold: (c, hands) => { c.save(); const p = hands && hands.R ? hands.R : [0.12 * 560, -0.62 * 560]; c.translate(p[0], p[1]); hairDryer(c, 1, t); c.restore(); } });
      hq.tag(ctx, 800, 420, 'NO SE DERRITE', { size: 46, fill: '#fca5a5' });
      counter(ctx, 'LA TRAMPA', 'YA NO SE PUEDE DESCONGELAR', { color: '#bae6fd' });
    } else {
      // Luz del Sol: el mar oscuro la absorbe (se calienta); el hielo blanco la rebota (se queda frío).
      const u = local - c1;
      skyGrad(ctx, W, -60, 1050, [[0, '#0f172a'], [1, '#1e3a8a']]);
      stars(ctx, W, 700, t, 40);
      const sx = 540, sy = 300; hq.glow(ctx, sx, sy, 260, 'rgba(253,224,71,A)', 0.6); ctx.beginPath(); ctx.arc(sx, sy, 90, 0, TAU); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      // Mitad izquierda: mar oscuro; mitad derecha: hielo.
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#1d4ed8'], [1, '#172554']]); ctx.fillRect(-60, 1000, 600, H);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#ffffff'], [1, '#bfdbfe']]); ctx.fillRect(540, 1000, W, H);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); ctx.moveTo(540, 1000); ctx.lineTo(540, H + 60); ctx.stroke();
      hq.glow(ctx, 270, 1060, 220, 'rgba(249,115,22,A)', 0.35 + 0.15 * Math.sin(t * 4));
      const ray = (x0, y0, x1, y1, k, col) => { const g = clamp(k); if (g <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([30, 18]); ctx.lineDashOffset = -t * 160; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, g), lerp(y0, y1, g)); ctx.stroke(); ctx.restore(); };
      for (let i = 0; i < 3; i++) {
        // Al mar: entra y se queda (calor).
        const xa = 120 + i * 140; ray(sx - 40, sy + 60, xa, 1000, u / 0.5, '#facc15'); ray(xa, 1000, xa - 10, 1160, (u - 0.5) / 0.4, '#f97316');
        // Al hielo: rebota hacia el espacio.
        const xb = 680 + i * 130; ray(sx + 40, sy + 60, xb, 1000, u / 0.5, '#facc15'); ray(xb, 1000, xb + 160, 480, (u - 0.5) / 0.5, '#fef08a');
      }
      hq.tag(ctx, 270, 1400, 'MAR: SE CALIENTA', { size: 40, fill: '#fdba74' });
      hq.tag(ctx, 810, 1400, 'HIELO: LA REBOTA', { size: 40, fill: '#bfdbfe' });
      counter(ctx, 'REBOTA', 'CASI TODA LA LUZ DEL SOL');
    }
  },

  prueba(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), heat = ease(clamp((local - 0.6) / (c1 + 0.8)));
    // Mesa al sol con una hoja blanca y una negra; un termómetro en cada una.
    skyGrad(ctx, W, -60, 900, [[0, '#38bdf8'], [1, '#bae6fd']]);
    hq.glow(ctx, 900, 260, 240, 'rgba(253,224,71,A)', 0.6); ctx.beginPath(); ctx.arc(900, 260, 80, 0, TAU); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = hq.vgrad(ctx, 0, 820, H, [[0, '#d97706'], [1, '#78350f']]); ctx.fillRect(-60, 820, W + 120, H);
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 820); ctx.lineTo(W + 60, 820); ctx.stroke();
    lightWash(ctx, W, H, { x: 900, y: 260, r: 1200, a: 0.18 });
    const sheet = (x, col) => { ctx.save(); ctx.translate(x, 990); ctx.transform(1, 0, -0.35, 0.55, 0, 0); hq.roundRectPath(ctx, -170, -150, 340, 300, 10); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); };
    sheet(290, '#ffffff'); sheet(790, '#111827');
    // Ondas de calor sobre la negra.
    ctx.strokeStyle = `rgba(251,146,60,${0.7 * heat})`; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const u = fr(t * 0.8 + i / 3); ctx.globalAlpha = 1 - u; ctx.beginPath(); for (let j = 0; j <= 10; j++) ctx.lineTo(700 + j * 18, 900 - u * 220 + 10 * Math.sin(j + t * 6 + i)); ctx.stroke(); } ctx.globalAlpha = 1;
    // Termómetros grandes.
    const th = (x, v, label, col) => { const y = 760; hq.roundRectPath(ctx, x - 30, y - 330, 60, 350, 30); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); const lv = clamp((v - 10) / 45); ctx.fillStyle = col; ctx.fillRect(x - 13, y - 10 - 290 * lv, 26, 290 * lv + 12); ctx.beginPath(); ctx.arc(x, y + 20, 40, 0, TAU); ctx.fill(); ctx.stroke(); hq.tag(ctx, x, y - 380, `${Math.round(v)} °C`, { size: 48, fill: col === '#ef4444' ? '#fca5a5' : '#e0f2fe' }); kit.text(ctx, label, x, 1100 - 10, { size: 38, fill: '#ffffff' }); };
    th(290, lerp(25, 30, heat), 'BLANCA', '#60a5fa');
    th(790, lerp(25, 52, heat), 'NEGRA', '#ef4444');
    // Mano que toca la negra y se quita (abajo de los subtítulos).
    const hk = clamp((local - c1) / 0.6); if (hk > 0) { ctx.save(); ctx.translate(780, 1560 - 120 * Math.sin(hk * Math.PI)); ctx.fillStyle = HERO.skin || '#f1c27d'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 90, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); for (let i = 0; i < 4; i++) { hq.roundRectPath(ctx, -60 + i * 34, -170, 28, 110, 14); ctx.fill(); ctx.stroke(); } ctx.restore(); if (hk > 0.4) kit.text(ctx, '¡AU!', 900, 1450, { size: 60, fill: '#fca5a5' }); }
    hq.tag(ctx, 540, 1700, 'PRUÉBALO EN CASA', { size: 46, fill: '#fde047' });
    counter(ctx, local < c1 ? 'AL SOL' : 'LA BLANCA', local < c1 ? 'UNA HOJA BLANCA Y UNA NEGRA' : 'CASI NO SE CALIENTA');
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // La Tierra bola de nieve, girando en el espacio.
      const k = ease(clamp(local / 1)), lon0 = -60 + local * 14;
      skyGrad(ctx, W, -60, H, [[0, '#020617'], [1, '#0f172a']]); stars(ctx, W, H, t, 120);
      hq.glow(ctx, 540, 820, 560, 'rgba(224,242,254,A)', 0.35);
      drawGlobe(ctx, 540, 820, 420 * (0.85 + 0.15 * k), { lon0, lat0: 10, extra: (c, r) => iceCaps(c, r, 0, lon0, 10) });
      hq.tag(ctx, 540, 1400, 'HACE 700 MILLONES DE AÑOS', { size: 44, fill: '#fde68a' });
      counter(ctx, 'YA PASÓ', 'LA TIERRA FUE UNA BOLA DE NIEVE', { color: '#bae6fd' });
    } else {
      // Los volcanes atraviesan el hielo y echan gas durante millones de años: el cielo se calienta y el hielo retrocede.
      const u = local - c1, k = ease(clamp(u / 3.2)), wy = 1080;
      skyGrad(ctx, W, -60, wy, [[0, lerpC('#475569', '#7c2d12', k)], [1, lerpC('#cbd5e1', '#fdba74', k)]]);
      // Gas acumulándose como bruma tibia.
      ctx.fillStyle = `rgba(251,146,60,${0.25 * k})`; ctx.fillRect(-60, -60, W + 120, wy);
      for (const [x, w, h, sm] of [[230, 420, 380, 1], [760, 520, 470, 1], [520, 300, 240, 0.8]]) volcano(ctx, x, wy, w, h, t, { snowK: 0.5 * (1 - k), smoke: 0, color: ['#78716c', '#44403c'] });
      // Columnas de gas grandes.
      for (const [x, y] of [[230, wy - 380], [760, wy - 470], [520, wy - 240]]) for (let i = 0; i < 8; i++) { const q = fr(t * 0.35 + i / 8), r = 30 + q * 120; ctx.globalAlpha = 0.6 * (1 - q); ctx.fillStyle = i % 2 ? '#a8a29e' : '#d6d3d1'; ctx.beginPath(); ctx.arc(x + q * 80 * Math.sin(i), y - q * 520, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
      // Hielo que se derrite: aparecen charcos azules y luego mar.
      iceGround(ctx, W, H, wy, { seed: 12 });
      ctx.fillStyle = 'rgba(37,99,235,0.85)'; const Rr = kit.rng(8); for (let i = 0; i < 9; i++) { const x = Rr() * W, y = wy + 80 + Rr() * 700, r = (30 + Rr() * 90) * clamp(k * 1.4 - Rr() * 0.4); if (r > 2) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, TAU); ctx.fill(); } }
      // Mini-globo: el hielo regresa a los polos.
      const L = lerp(0, 55, k), lon0 = -90;
      drawGlobe(ctx, 860, 1600, 170, { lon0, lat0: 12, extra: (c, r) => iceCaps(c, r, L, lon0, 12) });
      hq.tag(ctx, 300, 1600, 'MILLONES DE AÑOS', { size: 40, fill: '#fde68a' });
      counter(ctx, 'LOS VOLCANES', 'LA SALVARON CON SU GAS');
    }
  },
};

function lerpC(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, k)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
