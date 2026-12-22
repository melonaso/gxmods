// Objetos de la tanda «cine» 116–123: patito de hule, saguaro, llave de gas, tubo, cubeta, sombrilla rota, calle en perspectiva,
// ruinas egipcias, máscara de buceo, reloj, calendario, vela, góndola… (x, y) = centro de la base salvo que se diga otra cosa.
import * as hq from './hq.js';
import * as kit from './kit.js';
import { proj } from './cine.js';
import { TAU, INK, clamp, ease, lerp } from './props.js';
const st = (ctx, w, c = INK) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };

/** Patito de hule. s = largo; (x, y) = línea de flotación al centro. */
export function patito(ctx, x, y, s, { rot = 0, dir = 1, color = '#ffd21f', lw = Math.max(1.5, s * 0.022) } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir * s, s); const L = lw / s, d = hq.shade(color, -0.22);
  const cuerpo = () => { ctx.beginPath(); ctx.moveTo(-0.52, -0.20); ctx.bezierCurveTo(-0.44, -0.10, -0.30, -0.16, -0.16, -0.17); ctx.bezierCurveTo(0.02, -0.20, 0.14, -0.22, 0.30, -0.16); ctx.bezierCurveTo(0.52, -0.06, 0.48, 0.17, 0.26, 0.21); ctx.lineTo(-0.22, 0.21); ctx.bezierCurveTo(-0.46, 0.18, -0.54, 0.02, -0.52, -0.20); ctx.closePath(); };
  cuerpo(); ctx.fillStyle = hq.vgrad(ctx, 0, -0.25, 0.22, [[0, hq.shade(color, 0.12)], [0.55, color], [1, d]]); ctx.fill(); st(ctx, L);
  ctx.beginPath(); ctx.moveTo(-0.20, -0.05); ctx.bezierCurveTo(-0.06, -0.12, 0.10, -0.08, 0.12, 0.00); ctx.bezierCurveTo(0.08, 0.12, -0.10, 0.13, -0.26, 0.02); ctx.bezierCurveTo(-0.24, 0.0, -0.22, -0.02, -0.20, -0.05); ctx.fillStyle = hq.shade(color, 0.08); ctx.fill(); st(ctx, L * 0.8, '#b57c00');
  ctx.beginPath(); ctx.arc(0.20, -0.36, 0.215, 0, TAU); const g = ctx.createRadialGradient(0.12, -0.46, 0.02, 0.20, -0.36, 0.24); g.addColorStop(0, '#fff3a6'); g.addColorStop(0.5, color); g.addColorStop(1, d); ctx.fillStyle = g; ctx.fill(); st(ctx, L);
  ctx.beginPath(); ctx.moveTo(0.36, -0.40); ctx.quadraticCurveTo(0.50, -0.42, 0.58, -0.33); ctx.quadraticCurveTo(0.50, -0.27, 0.37, -0.28); ctx.closePath(); ctx.fillStyle = '#ff7a1a'; ctx.fill(); st(ctx, L); ctx.beginPath(); ctx.moveTo(0.38, -0.335); ctx.lineTo(0.54, -0.335); st(ctx, L * 0.7, '#a83c00');
  ctx.beginPath(); ctx.ellipse(0.27, -0.42, 0.042, 0.058, 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(0.285, -0.44, 0.017, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.10, -0.49, 0.05, 0.028, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill(); ctx.restore();
}
const sprites = {};
/** Patito precalculado (para dibujar cientos). */
export function patoRapido(ctx, x, y, s, rot = 0, dir = 1) {
  const n = s > 150 ? 420 : s > 60 ? 190 : 80; const c = (sprites[n] ??= (() => { const q = document.createElement('canvas'); q.width = q.height = n * 1.3; patito(q.getContext('2d'), n * 0.65, n * 0.75, n, { lw: n * 0.028 }); return q; })());
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale((dir * s) / n, s / n); ctx.drawImage(c, -n * 0.65, -n * 0.75); ctx.restore();
}

/** Saguaro (cactus con brazos). h = altura. */
export function saguaro(ctx, x, y, h, seed = 1) {
  const R = kit.rng(seed * 31), w = h * 0.13, dir = R() < 0.5 ? 1 : -1; ctx.save(); ctx.translate(x, y); const L = Math.max(2, h * 0.008);
  const tubo = (P, W) => { const path = () => { ctx.beginPath(); P.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(); ctx.lineWidth = W + L * 2; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = W; ctx.strokeStyle = '#2f6b45'; ctx.stroke(); ctx.save(); ctx.translate(-W * 0.18, 0); path(); ctx.lineWidth = W * 0.36; ctx.strokeStyle = '#4c9460'; ctx.stroke(); ctx.restore(); for (const k of [-0.28, 0.02, 0.3]) { ctx.save(); ctx.translate(W * k, 0); path(); ctx.lineWidth = Math.max(1, W * 0.05); ctx.strokeStyle = 'rgba(12,40,24,0.55)'; ctx.stroke(); ctx.restore(); } };
  const brazo = (s, y0, len, up) => { const P = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; P.push([s * (w * 0.3 + len * Math.sin(a)), y0 + len * 0.35 * (1 - Math.cos(a)) - (i / 8) * len * 0.35]); } P.push([s * (w * 0.3 + len), y0 - up]); tubo(P, w * 0.72); };
  brazo(dir, -h * (0.40 + R() * 0.08), h * 0.17, h * (0.26 + R() * 0.1)); if (R() < 0.8) brazo(-dir, -h * (0.52 + R() * 0.08), h * 0.14, h * (0.18 + R() * 0.1)); tubo([[0, 0], [0, -h + w / 2]], w);
  ctx.fillStyle = '#ffd1e3'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((i - 1.5) * w * 0.22, -h + w * 0.08 - (i % 2) * w * 0.08, w * 0.11, 0, TAU); ctx.fill(); st(ctx, L * 0.6); } ctx.restore();
}

