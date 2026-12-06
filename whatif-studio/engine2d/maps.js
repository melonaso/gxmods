// Mapas y piezas compartidas de la tanda de calidad (Shorts 81–92): contorno de México y Cuba (lon/lat aproximados),
// ciudad con ventanas, Ángel de la Independencia, catedral, volcanes, calle de casas y objetos de cocina.
import * as hq from './hq.js';
import * as kit from './kit.js';
import { TAU, INK, clamp, ease, lerp, mixc } from './props.js';

// Contorno de México (lon, lat), sentido horario desde Tijuana. Escala de estados, no de costa fina.
export const MEXICO = [
  [-117.1, 32.53], [-114.72, 32.72], [-111.07, 31.33], [-108.21, 31.33], [-108.21, 31.78], [-106.5, 31.76], [-104.9, 30.6], [-104.4, 29.57],
  [-103.2, 28.98], [-102.4, 29.78], [-101.4, 29.77], [-100.5, 28.3], [-99.5, 27.5], [-99.1, 26.4], [-98.3, 26.1], [-97.15, 25.95],
  [-97.6, 24.6], [-97.75, 23.0], [-97.85, 22.2], [-97.4, 21.0], [-96.9, 20.1], [-96.1, 19.2], [-95.2, 18.6], [-94.4, 18.15],
  [-93.4, 18.42], [-92.6, 18.62], [-91.8, 18.65], [-90.7, 19.35], [-90.5, 19.85], [-90.45, 20.7], [-90.35, 21.0], [-89.65, 21.3],
  [-88.2, 21.6], [-87.05, 21.58], [-86.8, 21.15], [-87.45, 20.2], [-87.6, 19.4], [-88.3, 18.5], [-88.9, 17.9], [-89.15, 17.95],
  [-90.98, 17.82], [-90.98, 17.25], [-91.4, 17.25], [-90.4, 16.07], [-91.7, 16.07], [-92.2, 15.25], [-92.25, 14.53], [-93.4, 15.6],
  [-95.2, 16.17], [-96.5, 15.65], [-98.6, 16.3], [-99.9, 16.85], [-101.5, 17.6], [-102.2, 17.95], [-104.3, 19.1], [-105.7, 20.4],
  [-105.25, 20.65], [-105.3, 21.55], [-106.4, 23.2], [-107.4, 24.5], [-109.0, 25.6], [-110.9, 27.9], [-112.2, 29.3], [-113.5, 31.3],
  [-114.75, 31.75], [-114.85, 31.0], [-113.3, 28.9], [-112.27, 27.3], [-111.35, 26.0], [-110.3, 24.15], [-109.9, 22.9], [-110.2, 23.45],
  [-112.1, 24.8], [-114.2, 27.1], [-114.05, 27.95], [-115.2, 28.0], [-115.8, 30.05], [-116.6, 31.85],
];
export const CUBA = [
  [-84.95, 21.87], [-84.3, 22.55], [-83.1, 22.95], [-82.35, 23.15], [-80.9, 23.15], [-79.3, 22.5], [-77.6, 21.85], [-75.6, 21.1],
  [-74.15, 20.25], [-75.2, 19.9], [-75.8, 19.95], [-77.7, 19.85], [-77.2, 20.65], [-78.5, 21.5], [-80.45, 22.05], [-81.6, 22.2],
  [-82.1, 22.65], [-83.4, 22.2], [-84.4, 21.8],
];
export const CITY = { cdmx: [-99.13, 19.43], gdl: [-103.35, 20.67], cancun: [-86.85, 21.16], merida: [-89.62, 20.97], mty: [-100.31, 25.67], veracruz: [-96.13, 19.17], catoche: [-87.05, 21.6], sanantonio: [-84.95, 21.87] };

/** Proyección equirectangular: devuelve f(lon, lat) -> [x, y] con centro (cx, cy) y k px por grado de latitud. */
export function proj(cx, cy, k, lon0 = -102, lat0 = 23.5) {
  const c = Math.cos((lat0 * Math.PI) / 180);
  return (lon, lat) => [cx + (lon - lon0) * k * c, cy - (lat - lat0) * k];
}
export function polyPath(ctx, pts, P) { ctx.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }

/** Tierra con relieve suave (degradado + sombra interior + borde). fill: [claro, oscuro]. */
export function landShape(ctx, pts, P, { fill = ['#86efac', '#15803d'], lw = 6, shadow = true } = {}) {
  polyPath(ctx, pts, P);
  const ys = pts.map(([lo, la]) => P(lo, la)[1]);
  ctx.fillStyle = hq.vgrad(ctx, 0, Math.min(...ys), Math.max(...ys), [[0, fill[0]], [1, fill[1]]]); ctx.fill();
  if (shadow) { ctx.save(); ctx.clip(); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.translate(-4, -4); ctx.stroke(); ctx.restore(); }
  polyPath(ctx, pts, P); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke();
}

