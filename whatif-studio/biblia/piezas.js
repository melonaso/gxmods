// Biblia a Lápiz — piezas de los Shorts de datos curiosos (diciembre 2026): el arca de Noé (de perfil, por dentro y vista
// desde arriba), cancha de futbol, edificio, canastita de Moisés, estrella de Belén, regalos de los magos, pesebre,
// mosaico antiguo, lluvia y nubes de tormenta, y animales que faltaban (cabra, elefante, jirafa, paloma).
// Mismo estilo que lapiz.js: línea temblorosa, relleno negro que tapa lo de atrás y sombreado a lápiz.
import { BG, INK, GOLD, clamp, hz, lerp, ln, ring, xf, fillPoly, hatch, TINTA } from './lapiz.js';
import { andar, tubo } from './gente.js';

const TAU = Math.PI * 2;
const pts = (list, x, y, k) => list.map(([u, v]) => [x + u * k, y + v * k]);

// ---------- el arca ----------
// Arca de perfil, en vista de 3/4: caja larga de madera con la proporción real (300 × 50 × 30 codos: alto = largo / 10),
// techo bajo, la ventana corrida «a un codo» bajo el techo y la puerta al costado (Génesis 6:14–16).
// (x, footY) = centro de la base. L = largo en px. o.corte 0–1: se ve por dentro (tres pisos con cuartos y animales);
// o.puerta 0–1: la puerta baja como rampa hasta o.suelo (y del piso); o.prog 0–1 la dibuja.
// Devuelve { x0, x1, top, puerta: [x, y] (pie de la rampa) }.
export function arca(ctx, x, footY, L, t, seed, o = {}) {
  const prog = o.prog ?? 1;
  const pf = o.prof ?? 1;   // o.prof < 1 aplana la vista de 3/4 (para el arca enorme vista de cerca)
  const H = L * 0.1, dx = L * 0.045 * pf, dy = L * 0.055 * pf, roof = L * 0.028 * Math.min(1, pf + 0.2);
  const x0 = x - L / 2, x1 = x + L / 2, yT = footY - H;
  const dX = x0 + L * 0.66, dW = L * 0.075, dH = H * 0.6;
  const ret = { x0, x1, top: yT - dy - roof, puerta: [dX + dW / 2, footY] };
  if (prog <= 0) return ret;
  const P = (k) => clamp((prog - k) / 0.35);
  // costado derecho (sombreado) y techo (dos aguas bajas)
  const side = [[x1, footY], [x1, yT], [x1 + dx, yT - dy], [x1 + dx, footY - dy]];
  const roofF = [[x0 - L * 0.01, yT], [x1 + L * 0.01, yT], [x1 + dx / 2, yT - dy / 2 - roof], [x0 + dx / 2, yT - dy / 2 - roof]];
  const roofB = [[x0 + dx / 2, yT - dy / 2 - roof], [x1 + dx / 2, yT - dy / 2 - roof], [x1 + dx, yT - dy], [x0 + dx, yT - dy]];
  const front = [[x0, footY], [x1, footY], [x1, yT], [x0, yT]];
  fillPoly(ctx, side); fillPoly(ctx, roofB); fillPoly(ctx, front); fillPoly(ctx, roofF);
  ln(ctx, side, t, seed, { w: 5, close: true, prog: P(0.3) });
  hatch(ctx, side, t, seed + 1, { gap: 7, a: 0.55 * P(0.4), cross: true, w: 1.6 });
  ln(ctx, roofB, t, seed + 2, { w: 4, close: true, prog: P(0.4) });
  hatch(ctx, roofB, t, seed + 3, { gap: 9, a: 0.4 * P(0.5), ang: 0.3, w: 1.4 });
  const corte = clamp(o.corte ?? 0);
  // frente: tablones (se desvanecen con el corte) o el interior con tres pisos
  if (corte < 1) {
    ctx.save(); ctx.globalAlpha *= 1 - corte;
    for (let i = 1; i < 6; i++) {
      const y = lerp(yT + H * 0.18, footY, i / 6);
      ln(ctx, [[x0, y], [x1, y + (hz(seed + i) - 0.5) * 3]], t, seed + 10 + i, { w: 2.2, prog: P(0.2), alpha: 0.8 });
      for (let k = 0; k < 9; k++) {   // juntas de los tablones, alternadas
        const sx = x0 + L * ((k + (i % 2) * 0.5 + 0.3) / 9.3);
        if (sx < x1 - 8) ln(ctx, [[sx, y - H / 6 + 3], [sx, y - 2]], t, seed + 30 + i * 9 + k, { w: 1.6, alpha: 0.55 * P(0.5) });
      }
    }
    hatch(ctx, [[x0, footY - H * 0.32], [x1, footY - H * 0.32], [x1, footY], [x0, footY]], t, seed + 20, { gap: 7, a: 0.4 * P(0.5), w: 1.5 });   // brea abajo
    ctx.restore();
  }
  if (corte > 0) {
    ctx.save(); ctx.globalAlpha *= corte;
    fillPoly(ctx, [[x0 + 6, footY - 6], [x1 - 6, footY - 6], [x1 - 6, yT + H * 0.16], [x0 + 6, yT + H * 0.16]], BG, 1);
    const fl = [yT + H * 0.16, yT + H * 0.45, yT + H * 0.73, footY - 6];
    for (let f = 1; f < 3; f++) ln(ctx, [[x0 + 4, fl[f]], [x1 - 4, fl[f]]], t, seed + 60 + f, { w: 4 });
    for (let f = 0; f < 3; f++) {
      const n = 11;
      for (let k = 1; k < n; k++) {
        const cx = x0 + L * k / n;
        ln(ctx, [[cx, fl[f] + 4], [cx, fl[f + 1] - 2]], t, seed + 70 + f * 20 + k, { w: 2, alpha: 0.8 });
        if (hz(seed + f * 31 + k) < 0.55) {   // cabecitas de animales en los cuartos
          const ax = cx - L / n / 2, ay = fl[f + 1] - (fl[f + 1] - fl[f]) * 0.38, ar = (fl[f + 1] - fl[f]) * 0.2;
          const hd = ring(ax, ay, ar, ar * 0.85, 0, TAU, 10); fillPoly(ctx, hd); ln(ctx, hd, t, seed + 120 + f * 20 + k, { w: 2 });
          for (const sg of [-1, 1]) ln(ctx, [[ax + sg * ar * 0.6, ay - ar * 0.6], [ax + sg * ar * 0.9, ay - ar * 1.3]], t, seed + 140 + f * 20 + k + sg, { w: 2 });
          ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ax - ar * 0.3, ay - ar * 0.1, 2.2, 0, TAU); ctx.arc(ax + ar * 0.3, ay - ar * 0.1, 2.2, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  // ventana corrida bajo el techo (a un codo): franja oscura con barrotes
  const wy0 = yT + H * 0.03, wy1 = yT + H * 0.15;
  fillPoly(ctx, [[x0 + 8, wy0], [x1 - 8, wy0], [x1 - 8, wy1], [x0 + 8, wy1]], BG, 1);
  ln(ctx, [[x0 + 8, wy1], [x1 - 8, wy1]], t, seed + 4, { w: 3, prog: P(0.3) });
  for (let k = 0; k < 24; k++) { const bx = lerp(x0 + 14, x1 - 14, k / 23); ln(ctx, [[bx, wy0 + 2], [bx, wy1 - 2]], t, seed + 200 + k, { w: 2.2, alpha: 0.85 * P(0.5) }); }
  ln(ctx, front, t, seed + 5, { w: 6, close: true, prog: P(0), sk: 0.5 });
  ln(ctx, roofF, t, seed + 6, { w: 5, close: true, prog: P(0.2), sk: 0.4 });
  hatch(ctx, roofF, t, seed + 7, { gap: 10, a: 0.35 * P(0.4), ang: -0.25, w: 1.4 });
  // puerta (o rampa si está abierta)
  const pa = clamp(o.puerta ?? 0);
  const door = [[dX, footY - 3], [dX + dW, footY - 3], [dX + dW, footY - dH], [dX, footY - dH]];
  if (pa <= 0) {
    fillPoly(ctx, door); ln(ctx, door, t, seed + 8, { w: 4, close: true, prog: P(0.5) });
    for (let k = 1; k < 4; k++) ln(ctx, [[dX + dW * k / 4, footY - dH + 4], [dX + dW * k / 4, footY - 6]], t, seed + 230 + k, { w: 1.6, alpha: 0.7 * P(0.6) });
  } else {
    fillPoly(ctx, door, BG, 1); ln(ctx, door, t, seed + 8, { w: 4, close: true });
    hatch(ctx, door, t, seed + 9, { gap: 6, a: 0.7, cross: true, w: 1.4 });   // adentro, oscuro
    const g = o.suelo ?? footY + H * 0.5, len = Math.hypot(dH, g - footY + dH * 0.2);
    const ang = lerp(0, Math.atan2(len, g - footY) - 0.02, pa);
    const tip = [dX + dW / 2 + Math.sin(ang) * dH * 1.5, footY - Math.cos(ang) * dH + (g - footY) * pa];
    const ramp = [[dX - 6, footY], [dX + dW + 6, footY], [tip[0] + dW * 0.6, tip[1]], [tip[0] - dW * 0.6, tip[1]]];
    fillPoly(ctx, ramp); ln(ctx, ramp, t, seed + 240, { w: 4, close: true });
    for (let k = 1; k < 5; k++) { const u = k / 5; ln(ctx, [[lerp(dX - 6, tip[0] - dW * 0.6, u), lerp(footY, tip[1], u)], [lerp(dX + dW + 6, tip[0] + dW * 0.6, u), lerp(footY, tip[1], u)]], t, seed + 241 + k, { w: 2, alpha: 0.75 }); }
    ret.puerta = tip;
  }
  return ret;
}

// Arca «de caricatura» (como en los libros para niños): casco curvo de barco con una casita y jirafas asomadas.
export function arcaCuento(ctx, x, y, s, t, seed, prog = 1) {
  if (prog <= 0) return;
  const hull = [[x - 320 * s, y - 40 * s], [x - 250 * s, y + 70 * s], [x - 120 * s, y + 120 * s], [x + 120 * s, y + 120 * s], [x + 250 * s, y + 70 * s], [x + 330 * s, y - 50 * s], [x + 200 * s, y - 20 * s], [x - 200 * s, y - 20 * s]];
  const house = [[x - 160 * s, y - 20 * s], [x - 160 * s, y - 150 * s], [x + 160 * s, y - 150 * s], [x + 160 * s, y - 20 * s]];
  const roof = [[x - 190 * s, y - 150 * s], [x, y - 240 * s], [x + 190 * s, y - 150 * s]];
  if (prog > 0.4) for (let k = 0; k < 2; k++) jirafa(ctx, x + (-45 + k * 90) * s, y + 20 * s, 0.55 * s, t, seed + 40 + k, { dir: k ? -1 : 1 });   // asoman por el techo
  fillPoly(ctx, roof); ln(ctx, roof, t, seed, { w: 6, close: true, prog }); hatch(ctx, roof, t, seed + 1, { gap: 8, a: 0.4 * prog, w: 1.5 });
  fillPoly(ctx, house); ln(ctx, house, t, seed + 2, { w: 6, close: true, prog });
  for (let k = 0; k < 3; k++) ln(ctx, ring(x + (-90 + k * 90) * s, y - 85 * s, 26 * s, 26 * s, 0, TAU, 10), t, seed + 3 + k, { w: 4, prog });
  fillPoly(ctx, hull); ln(ctx, hull, t, seed + 6, { w: 7, close: true, prog, sk: 0.5 }); hatch(ctx, hull, t, seed + 7, { gap: 9, a: 0.4 * prog, w: 1.5 });
  for (let k = 1; k < 3; k++) ln(ctx, [[x - (300 - k * 20) * s, y + k * 32 * s], [x + (310 - k * 20) * s, y + k * 30 * s]], t, seed + 8 + k, { w: 2.4, alpha: 0.7 * prog });
}
// Arca vista desde arriba (planta): rectángulo de tablones con la cumbrera del techo. (cx, cy) = centro.
export function arcaPlanta(ctx, cx, cy, L, W, t, seed, prog = 1) {
  if (prog <= 0) return;
  const r = [[cx - L / 2, cy - W / 2], [cx + L / 2, cy - W / 2], [cx + L / 2, cy + W / 2], [cx - L / 2, cy + W / 2]];
  fillPoly(ctx, r, BG, 0.92);
  for (let i = 1; i < 7; i++) ln(ctx, [[cx - L / 2, cy - W / 2 + W * i / 7], [cx + L / 2, cy - W / 2 + W * i / 7]], t, seed + i, { w: 1.6, alpha: 0.6, prog });
  hatch(ctx, [r[0], r[1], [cx + L / 2, cy], [cx - L / 2, cy]], t, seed + 9, { gap: 9, a: 0.35 * prog, ang: 0.2, w: 1.3 });
  ln(ctx, [[cx - L / 2, cy], [cx + L / 2, cy]], t, seed + 10, { w: 3, prog });
  ln(ctx, r, t, seed + 11, { w: 5, close: true, prog, sk: 0.5 });
}

// ---------- comparaciones de hoy ----------
// Cancha de futbol vista desde arriba (105 × 68 m reglamentarios). (cx, cy) = centro; L = largo, W = ancho, en px.
export function cancha(ctx, cx, cy, L, W, t, seed, prog = 1) {
  if (prog <= 0) return;
  const x0 = cx - L / 2, y0 = cy - W / 2, x1 = cx + L / 2, y1 = cy + W / 2, kx = L / 105, ky = W / 68;
  for (let i = 0; i < 10; i += 2) {   // franjas del pasto cortado
    const a = x0 + L * i / 10, b = x0 + L * (i + 1) / 10;
    hatch(ctx, [[a, y0], [b, y0], [b, y1], [a, y1]], t, seed + i, { gap: 8, a: 0.22 * prog, ang: 1.2, w: 1.3 });
  }
  const w = 3.2, o = { w, prog };
  ln(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], t, seed + 20, { ...o, close: true, w: 4 });
  ln(ctx, [[cx, y0], [cx, y1]], t, seed + 21, o);
  ln(ctx, ring(cx, cy, 9.15 * kx, 9.15 * ky, 0, TAU, 22), t, seed + 22, { ...o, close: true });
  for (const sg of [-1, 1]) {
    const gx = sg < 0 ? x0 : x1;
    ln(ctx, [[gx, cy - 20.15 * ky], [gx - sg * 16.5 * kx, cy - 20.15 * ky], [gx - sg * 16.5 * kx, cy + 20.15 * ky], [gx, cy + 20.15 * ky]], t, seed + 23 + sg, o);
    ln(ctx, [[gx, cy - 9.15 * ky], [gx - sg * 5.5 * kx, cy - 9.15 * ky], [gx - sg * 5.5 * kx, cy + 9.15 * ky], [gx, cy + 9.15 * ky]], t, seed + 26 + sg, o);
    ln(ctx, [[gx, cy - 3.66 * ky], [gx + sg * 2.4 * kx, cy - 3.66 * ky], [gx + sg * 2.4 * kx, cy + 3.66 * ky], [gx, cy + 3.66 * ky]], t, seed + 29 + sg, { ...o, w: 4 });
  }
}

// Edificio de departamentos de «pisos» pisos, con ventanas, puerta y tinaco en la azotea. (x, footY) = pie al centro.
export function edificio(ctx, x, footY, w, h, pisos, t, seed, prog = 1) {
  if (prog <= 0) return;
  const x0 = x - w / 2, x1 = x + w / 2, yT = footY - h, d = w * 0.18;
  const side = [[x1, footY], [x1, yT], [x1 + d, yT - d * 0.5], [x1 + d, footY - d * 0.5]];
  const top = [[x0, yT], [x1, yT], [x1 + d, yT - d * 0.5], [x0 + d, yT - d * 0.5]];
  const fr = [[x0, footY], [x1, footY], [x1, yT], [x0, yT]];
  fillPoly(ctx, side); fillPoly(ctx, top); fillPoly(ctx, fr);
  hatch(ctx, side, t, seed, { gap: 7, a: 0.5 * prog, cross: true, w: 1.5 });
  ln(ctx, side, t, seed + 1, { w: 4, close: true, prog }); ln(ctx, top, t, seed + 2, { w: 4, close: true, prog });
  ln(ctx, fr, t, seed + 3, { w: 5, close: true, prog, sk: 0.4 });
  const fh = h / pisos;
  for (let p = 0; p < pisos; p++) {
    const fy = footY - fh * (p + 1);
    if (p > 0) ln(ctx, [[x0, fy + fh], [x1, fy + fh]], t, seed + 10 + p, { w: 2, alpha: 0.6, prog });
    for (let k = 0; k < 3; k++) {
      if (p === 0 && k === 1) continue;
      const wx = x0 + w * (0.12 + k * 0.29), ww = w * 0.2, wy = fy + fh * 0.25, wh = fh * 0.45;
      const win = [[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]];
      ln(ctx, win, t, seed + 20 + p * 3 + k, { w: 2.6, close: true, prog: clamp(prog * 1.4 - 0.4) });
      ln(ctx, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], t, seed + 60 + p * 3 + k, { w: 1.6, alpha: 0.7, prog: clamp(prog * 1.4 - 0.4) });
    }
  }
  const door = [[x - w * 0.09, footY], [x - w * 0.09, footY - fh * 0.7], [x + w * 0.09, footY - fh * 0.7], [x + w * 0.09, footY]];
  ln(ctx, door, t, seed + 90, { w: 3, prog });
  // tinaco
  const tx = x1 - w * 0.2, ty = yT - d * 0.25;
  const tank = [[tx - w * 0.09, ty], [tx - w * 0.1, ty - w * 0.2], [tx + w * 0.1, ty - w * 0.2], [tx + w * 0.09, ty]];
  fillPoly(ctx, tank); ln(ctx, tank, t, seed + 91, { w: 3, close: true, prog }); ln(ctx, ring(tx, ty - w * 0.2, w * 0.1, w * 0.03, 0, TAU, 10), t, seed + 92, { w: 2.5, prog });
}

// ---------- Moisés ----------
// Canastita de juncos con el bebé, entre carrizos, flotando. (x, y) = centro de la canasta en la línea del agua; w = ancho.
export function canasta(ctx, x, y, w, t, seed, { prog = 1, bebe = true } = {}) {
  if (prog <= 0) return;
  const h = w * 0.32, bob = Math.sin(t * 1.6 + seed) * w * 0.012, yy = y + bob;
  for (let i = 0; i < 9; i++) {   // carrizos de atrás
    const rx = x - w * 0.9 + i * w * 0.22 + (hz(seed + i) - 0.5) * 20, rh = w * (0.3 + hz(seed + i * 3) * 0.22), sw = Math.sin(t * 1.3 + i) * 6;
    ln(ctx, [[rx, y + 20], [rx + sw * 0.5, y - rh * 0.5], [rx + sw, y - rh]], t, seed + 10 + i, { w: 2.6, alpha: 0.75 * prog });
    if (i % 2 === 0) fillPoly(ctx, ring(rx + sw, y - rh - 12, 6, 18, 0, TAU, 10), TINTA.c, 0.75 * prog);
  }
  const basket = [...ring(x, yy - h * 0.15, w / 2, h * 0.85, 0.05, Math.PI - 0.05, 18)].concat([[x - w / 2, yy - h * 0.25], [x + w / 2, yy - h * 0.25]].reverse());
  fillPoly(ctx, basket); hatch(ctx, basket, t, seed + 1, { gap: 7, a: 0.6 * prog, cross: true, w: 1.5 });
  ln(ctx, basket, t, seed + 2, { w: 5, close: true, prog, sk: 0.4 });
  ln(ctx, ring(x, yy - h * 0.25, w / 2, h * 0.22, Math.PI, TAU, 16), t, seed + 3, { w: 4, prog });
  if (bebe && prog > 0.5) {
    const bx = x - w * 0.12, by = yy - h * 0.45, br = w * 0.1;
    const blanket = [[x - w * 0.35, yy - h * 0.3], [x - w * 0.1, yy - h * 0.62], [x + w * 0.38, yy - h * 0.48], [x + w * 0.42, yy - h * 0.28]];
    fillPoly(ctx, blanket); ln(ctx, blanket, t, seed + 4, { w: 3.5 }); hatch(ctx, blanket, t, seed + 5, { gap: 6, a: 0.45, w: 1.3 });
    const head = ring(bx, by, br, br * 0.92, 0, TAU, 14); fillPoly(ctx, head); ln(ctx, head, t, seed + 6, { w: 3.5 });
    const sl = Math.sin(t * 0.9) > 0.3;   // abre y cierra los ojos (duerme)
    for (const sg of [-1, 1]) {
      if (sl) ln(ctx, ring(bx + sg * br * 0.35, by - br * 0.05, br * 0.16, br * 0.1, 0.2, Math.PI - 0.2, 5), t, seed + 7 + sg, { w: 2.2 });
      else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(bx + sg * br * 0.35, by - br * 0.05, 3, 0, TAU); ctx.fill(); }
    }
    ln(ctx, ring(bx, by + br * 0.35, br * 0.2, br * 0.1, 0.3, Math.PI - 0.3, 5), t, seed + 9, { w: 2 });
  }
  // agua delante
  for (let k = 0; k < 3; k++) {
    const wy = y + 8 + k * 18, a = (1 - k * 0.25) * prog, wv = [];
    for (let i = 0; i <= 16; i++) { const px = x - w * 0.95 + i * w * 1.9 / 16; wv.push([px, wy + Math.sin(px / 40 + t * 2 + k) * 5]); }
    ln(ctx, wv, t, seed + 40 + k, { w: 3 - k * 0.6, alpha: a });
  }
}

// ---------- los magos ----------
// Corona dorada suelta (para las que caen o bajan sobre una cabeza). (x, y) = centro de la base; w = ancho.
export function corona(ctx, x, y, w, t, seed, { rot = 0, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
  const c = [[-w / 2, 0], [-w / 2, -w * 0.62], [-w / 4, -w * 0.3], [0, -w * 0.78], [w / 4, -w * 0.3], [w / 2, -w * 0.62], [w / 2, 0]];
  fillPoly(ctx, c, GOLD, 0.92); ln(ctx, c, t, seed, { w: Math.max(3, w * 0.05), close: true, col: GOLD });
  for (const px of [-w / 2, 0, w / 2]) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(px, px ? -w * 0.66 : -w * 0.82, w * 0.07, 0, TAU); ctx.fill(); }
  ln(ctx, [[-w / 2, -w * 0.12], [w / 2, -w * 0.12]], t, seed + 1, { w: Math.max(2, w * 0.03), col: BG, alpha: 0.6 });
  ctx.restore();
}
// Sombrero de brujo (cono con estrellitas y ala), para tacharlo.
export function sombreroBrujo(ctx, x, y, s, t, seed, prog = 1) {
  if (prog <= 0) return;
  const cone = [[x - 120 * s, y], [x - 20 * s, y - 330 * s], [x + 40 * s, y - 360 * s], [x + 30 * s, y - 300 * s], [x + 120 * s, y]];
  const brim = ring(x, y, 230 * s, 46 * s, 0, TAU, 22);
  fillPoly(ctx, brim); ln(ctx, brim, t, seed, { w: 5, close: true, prog }); hatch(ctx, brim, t, seed + 1, { gap: 7, a: 0.5 * prog, w: 1.4 });
  fillPoly(ctx, cone); ln(ctx, cone, t, seed + 2, { w: 5, close: true, prog, sk: 0.4 });
  for (let i = 0; i < 4; i++) {
    const sx = x + (-50 + (i % 2) * 70) * s, sy = y - (60 + i * 60) * s, r = 16 * s, p = [];
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]); }
    fillPoly(ctx, p, INK, 0.9 * prog);
  }
  ln(ctx, [[x - 112 * s, y - 34 * s], [x + 112 * s, y - 34 * s]], t, seed + 3, { w: 8, prog });
}
// Estrella de Belén: ocho puntas (las de arriba y abajo largas), resplandor y, con cola > 0, un rayo largo hacia abajo.
export function estrella(ctx, x, y, r, t, seed, { prog = 1, cola = 0, col = INK } = {}) {
  if (prog <= 0) return;
  const tw = 1 + 0.07 * Math.sin(t * 5 + seed) + 0.04 * Math.sin(t * 11.3 + seed);
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 3.2);
  g.addColorStop(0, `rgba(243,240,232,${0.32 * prog})`); g.addColorStop(1, 'rgba(243,240,232,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  if (cola > 0) {
    ctx.save(); ctx.globalAlpha *= cola * prog;
    for (let i = -3; i <= 3; i++) ln(ctx, [[x + i * r * 0.08, y + r * 0.6], [x + i * r * 0.55, y + r * 9]], t, seed + 20 + i, { w: i ? 2.2 : 4, alpha: 0.7 - Math.abs(i) * 0.15, dash: [24, 18], col });
    ctx.restore();
  }
  const p = [];
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + i * TAU / 16, big = i % 4 === 0, long = i === 0 || i === 8;
    const rr = i % 2 ? r * 0.28 : (long ? r * 1.35 : big ? r : r * 0.6);
    p.push([x + Math.cos(a) * rr * tw, y + Math.sin(a) * rr * tw]);
  }
  fillPoly(ctx, p, col, 0.95 * prog); ln(ctx, p, t, seed, { w: 3, close: true, col, prog });
}

