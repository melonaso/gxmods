// Barcos compartidos de la tanda 100–107: lancha de pesca, buque de carga, barco de río (Amazonas) y kayak.
// Todos se dibujan con el punto (x, y) en la quilla, al centro; `tilt` inclina el casco (radianes, + = proa abajo).
import * as hq from './hq.js';
import { TAU, INK } from './props.js';

/** Lancha de pesca con cabina. w = largo del casco. */
export function boat(ctx, x, y, w, { tilt = 0, hull = '#ef4444', stripe = '#f8fafc', cabin = '#f8fafc', dir = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, w * 0.014); ctx.strokeStyle = INK;
  // Cabina y mástil.
  hq.roundRectPath(ctx, -w * 0.3, -w * 0.42, w * 0.32, w * 0.22, 8); ctx.fillStyle = cabin; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7dd3fc'; for (let i = 0; i < 2; i++) { hq.roundRectPath(ctx, -w * 0.27 + i * w * 0.14, -w * 0.38, w * 0.1, w * 0.08, 4); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(w * 0.12, -w * 0.2); ctx.lineTo(w * 0.12, -w * 0.62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.12, -w * 0.58); ctx.lineTo(w * 0.34, -w * 0.24); ctx.strokeStyle = 'rgba(15,23,42,0.6)'; ctx.lineWidth *= 0.6; ctx.stroke();
  ctx.lineWidth = Math.max(4, w * 0.014); ctx.strokeStyle = INK;
  // Casco.
  ctx.beginPath(); ctx.moveTo(-w * 0.5, -w * 0.22); ctx.lineTo(w * 0.56, -w * 0.26); ctx.quadraticCurveTo(w * 0.42, -w * 0.02, w * 0.3, 0); ctx.lineTo(-w * 0.42, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -w * 0.26, 0, [[0, hull], [1, hq.shade(hull, -0.3)]]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = stripe; ctx.beginPath(); ctx.moveTo(-w * 0.49, -w * 0.17); ctx.lineTo(w * 0.52, -w * 0.21); ctx.lineTo(w * 0.5, -w * 0.18); ctx.lineTo(-w * 0.48, -w * 0.14); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Buque de carga con contenedores. w = largo. */
export function ship(ctx, x, y, w, { tilt = 0, hull = '#1e293b', bottom = '#b91c1c', dir = 1, rust = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir, 1); ctx.lineJoin = 'round'; const lw = Math.max(4, w * 0.008); ctx.lineWidth = lw; ctx.strokeStyle = INK;
  // Contenedores.
  const cols = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#e2e8f0', '#8b5cf6'];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
    if ((r === 2 && c % 3 === 1) || (r === 2 && c > 6)) continue;
    const cw = w * 0.07, ch = w * 0.045, cx = -w * 0.3 + c * cw, cy = -w * 0.13 - (r + 1) * ch;
    ctx.fillStyle = cols[(c * 3 + r * 5) % cols.length]; ctx.fillRect(cx, cy, cw, ch); ctx.strokeRect(cx, cy, cw, ch);
  }
  // Puente de mando atrás.
  hq.roundRectPath(ctx, -w * 0.45, -w * 0.32, w * 0.12, w * 0.2, 6); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-w * 0.44, -w * 0.3, w * 0.1, w * 0.025);
  ctx.fillStyle = '#f97316'; ctx.fillRect(-w * 0.42, -w * 0.4, w * 0.04, w * 0.08); ctx.strokeRect(-w * 0.42, -w * 0.4, w * 0.04, w * 0.08);
  // Casco: parte de arriba oscura y abajo roja (la que va bajo el agua).
  const body = () => { ctx.beginPath(); ctx.moveTo(-w * 0.5, -w * 0.13); ctx.lineTo(w * 0.5, -w * 0.15); ctx.quadraticCurveTo(w * 0.46, -w * 0.02, w * 0.38, 0); ctx.lineTo(-w * 0.46, 0); ctx.closePath(); };
  body(); ctx.fillStyle = hull; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = bottom; ctx.fillRect(-w * 0.6, -w * 0.06, w * 1.2, w * 0.1);
  if (rust) { ctx.fillStyle = `rgba(120,53,15,${0.35 * rust})`; for (let i = 0; i < 9; i++) ctx.fillRect(-w * 0.45 + i * w * 0.1, -w * 0.13, w * 0.012, w * 0.1); }
  ctx.restore(); body(); ctx.stroke();
  ctx.restore();
}

/** Barco de río de dos pisos (como los del Amazonas). */
export function riverboat(ctx, x, y, w, { tilt = 0, dir = 1, color = '#2563eb' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir, 1); ctx.lineJoin = 'round'; const lw = Math.max(4, w * 0.012); ctx.lineWidth = lw; ctx.strokeStyle = INK;
  for (let k = 0; k < 2; k++) {
    const y0 = -w * 0.14 - k * w * 0.14;
    hq.roundRectPath(ctx, -w * 0.4 + k * w * 0.05, y0 - w * 0.13, w * (0.78 - k * 0.12), w * 0.13, 4); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.fillRect(-w * 0.4 + k * w * 0.05, y0 - w * 0.025, w * (0.78 - k * 0.12), w * 0.02);
    ctx.fillStyle = '#334155'; for (let i = 0; i < 7 - k; i++) ctx.fillRect(-w * 0.36 + k * w * 0.05 + i * w * 0.1, y0 - w * 0.1, w * 0.06, w * 0.05);
  }
  hq.roundRectPath(ctx, -w * 0.38, -w * 0.45, w * 0.7, w * 0.04, 4); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w * 0.5, -w * 0.14); ctx.lineTo(w * 0.52, -w * 0.15); ctx.quadraticCurveTo(w * 0.44, -w * 0.02, w * 0.34, 0); ctx.lineTo(-w * 0.46, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -w * 0.15, 0, [[0, '#f1f5f9'], [1, '#94a3b8']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = color; ctx.fillRect(-w * 0.48, -w * 0.06, w * 0.92, w * 0.025);
  ctx.restore();
}

/** Kayak con remero (vista de lado). */
export function kayak(ctx, x, y, w, t, { color = '#f97316', shirt = '#22c55e' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, w * 0.02); ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.ellipse(0, -w * 0.18, w * 0.07, w * 0.12, 0, 0, TAU); ctx.fillStyle = shirt; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -w * 0.36, w * 0.065, 0, TAU); ctx.fillStyle = '#f1c27d'; ctx.fill(); ctx.stroke();
  const a = Math.sin(t * 4) * 0.6; ctx.save(); ctx.translate(0, -w * 0.2); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-w * 0.35, 0); ctx.lineTo(w * 0.35, 0); ctx.stroke();
  ctx.fillStyle = '#facc15'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * w * 0.38, 0, w * 0.05, w * 0.025, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-w * 0.5, -w * 0.08); ctx.quadraticCurveTo(0, -w * 0.14, w * 0.5, -w * 0.08); ctx.quadraticCurveTo(0, w * 0.04, -w * 0.5, -w * 0.08); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  ctx.restore();
}
