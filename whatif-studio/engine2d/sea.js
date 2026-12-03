// Piezas compartidas para Shorts del mar (Serie «El mar», Short 73…): cielo con Sol, agua translúcida con rayos de luz
// y burbujas, el protagonista en su flotador, ola gigante que se enrosca, Luna, contador grande y ayudas para el globo.
// Todo en coordenadas lógicas (1080×1920).
import * as hq from './hq.js';
import * as kit from './kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, sunDisc, cloud, HERO } from './props.js';
import { LAND, project } from './earth.js';

export function sky2(ctx, W, y1, top, bottom, t, { sun = [860, 560], clouds = 2 } = {}) {
  sky(ctx, W, 0, y1, top, bottom);
  if (sun) { hq.glow(ctx, sun[0], sun[1], 280, 'rgba(255,237,160,A)', 0.55); sunDisc(ctx, sun[0], sun[1], 48, t); }
  if (clouds > 0) cloud(ctx, ((160 + t * 22) % 1360 + 1360) % 1360 - 140, 610, 95, '#ffffff', 0.95);
  if (clouds > 1) cloud(ctx, ((820 + t * 14) % 1360 + 1360) % 1360 - 140, 700, 70, '#f1f5f9', 0.85);
}

export function haze(ctx, W, y0, y1, color = 'rgba(224,242,254,0.35)') { ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, 'rgba(255,255,255,0)'], [1, color]]); ctx.fillRect(0, y0, W, y1 - y0); }

/** Fondo opaco de todo el cuadro (el agua es translúcida: sin esto se ven restos del cuadro anterior). */
export function base(ctx, W, H, top = '#0e7490', bottom = '#082f49') { ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, top], [1, bottom]]); ctx.fillRect(-60, -60, W + 120, H + 120); }

/** Agua translúcida desde el nivel y hacia abajo, encima de lo ya dibujado (lo de abajo queda «sumergido»).
 *  amp: altura de las olas; calm 0..1 aplana la superficie. */