// Cofre con monedas de oro (abierto). (x, footY) = pie al centro; s = ancho.
export function cofre(ctx, x, footY, s, t, seed, { prog = 1 } = {}) {
  if (prog <= 0) return;
  const h = s * 0.5, x0 = x - s / 2, x1 = x + s / 2, yT = footY - h;
  const lid = [[x0, yT], [x0 + s * 0.04, yT - s * 0.45], [x1 + s * 0.04, yT - s * 0.45], [x1, yT]];
  fillPoly(ctx, lid); ln(ctx, lid, t, seed, { w: 4, close: true, prog }); hatch(ctx, lid, t, seed + 1, { gap: 7, a: 0.5 * prog, w: 1.4 });
  const g = ctx.createRadialGradient(x, yT, 4, x, yT, s * 0.7);
  g.addColorStop(0, `rgba(245,197,24,${0.35 * prog})`); g.addColorStop(1, 'rgba(245,197,24,0)');
  ctx.fillStyle = g; ctx.fillRect(x - s * 0.8, yT - s * 0.8, s * 1.6, s * 1.6);
  for (let i = 0; i < 9; i++) {   // monedas que asoman
    const cx = x0 + s * (0.12 + (i % 5) * 0.19), cy = yT - s * 0.04 - (i > 4 ? s * 0.08 : 0), cr = s * 0.08;
    const c = ring(cx, cy, cr, cr * 0.55, 0, TAU, 10); fillPoly(ctx, c, GOLD, 0.95 * prog); ln(ctx, c, t, seed + 10 + i, { w: 2, col: GOLD, prog });
  }
  const box = [[x0, footY], [x1, footY], [x1, yT], [x0, yT]];
  fillPoly(ctx, box); ln(ctx, box, t, seed + 2, { w: 4.5, close: true, prog, sk: 0.4 });
  ln(ctx, [[x0, yT + h * 0.3], [x1, yT + h * 0.3]], t, seed + 3, { w: 2.5, col: GOLD, prog });
  fillPoly(ctx, ring(x, yT + h * 0.45, s * 0.05, s * 0.06, 0, TAU, 8), GOLD, prog);
  hatch(ctx, [[x0, yT + h * 0.55], [x1, yT + h * 0.55], [x1, footY], [x0, footY]], t, seed + 4, { gap: 7, a: 0.4 * prog, w: 1.4 });
}