/** Mar de fondo para mapas: degradado profundo con ondas suaves. */
export function mapSea(ctx, W, H, t, { top = '#0c4a6e', bottom = '#082f49' } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, top], [1, bottom]]); ctx.fillRect(-60, -60, W + 120, H + 120);
  ctx.save(); ctx.strokeStyle = 'rgba(186,230,253,0.12)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const y = 80 + i * 72; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 24) ctx.lineTo(x, y + 8 * Math.sin(x * 0.012 + t * 0.8 + i)); ctx.stroke(); }
  ctx.restore();
}

export function pin(ctx, x, y, label, { color = '#ef4444', size = 34, dy = -44, t = 0 } = {}) {
  const b = 4 * Math.sin(t * 3 + x);
  ctx.save(); ctx.translate(x, y + b);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-26, -30, -22, -58, 0, -58); ctx.bezierCurveTo(22, -58, 26, -30, 0, 0); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -38, 9, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
  if (label) kit.text(ctx, label, x, y + dy - 40 + b, { size });
}

/** Edificio con ventanas encendidas al azar. */
export function tower(ctx, x, base, w, h, { color = '#64748b', win = '#fde68a', seed = 1, lit = 0.6, lw = 5, roof = null } = {}) {
  const R = kit.rng(seed);
  hq.roundRectPath(ctx, x, base - h, w, h, 6); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, hq.shade(color, 0.18)], [1, hq.shade(color, -0.18)]]); ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x + w * 0.68, base - h + 3, w * 0.3, h - 6);
  for (let yy = base - h + 16; yy < base - 18; yy += 30) for (let xx = x + 10; xx < x + w - 16; xx += 22) { ctx.fillStyle = R() < lit ? win : 'rgba(15,23,42,0.55)'; ctx.fillRect(xx, yy, 11, 14); }
  if (roof) roof(ctx, x, base - h, w);
}
/** Fila de edificios (seed fija), devuelve nada. */
export function cityRow(ctx, x0, x1, base, { seed = 3, hMin = 140, hMax = 420, colors = ['#64748b', '#94a3b8', '#475569', '#7c8db5'], lit = 0.55, win = '#fde68a' } = {}) {
  const R = kit.rng(seed); let x = x0;
  while (x < x1) { const w = 70 + R() * 70, h = hMin + R() * (hMax - hMin); tower(ctx, x, base, w, h, { color: colors[Math.floor(R() * colors.length)], seed: Math.floor(R() * 999), lit, win }); x += w + 6 + R() * 14; }
}

/** Ángel de la Independencia: columna con base escalonada (steps escalones visibles) y la Victoria dorada. */
export function angel(ctx, x, base, h, { steps = 9, t = 0, snow = 0 } = {}) {
  const sw = h * 0.36, stepH = h * 0.012;
  // Escalones (base) — cada uno un poco más ancho.
  for (let i = 0; i < steps; i++) { const w = sw * (1 + (steps - i) * 0.035), y = base - (i + 1) * stepH; ctx.fillStyle = i % 2 ? '#e7e5e4' : '#d6d3d1'; ctx.fillRect(x - w / 2, y, w, stepH + 1); }
  const sb = base - steps * stepH;
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(x - sw * (1 + steps * 0.035) / 2, sb, sw * (1 + steps * 0.035), steps * stepH);
  // Pedestal.
  const pw = sw * 0.8, ph = h * 0.16; hq.roundRectPath(ctx, x - pw / 2, sb - ph, pw, ph, 6); ctx.fillStyle = hq.vgrad(ctx, 0, sb - ph, sb, [[0, '#f5f5f4'], [1, '#a8a29e']]); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  // Columna.
  const cw = h * 0.07, ch = h * 0.62, cy = sb - ph;
  ctx.fillStyle = hq.vgrad(ctx, 0, cy - ch, cy, [[0, '#fafaf9'], [1, '#d6d3d1']]); ctx.beginPath(); ctx.moveTo(x - cw * 0.6, cy); ctx.lineTo(x - cw * 0.45, cy - ch); ctx.lineTo(x + cw * 0.45, cy - ch); ctx.lineTo(x + cw * 0.6, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const yy = cy - (ch * i) / 6; ctx.beginPath(); ctx.moveTo(x - cw * 0.55, yy); ctx.lineTo(x + cw * 0.55, yy); ctx.stroke(); }
  // Capitel y Victoria dorada con alas.
  const ty = cy - ch; ctx.fillStyle = '#d6d3d1'; ctx.fillRect(x - cw * 0.8, ty - 10, cw * 1.6, 12); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(x - cw * 0.8, ty - 10, cw * 1.6, 12);
  const gy = ty - 10, s = h * 0.06;
  ctx.save(); ctx.translate(x, gy); ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-s * 0.3, 0); ctx.lineTo(-s * 0.15, -s * 1.4); ctx.lineTo(s * 0.15, -s * 1.4); ctx.lineTo(s * 0.3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -s * 1.6, s * 0.22, 0, TAU); ctx.fill(); ctx.stroke();
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -s * 1.2); ctx.quadraticCurveTo(d * s * 1.1, -s * 2.0, d * s * 0.9, -s * 0.6); ctx.quadraticCurveTo(d * s * 0.5, -s * 0.9, 0, -s * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  hq.glow(ctx, x, gy - s, s * 3, 'rgba(250,204,21,A)', 0.35 + 0.1 * Math.sin(t * 2));
  if (snow > 0) { ctx.fillStyle = `rgba(255,255,255,${0.95 * snow})`; ctx.fillRect(x - pw / 2 - 4, sb - ph - 8, pw + 8, 10); ctx.fillRect(x - cw * 0.85, ty - 18, cw * 1.7, 9); }
}

