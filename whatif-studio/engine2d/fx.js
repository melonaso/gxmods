// Efectos de mayor calidad para los Shorts 2D (desde el Short 80): capas con profundidad, hielo con facetas y luz,
// nieve, reflejos en el agua, pingüinos y poses de caminado. Coordenadas lógicas 1080×1920.
import * as hq from './hq.js';
import * as kit from './kit.js';
import { TAU, INK, clamp, ease, lerp, mixc } from './props.js';

/** Degradado vertical con varias paradas: stops = [[0, color], [0.5, color], [1, color]]. */
export function skyGrad(ctx, W, y0, y1, stops) { ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, stops); ctx.fillRect(-60, y0, W + 120, y1 - y0); }

/** Nubes alargadas y suaves (bandas translúcidas), mucho más «cine» que las nubes de caricatura. */
export function cloudBands(ctx, W, t, y, { a = 0.5, seed = 3, speed = 10, color = '255,255,255' } = {}) {
  const R = kit.rng(seed);
  for (let i = 0; i < 5; i++) {
    const w = 260 + R() * 360, h = 22 + R() * 26, x = ((R() * (W + w) + t * speed * (0.6 + R())) % (W + w * 2)) - w, yy = y + R() * 160;
    const g = ctx.createRadialGradient(x, yy, 0, x, yy, w * 0.5);
    g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
    ctx.save(); ctx.translate(x, yy); ctx.scale(1, h / (w * 0.5)); ctx.translate(-x, -yy);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, w * 0.5, 0, TAU); ctx.fill(); ctx.restore();
  }
}

/** Cordillera: línea de cumbres con varias ondas; relleno degradado y nieve arriba de snowY. ox desplaza (paralaje). */
export function ridge(ctx, W, H, baseY, h, { seed = 1, ox = 0, top = '#cbd5e1', bottom = '#64748b', snow = null, lw = 5, rough = 1 } = {}) {
  const R = kit.rng(seed), f = [R() * 6, R() * 6, R() * 6], y = (x) => baseY - h * (0.55 + 0.25 * Math.sin((x + ox) * 0.004 + f[0]) + 0.13 * Math.sin((x + ox) * 0.011 + f[1]) * rough + 0.07 * Math.sin((x + ox) * 0.029 + f[2]) * rough);
  ctx.beginPath(); ctx.moveTo(-40, H + 40); for (let x = -40; x <= W + 40; x += 12) ctx.lineTo(x, y(x)); ctx.lineTo(W + 40, H + 40); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, baseY - h, baseY, [[0, top], [1, bottom]]); ctx.fill();
  if (snow) {
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-40, -40); for (let x = -40; x <= W + 40; x += 12) ctx.lineTo(x, y(x) + h * 0.16 + 10 * Math.sin(x * 0.05)); ctx.lineTo(W + 40, -40); ctx.closePath();
    ctx.fillStyle = snow; ctx.fill(); ctx.restore();
  }
  if (lw) { ctx.beginPath(); for (let x = -40; x <= W + 40; x += 12) ctx.lineTo(x, y(x)); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(11,15,26,0.55)'; ctx.stroke(); }
  return y;
}

/** Bloque de hielo con facetas: cara iluminada (izquierda) y en sombra (derecha), vetas y borde translúcido. */
export function iceBlock(ctx, pts, { light = '#f0f9ff', mid = '#bae6fd', dark = '#60a5fa', lines = 6, seed = 2, outline = true } = {}) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.save();
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, light); g.addColorStop(0.55, mid); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  const R = kit.rng(seed);
  // Facetas: triángulos más claros y más oscuros.
  for (let i = 0; i < lines; i++) { const fx = lerp(x0, x1, R()), fy = lerp(y0, y1, R()), w = (x1 - x0) * (0.15 + R() * 0.25); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + w, fy + w * (0.3 + R())); ctx.lineTo(fx - w * 0.4, fy + w * (0.8 + R())); ctx.closePath(); ctx.fillStyle = R() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(30,64,175,0.14)'; ctx.fill(); }
  // Capas horizontales onduladas (estratos de nieve compactada) y algunas grietas.
  for (let i = 0; i < lines + 4; i++) {
    const y = lerp(y0, y1, (i + 0.5) / (lines + 4)), amp = 6 + R() * 8, ph = R() * 6;
    ctx.beginPath(); for (let x = x0 - 10; x <= x1 + 10; x += 16) ctx.lineTo(x, y + amp * Math.sin(x * 0.02 + ph));
    ctx.lineWidth = 2 + R() * 4; ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(14,116,144,0.22)'; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(8,47,73,0.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < Math.ceil(lines / 2); i++) { let x = lerp(x0, x1, R()), y = y0; ctx.beginPath(); ctx.moveTo(x, y); while (y < y0 + (y1 - y0) * (0.3 + R() * 0.5)) { y += 24; x += (R() - 0.5) * 22; ctx.lineTo(x, y); } ctx.stroke(); }
  // Grosor: borde derecho más oscuro (sombra propia).
  const sg = ctx.createLinearGradient(x1 - (x1 - x0) * 0.18, 0, x1, 0); sg.addColorStop(0, 'rgba(8,47,73,0)'); sg.addColorStop(1, 'rgba(8,47,73,0.35)');
  ctx.fillStyle = sg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Brillo en el borde superior.
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x0, y0, x1 - x0, Math.max(6, (y1 - y0) * 0.04));
  ctx.restore();
  if (outline) { ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}