// Incensario (cuenco sobre un pie) con humo que sube en espiral.
export function incienso(ctx, x, footY, s, t, seed, { prog = 1 } = {}) {
  if (prog <= 0) return;
  const bowl = [...ring(x, footY - s * 0.55, s * 0.45, s * 0.28, 0, Math.PI, 14)].concat([[x - s * 0.45, footY - s * 0.55]]);
  const foot = [[x - s * 0.12, footY - s * 0.3], [x - s * 0.3, footY], [x + s * 0.3, footY], [x + s * 0.12, footY - s * 0.3]];
  fillPoly(ctx, foot); ln(ctx, foot, t, seed, { w: 4, close: true, prog }); hatch(ctx, foot, t, seed + 1, { gap: 6, a: 0.5 * prog, w: 1.3 });
  fillPoly(ctx, bowl); ln(ctx, bowl, t, seed + 2, { w: 4.5, close: true, prog, sk: 0.4 });
  ln(ctx, [[x - s * 0.45, footY - s * 0.55], [x + s * 0.45, footY - s * 0.55]], t, seed + 3, { w: 3, prog });
  for (let k = 0; k < 3; k++) {   // humo
    const sm = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, yy = footY - s * 0.6 - u * s * 1.6, ph = t * 2 + k * 2.1 + u * 5;
      sm.push([x + (k - 1) * s * 0.12 + Math.sin(ph) * s * 0.18 * (0.4 + u), yy]);
    }
    ln(ctx, sm, t, seed + 10 + k, { w: 3 - k * 0.5, alpha: 0.65 * prog, prog: clamp(prog * 1.5 - 0.5) });
  }
}