/** Catedral con dos torres (Zócalo / Guadalajara si pointy). */
export function cathedral(ctx, x, base, w, { pointy = false, snow = 0, color = '#d6b38a' } = {}) {
  const h = w * 0.42, tw = w * 0.17, th = w * 0.62;
  const body = () => { ctx.beginPath(); ctx.rect(x - w / 2 + tw, base - h, w - 2 * tw, h); };
  body(); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, hq.shade(color, 0.12)], [1, hq.shade(color, -0.2)]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  // Cúpula.
  ctx.beginPath(); ctx.arc(x, base - h, w * 0.13, Math.PI, TAU); ctx.fillStyle = hq.shade(color, 0.05); ctx.fill(); ctx.stroke();
  for (const sx of [x - w / 2, x + w / 2 - tw]) {
    ctx.beginPath(); ctx.rect(sx, base - th, tw, th); ctx.fillStyle = hq.vgrad(ctx, 0, base - th, base, [[0, hq.shade(color, 0.15)], [1, hq.shade(color, -0.2)]]); ctx.fill(); ctx.stroke();
    if (pointy) { ctx.beginPath(); ctx.moveTo(sx - 4, base - th); ctx.lineTo(sx + tw / 2, base - th - tw * 2.2); ctx.lineTo(sx + tw + 4, base - th); ctx.closePath(); ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(sx + tw / 2, base - th, tw * 0.42, tw * 0.6, 0, Math.PI, TAU); ctx.fillStyle = hq.shade(color, 0.1); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,20,10,0.6)'; hq.roundRectPath(ctx, sx + tw * 0.3, base - th + tw * 0.4, tw * 0.4, tw * 0.7, tw * 0.2); ctx.fill();
    if (snow > 0) { ctx.fillStyle = `rgba(255,255,255,${snow})`; ctx.fillRect(sx - 3, base - th - (pointy ? 0 : tw * 0.5), tw + 6, 8); }
  }
  ctx.fillStyle = 'rgba(30,20,10,0.65)'; hq.roundRectPath(ctx, x - w * 0.07, base - h * 0.55, w * 0.14, h * 0.55, w * 0.07); ctx.fill();
  if (snow > 0) { ctx.fillStyle = `rgba(255,255,255,${snow})`; ctx.fillRect(x - w / 2 + tw, base - h - 6, w - 2 * tw, 10); ctx.beginPath(); ctx.arc(x, base - h, w * 0.13 + 4, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 9; ctx.strokeStyle = `rgba(255,255,255,${snow})`; ctx.stroke(); }
}