/** Tubo horizontal que cruza la pantalla. y = centro, r = radio. */
export function tubo(ctx, y, r, { x0 = -80, x1 = 1160, grieta = 0, color = '#8b6b4a' } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y - r, y + r, [[0, hq.shade(color, 0.1)], [0.28, hq.shade(color, 0.45)], [0.6, color], [1, hq.shade(color, -0.55)]]); ctx.fillRect(x0, y - r, x1 - x0, r * 2); ctx.beginPath(); ctx.moveTo(x0, y - r); ctx.lineTo(x1, y - r); ctx.moveTo(x0, y + r); ctx.lineTo(x1, y + r); st(ctx, Math.max(4, r * 0.05));
  const R = kit.rng(5); for (let i = 0; i < 34; i++) { ctx.fillStyle = i % 3 ? 'rgba(50,80,60,0.28)' : 'rgba(110,50,20,0.35)'; ctx.beginPath(); ctx.ellipse(lerp(x0, x1, R()), y + (R() - 0.3) * r * 1.3, r * (0.08 + R() * 0.3), r * 0.09, 0, 0, TAU); ctx.fill(); }
  for (const bx of [x0 + (x1 - x0) * 0.17, x0 + (x1 - x0) * 0.83]) { hq.roundRectPath(ctx, bx - r * 0.24, y - r * 1.2, r * 0.48, r * 2.4, r * 0.08); ctx.fillStyle = hq.vgrad(ctx, 0, y - r * 1.2, y + r * 1.2, [[0, '#9aa3a8'], [0.3, '#cfd6d9'], [1, '#3d4549']]); ctx.fill(); st(ctx, Math.max(4, r * 0.05)); for (const q of [-0.9, -0.3, 0.3, 0.9]) { ctx.beginPath(); ctx.arc(bx, y + q * r, r * 0.09, 0, TAU); ctx.fillStyle = '#596268'; ctx.fill(); st(ctx, 3); } }
  if (grieta) { ctx.beginPath(); const P = [[-0.9, -0.96], [-0.5, -0.7], [-0.25, -0.9], [0.05, -0.55], [0.35, -0.86], [0.6, -0.68], [0.95, -0.98], [0.5, -0.98], [0, -1.0]]; P.forEach(([a, b], i) => (i ? ctx.lineTo(540 + a * r * grieta, y + b * r) : ctx.moveTo(540 + a * r * grieta, y + b * r))); ctx.closePath(); ctx.fillStyle = '#120a06'; ctx.fill(); st(ctx, 5); }
}
/** Volante de llave de paso. */
export function volante(ctx, x, y, r, rot = 0, color = '#dc2626') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const L = Math.max(3, r * 0.045);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate((i / 5) * TAU); hq.roundRectPath(ctx, -r * 0.08, -r * 0.9, r * 0.16, r * 0.9, r * 0.05); ctx.fillStyle = hq.shade(color, -0.2); ctx.fill(); st(ctx, L); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = r * 0.26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = r * 0.18; ctx.strokeStyle = color; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 1.03, 3.6, 5.2); ctx.lineWidth = r * 0.05; ctx.strokeStyle = 'rgba(255,220,210,0.7)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU); ctx.fillStyle = '#cbd5e1'; ctx.fill(); st(ctx, L); ctx.restore();
}
/** Visor y tubo de buceo sobre la cara del protagonista: prota(…, { encima: (g, r) => visor(g, r.head, h, { turn }) }). */
export function visor(ctx, [hx, hy], h, { turn = 0 } = {}) {
  const cx = hx + turn * h * 0.03, cy = hy + h * 0.004; ctx.save(); hq.roundRectPath(ctx, cx - h * 0.098, cy - h * 0.052, h * 0.196, h * 0.098, h * 0.036); ctx.fillStyle = 'rgba(150,225,245,0.30)'; ctx.fill(); ctx.lineWidth = h * 0.024; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = h * 0.014; ctx.strokeStyle = '#facc15'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - h * 0.07, cy + h * 0.012); ctx.lineTo(cx - h * 0.035, cy - h * 0.034); st(ctx, h * 0.010, 'rgba(255,255,255,0.75)'); ctx.beginPath(); ctx.moveTo(cx + h * 0.115, cy + h * 0.04); ctx.quadraticCurveTo(cx + h * 0.145, cy - h * 0.06, cx + h * 0.125, cy - h * 0.20); st(ctx, h * 0.032); ctx.beginPath(); ctx.moveTo(cx + h * 0.115, cy + h * 0.04); ctx.quadraticCurveTo(cx + h * 0.145, cy - h * 0.06, cx + h * 0.125, cy - h * 0.20); st(ctx, h * 0.020, '#facc15'); ctx.restore();
}
/** Cubeta. (x, y) = centro de la base, s = ancho arriba. */
export function cubeta(ctx, x, y, s, { rot = 0, color = '#3b82f6', peces = 0, t = 0, pez = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const L = Math.max(3, s * 0.03), h = s * 0.85; ctx.beginPath(); ctx.ellipse(0, -h, s * 0.5, s * 0.12, 0, 0, TAU); ctx.fillStyle = hq.shade(color, -0.5); ctx.fill(); st(ctx, L);
  if (pez) for (let i = 0; i < peces; i++) pez(ctx, (i - (peces - 1) / 2) * s * 0.22, -h - s * (0.10 + 0.05 * (i % 2)) - Math.abs(Math.sin(t * 9 + i * 2)) * s * 0.05, s * 0.42, -1.35 + (i - peces / 2) * 0.18 + 0.12 * Math.sin(t * 14 + i), i);
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -h); ctx.lineTo(-s * 0.36, 0); ctx.quadraticCurveTo(0, s * 0.08, s * 0.36, 0); ctx.lineTo(s * 0.5, -h); ctx.quadraticCurveTo(0, -h + s * 0.2, -s * 0.5, -h); ctx.closePath(); const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0); g.addColorStop(0, hq.shade(color, 0.3)); g.addColorStop(0.4, color); g.addColorStop(1, hq.shade(color, -0.4)); ctx.fillStyle = g; ctx.fill(); st(ctx, L);
  ctx.beginPath(); ctx.moveTo(-s * 0.46, -h * 0.74); ctx.quadraticCurveTo(0, -h * 0.52, s * 0.46, -h * 0.74); st(ctx, L * 0.8, 'rgba(255,255,255,0.45)'); ctx.restore();
}
/** Paraguas; rotos 0..1 le abre hoyos. (x, y) = mango abajo; s = altura. */
export function paraguas(ctx, x, y, s, { rot = 0, color = '#ef4444', rotos = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const r = s * 0.62, cy = -s * 0.62, L = Math.max(3, s * 0.014); ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(0, -s * 0.05); ctx.arc(-s * 0.05, -s * 0.05, s * 0.05, 0, Math.PI); st(ctx, s * 0.04); ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(0, -s * 0.05); st(ctx, s * 0.02, '#d6b48a');
  const tela = () => { ctx.beginPath(); ctx.arc(0, cy, r, Math.PI, 0); for (let i = 0; i < 5; i++) { const a = r - (i * 2 * r) / 5, b = a - (2 * r) / 5; ctx.quadraticCurveTo((a + b) / 2, cy - r * 0.16, b, cy); } ctx.closePath(); }; tela(); ctx.fillStyle = hq.vgrad(ctx, 0, cy - r, cy, [[0, hq.shade(color, 0.25)], [1, hq.shade(color, -0.25)]]); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; for (const q of [-0.6, 0.2]) { ctx.beginPath(); ctx.moveTo(0, cy - r); ctx.lineTo(q * r, cy); ctx.lineTo((q + 0.4) * r, cy); ctx.closePath(); ctx.fill(); } if (rotos) for (const [a, b, q] of [[-0.45, -0.5, 0.17], [0.3, -0.62, 0.2], [0.55, -0.25, 0.13], [-0.05, -0.32, 0.14]]) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = (i / 9) * TAU, k = i % 2 ? 0.6 : 1.1; ctx.lineTo(a * r + Math.cos(an) * q * r * k * rotos, cy + b * r + Math.sin(an) * q * r * k * rotos); } ctx.closePath(); ctx.fillStyle = '#28323a'; ctx.fill(); st(ctx, L * 0.8); } ctx.restore(); tela(); st(ctx, L); ctx.restore();
}
/** Reloj de pared con arco de horas transcurridas: h0 → h (horas). */
export function reloj(ctx, x, y, r, h0, h, { color = '#f97316' } = {}) {
  ctx.save(); ctx.translate(x, y); hq.groundShadow(ctx, 0, r * 1.02, r, 0.35); ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); st(ctx, 6); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#fffdf5'; ctx.fill(); const a = (q) => (q / 12) * TAU - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.93, a(h0), a(h)); ctx.closePath(); ctx.fillStyle = color; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(Math.cos(a(i)) * r * 0.82, Math.sin(a(i)) * r * 0.82); ctx.lineTo(Math.cos(a(i)) * r * 0.92, Math.sin(a(i)) * r * 0.92); st(ctx, i % 3 ? r * 0.03 : r * 0.06); }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a(h)) * r * 0.5, Math.sin(a(h)) * r * 0.5); st(ctx, r * 0.085); const m = (h % 1) * 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a(m)) * r * 0.76, Math.sin(a(m)) * r * 0.76); st(ctx, r * 0.05); ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, TAU); ctx.fillStyle = color; ctx.fill(); st(ctx, 4); ctx.restore();
}
/** Hoja de calendario. */
export function calendario(ctx, x, y, w, mes, dia, { rot = -0.05, año = '' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const h = w * 1.08; hq.card(ctx, -w / 2, -h / 2, w, h, '#fffdf5', w * 0.08); hq.roundRectPath(ctx, -w / 2, -h / 2, w, h, w * 0.08); ctx.save(); ctx.clip(); ctx.fillStyle = '#e11d48'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.3); ctx.restore(); hq.roundRectPath(ctx, -w / 2, -h / 2, w, h, w * 0.08); st(ctx, w * 0.022); kit.text(ctx, mes, 0, -h * 0.35, { size: w * 0.2, stroke: null, maxW: w * 0.9 }); kit.text(ctx, dia, 0, h * (año ? 0.07 : 0.14), { size: w * 0.5, fill: INK, stroke: null }); if (año) kit.text(ctx, año, 0, h * 0.38, { size: w * 0.17, fill: '#64748b', stroke: null }); ctx.restore();
}