// Frasco de alabastro para la mirra (perfume): cuello largo, tapón y vetas.
export function mirra(ctx, x, footY, s, t, seed, { prog = 1 } = {}) {
  if (prog <= 0) return;
  const jar = pts([[-0.18, 0], [-0.3, -0.25], [-0.32, -0.6], [-0.2, -0.85], [-0.1, -0.95], [-0.1, -1.15], [-0.16, -1.2], [0.16, -1.2], [0.1, -1.15], [0.1, -0.95], [0.2, -0.85], [0.32, -0.6], [0.3, -0.25], [0.18, 0]], x, footY, s);
  fillPoly(ctx, jar); ln(ctx, jar, t, seed, { w: 4.5, close: true, prog, sk: 0.4 });
  hatch(ctx, pts([[0.05, -0.1], [0.25, -0.3], [0.27, -0.6], [0.15, -0.85], [0.05, -0.85]], x, footY, s), t, seed + 1, { gap: 6, a: 0.55 * prog, w: 1.3 });
  for (let i = 0; i < 3; i++) ln(ctx, pts([[-0.22 + i * 0.12, -0.2], [-0.15 + i * 0.12, -0.45], [-0.2 + i * 0.12, -0.7]], x, footY, s), t, seed + 5 + i, { w: 1.6, alpha: 0.6 * prog });
  const cork = pts([[-0.12, -1.2], [-0.1, -1.36], [0.1, -1.36], [0.12, -1.2]], x, footY, s);
  fillPoly(ctx, cork); ln(ctx, cork, t, seed + 9, { w: 3.5, close: true, prog }); hatch(ctx, cork, t, seed + 10, { gap: 4, a: 0.6 * prog, cross: true, w: 1.1 });
}