/** Volcán nevado (Popocatépetl, etc.): cono con nieve arriba de snowK y fumarola. */
export function volcano(ctx, x, base, w, h, t, { snowK = 0.35, smoke = 1, color = ['#a8a29e', '#57534e'], glacier = 0 } = {}) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.08, base - h); ctx.lineTo(x + w * 0.08, base - h); ctx.lineTo(x + w / 2, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, color[0]], [1, color[1]]]); ctx.fill();
  ctx.save(); ctx.clip();
  const sy = base - h + h * (snowK + glacier);
  ctx.beginPath(); ctx.moveTo(x - w, sy); for (let xx = x - w; xx <= x + w; xx += 20) ctx.lineTo(xx, sy + 18 * Math.sin(xx * 0.06)); ctx.lineTo(x + w, base - h - 10); ctx.lineTo(x - w, base - h - 10); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, sy, [[0, '#ffffff'], [1, '#dbeafe']]); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.moveTo(x, base - h); ctx.lineTo(x + w / 2, base); ctx.lineTo(x + w, base); ctx.lineTo(x + w, base - h); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.08, base - h); ctx.lineTo(x + w * 0.08, base - h); ctx.lineTo(x + w / 2, base); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  if (smoke > 0) { ctx.save(); for (let i = 0; i < 7; i++) { const u = ((t * 0.25 + i / 7) % 1), r = 20 + u * 70; ctx.globalAlpha = 0.5 * (1 - u) * smoke; ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.arc(x + u * 120 + 14 * Math.sin(i + t), base - h - 20 - u * 200, r, 0, TAU); ctx.fill(); } ctx.restore(); }
}

/** Casa de calle mexicana (techo plano con tinaco o de lámina). */
export function casa(ctx, x, base, w, h, { color = '#fca5a5', roof = 'flat', snow = 0, dent = 0, seed = 1 } = {}) {
  hq.roundRectPath(ctx, x, base - h, w, h, 4); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, hq.shade(color, 0.12)], [1, hq.shade(color, -0.16)]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#7c2d12'; hq.roundRectPath(ctx, x + w * 0.12, base - h * 0.55, w * 0.22, h * 0.55, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#bae6fd'; ctx.fillRect(x + w * 0.5, base - h * 0.7, w * 0.36, h * 0.3); ctx.strokeRect(x + w * 0.5, base - h * 0.7, w * 0.36, h * 0.3);
  if (roof === 'lamina') {
    ctx.beginPath(); ctx.moveTo(x - 12, base - h); ctx.lineTo(x + w + 12, base - h - 18); ctx.lineTo(x + w + 12, base - h - 4); ctx.lineTo(x - 12, base - h + 14); ctx.closePath(); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let xx = x; xx < x + w; xx += 16) { ctx.beginPath(); ctx.moveTo(xx, base - h + 12 - ((xx - x) / w) * 18); ctx.lineTo(xx + 10, base - h - 2 - ((xx - x) / w) * 18); ctx.stroke(); }
    if (dent > 0) { const R = kit.rng(seed); ctx.fillStyle = '#334155'; for (let i = 0; i < Math.floor(dent * 6); i++) { const dx = x + 10 + R() * (w - 20); ctx.beginPath(); ctx.ellipse(dx, base - h + 4 - ((dx - x) / w) * 18, 9, 5, -0.2, 0, TAU); ctx.fill(); } }
  } else {
    ctx.fillStyle = '#e5e7eb'; ctx.fillRect(x - 4, base - h - 10, w + 8, 12); ctx.strokeRect(x - 4, base - h - 10, w + 8, 12);
    ctx.fillStyle = '#1f2937'; hq.roundRectPath(ctx, x + w * 0.62, base - h - 52, w * 0.26, 42, 8); ctx.fill(); ctx.stroke();
  }
  if (snow > 0) { ctx.fillStyle = `rgba(255,255,255,${snow})`; hq.roundRectPath(ctx, x - 8, base - h - 22, w + 16, 18, 9); ctx.fill(); }
}

/** Gota de agua con brillo. */
export function gota(ctx, x, y, r, { fill = '#38bdf8', lw = 5 } = {}) {
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.bezierCurveTo(x + r * 0.2, y - r, x + r, y - r * 0.4, x + r, y + r * 0.2); ctx.arc(x, y + r * 0.2, r, 0, Math.PI); ctx.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.2, y - r, x, y - r * 1.6); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y - r * 1.6, y + r * 1.2, [[0, '#bae6fd'], [1, fill]]); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y + r * 0.05, r * 0.16, r * 0.32, 0.3, 0, TAU); ctx.fill();
}

/** Regla vertical con marcas (y0 abajo, px por unidad). */
export function ruler(ctx, x, y0, len, step, label, { w = 70, color = '#fde047', every = 1 } = {}) {
  hq.roundRectPath(ctx, x, y0 - len, w, len, 8); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 3; for (let i = 0, y = y0; y >= y0 - len + 2; i++, y -= step) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (i % every ? w * 0.3 : w * 0.55), y); ctx.stroke(); }
  if (label) kit.text(ctx, label, x + w / 2, y0 - len - 34, { size: 34 });
}

export { TAU, INK, clamp, ease, lerp, mixc };