export function water(ctx, W, H, y, t, { dark = 0, amp = 1, calm = 0, murky = 0 } = {}) {
  const A = amp * (1 - calm);
  const surf = (x) => y + A * (9 * Math.sin(x * 0.018 + t * 2.6) + 5 * Math.sin(x * 0.047 - t * 3.7));
  ctx.save();
  ctx.beginPath(); ctx.moveTo(0, H + 50); for (let x = 0; x <= W; x += 18) ctx.lineTo(x, surf(x)); ctx.lineTo(W, H + 50); ctx.closePath();
  const top = mixc('#38bdf8', '#65a30d', murky), mid = mixc('#0e7490', '#3f6212', murky);
  ctx.fillStyle = hq.vgrad(ctx, 0, y, Math.max(y + 10, H), [[0, rgba(top, 0.5 + dark * 0.2)], [0.3, rgba(mid, 0.7 + dark * 0.15)], [1, 'rgba(8,47,73,0.94)']]);
  ctx.fill(); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x0 = ((i * 230 + t * 40) % (W + 300) + (W + 300)) % (W + 300) - 150;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 70, y); ctx.lineTo(x0 + 240, H); ctx.lineTo(x0 + 70, H); ctx.closePath();
    ctx.fillStyle = `rgba(186,230,253,${(0.06 + 0.03 * Math.sin(t * 2 + i)) * (1 - murky)})`; ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  const R = kit.rng(5), span = Math.max(40, H - y + 40); ctx.strokeStyle = 'rgba(224,242,254,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 28; i++) { const bx = R() * W, sp = 60 + R() * 90, ph = R() * 2000, by = H - (((t * sp + ph) % span) + span) % span; ctx.beginPath(); ctx.arc(bx + 6 * Math.sin(t * 3 + i), by, 4 + R() * 7, 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let x = 0; x <= W; x += 18) ctx.lineTo(x, surf(x) + 2); ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.globalAlpha = 0.5; ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 8; ctx.stroke();
  if (calm < 0.8) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 9; i++) { const x = ((i * 137 + t * 60) % (W + 80) + (W + 80)) % (W + 80) - 40; ctx.beginPath(); ctx.ellipse(x, surf(x) + 16, 26, 4, 0, 0, TAU); ctx.fill(); } }
  ctx.restore();
}
function rgba(hexOrRgb, a) {
  if (hexOrRgb.startsWith('#')) { const n = parseInt(hexOrRgb.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  return hexOrRgb.replace('rgb(', 'rgba(').replace(')', `,${a})`);
}

/** El protagonista flotando con la cadera en yS. Dibujar ANTES del agua; el flotador (ring), DESPUÉS. */
export function floater(ctx, x, yS, t, { wow = false, seed = 1, wave = false } = {}) {
  const y = yS + 6 * Math.sin(t * 3 + seed);
  const arm = wave ? [2.7 + 0.35 * Math.sin(t * 12), -0.2] : [1.25, -0.9];
  hq.toon(ctx, x, y + 136, 290, { ...HERO, t, seed, armL: [1.25, -0.9], armR: arm, legs: 0.1, eyes: wow ? 'wide' : 'happy', mouth: wow ? 'o' : 'smile', brows: wow ? 1 : 0, look: [0, -0.4] });
}
export function ring(ctx, x, yS, t, seed = 1) {
  const y = yS + 6 * Math.sin(t * 3 + seed) + 6;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, 128, 42, 0, 0, TAU); ctx.ellipse(x, y - 8, 76, 18, 0, 0, TAU, true);
  ctx.fillStyle = hq.vgrad(ctx, 0, y - 42, y + 42, [[0, '#f9a8d4'], [0.5, '#ec4899'], [1, '#9d174d']]); ctx.fill('evenodd');
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.clip('evenodd');
  ctx.fillStyle = '#ffffff'; for (const a of [-2.3, -0.9, 0.5, 1.9]) { ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 102, y + Math.sin(a) * 30, 16, 40, a, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(x - 50, y - 26, 40, 7, -0.1, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Contador grande arriba (chip pequeño + número). */
export function counter(ctx, text, chip, { color = kit.YELLOW } = {}) {
  if (chip) hq.tag(ctx, 540, 172, chip, { size: 40, fill: '#ffffff' });
  kit.text(ctx, text, 540, 282, { size: 118, fill: color, lw: 18 });
}

export function skyline(ctx, x0, baseY, n, seed, hs = 1) {
  const R = kit.rng(seed);
  for (let i = 0; i < n; i++) {
    const w = 70 + R() * 60, h = (120 + R() * 260) * hs, x = x0 + i * 95;
    hq.roundRectPath(ctx, x, baseY - h, w, h, 4); ctx.fillStyle = ['#94a3b8', '#cbd5e1', '#64748b', '#a5b4fc'][i % 4]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = 'rgba(254,240,138,0.8)'; for (let f = 14; f < h - 10; f += 30) for (let c = 10; c < w - 14; c += 22) ctx.fillRect(x + c, baseY - h + f, 10, 12);
  }
}

/** Ola gigante que se enrosca: base en baseY, frente (labio) en x, altura h, avanzando hacia la derecha (dir 1). */
export function bigWave(ctx, x, baseY, h, t, { dir = 1, W = 1080, color = '#0ea5e9', deep = '#0c4a6e' } = {}) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(dir, 1);
  const L = h * 0.55, back = -Math.min(W + 200, h * 2.2 + 120);
  ctx.beginPath(); ctx.moveTo(back, 0); ctx.lineTo(back, -h * 0.92);
  ctx.bezierCurveTo(-h * 0.9, -h * 1.02, -L * 0.6, -h * 1.08, -L * 0.05, -h);
  ctx.bezierCurveTo(L * 0.45, -h * 0.94, L * 0.6, -h * 0.66, L * 0.36, -h * 0.5);
  ctx.bezierCurveTo(L * 0.18, -h * 0.4, L * 0.02, -h * 0.55, L * 0.12, -h * 0.66);
  ctx.bezierCurveTo(-L * 0.1, -h * 0.62, -L * 0.25, -h * 0.35, 0, 0);
  ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -h, 0, [[0, '#7dd3fc'], [0.35, color], [1, deep]]); ctx.fill();
  ctx.lineWidth = Math.max(6, h * 0.012); ctx.strokeStyle = INK; ctx.stroke();
  // Vetas de agua y brillo.
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(4, h * 0.01);
  for (let i = 0; i < 7; i++) { const yy = -h * (0.15 + i * 0.11); ctx.beginPath(); ctx.moveTo(back, yy + 10 * Math.sin(t * 2 + i)); ctx.quadraticCurveTo(-L, yy - h * 0.05, -L * 0.2 * (1 - i * 0.1), yy - h * 0.02); ctx.stroke(); }
  ctx.restore();
  // Espuma en la cresta.
  ctx.fillStyle = '#f8fafc';
  for (let i = 0; i < 14; i++) { const u = i / 13, px = lerp(-h * 0.9, L * 0.45, u), py = -h * (1.0 + 0.04 * Math.sin(u * 9 + t * 6)) + (u > 0.75 ? (u - 0.75) * h * 1.2 : 0); ctx.beginPath(); ctx.arc(px, py, h * (0.035 + 0.02 * Math.sin(i * 2.3 + t * 5)), 0, TAU); ctx.fill(); }
  // Rocío que sale volando.
  ctx.fillStyle = 'rgba(240,249,255,0.85)';
  for (let i = 0; i < 18; i++) { const u = ((t * 0.9 + i / 18) % 1 + 1) % 1; ctx.beginPath(); ctx.arc(L * 0.2 + u * h * 0.5, -h * 1.02 - u * h * 0.25 + u * u * h * 0.4, h * 0.012 * (1 - u) + 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function moon(ctx, x, y, r, { glowK = 1 } = {}) {
  if (glowK > 0) hq.glow(ctx, x, y, r * 2.6, 'rgba(241,245,249,A)', 0.45 * glowK);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, y - r, y + r, [[0, '#f8fafc'], [1, '#cbd5e1']]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(100,116,139,0.35)';
  for (const [dx, dy, rr] of [[-0.35, -0.2, 0.22], [0.3, 0.25, 0.16], [0.1, -0.45, 0.1], [-0.15, 0.4, 0.13], [0.45, -0.15, 0.08]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(15,23,42,0.18)'; ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.2, r, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = Math.max(5, r * 0.03); ctx.strokeStyle = INK; ctx.stroke();
}

// ---------- Globo ----------

/** Línea sobre el globo que sigue puntos [lon, lat] (solo la parte visible). Usar dentro de opts.extra. */
export function geoPath(ctx, pts, lon0, lat0, R, { color = '#ffffff', lw = 12, arrow = true, dash = null } = {}) {
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) dense.push([lerp(pts[i][0], pts[i + 1][0], k / 10), lerp(pts[i][1], pts[i + 1][1], k / 10)]);
  dense.push(pts[pts.length - 1]);
  const vis = dense.map(([lo, la]) => project(lo, la, lon0, lat0, R)).filter((p) => p[2]);
  if (vis.length < 3) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  for (const [w, c] of [[lw + 8, INK], [lw, color]]) { ctx.beginPath(); vis.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.setLineDash([]);
  if (arrow) {
    const [x1, y1] = vis[vis.length - 1], [x0, y0] = vis[vis.length - 3], a = Math.atan2(y1 - y0, x1 - x0), s = lw * 2.4;
    ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * s, y1 + Math.sin(a) * s); ctx.lineTo(x1 + Math.cos(a + 2.4) * s, y1 + Math.sin(a + 2.4) * s); ctx.lineTo(x1 + Math.cos(a - 2.4) * s, y1 + Math.sin(a - 2.4) * s); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.restore();
}

/** Círculo sobre el globo (todos los puntos a «rad» grados de [lon, lat]): para una ola que se expande. */
export function geoRing(ctx, lon, lat, rad, lon0, lat0, R, { color = 'rgba(255,255,255,0.9)', lw = 8 } = {}) {
  const D = Math.PI / 180, p1 = lat * D, l1 = lon * D, d = rad * D, segs = [];
  let cur = [];
  for (let i = 0; i <= 90; i++) {
    const b = (i / 90) * TAU, p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
    const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
    const [x, y, v] = project(l2 / D, p2 / D, lon0, lat0, R);
    if (v) cur.push([x, y]); else if (cur.length) { segs.push(cur); cur = []; }
  }
  if (cur.length) segs.push(cur);
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.lineWidth = lw;
  for (const s of segs) { if (s.length < 2) continue; ctx.beginPath(); s.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
  ctx.restore();
}

/** Globo con cada continente desplazado (para juntarlos): shift(idx) → [dlon, dlat]. */
export function globeShifted(ctx, cx, cy, R, { lon0 = 0, lat0 = 10, shift = () => [0, 0], ocean = '#2b7bd6', land = '#4fbf5a', ice = '#f1f5f9', landColor = null } = {}) {
  ctx.save(); ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 1.18); g.addColorStop(0, 'rgba(125,211,252,0.45)'); g.addColorStop(1, 'rgba(125,211,252,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.18, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fillStyle = ocean; ctx.fill();
  ctx.save(); ctx.clip();
  LAND.forEach((poly, idx) => {
    const [dl, dp] = shift(idx), pts = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 3));
      for (let k = 0; k < steps; k++) pts.push(project(a[0] + ((b[0] - a[0]) * k) / steps + dl, clamp((a[1] + ((b[1] - a[1]) * k) / steps + dp + 90) / 180) * 180 - 90, lon0, lat0, R));
    }
    if (!pts.some((p) => p[2])) return;
    ctx.beginPath(); pts.forEach(([x, y, v], i) => { if (!v) { const k = R / Math.max(1e-6, Math.hypot(x, y)); x *= k; y *= k; } i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.fillStyle = landColor ? landColor(idx) : idx === 1 || idx === LAND.length - 1 ? ice : land; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,15,26,0.35)'; ctx.stroke();
  });
  const sh = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05);
  sh.addColorStop(0, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,30,0.35)');
  ctx.fillStyle = sh; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

/** Fondo de espacio con estrellas (para escenas del globo). */
export function stars(ctx, W, H, t, n = 90) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(-60, -60, W + 120, H + 120);
  const R = kit.rng(77); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const x = R() * W, y = R() * H, r = 1.2 + R() * 2.4, ph = R() * 6; ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.5 + ph); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

export { ease, lerp, clamp, mixc };