// Pesebre: comedero de madera sobre patas en X, con paja.
export function pesebre(ctx, x, footY, w, t, seed, { prog = 1 } = {}) {
  if (prog <= 0) return;
  const h = w * 0.55, top = footY - h, tr = [[x - w / 2, top], [x + w / 2, top], [x + w * 0.36, top + h * 0.42], [x - w * 0.36, top + h * 0.42]];
  for (const sg of [-1, 1]) {
    ln(ctx, [[x + sg * w * 0.42, footY], [x + sg * w * 0.2, top + h * 0.2]], t, seed + sg, { w: 6, prog });
    ln(ctx, [[x + sg * w * 0.2, footY], [x + sg * w * 0.44, top + h * 0.2]], t, seed + 3 + sg, { w: 6, prog });
  }
  for (let i = 0; i < 16; i++) {   // paja
    const px = x - w * 0.42 + i * w * 0.056, ang = (hz(seed + i) - 0.5) * 1.2;
    ln(ctx, [[px, top + 4], [px + Math.sin(ang) * w * 0.12, top - w * 0.08 - hz(seed + i * 5) * w * 0.05]], t, seed + 10 + i, { w: 2, alpha: 0.85 * prog });
  }
  fillPoly(ctx, tr); ln(ctx, tr, t, seed + 6, { w: 5, close: true, prog, sk: 0.4 });
  for (let k = 1; k < 3; k++) ln(ctx, [[x - w * (0.5 - k * 0.047), top + h * 0.14 * k], [x + w * (0.5 - k * 0.047), top + h * 0.14 * k]], t, seed + 7 + k, { w: 1.8, alpha: 0.7 * prog });
}