/** Copos de nieve que caen con viento (determinista). */
export function snowfall(ctx, W, H, t, { n = 90, seed = 7, wind = 30, a = 0.9, y0 = 0, y1 = null } = {}) {
  const R = kit.rng(seed), Y1 = y1 ?? H;
  ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < n; i++) {
    const sp = 60 + R() * 120, r = 1.5 + R() * 4, ph = R() * 1000, span = Y1 - y0;
    const y = y0 + (((t * sp + ph) % span) + span) % span, x = ((R() * W + t * wind * (0.5 + R()) + Math.sin(t * 1.3 + i) * 18) % W + W) % W;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** Reflejo en el agua de lo que dibuja draw(ctx) arriba de waterY (espejo, transparente y con ondas). */
export function reflection(ctx, W, H, waterY, draw, { a = 0.28, t = 0 } = {}) {
  ctx.save();
  ctx.beginPath(); ctx.rect(-60, waterY, W + 120, H - waterY + 60); ctx.clip();
  ctx.globalAlpha = a;
  ctx.translate(0, 2 * waterY); ctx.scale(1, -1);
  draw(ctx);
  ctx.restore();
  // Rayas de luz horizontales que rompen el reflejo.
  ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 3;
  const R = kit.rng(31);
  for (let i = 0; i < 24; i++) { const y = waterY + 12 + R() * 260, x = ((R() * W + t * 25) % W), w = 40 + R() * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
  ctx.restore();
}

/** Pingüino de pie en (x, y) = pies; s = escala (1 ≈ 150 px de alto). */
export function penguin(ctx, x, y, s, t, { dir = 1, waddle = 1, flap = 0, seed = 0, look = 0 } = {}) {
  const wob = Math.sin(t * 7 + seed) * 0.12 * waddle, hop = Math.abs(Math.sin(t * 7 + seed)) * 6 * waddle;
  ctx.save(); ctx.translate(x, y - hop * s); ctx.scale(s * dir, s); ctx.rotate(wob);
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
  hq.groundShadow(ctx, 0, hop, 40, 0.25);
  for (const fx of [-16, 16]) { ctx.beginPath(); ctx.ellipse(fx, -4, 16, 7, 0, 0, TAU); ctx.fillStyle = '#f97316'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -70, 44, 70, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -140, 0, [[0, '#334155'], [1, '#0f172a']]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(6, -58, 30, 52, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -110, 0, [[0, '#ffffff'], [1, '#e2e8f0']]); ctx.fill();
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 38, -86); ctx.rotate(sd * (0.25 + flap * (0.6 + 0.5 * Math.sin(t * 20 + seed)))); ctx.beginPath(); ctx.ellipse(sd * 8, 26, 11, 34, 0, 0, TAU); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(4 + look * 6, -118, 32, 0, TAU); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(14 + look * 6, -114, 18, 16, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.beginPath(); ctx.arc(16 + look * 8, -116, 5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(26 + look * 6, -108); ctx.lineTo(50 + look * 6, -102); ctx.lineTo(26 + look * 6, -96); ctx.closePath(); ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

/** Parámetros de hq.toon para caminar (piernas y brazos que se alternan, rebote). */
export function walkPose(t, speed = 1) {
  const p = Math.sin(t * 7 * speed);
  return { legs: 0.04 + 0.09 * Math.abs(p), armL: [0.35 * p, 0.25], armR: [-0.35 * p, 0.25], bob: Math.abs(Math.cos(t * 7 * speed)) * 6 };
}

/** Salpicadura: columna de gotas que sube y cae (k 0..1). */
export function splash(ctx, x, y, k, size = 300, { n = 26, seed = 5, color = 'rgba(240,249,255,0.95)' } = {}) {
  if (k <= 0 || k >= 1) return;
  const R = kit.rng(seed);
  ctx.save(); ctx.fillStyle = color;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 1.6, v = size * (0.6 + R() * 0.8), px = x + Math.cos(a) * v * k * 0.8, py = y + Math.sin(a) * v * k + size * 1.4 * k * k; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(px, py, (6 + R() * 12) * (1 - k * 0.5), 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Brillo de borde en la silueta de un personaje ya dibujado (luz de contorno desde la izquierda). */
export function lightWash(ctx, W, H, { x = 0, y = 0, r = 900, color = '255,244,214', a = 0.25 } = {}) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore();
}