// ---------- Calle en perspectiva (metros). Fachadas a los lados: [z0, z1, alto, color, techo] ----------
const quad = (ctx, cam, P) => { ctx.beginPath(); P.forEach(([X, Y, Z], i) => { const p = proj(cam, X, Y, Math.max(Z, cam.z + 0.6)); i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); };
export function casasCalle(ctx, cam, CASAS, { ancho = 4, luz = 0.4, haze = '#8d9c9f', hk = 0.012, espejo = false, arco = false } = {}) {
  const L = [...CASAS].sort((a, b) => b[1] - a[1]);
  for (const [lado, z0, z1, alto, color, techo = '#a4553a', seed = 1] of L) {
    if (z1 < cam.z + 0.8) continue; const X = lado * ancho, s = espejo ? -1 : 1, q = (a, b, y0, y1, dx = 0) => quad(ctx, cam, [[X + dx, s * y0, a], [X + dx, s * y1, a], [X + dx, s * y1, b], [X + dx, s * y0, b]]), d = (z0 + z1) / 2 - cam.z, R = kit.rng(seed * 7 + 3), k = cam.f / Math.max(1, z0 - cam.z), lw = Math.max(1.5, Math.min(6, k * 0.03));
    // Cara que mira a la cámara y fachada.
    quad(ctx, cam, [[X, 0, z0], [X, s * alto, z0], [X + lado * 6, s * alto, z0], [X + lado * 6, 0, z0]]); ctx.fillStyle = hq.shade(color, -0.34); ctx.fill(); st(ctx, lw); q(z0, z1, 0, alto); ctx.fillStyle = hq.shade(color, lado < 0 ? -0.02 : -0.12); ctx.fill(); st(ctx, lw); q(z0, z1, 0, alto * 0.16); ctx.fillStyle = hq.shade(color, -0.32); ctx.fill();
    // Puertas, ventanas y balcones.
    const n = Math.max(1, Math.round((z1 - z0) / 2.6)), w = (z1 - z0) / n, pisos = Math.max(1, Math.round(alto / 3.1)); for (let i = 0; i < n; i++) for (let f = 0; f < pisos; f++) { const a = z0 + i * w + w * 0.27, b = a + w * 0.46, y0 = f * 3 + (f ? 0.9 : i === 0 ? 0 : 1.0), y1 = f * 3 + 2.25, on = R() < luz; q(a - 0.08, b + 0.08, Math.max(0, y0 - 0.08), y1 + 0.1); ctx.fillStyle = hq.shade(color, 0.35); ctx.fill(); q(a, b, y0, y1); ctx.fillStyle = !f && i === 0 ? '#5b3520' : on ? '#ffd77a' : '#33424d'; ctx.fill(); st(ctx, lw * 0.6); if (arco || f) { q(a - 0.1, b + 0.1, y0 - 0.12, y0 + 0.35, -lado * 0.35); ctx.fillStyle = 'rgba(40,30,30,0.65)'; ctx.fill(); } }
    // Techo de teja.
    quad(ctx, cam, [[X - lado * 0.55, s * (alto - 0.12), z0 - 0.15], [X + lado * 2.4, s * (alto + 1.5), z0 - 0.15], [X + lado * 2.4, s * (alto + 1.5), z1 + 0.1], [X - lado * 0.55, s * (alto - 0.12), z1 + 0.1]]); ctx.fillStyle = techo; ctx.fill(); st(ctx, lw); for (let i = 1; i < 9; i++) { const z = lerp(z0, z1, i / 9), p = proj(cam, X - lado * 0.55, s * (alto - 0.12), Math.max(z, cam.z + 0.6)), r = proj(cam, X + lado * 2.4, s * (alto + 1.5), Math.max(z, cam.z + 0.6)); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(r.x, r.y); st(ctx, lw * 0.5, 'rgba(60,20,10,0.4)'); } quad(ctx, cam, [[X - lado * 0.55, s * (alto - 0.12), z0 - 0.15], [X + lado * 2.4, s * (alto + 1.5), z0 - 0.15], [X + lado * 2.4, s * (alto - 0.12), z0 - 0.15]]); ctx.fillStyle = hq.shade(color, -0.26); ctx.fill(); st(ctx, lw);
    // Bruma por distancia.
    const hz = clamp((1 - Math.exp(-Math.max(0, d - 6) * hk)) * 0.9); if (hz > 0.02) { ctx.save(); ctx.globalAlpha = hz; ctx.fillStyle = haze; q(z0, z1, 0, alto); ctx.fill(); quad(ctx, cam, [[X - lado * 0.55, s * (alto - 0.12), z0 - 0.15], [X + lado * 2.4, s * (alto + 1.5), z0 - 0.15], [X + lado * 2.4, s * (alto + 1.5), z1 + 0.1], [X - lado * 0.55, s * (alto - 0.12), z1 + 0.1]]); ctx.fill(); quad(ctx, cam, [[X, 0, z0], [X, s * alto, z0], [X + lado * 6, s * alto, z0], [X + lado * 6, 0, z0]]); ctx.fill(); ctx.restore(); }
  }
}

// ---------- Ruinas egipcias ----------
const PIEDRA = '#b9a77f';
export function columna(ctx, x, y, h, { color = PIEDRA, rota = 0, seed = 1 } = {}) {
  const w = h * 0.17, H = h * (1 - rota), L = Math.max(2, h * 0.008); ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(-w * 0.75, -h * 0.05, w * 1.5, h * 0.05); ctx.fillStyle = hq.shade(color, -0.1); ctx.fill(); st(ctx, L);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, hq.shade(color, 0.3)); g.addColorStop(0.45, color); g.addColorStop(1, hq.shade(color, -0.45)); ctx.beginPath(); ctx.moveTo(-w * 0.5, -h * 0.05); ctx.lineTo(-w * 0.43, -H * (rota ? 1 : 0.84)); if (rota) { ctx.lineTo(-w * 0.2, -H * 0.94); ctx.lineTo(0, -H * 1.03); ctx.lineTo(w * 0.22, -H * 0.93); } ctx.lineTo(w * 0.43, -H * (rota ? 0.98 : 0.84)); ctx.lineTo(w * 0.5, -h * 0.05); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); st(ctx, L);
  for (const k of [0.22, 0.46, 0.66]) if (k < H / h - 0.05) { ctx.beginPath(); ctx.moveTo(-w * 0.47, -h * k); ctx.quadraticCurveTo(0, -h * k + w * 0.12, w * 0.47, -h * k); st(ctx, L * 0.8, 'rgba(50,40,25,0.5)'); ctx.beginPath(); ctx.moveTo(-w * 0.47, -h * (k + 0.025)); ctx.quadraticCurveTo(0, -h * (k + 0.025) + w * 0.12, w * 0.47, -h * (k + 0.025)); st(ctx, L * 0.6, 'rgba(50,40,25,0.35)'); }
  if (!rota) { ctx.beginPath(); ctx.moveTo(-w * 0.43, -h * 0.84); ctx.bezierCurveTo(-w * 0.5, -h * 0.9, -w * 0.9, -h * 0.92, -w * 0.95, -h * 0.965); ctx.lineTo(w * 0.95, -h * 0.965); ctx.bezierCurveTo(w * 0.9, -h * 0.92, w * 0.5, -h * 0.9, w * 0.43, -h * 0.84); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); st(ctx, L); ctx.beginPath(); ctx.rect(-w * 0.6, -h, w * 1.2, h * 0.036); ctx.fillStyle = color; ctx.fill(); st(ctx, L); } ctx.restore();
}
export function templo(ctx, x, y, w, { color = PIEDRA, caido = 0, n = 5 } = {}) {
  const h = w * 0.62, L = Math.max(2, w * 0.006); ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#2b2a26'; ctx.globalAlpha = 0.55; ctx.fillRect(-w * 0.42, -h * 0.94, w * 0.84, h * 0.94); ctx.globalAlpha = 1; for (let i = 0; i < n; i++) columna(ctx, lerp(-w * 0.42, w * 0.42, i / (n - 1)), 0, h, { color, rota: caido && i === n - 1 ? 0.45 : 0 });
  ctx.beginPath(); if (caido) { ctx.moveTo(-w * 0.54, -h); ctx.lineTo(w * 0.27, -h); ctx.lineTo(w * 0.22, -h * 1.08); ctx.lineTo(w * 0.29, -h * 1.15); ctx.lineTo(w * 0.2, -h * 1.22); ctx.lineTo(-w * 0.58, -h * 1.22); } else { ctx.moveTo(-w * 0.54, -h); ctx.lineTo(w * 0.54, -h); ctx.lineTo(w * 0.58, -h * 1.22); ctx.lineTo(-w * 0.58, -h * 1.22); } ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, -h * 1.22, -h, [[0, hq.shade(color, 0.2)], [1, hq.shade(color, -0.2)]]); ctx.fill(); st(ctx, L);
  ctx.fillStyle = 'rgba(60,45,25,0.5)'; for (let i = 0; i < 12; i++) { const a = -w * 0.5 + i * w * 0.083; if (caido && a > w * 0.15) break; ctx.fillRect(a, -h * 1.15, w * 0.018, h * 0.09); ctx.beginPath(); ctx.arc(a + w * 0.045, -h * 1.1, w * 0.011, 0, TAU); ctx.fill(); } ctx.restore();
}
/** Coloso egipcio de pie. h = altura. */
export function coloso(ctx, x, y, h, { color = '#b58a78', alga = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(h, h); const L = 0.0075, g = ctx.createLinearGradient(-0.17, 0, 0.17, 0); g.addColorStop(0, hq.shade(color, 0.32)); g.addColorStop(0.42, color); g.addColorStop(1, hq.shade(color, -0.5)); const f = (c = g, w = L) => { ctx.fillStyle = c; ctx.fill(); st(ctx, w); };
  const P = (A) => { ctx.beginPath(); A.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); };
  P([[-0.2, 0], [0.2, 0], [0.185, -0.06], [-0.185, -0.06]]); f(); P([[-0.1, -0.06], [0.1, -0.06], [0.1, -0.7], [-0.1, -0.7]]); f(hq.shade(color, -0.42)); // base y pilar
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.02, -0.40); ctx.bezierCurveTo(s * 0.02, -0.25, s * 0.03, -0.15, s * 0.03, -0.085); ctx.lineTo(s * 0.025, -0.06); ctx.lineTo(s * 0.125, -0.06); ctx.quadraticCurveTo(s * 0.12, -0.085, s * 0.09, -0.10); ctx.bezierCurveTo(s * 0.11, -0.2, s * 0.125, -0.3, s * 0.12, -0.41); ctx.closePath(); f(); ctx.beginPath(); ctx.moveTo(s * 0.05, -0.235); ctx.quadraticCurveTo(s * 0.07, -0.222, s * 0.09, -0.235); st(ctx, L * 0.7, 'rgba(40,25,20,0.6)'); }
  P([[-0.125, -0.46], [0.125, -0.46], [0.15, -0.285], [0.03, -0.30], [0, -0.27], [-0.03, -0.30], [-0.15, -0.285]]); f(); ctx.strokeStyle = 'rgba(40,25,20,0.45)'; ctx.lineWidth = L * 0.6; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 0.021, -0.445); ctx.lineTo(i * 0.026, -0.30); ctx.stroke(); } // faldellín
  P([[-0.12, -0.47], [0.12, -0.47], [0.12, -0.44], [-0.12, -0.44]]); f(hq.shade(color, 0.15)); ctx.beginPath(); ctx.moveTo(-0.115, -0.465); ctx.bezierCurveTo(-0.11, -0.56, -0.16, -0.60, -0.165, -0.685); ctx.quadraticCurveTo(-0.1, -0.725, 0, -0.725); ctx.quadraticCurveTo(0.1, -0.725, 0.165, -0.685); ctx.bezierCurveTo(0.16, -0.60, 0.11, -0.56, 0.115, -0.465); ctx.closePath(); f(); ctx.beginPath(); ctx.moveTo(-0.10, -0.60); ctx.quadraticCurveTo(-0.05, -0.575, 0, -0.60); ctx.quadraticCurveTo(0.05, -0.575, 0.10, -0.60); st(ctx, L * 0.7, 'rgba(40,25,20,0.55)');
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 0.15, -0.70); ctx.bezierCurveTo(s * 0.215, -0.69, s * 0.205, -0.58, s * 0.195, -0.50); ctx.lineTo(s * 0.185, -0.40); ctx.quadraticCurveTo(s * 0.16, -0.375, s * 0.135, -0.40); ctx.lineTo(s * 0.145, -0.52); ctx.closePath(); f(); }
  ctx.beginPath(); ctx.moveTo(-0.075, -0.885); ctx.bezierCurveTo(-0.13, -0.85, -0.135, -0.77, -0.125, -0.685); ctx.lineTo(-0.055, -0.665); ctx.lineTo(0.055, -0.665); ctx.lineTo(0.125, -0.685); ctx.bezierCurveTo(0.135, -0.77, 0.13, -0.85, 0.075, -0.885); ctx.quadraticCurveTo(0, -0.925, -0.075, -0.885); ctx.closePath(); f(); ctx.strokeStyle = 'rgba(40,25,20,0.5)'; ctx.lineWidth = L * 0.6; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const yy = -0.85 + i * 0.027; ctx.beginPath(); ctx.moveTo(s * 0.072, yy + 0.008); ctx.lineTo(s * 0.123, yy + 0.02); ctx.stroke(); } // tocado
  ctx.beginPath(); ctx.moveTo(-0.062, -0.855); ctx.bezierCurveTo(-0.072, -0.78, -0.05, -0.735, 0, -0.722); ctx.bezierCurveTo(0.05, -0.735, 0.072, -0.78, 0.062, -0.855); ctx.quadraticCurveTo(0, -0.878, -0.062, -0.855); ctx.closePath(); f(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.028, -0.812, 0.016, 0.0075, 0, 0, TAU); f(hq.shade(color, 0.35), L * 0.6); ctx.beginPath(); ctx.moveTo(s * 0.01, -0.832); ctx.quadraticCurveTo(s * 0.03, -0.842, s * 0.05, -0.828); st(ctx, L * 0.8); } ctx.beginPath(); ctx.moveTo(0.004, -0.815); ctx.lineTo(0.012, -0.783); ctx.lineTo(-0.008, -0.782); st(ctx, L * 0.7); ctx.beginPath(); ctx.moveTo(-0.022, -0.758); ctx.quadraticCurveTo(0, -0.750, 0.022, -0.758); st(ctx, L * 0.8); P([[-0.012, -0.725], [0.012, -0.725], [0.016, -0.66], [-0.016, -0.66]]); f();
  ctx.beginPath(); ctx.moveTo(-0.06, -0.895); ctx.bezierCurveTo(-0.07, -0.95, -0.045, -0.985, 0, -1.0); ctx.bezierCurveTo(0.045, -0.985, 0.07, -0.95, 0.06, -0.895); ctx.closePath(); f();
  if (alga) { ctx.globalCompositeOperation = 'source-atop'; } ctx.restore();
  if (alga) { const R = kit.rng(12); for (let i = 0; i < 26; i++) { const yy = y - h * R() * 0.9, xx = x + (R() - 0.5) * h * 0.22; ctx.fillStyle = `rgba(${i % 2 ? '58,120,84' : '86,150,110'},${0.35 * alga})`; ctx.beginPath(); ctx.ellipse(xx, yy, h * (0.01 + R() * 0.022), h * 0.012, R() * 3, 0, TAU); ctx.fill(); } }
}
export function obelisco(ctx, x, y, h, color = PIEDRA) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-h * 0.06, 0); ctx.lineTo(-h * 0.042, -h * 0.9); ctx.lineTo(0, -h); ctx.lineTo(h * 0.042, -h * 0.9); ctx.lineTo(h * 0.06, 0); ctx.closePath(); const g = ctx.createLinearGradient(-h * 0.06, 0, h * 0.06, 0); g.addColorStop(0, hq.shade(color, 0.3)); g.addColorStop(1, hq.shade(color, -0.4)); ctx.fillStyle = g; ctx.fill(); st(ctx, Math.max(2, h * 0.008)); ctx.strokeStyle = 'rgba(60,45,25,0.6)'; ctx.lineWidth = Math.max(1.5, h * 0.006); for (let i = 1; i < 9; i++) { const yy = -h * 0.095 * i; ctx.strokeRect(-h * 0.016, yy, h * 0.03, h * 0.045); } ctx.restore(); }
/** Alga que se mece. */
export function alga(ctx, x, y, h, t, { color = '#2f8f5b', n = 4 } = {}) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.14, s = Math.sin(t * 1.4 + i + x * 0.01) * h * 0.13, l = h * (0.7 + 0.3 * ((i * 7) % 3) / 2), w = h * 0.05, bx = x + a * h * 0.5; ctx.beginPath(); ctx.moveTo(bx - w, y); ctx.bezierCurveTo(bx - w + s * 0.4, y - l * 0.4, bx + s * 1.3 - w, y - l * 0.7, bx + s + a * h, y - l); ctx.bezierCurveTo(bx + s * 1.3 + w, y - l * 0.7, bx + w + s * 0.4, y - l * 0.4, bx + w, y); ctx.closePath(); ctx.fillStyle = i % 2 ? color : hq.shade(color, 0.2); ctx.fill(); st(ctx, Math.max(2, h * 0.012)); } }