// Mosaico antiguo: marco con teselas (cuadritos) de fondo; fn() dibuja la escena dentro (con recorte).
export function mosaico(ctx, x, y, w, h, t, seed, fn, { prog = 1, tes = 16 } = {}) {
  if (prog <= 0) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h * clamp(prog * 1.2)); ctx.clip();
  ctx.fillStyle = BG; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(243,240,232,0.16)'; ctx.lineWidth = 1.4; ctx.beginPath();
  for (let j = 0; j * tes < h; j++) for (let i = 0; i * tes < w; i++) {
    const jx = (hz(seed + i * 7.1 + j * 3.3) - 0.5) * 3, jy = (hz(seed + i * 2.3 + j * 9.7) - 0.5) * 3;
    ctx.rect(x + i * tes + jx + 1.5, y + j * tes + jy + 1.5, tes - 3, tes - 3);
  }
  ctx.stroke();
  fn?.();
  ctx.restore();
  const fr = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  ln(ctx, fr, t, seed + 1, { w: 7, close: true, prog, sk: 0.5 });
  ln(ctx, [[x - 14, y - 14], [x + w + 14, y - 14], [x + w + 14, y + h + 14], [x - 14, y + h + 14]], t, seed + 2, { w: 3, close: true, prog, alpha: 0.7 });
}

