// Protagonista de Cuentas Locas, versión 2 (22 dic 2026). Mismos colores de siempre (camisa verde, pantalón azul, pelo oscuro), rehecho:
// cabeza con mandíbula, pelo con volumen que cubre todo el cráneo, brazos y piernas de una pieza que se adelgazan, manos con dedos,
// ropa con costuras y sombras, tenis, giro de cabeza («turn») y expresiones. (x, y) = punto entre los pies; h = estatura en px.
import { INK, FONT } from './kit.js';
import { shade, vgrad, groundShadow, blinkAt } from './hq.js';

const TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k;
export const HERO2 = { skin: '#eab68c', hair: '#33201a', shirt: '#22b455', pants: '#2b4fa8', shoes: '#f4f4f5', accent: '#ef4444', iris: '#5a3620' };

/** Contorno de un brazo o pierna: curva suave hombro → codo → mano, con grosor que cambia. */
function limbPath(ctx, [A, E, B], w0, w1, wE = (w0 + w1) / 2, from = 0, to = 1) {
  const m = 0.42, P = [], a = [mix(A[0], E[0], 1 - m), mix(A[1], E[1], 1 - m)], b = [mix(E[0], B[0], m), mix(E[1], B[1], m)];
  for (let i = 0; i <= 5; i++) P.push([mix(A[0], a[0], i / 5), mix(A[1], a[1], i / 5)]);
  for (let i = 1; i <= 8; i++) { const u = i / 8, v = 1 - u; P.push([v * v * a[0] + 2 * v * u * E[0] + u * u * b[0], v * v * a[1] + 2 * v * u * E[1] + u * u * b[1]]); }
  for (let i = 1; i <= 5; i++) P.push([mix(b[0], B[0], i / 5), mix(b[1], B[1], i / 5)]);
  const n = P.length - 1, i0 = Math.round(from * n), i1 = Math.round(to * n), L = [], R = [];
  for (let i = i0; i <= i1; i++) {
    const p = P[Math.max(0, i - 1)], q = P[Math.min(n, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, u = i / n, w = (u < 0.5 ? mix(w0, wE, u * 2) : mix(wE, w1, u * 2 - 1)) / 2;
    L.push([P[i][0] - (dy / d) * w, P[i][1] + (dx / d) * w]); R.push([P[i][0] + (dy / d) * w, P[i][1] - (dx / d) * w]);
  }
  ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); R.reverse().forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath();
  return P[i1];
}

export function hero(ctx, x, y, h, o = {}) {
  const {
    skin, hair, shirt, pants, shoes, accent, iris, armL = [0.16, 0.12], armR = [0.16, 0.12], legs = 0, lean = 0, tilt = 0, turn = 0, nod = 0, eyes = 'open', mouth = 'smile', look = [0, 0], brows = 0, worry = 0,
    t = 0, seed = 0, run = null, wind = 0, sweat = 0, handL = 'open', handR = 'open', shadow = true, blush = 0.35, logo = '?', pelo = 'corto', barba = null, pestañas = false,
  } = { ...HERO2, ...o };
  const L = Math.max(2.2, h * 0.0095), br = Math.sin(t * 2.3 + seed) * h * 0.004, cycL = run == null ? 0 : Math.sin(run), hop = run == null ? 0 : Math.abs(Math.cos(run)) * 0.03 * h;
  const ink = (w = 1) => { ctx.lineWidth = L * w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
  const fillShade = (path, color, sx, sy, k = 0.24) => { path(); // relleno + sombra lateral recortada a la figura
    ctx.fillStyle = color; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(20,16,60,${k})`; ctx.beginPath(); ctx.ellipse(sx, sy, h * 0.075, h * 0.3, 0, 0, TAU); ctx.fill(); ctx.restore(); path();
  };
  ctx.save(); ctx.translate(x, y); if (shadow) groundShadow(ctx, 0, 0, h * 0.2, 0.3); ctx.rotate(lean); ctx.translate(0, -hop);
  const hipY = -0.41 * h, shY = -0.695 * h + br, sway = cycL * 0.012 * h, sw = 0.118 * h, hw = 0.088 * h;

  // ---- Piernas (la de atrás primero) ----
  const leg = (s) => {
    const c = cycL * s, up = Math.max(0, c), bk = Math.max(0, -c), hx = s * 0.043 * h + sway, fx = s * (0.058 + legs) * h - s * up * 0.004 * h - s * bk * 0.018 * h;
    const K = [mix((hx + fx) / 2, hx + s * 0.03 * h, up), -0.215 * h - up * 0.075 * h + bk * 0.012 * h], F = [fx, -0.05 * h - up * 0.13 * h - bk * 0.012 * h], fs = 1 + 0.16 * up - 0.12 * bk;
    // Tenis (vistos de frente).
    ctx.save(); ctx.translate(F[0] + s * 0.012 * h, F[1] + 0.05 * h); ctx.scale(fs, fs * (1 + 0.25 * up)); ctx.rotate(-s * 0.05);
    const W = 0.05 * h;
    const upper = () => { ctx.beginPath(); ctx.moveTo(-W * 0.72, -W * 1.05); ctx.bezierCurveTo(-W * 1.15, -W * 0.7, -W * 1.25, -W * 0.3, -W * 1.2, 0); ctx.lineTo(W * 1.2, 0); ctx.bezierCurveTo(W * 1.25, -W * 0.3, W * 1.15, -W * 0.7, W * 0.72, -W * 1.05); ctx.closePath(); }; fillShade(upper, accent, W * 1.2, -W * 0.4, 0.28); ink();
    ctx.beginPath(); ctx.ellipse(0, -W * 0.3, W * 0.8, W * 0.38, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = shoes; ctx.fill(); ink(0.7);
    ctx.beginPath(); ctx.moveTo(-W * 1.24, -W * 0.28); ctx.lineTo(W * 1.24, -W * 0.28); ctx.quadraticCurveTo(W * 1.32, W * 0.06, W * 1.1, W * 0.08); ctx.lineTo(-W * 1.1, W * 0.08); ctx.quadraticCurveTo(-W * 1.32, W * 0.06, -W * 1.24, -W * 0.28); ctx.closePath(); ctx.fillStyle = shoes; ctx.fill(); ink();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = L * 0.9; for (const k of [0.62, 0.82]) { ctx.beginPath(); ctx.moveTo(-W * 0.34, -W * k); ctx.lineTo(W * 0.34, -W * (k + 0.05)); ctx.stroke(); }
    ctx.restore();
    // Pantalón.
    const pts = [[hx, hipY + 0.012 * h], K, F]; limbPath(ctx, pts, 0.098 * h, 0.066 * h, 0.082 * h); ink(2); fillShade(() => limbPath(ctx, pts, 0.098 * h, 0.066 * h, 0.082 * h), bk > 0.3 ? shade(pants, -0.18) : pants, hx + 0.07 * h, -0.2 * h);
    // Dobladillo y arrugas.
    limbPath(ctx, pts, 0.098 * h, 0.076 * h, 0.082 * h, 0.9, 1); ctx.fillStyle = shade(pants, 0.28); ctx.fill(); ink(0.75);
    ctx.strokeStyle = shade(pants, -0.35); ctx.lineWidth = L * 0.75; ctx.beginPath(); ctx.moveTo(K[0] - 0.022 * h, K[1] + 0.004 * h); ctx.quadraticCurveTo(K[0], K[1] + 0.013 * h, K[0] + 0.02 * h, K[1]); ctx.stroke();
  };
  if (cycL > 0) { leg(-1); leg(1); } else { leg(1); leg(-1); }

  // ---- Torso ----
  const torso = () => {
    ctx.beginPath(); ctx.moveTo(-0.045 * h, shY - 0.018 * h); ctx.bezierCurveTo(-0.08 * h, shY - 0.008 * h, -sw, shY, -sw - 0.004 * h, shY + 0.05 * h);
    ctx.bezierCurveTo(-sw + 0.012 * h, shY + 0.13 * h, -hw - 0.006 * h + sway, hipY - 0.06 * h, -hw - 0.012 * h + sway, hipY + 0.028 * h); ctx.quadraticCurveTo(sway, hipY + 0.05 * h, hw + 0.012 * h + sway, hipY + 0.028 * h);
    ctx.bezierCurveTo(hw + 0.006 * h + sway, hipY - 0.06 * h, sw - 0.012 * h, shY + 0.13 * h, sw + 0.004 * h, shY + 0.05 * h); ctx.bezierCurveTo(sw, shY, 0.08 * h, shY - 0.008 * h, 0.045 * h, shY - 0.018 * h); ctx.closePath();
  };
  const r = 0.128 * h, hcY = shY - r * 0.98 + nod * 0.01 * h, tw = turn * r;
  // Pelo largo: cae por detrás de los hombros.
  if (pelo === 'largo') { const v = (wind * 0.10 + 0.012 * Math.sin(t * 3 + seed)) * h; ctx.save(); ctx.translate(0, hcY); ctx.rotate(tilt * 0.6); ctx.beginPath(); ctx.moveTo(-r * 1.12, -r * 0.7); ctx.bezierCurveTo(-r * 1.5, r * 0.3, -r * 1.35 + v, r * 1.3, -r * 1.12 + v, r * 2.35); ctx.quadraticCurveTo(-r * 0.6 + v, r * 2.62, v, r * 2.42); ctx.quadraticCurveTo(r * 0.6 + v, r * 2.62, r * 1.12 + v, r * 2.35); ctx.bezierCurveTo(r * 1.35 + v, r * 1.3, r * 1.5, r * 0.3, r * 1.12, -r * 0.7); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 0, -r, r * 2.6, [[0, shade(hair, -0.25)], [1, shade(hair, 0.06)]]); ctx.fill(); ink(); ctx.restore(); }
  if (pelo === 'coletas') { ctx.save(); ctx.translate(0, hcY); ctx.rotate(tilt); for (const s of [-1, 1]) { const v = (wind * 0.12 + 0.02 * Math.sin(t * 5 + s + seed) + (run == null ? 0 : 0.05 * Math.sin(run * 2 + s))) * h; ctx.beginPath(); ctx.moveTo(s * r * 1.0, -r * 0.35); ctx.bezierCurveTo(s * r * 1.75, -r * 0.55, s * r * 2.0 + v, r * 0.5, s * r * 1.55 + v, r * 1.35); ctx.bezierCurveTo(s * r * 1.3 + v, r * 0.9, s * r * 1.15, r * 0.4, s * r * 0.95, r * 0.05); ctx.closePath(); ctx.fillStyle = hair; ctx.fill(); ink(); ctx.beginPath(); ctx.arc(s * r * 1.12, -r * 0.2, r * 0.13, 0, TAU); ctx.fillStyle = accent; ctx.fill(); ink(0.8); } ctx.restore(); }
  // Cuello (detrás de la camisa).
  ctx.beginPath(); ctx.moveTo(-0.036 * h, shY - 0.05 * h); ctx.lineTo(-0.04 * h, shY + 0.02 * h); ctx.lineTo(0.04 * h, shY + 0.02 * h); ctx.lineTo(0.036 * h, shY - 0.05 * h); ctx.closePath(); ctx.fillStyle = shade(skin, -0.2); ctx.fill(); ink();
  torso(); ctx.fillStyle = shirt; ctx.fill(); ctx.save(); torso(); ctx.clip();
  ctx.fillStyle = 'rgba(8,30,60,0.22)'; ctx.beginPath(); ctx.moveTo(0.06 * h, shY - 0.03 * h); ctx.quadraticCurveTo(0.045 * h, shY + 0.16 * h, 0.075 * h, hipY + 0.08 * h); ctx.lineTo(0.2 * h, hipY + 0.08 * h); ctx.lineTo(0.2 * h, shY - 0.03 * h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(8,30,60,0.2)'; ctx.beginPath(); ctx.ellipse(tw * 0.2, shY - 0.004 * h, 0.095 * h, 0.034 * h, 0, 0, TAU); ctx.fill();       // sombra de la cabeza
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.ellipse(-0.075 * h, shY + 0.08 * h, 0.02 * h, 0.08 * h, 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = shade(shirt, -0.32); ctx.lineWidth = L * 0.8; ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1] of [[-0.09, 0.225, -0.04, 0.24], [0.088, 0.2, 0.045, 0.222], [-0.095, 0.1, -0.07, 0.125], [0.095, 0.1, 0.07, 0.125]]) { ctx.beginPath(); ctx.moveTo(x0 * h + sway, shY + y0 * h); ctx.quadraticCurveTo((x0 + x1) / 2 * h + sway, shY + (y1 + 0.006) * h, x1 * h + sway, shY + y1 * h); ctx.stroke(); }
  ctx.fillStyle = shade(shirt, -0.2); ctx.beginPath(); ctx.moveTo(-0.13 * h, hipY + 0.008 * h); ctx.quadraticCurveTo(sway, hipY + 0.032 * h, 0.13 * h, hipY + 0.008 * h); ctx.lineTo(0.13 * h, hipY + 0.06 * h); ctx.lineTo(-0.13 * h, hipY + 0.06 * h); ctx.closePath(); ctx.fill();
  ctx.font = `900 ${0.115 * h}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.94)'; if (logo) ctx.fillText(logo, tw * 0.1 + sway * 0.6, shY + 0.135 * h);   // signo del canal
  ctx.restore(); torso(); ink();
  ctx.beginPath(); ctx.moveTo(-0.05 * h, shY - 0.017 * h); ctx.quadraticCurveTo(0, shY + 0.045 * h, 0.05 * h, shY - 0.017 * h); ctx.quadraticCurveTo(0, shY + 0.02 * h, -0.05 * h, shY - 0.017 * h); ctx.closePath(); ctx.fillStyle = shade(shirt, -0.3); ctx.fill(); ink(0.75);

  // ---- Brazos: piel, manga con dobladillo y mano ----
  const hands = {};
  const arm = (s, [a1, a2], kind, key) => {
    const S = [s * (sw - 0.026 * h), shY + 0.036 * h], d1 = [s * Math.sin(a1), Math.cos(a1)], q = a1 + a2, d2 = [s * Math.sin(q), Math.cos(q)], u = 0.145 * h, f = 0.135 * h;
    const E = [S[0] + d1[0] * u, S[1] + d1[1] * u], B = [E[0] + d2[0] * f, E[1] + d2[1] * f], pts = [S, E, B], wr = 0.036 * h;
    // Mano: palma, cuatro dedos y pulgar, orientada con el antebrazo.
    const place = (fn) => { ctx.save(); ctx.translate(B[0] - d2[0] * 0.004 * h, B[1] - d2[1] * 0.004 * h); ctx.rotate(Math.atan2(d2[1], d2[0]) - Math.PI / 2); fn(); ctx.restore(); }, skinArm = () => limbPath(ctx, pts, 0.056 * h, wr, 0.047 * h);
    const m = 0.03 * h, th = -s;
    const shape = (g) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (kind === 'fist') { ctx.beginPath(); ctx.ellipse(0, m * 0.75, m * 1.12 + g, m * 1.05 + g, 0, 0, TAU); ctx.fill(); return; }
      const fan = kind === 'spread' ? 0.36 : 0.13, len = kind === 'spread' ? 1.42 : 1.2;
      for (let i = 0; i < 4; i++) { const a = (i - 1.5) * fan, bx = (i - 1.5) * m * 0.5, l = m * len * (i === 1 || i === 2 ? 1.08 : 0.9); ctx.beginPath(); ctx.moveTo(bx, m * 0.8); ctx.lineTo(bx + Math.sin(a) * l, m * 1.05 + Math.cos(a) * l); ctx.lineWidth = m * 0.5 + g * 2; ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(th * m * 0.5, m * 0.35); ctx.lineTo(th * m * 1.32, m * (kind === 'spread' ? 0.95 : 1.2)); ctx.lineWidth = m * 0.55 + g * 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, m * 0.65, m * 0.98 + g, m * 1.0 + g, 0, 0, TAU); ctx.fill();
    };
    place(() => { ctx.fillStyle = ctx.strokeStyle = INK; shape(L); }); skinArm(); ink(2); place(() => { ctx.fillStyle = ctx.strokeStyle = skin; shape(0); });
    place(() => {
    if (kind === 'fist') { ctx.strokeStyle = shade(skin, -0.38); ctx.lineWidth = L * 0.7; for (const k of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.moveTo(k * m, m * 1.05); ctx.lineTo(k * m, m * 1.55); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-m * 0.6 * th, m * 0.72); ctx.quadraticCurveTo(0, m * 0.98, m * 0.5 * th, m * 0.72); ctx.stroke(); } });
    skinArm(); ctx.fillStyle = skin; ctx.fill();
    ctx.save(); limbPath(ctx, pts, 0.056 * h, wr, 0.047 * h); ctx.clip(); ctx.translate(0.017 * h, 0.012 * h); ctx.globalAlpha = 0.2; ctx.lineWidth = 0.02 * h; ctx.strokeStyle = '#4a1d2b'; ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(E[0], E[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore();
    // Manga: tapa el hombro por completo.
    const sl = () => { const e = [S[0] + d1[0] * 0.088 * h, S[1] + d1[1] * 0.088 * h], nx = -d1[1], ny = d1[0], w0 = 0.036 * h, w1 = 0.046 * h; ctx.beginPath(); ctx.moveTo(S[0] + nx * w0, S[1] + ny * w0); ctx.lineTo(e[0] + nx * w1, e[1] + ny * w1); ctx.quadraticCurveTo(e[0] + d1[0] * 0.012 * h, e[1] + d1[1] * 0.012 * h, e[0] - nx * w1, e[1] - ny * w1); ctx.lineTo(S[0] - nx * w0, S[1] - ny * w0); ctx.arc(S[0], S[1], w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); ctx.closePath(); return [e, nx, ny, w1]; };
    const [e, nx, ny, w1] = sl(); ctx.fillStyle = shade(shirt, s > 0 ? -0.12 : 0.05); ctx.fill(); ink();
    ctx.beginPath(); ctx.moveTo(e[0] + nx * w1 - d1[0] * 0.016 * h, e[1] + ny * w1 - d1[1] * 0.016 * h); ctx.quadraticCurveTo(e[0] - d1[0] * 0.004 * h, e[1] - d1[1] * 0.004 * h, e[0] - nx * w1 - d1[0] * 0.016 * h, e[1] - ny * w1 - d1[1] * 0.016 * h); ctx.strokeStyle = shade(shirt, -0.38); ctx.lineWidth = L * 0.75; ctx.stroke();
    hands[key] = [B[0] + d2[0] * 0.03 * h, B[1] + d2[1] * 0.03 * h];
  };
  arm(-1, armL, handL, 'L'); arm(1, armR, handR, 'R');

  // ---- Cabeza ----
  ctx.save(); ctx.translate(0, hcY); ctx.rotate(tilt); const U = r, fx = turn * 0.3 * U, sg = turn >= 0 ? 1 : -1, hs = (wind * 0.16 + 0.035 * Math.sin(t * 6 + seed) * (0.4 + Math.abs(wind)) + (run == null ? 0 : 0.05 * Math.sin(run * 2))) * U;
  const skull = () => { ctx.beginPath(); ctx.moveTo(-U * 0.98, -U * 0.12); ctx.bezierCurveTo(-U * 1.0, -U * 0.82, -U * 0.55, -U * 1.12, 0, -U * 1.12); ctx.bezierCurveTo(U * 0.55, -U * 1.12, U * 1.0, -U * 0.82, U * 0.98, -U * 0.12); ctx.bezierCurveTo(U * 0.97, U * 0.45, U * 0.66 + fx * 0.3, U * 1.02, fx * 0.4, U * 1.04); ctx.bezierCurveTo(-U * 0.66 + fx * 0.3, U * 1.02, -U * 0.97, U * 0.45, -U * 0.98, -U * 0.12); ctx.closePath(); };
  // Pelo de atrás: cubre TODO el cráneo (sobresale por arriba y a los lados), así nunca queda piel visible.
  const back = () => { ctx.beginPath(); ctx.moveTo(-U * 1.03, U * 0.22); ctx.bezierCurveTo(-U * 1.3, -U * 0.5, -U * 1.12, -U * 1.2, -U * 0.42 + hs * 0.5, -U * 1.36); ctx.bezierCurveTo(U * 0.1, -U * 1.5, U * 1.0, -U * 1.34, U * 1.14, -U * 0.62); ctx.quadraticCurveTo(U * 1.2, -U * 0.2, U * 1.03, U * 0.22); ctx.closePath(); };
  back(); ctx.fillStyle = shade(hair, -0.25); ctx.fill(); ink();
  // Orejas: la del lado hacia el que gira se esconde.
  for (const s of [-1, 1]) { const vis = clamp(1 - s * turn * 1.1); if (vis < 0.15) continue; const ex = s * U * 1.0 - turn * U * 0.14; ctx.beginPath(); ctx.ellipse(ex, U * 0.12, U * 0.19 * mix(0.6, 1, vis), U * 0.25, s * 0.12, 0, TAU); ctx.fillStyle = shade(skin, -0.05); ctx.fill(); ink(); ctx.beginPath(); ctx.arc(ex + s * U * 0.02, U * 0.12, U * 0.09, s > 0 ? -1.9 : 1.3, s > 0 ? 1.3 : 5.0); ctx.strokeStyle = shade(skin, -0.38); ctx.lineWidth = L * 0.75; ctx.stroke(); }
  skull(); ctx.fillStyle = vgrad(ctx, 0, -U, U * 1.05, [[0, shade(skin, 0.1)], [0.7, skin], [1, shade(skin, -0.1)]]); ctx.fill(); ctx.save(); skull(); ctx.clip();
  ctx.fillStyle = 'rgba(120,40,40,0.17)'; ctx.beginPath(); ctx.moveTo(U * 0.52 + fx * 0.6, -U * 1.2); ctx.quadraticCurveTo(U * 0.86 + fx * 0.4, U * 0.25, U * 0.22 + fx, U * 1.1); ctx.lineTo(U * 1.2, U * 1.1); ctx.lineTo(U * 1.2, -U * 1.2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,30,30,0.18)'; ctx.beginPath(); ctx.ellipse(fx * 0.5, -U * 0.5, U * 1.0, U * 0.34, 0, 0, TAU); ctx.fill();       // sombra del fleco
  if (blush > 0) for (const s of [-1, 1]) { const g = ctx.createRadialGradient(fx + s * U * 0.56, U * 0.42, 0, fx + s * U * 0.56, U * 0.42, U * 0.26); g.addColorStop(0, `rgba(235,90,80,${blush})`); g.addColorStop(1, 'rgba(235,90,80,0)'); ctx.fillStyle = g; ctx.fillRect(-U * 1.2, 0, U * 2.4, U); }
  ctx.restore(); skull(); ink();

  // Ojos: el del lado hacia el que gira se ve más angosto.
  const wide = eyes === 'wide', bl = eyes === 'open' || wide ? blinkAt(t, seed) : 0;
  for (const s of [-1, 1]) {
    const nar = 1 - 0.3 * clamp(s * turn), ex = fx + s * U * 0.37 * (1 - 0.12 * Math.abs(turn)), ey = U * 0.06, rx = U * 0.215 * nar * (wide ? 1.1 : 1), ry = U * 0.25 * (wide ? 1.22 : 1) * (1 - 0.94 * bl);
    if (eyes === 'happy' || eyes === 'closed') { ctx.beginPath(); if (eyes === 'happy') { ctx.moveTo(ex - rx, ey + U * 0.07); ctx.quadraticCurveTo(ex, ey - U * 0.24, ex + rx, ey + U * 0.07); } else { ctx.moveTo(ex - rx, ey); ctx.quadraticCurveTo(ex, ey + U * 0.16, ex + rx, ey); } ink(1.5); continue; }
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, Math.max(ry, L * 0.4), 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(60,70,130,0.2)'; ctx.beginPath(); ctx.ellipse(ex, ey - ry * 0.95, rx * 1.2, ry * 0.5, 0, 0, TAU); ctx.fill();
    const ix = ex + (look[0] * 0.42 + turn * 0.12) * rx, iy = ey + look[1] * U * 0.09, ir = U * (wide ? 0.105 : 0.145);
    ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fillStyle = vgrad(ctx, 0, iy - ir, iy + ir, [[0, shade(iris, -0.4)], [1, shade(iris, 0.28)]]); ctx.fill(); ctx.lineWidth = L * 0.5; ctx.strokeStyle = shade(iris, -0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(ix, iy, ir * 0.52, 0, TAU); ctx.fillStyle = '#0b0f1a'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - ir * 0.36, iy - ir * 0.4, ir * 0.34, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(ix + ir * 0.36, iy + ir * 0.4, ir * 0.15, 0, TAU); ctx.fill();
    if (eyes === 'bored') { ctx.fillStyle = shade(skin, -0.06); ctx.fillRect(ex - rx * 1.2, ey - ry * 1.2, rx * 2.4, ry * 1.15); }
    ctx.restore();
    if (eyes === 'bored') { // párpado a media asta: línea gruesa abajo del párpado y solo la mitad inferior del ojo con contorno
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, Math.PI, TAU); ctx.strokeStyle = shade(skin, -0.38); ctx.lineWidth = L * 0.7; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI); ink(0.7); ctx.beginPath(); ctx.moveTo(ex - rx * 1.04, ey - ry * 0.02); ctx.quadraticCurveTo(ex, ey - ry * 0.12, ex + rx * 1.04, ey - ry * 0.02); ink(1.3); continue;
    }
    ctx.beginPath(); ctx.ellipse(ex, ey, rx, Math.max(ry, L * 0.4), 0, 0, TAU); ink(0.7);
    ctx.beginPath(); ctx.ellipse(ex, ey, rx * 1.02, Math.max(ry, L * 0.4), 0, Math.PI * 1.08, Math.PI * 1.92); ink(1.5);        // pestaña de arriba
  }
  // Cejas gruesas.
  for (const s of [-1, 1]) { const ex = fx * 1.05 + s * U * 0.38, ey = -U * (0.3 + brows * 0.075), wv = U * 0.23 * (1 - 0.25 * clamp(s * turn)); ctx.beginPath(); ctx.moveTo(ex - s * wv, ey + U * (0.05 - worry * 0.13 - Math.min(0, brows) * 0.0)); ctx.quadraticCurveTo(ex, ey - U * (0.09 - worry * 0.02), ex + s * wv, ey + U * (0.03 + worry * 0.13)); ctx.lineCap = 'round'; ctx.lineWidth = U * 0.095; ctx.strokeStyle = shade(hair, -0.2); ctx.stroke(); }
  // Nariz.
  const nx = fx * 1.35; ctx.beginPath(); ctx.moveTo(nx - sg * U * 0.03, U * 0.24); ctx.quadraticCurveTo(nx + sg * U * 0.15, U * 0.4, nx - sg * U * 0.05, U * 0.43); ctx.strokeStyle = shade(skin, -0.42); ctx.lineWidth = L * 1.05; ctx.stroke();
  // Boca.
  const mx = fx * 1.1, my = U * 0.67, open = (w, up, dn, cornersUp) => { const lips = () => { ctx.beginPath(); ctx.moveTo(mx - w, my - cornersUp); ctx.bezierCurveTo(mx - w * 0.6, my - up, mx + w * 0.6, my - up, mx + w, my - cornersUp); ctx.bezierCurveTo(mx + w * 0.95, my + dn, mx - w * 0.95, my + dn, mx - w, my - cornersUp); ctx.closePath(); }; lips(); ctx.fillStyle = '#5a1020'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#f0717a'; ctx.beginPath(); ctx.ellipse(mx, my + dn * 0.78, w * 0.66, dn * 0.36, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(mx, my - up * 0.78, w * 0.86, U * 0.1, 0, 0, TAU); ctx.fill(); ctx.restore(); lips(); ink(); };
  if (mouth === 'scream') open(U * 0.27, U * (0.2 + 0.02 * Math.sin(t * 25)), U * (0.4 + 0.04 * Math.sin(t * 25)), -U * 0.04);
  else if (mouth === 'laugh') open(U * 0.36, U * 0.1, U * (0.36 + 0.05 * Math.sin(t * 15)), U * 0.1);
  else if (mouth === 'o') { ctx.beginPath(); ctx.ellipse(mx, my + U * 0.03, U * 0.105, U * 0.14, 0, 0, TAU); ctx.fillStyle = '#5a1020'; ctx.fill(); ink(); }
  else { ctx.beginPath(); if (mouth === 'flat') { ctx.moveTo(mx - U * 0.19, my + U * 0.02); ctx.quadraticCurveTo(mx, my - U * 0.02, mx + U * 0.19, my + U * 0.05); } else if (mouth === 'sad') { ctx.moveTo(mx - U * 0.2, my + U * 0.1); ctx.quadraticCurveTo(mx, my - U * 0.1, mx + U * 0.2, my + U * 0.1); } else { ctx.moveTo(mx - U * 0.27, my - U * 0.05); ctx.quadraticCurveTo(mx + U * 0.02, my + U * 0.19, mx + U * 0.28, my - U * 0.08); } ink(1.25); }

  // Pelo de adelante: tapa de la coronilla a la frente, con mechones y fleco peinado de lado.
  const front = () => {
    ctx.beginPath(); ctx.moveTo(-U * 1.04, U * 0.1); ctx.bezierCurveTo(-U * 1.24, -U * 0.55, -U * 1.12, -U * 1.18, -U * 0.55, -U * 1.36);
    ctx.quadraticCurveTo(-U * 0.44 + hs, -U * 1.58, -U * 0.12 + hs * 1.6, -U * 1.68); ctx.quadraticCurveTo(-U * 0.16 + hs, -U * 1.5, U * 0.04, -U * 1.44);
    ctx.quadraticCurveTo(U * 0.26 + hs, -U * 1.6, U * 0.56 + hs * 1.5, -U * 1.56); ctx.quadraticCurveTo(U * 0.48 + hs, -U * 1.42, U * 0.66, -U * 1.28); ctx.bezierCurveTo(U * 1.1, -U * 1.06, U * 1.2, -U * 0.5, U * 1.03, U * 0.1);
    ctx.quadraticCurveTo(U * 0.98, -U * 0.2, U * 0.86 + fx * 0.3, -U * 0.46); ctx.quadraticCurveTo(U * 0.74 + fx * 0.5, -U * 0.62, U * 0.56 + fx * 0.6, -U * 0.72);
    ctx.quadraticCurveTo(U * 0.5 + fx * 0.6, -U * 0.52, U * 0.3 + fx * 0.7 + hs * 0.4, -U * 0.42); ctx.quadraticCurveTo(U * 0.3 + fx * 0.6, -U * 0.6, U * 0.2 + fx * 0.6, -U * 0.7);
    ctx.quadraticCurveTo(U * 0.02 + fx * 0.6, -U * 0.44, -U * 0.26 + fx * 0.7 + hs * 0.4, -U * 0.36); ctx.quadraticCurveTo(-U * 0.2 + fx * 0.6, -U * 0.56, -U * 0.26 + fx * 0.6, -U * 0.68); ctx.quadraticCurveTo(-U * 0.5 + fx * 0.5, -U * 0.42, -U * 0.8 + fx * 0.3, -U * 0.34); ctx.quadraticCurveTo(-U * 0.95, -U * 0.18, -U * 1.04, U * 0.1); ctx.closePath();
  };
  front(); ctx.fillStyle = vgrad(ctx, 0, -U * 1.6, 0, [[0, shade(hair, 0.16)], [0.6, hair], [1, shade(hair, -0.2)]]); ctx.fill(); ctx.save(); front(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,205,165,0.27)'; ctx.lineCap = 'round'; for (const [a, b, c, d, w] of [[-0.72, -0.98, -0.2, -1.3, 0.085], [-0.86, -0.72, -0.62, -0.98, 0.05], [0.22, -1.28, 0.6, -1.12, 0.06]]) { ctx.beginPath(); ctx.moveTo(a * U, b * U); ctx.quadraticCurveTo(((a + c) / 2) * U - U * 0.05, ((b + d) / 2) * U - U * 0.07, c * U, d * U); ctx.lineWidth = w * U; ctx.stroke(); }
  ctx.strokeStyle = shade(hair, -0.5); ctx.lineWidth = L * 0.8; for (const [a, b, c, d] of [[-0.05, -1.3, -0.24, -0.78], [0.42, -1.26, 0.52, -0.84], [-0.5, -1.18, -0.66, -0.62]]) { ctx.beginPath(); ctx.moveTo(a * U + hs * 0.6, b * U); ctx.quadraticCurveTo(((a + c) / 2) * U + U * 0.08, ((b + d) / 2) * U, c * U + fx * 0.5, d * U); ctx.stroke(); }
  ctx.restore(); front(); ink();
  if (pelo === 'largo') for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * U * 0.86, -U * 0.75); ctx.bezierCurveTo(s * U * 1.35, -U * 0.4, s * U * 1.3, U * 0.7, s * U * 1.02, U * 1.35); ctx.bezierCurveTo(s * U * 0.92, U * 0.8, s * U * 1.0, U * 0.1, s * U * 0.86, -U * 0.75); ctx.closePath(); ctx.fillStyle = hair; ctx.fill(); ink(); }
  if (barba) { ctx.beginPath(); ctx.moveTo(-U * 0.98, U * 0.12); ctx.bezierCurveTo(-U * 0.92, U * 0.5, -U * 0.55 + fx, U * 0.42, fx, U * 0.46); ctx.bezierCurveTo(U * 0.55 + fx, U * 0.42, U * 0.92, U * 0.5, U * 0.98, U * 0.12); ctx.bezierCurveTo(U * 1.05, U * 0.95, U * 0.6, U * 1.7, fx, U * 1.82); ctx.bezierCurveTo(-U * 0.6, U * 1.7, -U * 1.05, U * 0.95, -U * 0.98, U * 0.12); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 0, 0, U * 1.8, [[0, barba], [1, shade(barba, -0.18)]]); ctx.fill(); ink(); ctx.beginPath(); ctx.ellipse(fx, U * 0.74, U * 0.2, U * (0.05 + 0.07 * Math.abs(Math.sin(t * 9))), 0, 0, TAU); ctx.fillStyle = '#5a1020'; ctx.fill(); ink(0.8); }
  // Gotas de susto que saltan de la cabeza.
  if (sweat > 0) for (let i = 0; i < 4; i++) { const v = (((t * 1.6 + i / 4) % 1) + 1) % 1, s = i % 2 ? 1 : -1, px = s * U * (1.2 + v * 0.7), py = -U * (0.7 + 0.5 * v - 1.1 * v * v) - (i > 1 ? U * 0.35 : 0), q = U * 0.15 * (1 - v * 0.5); ctx.save(); ctx.globalAlpha = sweat * (1 - v * v); ctx.translate(px, py); ctx.rotate(s * 0.9); ctx.beginPath(); ctx.moveTo(0, -q * 1.9); ctx.bezierCurveTo(q * 0.5, -q * 0.7, q * 1.5, q, 0, q); ctx.bezierCurveTo(-q * 1.5, q, -q * 0.5, -q * 0.7, 0, -q * 1.9); ctx.closePath(); ctx.fillStyle = '#d3f1fd'; ctx.fill(); ctx.strokeStyle = '#2f86b5'; ctx.lineWidth = L * 0.6; ctx.stroke(); ctx.restore(); }
  ctx.restore(); ctx.restore();
  const c = Math.cos(lean), n = Math.sin(lean), map = ([a, b]) => [x + a * c - (b - hop) * n, y + a * n + (b - hop) * c];
  return { L: map(hands.L), R: map(hands.R), head: map([0, hcY]) };
}