// ---------- tiempo ----------
// Lluvia en todo el cuadro (vertical 1080 × 1920 lógico). a = intensidad 0–1.
export function lluvia(ctx, t, seed, a = 1, { W = 1080, H = 1920, n = 140, v = 1500 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a * 0.75; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (hz(seed + i) * (W + 300) + t * v * 0.35) % (W + 300) - 150, y = (hz(seed + i * 3) * (H + 200) + t * v) % (H + 200) - 100;
    ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 54);
  }
  ctx.stroke(); ctx.restore();
}
// Nube de tormenta rayada. (x, y) = centro; s = escala (ancho ≈ 520·s).
export function nubeTormenta(ctx, x, y, s, t, seed, a = 1) {
  if (a <= 0) return;
  const dx = Math.sin(t * 0.25 + seed) * 18 * s;
  const p = [...ring(x - 150 * s + dx, y + 20 * s, 110 * s, 70 * s, Math.PI * 0.55, Math.PI * 1.55, 10), ...ring(x + dx, y - 25 * s, 150 * s, 100 * s, Math.PI, TAU, 14),
    ...ring(x + 170 * s + dx, y + 20 * s, 115 * s, 72 * s, Math.PI * 1.45, Math.PI * 2.45, 10)];
  ctx.save(); ctx.globalAlpha *= a;
  fillPoly(ctx, p); hatch(ctx, p, t, seed + 1, { gap: 10, a: 0.5, w: 2, cross: true }); ln(ctx, p, t, seed, { w: 6, close: true, sk: 0.4 });
  ctx.restore();
}

// ---------- animales que faltaban ----------
// Cabra: cuerpo flaco, cuernos curvos hacia atrás, barbita y colita parada. s = escala (largo ≈ 260·s).
export function cabra(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI;
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir * s, s);
  const lw = 4 / Math.max(0.5, s);
  andar(ctx, [-70, 60, -52, 78], -105, 105, t, seed, ph, paso, 9, lw);
  const tail = tubo([[-100, -150], [-118, -178 + Math.sin(t * 4 + seed) * 5]], 12, 5); fillPoly(ctx, tail); ln(ctx, tail, t, seed + 1, { w: lw * 0.8, close: true });
  const body = ring(0, -140, 108, 46, 0, TAU, 28);
  fillPoly(ctx, body); ln(ctx, body, t, seed + 2, { w: lw * 1.2, close: true, sk: 0.45 });
  hatch(ctx, ring(0, -128, 96, 34, 0.15, Math.PI - 0.15, 12), t, seed + 3, { gap: 7, a: 0.45, w: 1.5 });
  const neck = tubo([[78, -158], [112, -205], [128, -228]], 46, 34); fillPoly(ctx, neck); ln(ctx, neck, t, seed + 4, { w: lw * 1.2, close: true });
  for (const [hx, k] of [[118, 0], [132, 1]]) ln(ctx, [[hx, -250], [hx - 30, -292 + k * 6], [hx - 62, -282 + k * 8]], t, seed + 5 + k, { w: lw * 2 - k, alpha: k ? 0.75 : 1 });   // cuernos
  const head = xf(ring(0, 0, 44, 22, 0, TAU, 18).map(([px, py]) => [px, py * (px > 12 ? 0.8 : 1)]), 150, -232, 0.55, 1);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 7, { w: lw * 1.2, close: true, sk: 0.4 });
  const ear = xf(ring(-14, 0, 22, 8, 0, TAU, 10), 120, -238, 0.4, 1); fillPoly(ctx, ear); ln(ctx, ear, t, seed + 8, { w: lw * 0.9, close: true });
  const beard = [[160, -205], [170, -170 + Math.sin(t * 3) * 3], [178, -205]]; fillPoly(ctx, beard); ln(ctx, beard, t, seed + 9, { w: lw * 0.9, close: true });
  hatch(ctx, beard, t, seed + 10, { gap: 4, a: 0.6, ang: 1.4, w: 1.2 });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(146, -244, 4.5, 0, TAU); ctx.fill();
  ln(ctx, [[140, -250], [154, -251]], t, seed + 11, { w: lw * 0.8 });
  ctx.restore();
}

// Elefante: cuerpo grande, orejota, trompa que se mece y colmillo. s = escala (alto ≈ 330·s).
export function elefante(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI, bob = paso ? Math.abs(Math.cos(ph)) * 3 : 0;
  ctx.save(); ctx.translate(x, footY - bob * s); ctx.scale(dir * s, s);
  const lw = 4.5 / Math.max(0.5, s);
  andar(ctx, [-95, 70, -70, 95], -120, 120 + bob, t, seed, ph, paso, 26, lw);
  const tail = tubo([[-150, -200], [-168, -160 + Math.sin(t * 2.5 + seed) * 6], [-165, -120]], 8, 4); fillPoly(ctx, tail); ln(ctx, tail, t, seed + 1, { w: lw * 0.8, close: true });
  const body = ring(0, -200, 160, 100, 0, TAU, 32).map(([px, py]) => [px, py + (py > -200 ? Math.pow(Math.abs(px) / 160, 4) * -18 : 0)]);
  fillPoly(ctx, body); ln(ctx, body, t, seed + 2, { w: lw * 1.3, close: true, sk: 0.5 });
  hatch(ctx, ring(0, -175, 145, 70, 0.15, Math.PI - 0.15, 14), t, seed + 3, { gap: 9, a: 0.45, w: 1.6 });
  for (let i = 0; i < 4; i++) ln(ctx, [[-60 + i * 40, -110 + (i % 2) * 6], [-50 + i * 40, -122]], t, seed + 30 + i, { w: 2, alpha: 0.55 });   // arrugas
  const head = ring(150, -250, 72, 70, 0, TAU, 22); fillPoly(ctx, head); ln(ctx, head, t, seed + 4, { w: lw * 1.3, close: true, sk: 0.4 });
  const sw = Math.sin(t * 1.8 + seed) * 18;
  const trunk = tubo([[195, -220], [225, -170], [232, -110], [222 + sw * 0.5, -70], [240 + sw, -50]], 52, 22);
  fillPoly(ctx, trunk); ln(ctx, trunk, t, seed + 5, { w: lw * 1.2, close: true });
  for (let i = 0; i < 6; i++) { const u = (i + 1) / 7; ln(ctx, [[lerp(205, 228, u) - 12, lerp(-200, -80, u)], [lerp(205, 228, u) + 12, lerp(-200, -80, u)]], t, seed + 40 + i, { w: 1.6, alpha: 0.6 }); }
  const tusk = [[180, -205], [222, -175], [236, -190], [196, -214]]; fillPoly(ctx, tusk, TINTA.c, 0.9); ln(ctx, tusk, t, seed + 6, { w: lw * 0.8, close: true });
  const flap = Math.sin(t * 2.2 + seed) * 0.08;
  const ear = xf(ring(0, 0, 62, 80, 0, TAU, 20).map(([px, py]) => [px - (px > 0 ? px * 0.3 : 0), py]), 110, -245, flap, 1);
  fillPoly(ctx, ear); ln(ctx, ear, t, seed + 7, { w: lw * 1.2, close: true, sk: 0.4 }); hatch(ctx, ear, t, seed + 8, { gap: 8, a: 0.45, ang: 1.1, w: 1.4 });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(178, -268, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = BG; ctx.beginPath(); ctx.arc(180, -270, 2, 0, TAU); ctx.fill();
  ctx.restore();
}

// Jirafa: patas y cuello larguísimos, manchas y cuernitos. s = escala (alto ≈ 560·s).
export function jirafa(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI;
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir * s, s);
  const lw = 4 / Math.max(0.5, s);
  andar(ctx, [-75, 60, -55, 80], -230, 230, t, seed, ph, paso, 10, lw);
  const tail = tubo([[-105, -285], [-122, -245 + Math.sin(t * 3 + seed) * 6], [-118, -205]], 7, 4); fillPoly(ctx, tail); ln(ctx, tail, t, seed + 1, { w: lw * 0.8, close: true });
  const body = ring(0, -275, 112, 52, 0, TAU, 26).map(([px, py]) => [px, py - (px > 0 ? px * 0.18 : 0)]);
  fillPoly(ctx, body); ln(ctx, body, t, seed + 2, { w: lw * 1.2, close: true, sk: 0.45 });
  const sway = Math.sin(t * 1.1 + seed) * 8;
  const neckC = [[80, -305], [108, -380], [130, -460], [150 + sway, -530]];
  const neck = tubo(neckC, 54, 30); fillPoly(ctx, neck); ln(ctx, neck, t, seed + 3, { w: lw * 1.2, close: true });
  for (let i = 0; i < 6; i++) ln(ctx, [[lerp(88, 140, i / 5) - 8, lerp(-330, -515, i / 5)], [lerp(88, 140, i / 5) - 22, lerp(-342, -527, i / 5)]], t, seed + 20 + i, { w: lw * 0.9 });   // crin
  const spots = [[-50, -282], [0, -295], [45, -270], [-15, -255], [95, -350], [118, -420], [135, -485]];
  spots.forEach(([sx, sy], i) => { const sp = ring(sx, sy, i > 3 ? 12 : 20, i > 3 ? 10 : 14, hz(seed + i), TAU + hz(seed + i), 7).map(([px, py], k) => [px + (hz(seed + i * 5 + k) - 0.5) * 6, py]); hatch(ctx, sp, t, seed + 30 + i, { gap: 4, a: 0.7, cross: true, w: 1.3 }); ln(ctx, sp, t, seed + 40 + i, { w: 2, close: true, alpha: 0.75 }); });
  const head = xf(ring(0, 0, 44, 20, 0, TAU, 16).map(([px, py]) => [px, py * (px > 10 ? 0.75 : 1)]), 178 + sway, -540, 0.35, 1);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 4, { w: lw * 1.2, close: true, sk: 0.4 });
  for (const k of [0, 1]) { ln(ctx, [[160 + sway + k * 12, -556], [156 + sway + k * 12, -585]], t, seed + 5 + k, { w: lw * 1.2 }); fillPoly(ctx, ring(156 + sway + k * 12, -588, 6, 6, 0, TAU, 8), TINTA.c, 0.9); }
  const ear = xf(ring(-12, 0, 16, 6, 0, TAU, 8), 152 + sway, -552, -0.3, 1); fillPoly(ctx, ear); ln(ctx, ear, t, seed + 7, { w: lw * 0.8, close: true });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(175 + sway, -548, 4.5, 0, TAU); ctx.fill();
  ctx.restore();
}

// Paloma posada o volando (aleteo 0–1). (x, y) = cuerpo; s = escala (largo ≈ 120·s).
export function paloma(ctx, x, y, s, t, seed, { dir = 1, vuela = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  const lw = 3.4 / Math.max(0.5, s), fl = vuela ? Math.sin(t * 12 + seed) : 0;
  const body = [[-60, 0], [-20, -22], [25, -24], [48, -36], [64, -30], [58, -18], [40, -8], [10, 14], [-30, 12]];
  const tail = [[-58, -2], [-95, -14], [-92, 10], [-50, 8]];
  fillPoly(ctx, tail); ln(ctx, tail, t, seed, { w: lw, close: true }); hatch(ctx, tail, t, seed + 1, { gap: 5, a: 0.5, ang: 0.2, w: 1.1 });
  fillPoly(ctx, body); ln(ctx, body, t, seed + 2, { w: lw * 1.1, close: true, sk: 0.3 });
  const wing = vuela ? [[-15, -16], [10, -20 - 50 * fl], [-40, -14 - 70 * fl]] : [[-30, -10], [20, -16], [5, 4], [-35, 4]];
  fillPoly(ctx, wing); ln(ctx, wing, t, seed + 3, { w: lw, close: true }); hatch(ctx, wing, t, seed + 4, { gap: 5, a: 0.45, w: 1.1 });
  ln(ctx, [[64, -30], [76, -27], [62, -24]], t, seed + 5, { w: lw * 0.9 });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(52, -30, 3.5, 0, TAU); ctx.fill();
  if (!vuela) for (const k of [0, 1]) ln(ctx, [[-2 + k * 14, 12], [-4 + k * 14, 30], [4 + k * 14, 32]], t, seed + 6 + k, { w: lw * 0.8 });
  ctx.restore();
}
