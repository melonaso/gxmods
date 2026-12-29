// Biblia a Lápiz — segunda caja de piezas (Shorts 11–17): monedas, calendario de casillas, balanza, Sansón y sus trenzas,
// tijeras, puertas de ciudad, nube guía, mapa del Sinaí, racimo de los espías, canastas de pan, gentío, carreta, hormigas,
// tablas de la ley, letras en casillas y letreros. Mismo estilo que lapiz.js; (x, footY) = pie del objeto al centro.
import { BG, INK, GOLD, RED, clamp, easeOut, back, hz, lerp, ln, ring, xf, txt, hatch, fillPoly, uvas, TINTA, tinta } from './lapiz.js';
import { persona, manos } from './gente.js';

const TAU = Math.PI * 2;
export const PLATA = '#cdd5df', MADERA = '#d2a06a', PASTO = '#9fd37a', TRIGO = '#f0c878';
export const TONOS = ['#f2c46d', '#b5e06b', '#c9a7ff', '#ffb36b', '#7fe0d0', '#ff9ec7', '#e8d5a8', '#ffe066'];
const box = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];

// ---------- cuentas ----------
// Moneda de plata antigua (borde irregular, perfil adentro). giro 0–1 = qué tan de canto está; letra: texto en vez del perfil.
export function moneda(ctx, x, y, r, t, seed, { a = 1, giro = 1, letra = '', col = PLATA } = {}) {
  if (a <= 0 || r <= 0) return;
  const rx = Math.max(r * 0.12, r * Math.abs(giro));
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const c = ring(x, y, rx, r, 0, TAU, 16).map(([px, py], i) => [px + (hz(seed + i % 16) - 0.5) * r * 0.08, py + (hz(seed + (i % 16) * 3) - 0.5) * r * 0.08]);
  fillPoly(ctx, c, '#23272d'); ln(ctx, c, t, seed, { w: Math.max(2.4, r * 0.08), col, close: true, j: Math.min(2.4, r * 0.03) });
  if (Math.abs(giro) > 0.45) {
    if (r > 24) ln(ctx, ring(x, y, rx * 0.8, r * 0.8, 0, TAU, 20), t, seed + 1, { w: Math.max(1.4, r * 0.03), col, alpha: 0.6, dash: [r * 0.05, r * 0.06], j: 0.6 });
    if (letra) txt(ctx, letra, x, y, r * 0.95, t, seed + 2, { col });
    else if (r > 18) {   // perfil con laurel
      const f = giro < 0 ? -1 : 1, P = (u, v) => [x + u * rx * f, y + v * r];
      ln(ctx, [P(-0.12, 0.55), P(-0.1, 0.3), P(-0.34, 0.05), P(-0.3, -0.35), P(0.05, -0.55), P(0.3, -0.35), P(0.32, -0.1), P(0.46, 0.06), P(0.32, 0.12), P(0.32, 0.32), P(0.12, 0.38), P(0.2, 0.55)], t, seed + 2, { w: Math.max(1.6, r * 0.045), col, j: Math.min(1.6, r * 0.02) });
      ln(ctx, [P(-0.32, -0.12), P(0, -0.32), P(0.3, -0.28)], t, seed + 3, { w: Math.max(1.4, r * 0.05), col, j: 0.6 });
    }
  }
  ctx.restore();
}
// Montón de monedas de plata: n monedas apiladas en triángulo. p = 0–1 cuántas ya cayeron.
export function montonPlata(ctx, x, footY, w, t, seed, { filas = 5, p = 1, r = 22 } = {}) {
  let k = 0; const tot = filas * (filas + 1) / 2;
  for (let f = 0; f < filas; f++) for (let i = 0; i < filas - f; i++, k++) {
    const q = clamp(p * tot - k); if (q <= 0) continue;
    const px = x + (i - (filas - f - 1) / 2) * (w / filas), py = footY - r * 0.6 - f * r * 1.05 - (1 - easeOut(q)) * 260;
    const c = ring(px + (hz(seed + k) - 0.5) * 8, py, w / filas * 0.56, r * 0.55, 0, TAU, 12);
    fillPoly(ctx, c, '#23272d'); ln(ctx, c, t, seed + k, { w: 3, col: PLATA, close: true, j: 1 });
    ln(ctx, ring(px, py, w / filas * 0.34, r * 0.3, 0, TAU, 9), t, seed + 50 + k, { w: 1.6, col: PLATA, alpha: 0.6, j: 0.6 });
  }
}
// Bolsa de tela con cuello amarrado (dinero). s = ancho.
export function saco(ctx, x, footY, s, t, seed, { label = '', a = 1, col = MADERA } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const p = [[x - s * 0.16, footY - s * 0.86], [x - s * 0.42, footY - s * 0.55], [x - s * 0.5, footY - s * 0.2], [x - s * 0.36, footY], [x + s * 0.36, footY], [x + s * 0.5, footY - s * 0.2], [x + s * 0.42, footY - s * 0.55], [x + s * 0.16, footY - s * 0.86]];
  const neck = [[x - s * 0.14, footY - s * 0.84], [x - s * 0.26, footY - s * 1.06], [x - s * 0.08, footY - s * 1.0], [x + s * 0.08, footY - s * 1.07], [x + s * 0.25, footY - s * 1.03], [x + s * 0.14, footY - s * 0.84]];
  fillPoly(ctx, neck); ln(ctx, neck, t, seed + 1, { w: Math.max(2.6, s * 0.025), col });
  fillPoly(ctx, p); ln(ctx, p, t, seed, { w: Math.max(3, s * 0.03), close: true, col, sk: 0.4 });
  hatch(ctx, [[x + s * 0.1, footY - s * 0.8], [x + s * 0.42, footY - s * 0.55], [x + s * 0.5, footY - s * 0.2], [x + s * 0.36, footY], [x + s * 0.12, footY]], t, seed + 2, { gap: 9, a: 0.35, col });
  ln(ctx, [[x - s * 0.18, footY - s * 0.85], [x + s * 0.18, footY - s * 0.84]], t, seed + 3, { w: Math.max(4, s * 0.05), col });
  if (label) txt(ctx, label, x, footY - s * 0.36, s * 0.24, t, seed + 4, { outline: 0.25, maxW: s * 0.86 });
  ctx.restore();
}
// Casillas (calendario): n casillas en cols columnas; se tachan/llenan con p (0–1). num: escribe el número. Devuelve el alto.
export function casillas(ctx, x, y, w, n, cols, t, seed, { p = 1, llenas = 0, col = INK, colLlena = GOLD, num = true, gap = 8 } = {}) {
  const c = (w - gap * (cols - 1)) / cols;
  for (let i = 0; i < n; i++) {
    const q = clamp(p * n - i); if (q <= 0) break;
    const cx = x + (i % cols) * (c + gap) + c / 2, cy = y + Math.floor(i / cols) * (c + gap) + c / 2, s = c * (0.6 + 0.4 * easeOut(q)), lleno = llenas * n > i;
    const b = box(cx, cy, s, s);
    fillPoly(ctx, b, lleno ? colLlena : BG, lleno ? 0.26 : 1); ln(ctx, b, t, seed + i, { w: Math.max(2, c * 0.035), close: true, col: lleno ? colLlena : col, j: 1.2 });
    if (num && c > 34) txt(ctx, String(i + 1), cx, cy, c * 0.42, t, seed + 100 + i, { weight: 700, col: lleno ? colLlena : col });
  }
  return Math.ceil(n / cols) * (c + gap);
}
// Letras de una frase en casillas, una por una, con su cuenta. p = 0–1. Devuelve cuántas letras van.
export function letras(ctx, frase, cx, y, c, t, seed, { p = 1, col = INK, espacio = 0.55, n0 = 0 } = {}) {   // n0: con qué número empieza la cuenta
  const L = [...frase], tot = L.filter((k) => k !== ' ').length, ancho = L.reduce((a, k) => a + (k === ' ' ? espacio : 1), 0) * c;
  let x = cx - ancho / 2, k = 0;
  for (const ch of L) {
    if (ch === ' ') { x += espacio * c; continue; }
    const q = clamp(p * tot - k); k++;
    if (q > 0) {
      const b = box(x + c / 2, y, c * 0.92, c * 1.12);
      fillPoly(ctx, b); ln(ctx, b, t, seed + k, { w: 3.5, close: true, col, alpha: 0.8 });
      txt(ctx, ch, x + c / 2, y, c * 0.8 * (0.7 + 0.3 * back(q)), t, seed + 30 + k, { col });
      txt(ctx, String(k + n0), x + c / 2, y + c * 0.92, c * 0.4, t, seed + 60 + k, { weight: 700 });
    }
    x += c;
  }
  return Math.min(tot, Math.floor(p * tot + 1e-6));
}
// Balanza de dos platos. inc −1 (baja la izquierda) … 1 (baja la derecha). Devuelve { izq, der } = centro de cada plato.
export function balanza(ctx, x, footY, w, h, t, seed, inc = 0, { col = GOLD } = {}) {
  const top = footY - h, an = inc * 0.2, L = w / 2;
  ln(ctx, [[x, top], [x, footY - 14]], t, seed, { w: 9, col }); ln(ctx, [[x - w * 0.16, footY], [x + w * 0.16, footY]], t, seed + 1, { w: 9, col });
  ln(ctx, ring(x, footY - 4, w * 0.11, 26, Math.PI, TAU, 10), t, seed + 2, { w: 6, col });
  const a = [x - Math.cos(an) * L, top - Math.sin(an) * L], b = [x + Math.cos(an) * L, top + Math.sin(an) * L];
  ln(ctx, [a, [x, top - 12], b], t, seed + 3, { w: 8, col }); ln(ctx, ring(x, top - 12, 16, 16, 0, TAU, 10), t, seed + 4, { w: 5, col, fill: BG });
  const plato = ([px, py], sd) => {
    const y = py + h * 0.5, r = w * 0.21;
    ln(ctx, [[px - r, y], [px, py], [px + r, y]], t, sd, { w: 3, col });
    return [px, y, r];
  };
  const borde = ([px, y, r], sd) => { const d = [...ring(px, y, r, r * 0.34, 0, Math.PI, 14), [px - r, y]]; fillPoly(ctx, d); ln(ctx, d, t, sd, { w: 6, col, close: true }); hatch(ctx, d, t, sd + 1, { gap: 9, a: 0.35, col }); };
  const A = plato(a, seed + 5), B = plato(b, seed + 6);
  borde(A, seed + 7); borde(B, seed + 9);
  return { izq: A, der: B };
}
// Sello de goma: marco redondeado con texto, inclinado. k = segundos desde que cae.
export function sello(ctx, str, x, y, size, t, seed, k, { rot = -0.12, col = RED, w = 0 } = {}) {
  if (k <= 0) return;
  const s = 1 + 1.1 * Math.pow(1 - clamp(k / 0.18), 2), W = w || str.length * size * 0.62 + size * 0.9;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= clamp(k / 0.1);
  const b = box(0, 0, W, size * 1.5); fillPoly(ctx, b, BG, 0.75);
  ln(ctx, b, t, seed, { w: size * 0.09, close: true, col, sk: 0.6 }); ln(ctx, box(0, 0, W - size * 0.28, size * 1.22), t, seed + 1, { w: size * 0.035, close: true, col });
  txt(ctx, str, 0, 0, size, t, seed + 2, { col, maxW: W - size * 0.5 });
  ctx.restore();
}
// Tachón: dos rayones rojos (para lo que no es cierto).
export function tacha(ctx, x, y, w, h, t, seed, p, { col = RED, lw = 13 } = {}) {
  if (p <= 0) return;
  ln(ctx, [[x - w / 2, y - h / 2], [x + w / 2, y + h / 2]], t, seed, { w: lw, col, prog: clamp(p * 2), sk: 0.4 });
  ln(ctx, [[x + w / 2, y - h / 2], [x - w / 2, y + h / 2]], t, seed + 1, { w: lw, col, prog: clamp(p * 2 - 1), sk: 0.4 });
}
// Letrero de madera clavado en el suelo; líneas de texto. (x, footY) = pie del poste.
export function letrero(ctx, x, footY, w, h, alto, lineas, t, seed, { prog = 1, col = MADERA, sizes = [] } = {}) {
  if (prog <= 0) return;
  ln(ctx, [[x - 12, footY], [x - 12, footY - alto]], t, seed, { w: 5, col, prog }); ln(ctx, [[x + 12, footY], [x + 12, footY - alto]], t, seed + 1, { w: 5, col, prog });
  const y = footY - alto, p = [[x - w / 2, y - h / 2 + 6], [x + w / 2, y - h / 2 - 4], [x + w / 2 + 6, y + h / 2], [x - w / 2 - 4, y + h / 2 + 5]];
  fillPoly(ctx, p); ln(ctx, p, t, seed + 2, { w: 7, close: true, col, prog, sk: 0.5 });
  for (let i = 1; i < 3; i++) ln(ctx, [[x - w / 2 + 14, y - h / 2 + h * i / 3], [x + w / 2 - 14, y - h / 2 + h * i / 3 + 3]], t, seed + 3 + i, { w: 1.6, col, alpha: 0.35 });
  const n = lineas.length;
  lineas.forEach((s, i) => txt(ctx, s, x, y + (i - (n - 1) / 2) * h * 0.86 / n, sizes[i] ?? h * 0.62 / n, t, seed + 8 + i, { outline: 0.2, maxW: w - 40, prog: clamp((prog - 0.4) / 0.6) }));
}

// ---------- gente en montón ----------
// Monito sencillo (para multitudes): cabeza, túnica y pies. Barato de dibujar.
export function monito(ctx, x, foot, h, t, seed, { col, mujer = false, paso = 0, a = 1, sentado = false, arriba = false } = {}) {
  if (a <= 0) return;
  const c = col || TONOS[Math.floor(hz(seed * 3.7) * TONOS.length)], lw = Math.max(1.8, h * 0.022);
  const bob = paso ? Math.abs(Math.sin(t * paso * Math.PI + seed)) * h * 0.03 : Math.sin(t * 1.4 + seed) * h * 0.006, f = foot - bob, r = h * 0.12;
  const H = sentado ? h * 0.62 : h, sh = f - H + r * 2.1, w = h * (mujer ? 0.4 : 0.34);
  ctx.save(); ctx.globalAlpha *= a;
  if (sentado) { const l = ring(x, f - h * 0.06, w * 0.75, h * 0.11, 0, TAU, 12); fillPoly(ctx, l); ln(ctx, l, t, seed + 4, { w: lw, col: c, j: 1 }); }
  else for (const sg of [-1, 1]) { const o = paso ? Math.sin(t * paso * Math.PI + seed + (sg > 0 ? 0 : Math.PI)) * h * 0.07 : 0; ln(ctx, [[x + sg * w * 0.2, f - h * 0.2], [x + sg * w * 0.2 + o, foot]], t, seed + 5 + sg, { w: lw * 1.2, col: c, j: 1 }); }
  const base = sentado ? f - h * 0.06 : f - h * 0.14, b = [[x - w * 0.3, sh], [x + w * 0.3, sh], [x + w * 0.5, base], [x - w * 0.5, base]];
  if (arriba) for (const sg of [-1, 1]) ln(ctx, [[x + sg * w * 0.28, sh + h * 0.03], [x + sg * w * 0.62, sh - h * 0.16]], t, seed + 8 + sg, { w: lw * 1.3, col: c, j: 1 });
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: lw, close: true, col: c, j: 1.2 });
  const hy = sh - r * 0.95, hd = ring(x, hy, r * 0.92, r, 0, TAU, 12);
  if (mujer) { const v = [...ring(x, hy, r * 1.25, r * 1.25, Math.PI, TAU, 9), [x + r * 1.35, sh + h * 0.05], [x - r * 1.35, sh + h * 0.05]]; fillPoly(ctx, v); ln(ctx, v, t, seed + 1, { w: lw, close: true, col: c, j: 1 }); }
  fillPoly(ctx, hd); ln(ctx, hd, t, seed + 2, { w: lw, col: c, j: 1 });
  if (!mujer) ln(ctx, ring(x, hy, r, r * 1.05, Math.PI * 1.08, Math.PI * 1.92, 7), t, seed + 3, { w: lw * 1.8, col: c, j: 1 });
  if (h > 60) for (const sg of [-1, 1]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + sg * r * 0.35, hy + r * 0.05, Math.max(1.3, r * 0.12), 0, TAU); ctx.fill(); }
  ctx.restore();
}
// Gentío que se pierde hacia el horizonte: filas de y0 (lejos, chicos) a y1 (cerca, grandes).
export function gentio(ctx, y0, y1, h0, h1, t, seed, { filas = 9, a = 1, sentado = false, x0 = -40, x1 = 1120, p = 1, denso = 0.62 } = {}) {
  for (let r = 0; r < filas; r++) {
    const u = r / Math.max(1, filas - 1), q = Math.pow(u, 1.6), y = lerp(y0, y1, q), h = lerp(h0, h1, q), n = Math.min(34, Math.ceil((x1 - x0) / (h * denso)));
    const vis = clamp(p * filas - (filas - 1 - r)); if (vis <= 0) continue;
    for (let i = 0; i <= n; i++) {
      const sd = seed + r * 41 + i, x = x0 + (i + (r % 2) * 0.5 + (hz(sd) - 0.5) * 0.35) * (x1 - x0) / n;
      if (h < 30) {   // lejísimos: puntito con hombros
        ctx.save(); ctx.globalAlpha *= a * vis * (0.35 + u); ctx.strokeStyle = TONOS[Math.floor(hz(sd * 3.7) * TONOS.length)]; ctx.lineWidth = Math.max(1.4, h * 0.09);
        ctx.beginPath(); ctx.arc(x, y - h * 0.75, h * 0.16, 0, TAU); ctx.moveTo(x - h * 0.24, y); ctx.lineTo(x - h * 0.14, y - h * 0.52); ctx.lineTo(x + h * 0.14, y - h * 0.52); ctx.lineTo(x + h * 0.24, y); ctx.stroke(); ctx.restore();
      } else monito(ctx, x, y + (hz(sd * 2) - 0.5) * h * 0.12, h * (0.88 + hz(sd * 5) * 0.2), t, sd, { mujer: hz(sd * 7) < 0.45, a: a * vis, sentado });
    }
  }
}

// ---------- Sansón ----------
export const SANSON = '#ffb36b', DALILA = '#ff9ec7';
// Trenza: rombos encadenados que se adelgazan, con un lazo en la punta. De (x, y), largo L, dirección an (radianes; π/2 = hacia abajo).
export function trenza(ctx, x, y, L, an, t, seed, { w = 26, col = SANSON, curva = 0, prog = 1 } = {}) {
  if (prog <= 0 || L <= 4) return [x, y];
  const n = Math.max(3, Math.round(L / (w * 0.85))), P = (u, o) => { const q = an + curva * u; return [x + Math.cos(an + curva * u * 0.5) * L * u - Math.sin(q) * o, y + Math.sin(an + curva * u * 0.5) * L * u + Math.cos(q) * o]; };
  const lw = Math.max(2.4, w * 0.13);
  for (let i = 0; i < n * prog; i++) {
    const u = i / n, k = w * (1 - u * 0.45), z = 1 / n, r = [P(u, 0), P(u + z * 0.55, k * 0.52), P(u + z * 1.15, 0), P(u + z * 0.55, -k * 0.52)];
    fillPoly(ctx, r); ln(ctx, r, t, seed + i, { w: lw, close: true, col, j: 1.2 });
    ln(ctx, [P(u + z * 0.25, k * 0.25), P(u + z * 0.8, -k * 0.2)], t, seed + 40 + i, { w: lw * 0.6, col, alpha: 0.7, j: 0.8 });
  }
  const e = P(1.03, 0);
  if (prog >= 1) { const q = an + curva; for (const d of [-0.35, 0, 0.35]) ln(ctx, [e, [e[0] + Math.cos(q + d) * w * 0.6, e[1] + Math.sin(q + d) * w * 0.6]], t, seed + 70 + d * 10, { w: lw * 0.8, col }); ln(ctx, [P(1, w * 0.3), P(1, -w * 0.3)], t, seed + 80, { w: lw * 1.6, col: INK }); }
  return e;
}
// Cara grande de Sansón dormido, acostada (la coronilla hacia la izquierda si rot < 0): barba, ojos cerrados y siete trenzas.
// corte = cuántas trenzas ya no están (0–7). Devuelve los puntos de donde salen las trenzas (en pantalla).
export function caraSanson(ctx, x, y, r, t, seed, { rot = 0, corte = 0, L = 2.1 } = {}) {
  const br = 1 + 0.012 * Math.sin(t * 1.7), c = Math.cos(rot), s = Math.sin(rot), Q = (u, v) => [x + (u * c - v * s) * r * br, y + (u * s + v * c) * r * br];
  const R = (cx, cy, rx, ry, a0 = 0, a1 = TAU, n = 18) => ring(cx, cy, rx, ry, a0, a1, n).map(([u, v]) => Q(u, v)), lw = Math.max(4, r * 0.035), col = SANSON;
  const pts = [];
  for (let i = 0; i < 7; i++) {   // salen de la coronilla en abanico
    const an = -Math.PI / 2 + (i - 3) * 0.36, b = Q(Math.cos(an) * 0.98, Math.sin(an) * 0.98), dir = an + rot; pts.push([b[0], b[1], dir]);
    if (i >= corte) trenza(ctx, b[0], b[1], r * (L + 0.18 * (i % 2)), dir + 0.05 * Math.sin(t * 1.3 + i), t, seed + i * 90, { w: r * 0.27, curva: (i - 3) * 0.1 });
    else ln(ctx, [b, [b[0] + Math.cos(dir) * r * 0.14, b[1] + Math.sin(dir) * r * 0.14]], t, seed + i * 90, { w: lw * 1.6, col });
  }
  const neck = [Q(-0.5, 0.75), Q(-0.55, 1.5), Q(-1.5, 1.8), Q(-1.55, 2.08), Q(1.55, 2.08), Q(1.5, 1.8), Q(0.55, 1.5), Q(0.5, 0.75)];
  fillPoly(ctx, neck); ln(ctx, neck.slice(0, 4), t, seed + 700, { w: lw, col }); ln(ctx, neck.slice(4), t, seed + 701, { w: lw, col });
  const head = R(0, 0, 0.94, 1.02, 0, TAU, 26); fillPoly(ctx, head); ln(ctx, head, t, seed + 702, { w: lw * 1.2, col, sk: 0.4 });
  for (const sg of [-1, 1]) { const e = R(sg * 0.98, 0.08, 0.13, 0.2, 0, TAU, 10); fillPoly(ctx, e); ln(ctx, e, t, seed + 703 + sg, { w: lw * 0.9, col }); }
  const hair = [Q(-0.93, 0.02), Q(-0.72, -0.36), Q(-0.36, -0.52), Q(0, -0.46), Q(0.36, -0.54), Q(0.72, -0.36), Q(0.93, 0.02), ...R(0, 0, 0.97, 1.06, 0, -Math.PI, 16)];
  fillPoly(ctx, hair); ln(ctx, hair, t, seed + 705, { w: lw, close: true, col }); hatch(ctx, hair, t, seed + 706, { gap: Math.max(7, r * 0.06), ang: 1.5 + rot, a: 0.6, col, w: Math.max(2, r * 0.016) });
  const beard = [Q(-0.92, 0.12), Q(-0.6, 0.36), Q(-0.2, 0.36), Q(0, 0.42), Q(0.2, 0.36), Q(0.6, 0.36), Q(0.92, 0.12), Q(0.84, 0.75), Q(0.45, 1.25), Q(0, 1.42), Q(-0.45, 1.25), Q(-0.84, 0.75)];
  fillPoly(ctx, beard); ln(ctx, beard, t, seed + 707, { w: lw, close: true, col, sk: 0.4 }); hatch(ctx, beard, t, seed + 708, { gap: Math.max(7, r * 0.07), ang: 1.3 + rot, a: 0.5, col, w: Math.max(2, r * 0.016) });
  for (const sg of [-1, 1]) {   // ojos cerrados y cejas
    ln(ctx, R(sg * 0.38, -0.06, 0.2, 0.1, 0.15, Math.PI - 0.15, 8), t, seed + 709 + sg, { w: lw * 1.1, col });
    for (const d of [-0.12, 0, 0.12]) ln(ctx, [Q(sg * 0.38 + d, 0.03 - Math.abs(d) * 0.2), Q(sg * 0.38 + d * 1.4, 0.1 - Math.abs(d) * 0.2)], t, seed + 712 + sg + d * 10, { w: lw * 0.6, col });
    ln(ctx, [Q(sg * 0.6, -0.26), Q(sg * 0.38, -0.33), Q(sg * 0.18, -0.25)], t, seed + 715 + sg, { w: lw * 1.5, col });
  }
  ln(ctx, [Q(0.02, -0.12), Q(0.13, 0.2), Q(-0.05, 0.25)], t, seed + 718, { w: lw * 0.8, col });
  const m = R(0, 0.58, 0.16, 0.05 + 0.03 * Math.abs(Math.sin(t * 1.7)), 0, TAU, 10); fillPoly(ctx, m, BG); ln(ctx, m, t, seed + 719, { w: lw * 0.8, col });
  return pts;
}
// Sansón de cuerpo entero: persona con barba y trenzas que caen sobre los hombros (largo 0–1; 0 = rapado).
export function sanson(ctx, x, foot, h, t, seed, o = {}) {
  const largo = o.trenzas ?? 1, r = persona(ctx, x, foot, h * 1, t, seed, { tipo: 'hombre', barba: true, col: SANSON, ...o });
  if (!r.cabeza || largo <= 0) return r;
  const [hx, hy] = r.cabeza, R = h * 0.082;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  for (let i = 0; i < 7; i++) {   // 4 atrás a un lado y 3 al otro, colgando
    const sg = i < 4 ? -1 : 1, k = i < 4 ? i : i - 4, bx = hx + sg * R * (0.86 + k * 0.12), by = hy + R * (0.55 + k * 0.16);
    trenza(ctx, bx, by, h * 0.3 * largo * (1 - k * 0.1), Math.PI / 2 - sg * (0.12 + k * 0.16) + 0.04 * Math.sin(t * 1.6 + i), t, seed + 200 + i * 30, { w: Math.max(9, h * 0.026) });
  }
  ctx.restore();
  return r;
}
// Tijeras grandes (de esquila). (x, y) = eje; apuntan hacia an; abre 0–1.
export function tijeras(ctx, x, y, s, an, abre, t, seed, { col = PLATA } = {}) {
  for (const sg of [-1, 1]) {
    const q = an + sg * (0.06 + abre * 0.32), T = (p) => xf(p, x, y, q, s);
    const b = T([[0, -0.05], [0.95, 0.0], [0, 0.07], [-0.12, 0.05], [-0.12, -0.05]]);
    fillPoly(ctx, b); ln(ctx, b, t, seed + sg, { w: Math.max(4, s * 0.016), close: true, col, sk: 0.4 });
    ln(ctx, T([[0.06, 0.02], [0.8, 0.0]]), t, seed + 3 + sg, { w: 2.4, col, alpha: 0.7 });
    const q2 = an + Math.PI - sg * -(0.06 + abre * 0.32), T2 = (p) => xf(p, x, y, q2, s);
    ln(ctx, T2([[0.08, 0], [0.42, 0]]), t, seed + 6 + sg, { w: Math.max(7, s * 0.04), col });
    ln(ctx, T2(ring(0.58, 0, 0.17, 0.12, 0, TAU, 16)), t, seed + 9 + sg, { w: Math.max(7, s * 0.035), col });
  }
  const p = ring(x, y, s * 0.045, s * 0.045, 0, TAU, 10); fillPoly(ctx, p, col);
}
// Navaja de rapar (hoja curva con mango).
export function navaja(ctx, x, y, s, an, t, seed) {
  const T = (p) => xf(p, x, y, an, s);
  ln(ctx, T([[-0.5, 0.02], [0, 0]]), t, seed, { w: Math.max(6, s * 0.1), col: MADERA });
  const b = T([[0, -0.07], [0.55, -0.1], [0.62, 0.02], [0.5, 0.13], [0, 0.08]]); fillPoly(ctx, b); ln(ctx, b, t, seed + 1, { w: Math.max(3, s * 0.03), close: true, col: PLATA });
}
// Puertas de ciudad con sus postes y cerrojo (Jueces 16:3), cargadas en hombros. (x, y) = centro.
export function puertas(ctx, x, y, w, h, rot, t, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const prev = tinta(MADERA);
  for (const sg of [-1, 1]) {
    const p = [[sg * 6, -h / 2], [sg * w / 2, -h / 2], [sg * w / 2, h / 2], [sg * 6, h / 2]]; fillPoly(ctx, p); ln(ctx, p, t, seed + sg, { w: 6, close: true, sk: 0.4 });
    for (let i = 1; i < 4; i++) ln(ctx, [[sg * (6 + (w / 2 - 6) * i / 4), -h / 2 + 8], [sg * (6 + (w / 2 - 6) * i / 4), h / 2 - 8]], t, seed + 5 + i * sg, { w: 2.4, alpha: 0.6 });
    for (const v of [-0.3, 0.3]) ln(ctx, [[sg * 14, v * h], [sg * (w / 2 - 8), v * h]], t, seed + 11 + sg + v * 5, { w: 9, col: PLATA });
    ln(ctx, [[sg * (w / 2 + 16), -h / 2 - 26], [sg * (w / 2 + 16), h / 2 + 26]], t, seed + 20 + sg, { w: 13 });
  }
  ln(ctx, [[-w * 0.36, 0], [w * 0.36, 4]], t, seed + 24, { w: 15 }); tinta(prev); ctx.restore();
}

// ---------- desierto ----------
// Columna de nube que guía (Éxodo 13:21): torre de nubes con luz suave adentro. (x, footY) = pie; h = alto.
export function nubeGuia(ctx, x, footY, w, h, t, seed, { a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const g = ctx.createRadialGradient(x, footY - h * 0.55, w * 0.1, x, footY - h * 0.55, h * 0.62);
  g.addColorStop(0, 'rgba(243,240,232,0.26)'); g.addColorStop(1, 'rgba(243,240,232,0)'); ctx.fillStyle = g; ctx.fillRect(x - h, footY - h * 1.3, 2 * h, h * 1.5);
  const n = 10;
  for (let i = 0; i < n; i++) {   // bolas de nube encimadas, casi del mismo ancho (es una columna, no un tornado)
    const u = i / (n - 1), y = footY - h * (1 - u) * 0.92 - h * 0.03, rw = w * (0.44 + 0.07 * Math.sin(i * 2.4)) * (1 + 0.04 * Math.sin(t * 1.2 + i)), sx = Math.sin(t * 0.8 + i * 1.3) * w * 0.05 + (i % 2 ? 1 : -1) * w * 0.05;
    const c = Array.from({ length: 34 }, (_, k) => { const q = k / 33 * TAU, b = 1 + 0.13 * Math.abs(Math.sin(q * 3.5 + i)); return [x + sx + Math.cos(q) * rw * b, y + Math.sin(q) * h * 0.095 * b]; });
    fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 4.5, close: true, sk: 0.4 }); hatch(ctx, c, t, seed + 20 + i, { gap: 13, a: 0.2, w: 1.6 });
  }
  ctx.restore();
}
// Columna de fuego (la de noche, Éxodo 13:21): llamas encimadas que suben.
export function columnaFuego(ctx, x, footY, w, h, t, seed) {
  [['#ff8a3c', 1], [GOLD, 0.68], ['#fff1b8', 0.34]].forEach(([col, k], j) => {
    const A = [], B = [], n = 26, H = h * (1 - j * 0.07);
    for (let i = 0; i <= n; i++) {
      const u = i / n, y = footY - u * H, tap = u > 0.8 ? (1 - u) / 0.2 : u < 0.06 ? 0.6 + u * 6.6 : 1, ww = w * k * tap, sw = Math.sin(u * 7 - t * 4 + j) * w * 0.14;
      A.push([x + sw - ww * (0.8 + 0.24 * Math.sin(u * 19 - t * 9 + j * 2)), y]); B.push([x + sw + ww * (0.8 + 0.24 * Math.sin(u * 17 - t * 10 + 1.7 + j)), y]);
    }
    const p = [...A, ...B.reverse()]; fillPoly(ctx, p, col, 0.14); ln(ctx, p, t, seed + j, { w: 6 - j, col, close: true, sk: 0.4 });
  });
  for (let i = 0; i < 10; i++) { const u = ((t * 0.5 + hz(seed + i)) % 1 + 1) % 1; ctx.save(); ctx.globalAlpha *= 1 - u; ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + (hz(seed + i * 3) - 0.5) * w * 4, footY - u * h * 1.05, 5, 0, TAU); ctx.fill(); ctx.restore(); }
}
// Dunas del desierto (dos o tres lomas con rayado).
export function dunas(ctx, y, t, seed, { bottom = 1330, n = 3, alpha = 0.75, col = TRIGO } = {}) {
  for (let k = 0; k < n; k++) {
    const yy = y + k * 130, p = []; for (let i = 0; i <= 14; i++) { const x = -90 + i * 90; p.push([x, yy + Math.sin(x * 0.0055 + seed + k * 2.1) * 38 + Math.sin(x * 0.013 + k) * 12]); }
    const poly = [...p, [1200, bottom], [-90, bottom]]; fillPoly(ctx, poly); ln(ctx, p, t, seed + k, { w: 4.5, col, alpha, sk: 0.4 });
    hatch(ctx, poly, t, seed + 10 + k, { gap: 30, a: 0.12, w: 1.6, col, ang: 0.15 });
  }
}
// Mapa del Sinaí con coordenadas reales (aproximado): del golfo de Suez al mar Muerto.
const SX = (lo) => 90 + (lo - 32.1) * 262, SY = (la) => 1180 - (la - 27.7) * 212;
export const PS = ([la, lo]) => [SX(lo), SY(la)];
export const HOREB = [28.54, 33.97], CADES = [30.65, 34.42];
const MEDIT = [[31.25, 31.7], [31.1, 32.35], [31.2, 32.95], [31.05, 33.4], [31.12, 33.85], [31.3, 34.25], [31.67, 34.55], [32.1, 34.78], [32.5, 34.9], [32.95, 35.02], [33.6, 35.2]];
const SUEZ = [[29.95, 32.58], [29.6, 32.72], [29.2, 32.9], [28.75, 33.2], [28.3, 33.5], [27.95, 33.95], [27.73, 34.25], [28.0, 34.45], [28.5, 34.53], [29.0, 34.68], [29.52, 34.95]];
const SUEZ_O = [[29.95, 32.5], [29.5, 32.3], [29.0, 32.6], [28.4, 33.0], [27.8, 33.5], [27.3, 33.8], [27.2, 34.6], [27.8, 34.62], [28.4, 34.75], [29.0, 34.87], [29.52, 35.0]];
export function mapaSinai(ctx, t, seed, prog) {
  const M = MEDIT.map(PS), S = SUEZ.map(PS), O = SUEZ_O.map(PS), dead = [[31.75, 35.5], [31.4, 35.38], [31.05, 35.42], [31.1, 35.5], [31.5, 35.6]].map(PS);
  const sea = [...M, [1200, 0], [-100, 0], [-100, SY(31.25)]], g = [...S, ...O.slice().reverse()];
  if (prog > 0.35) { ctx.save(); ctx.globalAlpha *= clamp((prog - 0.35) / 0.3); fillPoly(ctx, [...M, [SX(35.2), -300], [-200, -300], [-200, SY(31.25)]], '#0e1620'); fillPoly(ctx, g, '#0e1620'); hatch(ctx, sea.slice(0, M.length).concat([[-100, -60], [-100, SY(31.25)]]), t, seed, { gap: 20, a: 0.2, ang: -0.06, w: 1.6, col: '#7fb4d8' }); hatch(ctx, g, t, seed + 1, { gap: 16, a: 0.35, ang: -0.06, w: 1.6, col: '#7fb4d8' }); ctx.restore(); }
  ln(ctx, M, t, seed + 2, { w: 6, prog, sk: 0.4 }); ln(ctx, S, t, seed + 3, { w: 6, prog, sk: 0.4 }); ln(ctx, O, t, seed + 4, { w: 4, prog, alpha: 0.7 });
  if (prog > 0.5) { fillPoly(ctx, dead, '#0e1620'); ln(ctx, dead, t, seed + 5, { w: 4, close: true }); }
}
// Dos hombres con el racimo gigante colgado de un palo (Números 13:23). k = segundos desde que aparece.
export function racimo(ctx, x, foot, h, sep, t, seed, { paso = 1.1, r = 150, dir = 1, cara = 'feliz' } = {}) {
  const A = persona(ctx, x - sep, foot, h, t, seed, { tipo: 'hombre', dir, paso, fase: 0, col: '#f2c46d', cara, brazos: 'cabeza' });
  const B = persona(ctx, x + sep, foot, h, t, seed + 5, { tipo: 'hombre', dir, paso, fase: Math.PI, col: '#b5e06b', cara, brazos: 'cabeza' });
  const y = foot - h * 0.78, sw = Math.sin(t * 2.2) * 12;
  ln(ctx, [[x - sep - h * 0.3, y], [x, y + 12], [x + sep + h * 0.3, y]], t, seed + 9, { w: 13, col: MADERA, sk: 0.4 });
  uvas(ctx, x + sw, y + r * 1.12, r, t, seed + 10, { col: '#c9a7ff' });
  ln(ctx, [[x, y + 4], [x + sw * 0.4, y + r * 0.1]], t, seed + 12, { w: 6, col: MADERA });
  return { A, B };
}
// Sandalia nueva (de lado). s = largo.
export function sandalia(ctx, x, footY, s, t, seed, { dir = 1, col = MADERA } = {}) {
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir, 1);
  const sole = [[-s * 0.5, -s * 0.07], [s * 0.42, -s * 0.05], [s * 0.52, -s * 0.09], [s * 0.5, 0], [-s * 0.48, 0]];
  fillPoly(ctx, sole, col, 0.55); ln(ctx, sole, t, seed, { w: Math.max(4, s * 0.02), close: true, col });
  for (const [a, b, h] of [[-0.42, -0.1, 0.3], [0.1, 0.36, 0.2]]) { const p = [[a * s, -s * 0.07], [lerp(a, b, 0.3) * s, -h * s], [lerp(a, b, 0.7) * s, -h * s], [b * s, -s * 0.06]]; ln(ctx, p, t, seed + a * 10, { w: Math.max(9, s * 0.05), col }); ln(ctx, p, t, seed + 1 + a * 10, { w: Math.max(3, s * 0.02), col: BG }); }
  ln(ctx, [[-s * 0.2, -s * 0.28], [s * 0.2, -s * 0.19]], t, seed + 4, { w: Math.max(6, s * 0.035), col });
  ctx.restore();
}
// Destellos de «nuevo» (cuatro puntas) alrededor de un punto.
export function destellos(ctx, x, y, r, t, seed, { n = 5, a = 1, col = GOLD } = {}) {
  for (let i = 0; i < n; i++) {
    const q = i / n * TAU + seed, d = r * (0.8 + 0.35 * hz(seed + i)), s = r * 0.16 * (0.5 + 0.5 * Math.sin(t * 3 + i * 2)) + 5, px = x + Math.cos(q) * d, py = y + Math.sin(q) * d * 0.7;
    ln(ctx, [[px - s, py], [px + s, py]], t, seed + i, { w: 4, col, alpha: a }); ln(ctx, [[px, py - s], [px, py + s]], t, seed + 10 + i, { w: 4, col, alpha: a });
  }
}

// ---------- panes y peces ----------
export function pescadito(ctx, x, y, s, t, seed, { dir = 1, rot = 0, col = '#9fd3e8' } = {}) {
  const T = (p) => xf(p.map(([u, v]) => [u * dir, v]), x, y, rot, s);
  const b = T([[-0.42, 0], [-0.2, -0.17], [0.15, -0.2], [0.42, -0.06], [0.5, 0.02], [0.4, 0.1], [0.12, 0.19], [-0.2, 0.15]]), c = T([[-0.38, 0], [-0.62, -0.18], [-0.56, 0], [-0.62, 0.18]]);
  fillPoly(ctx, c); ln(ctx, c, t, seed, { w: Math.max(3, s * 0.025), close: true, col }); fillPoly(ctx, b); ln(ctx, b, t, seed + 1, { w: Math.max(3, s * 0.03), close: true, col, sk: 0.4 });
  for (let i = 0; i < 3; i++) ln(ctx, T(ring(-0.12 + i * 0.13, 0, 0.05, 0.1, -1.2, 1.2, 6)), t, seed + 2 + i, { w: 2, col, alpha: 0.7 });
  const [e] = T([[0.36, -0.02]]); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(2.5, s * 0.025), 0, TAU); ctx.fill();
}
export function panecillo(ctx, x, y, s, t, seed, { a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  const p = [...ring(x, y, s, s * 0.62, Math.PI, TAU, 14), [x + s * 0.94, y + s * 0.2], [x - s * 0.94, y + s * 0.2]];
  fillPoly(ctx, p, '#241c10'); ln(ctx, p, t, seed, { w: Math.max(3, s * 0.07), close: true, col: TRIGO, sk: 0.4 });
  for (let i = -1; i <= 1; i++) ln(ctx, [[x + i * s * 0.42 - s * 0.1, y - s * 0.4 + Math.abs(i) * s * 0.1], [x + i * s * 0.42 + s * 0.12, y - s * 0.12]], t, seed + 2 + i, { w: Math.max(2, s * 0.05), col: TRIGO });
  ctx.restore();
}
// Canasta de mimbre: panes y peces que asoman (panes 0–9, peces 0–2). w = ancho.
export function canastaPan(ctx, x, footY, w, t, seed, { panes = 5, peces = 0, prog = 1, luz = 0 } = {}) {
  if (prog <= 0) return;
  const s = prog < 1 ? back(prog) : 1; w *= s; const h = w * 0.5, top = footY - h;
  if (luz > 0) { const g = ctx.createRadialGradient(x, top, 6, x, top, w * 1.25); g.addColorStop(0, `rgba(245,197,24,${0.34 * luz})`); g.addColorStop(1, 'rgba(245,197,24,0)'); ctx.fillStyle = g; ctx.fillRect(x - w * 1.3, top - w * 1.3, w * 2.6, w * 2.6); }
  for (let i = 0; i < peces; i++) pescadito(ctx, x + (i ? 0.26 : -0.28) * w, top - w * 0.1, w * 0.4, t, seed + 40 + i * 9, { dir: i ? 1 : -1, rot: i ? -0.9 : 0.9 });
  const fila = [[0, 0.02], [-0.27, 0.03], [0.27, 0.03], [-0.14, -0.13], [0.14, -0.13], [0, -0.27], [-0.3, -0.12], [0.3, -0.12], [0, -0.13]];
  for (const i of [5, 7, 6, 3, 4, 8, 1, 2, 0]) if (i < panes) panecillo(ctx, x + fila[i][0] * w, top + fila[i][1] * w, w * 0.16, t, seed + 10 + i * 3);
  const b = [[x - w * 0.5, top], [x + w * 0.5, top], [x + w * 0.38, footY], [x - w * 0.38, footY]];
  fillPoly(ctx, b); hatch(ctx, b, t, seed + 1, { gap: Math.max(6, w * 0.055), a: 0.55, cross: true, col: MADERA, w: Math.max(1.6, w * 0.009) });
  ln(ctx, b, t, seed, { w: Math.max(3.5, w * 0.022), close: true, col: MADERA, sk: 0.4 });
  ln(ctx, [[x - w * 0.53, top], [x + w * 0.53, top]], t, seed + 2, { w: Math.max(6, w * 0.05), col: MADERA });
  ln(ctx, [[x - w * 0.45, top + h * 0.5], [x + w * 0.45, top + h * 0.5]], t, seed + 3, { w: Math.max(2.5, w * 0.015), col: MADERA });
}
// Pasto (matitas) en una zona.
export function pasto(ctx, y0, y1, t, seed, { n = 60, x0 = -40, x1 = 1120, col = PASTO, a = 0.7 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = hz(seed + i * 1.7), x = lerp(x0, x1, hz(seed + i)), y = lerp(y0, y1, u), s = lerp(9, 24, u), sw = Math.sin(t * 1.6 + i) * 3;
    ln(ctx, [[x - s * 0.5, y - s * 0.8], [x, y], [x + sw, y - s * 1.1]], t, seed + i, { w: 2.6, col, alpha: a, j: 1 }); ln(ctx, [[x, y], [x + s * 0.6, y - s * 0.75]], t, seed + 200 + i, { w: 2.6, col, alpha: a, j: 1 });
  }
}

// ---------- la fábula y Proverbios ----------
export const HERCULES = '#ffd27f';
// Carreta de madera con costales, hundida de una rueda. (x, footY) = suelo al centro; tilt = inclinación.
export function carreta(ctx, x, footY, s, t, seed, { tilt = 0.13, lodo = true, giro = 0 } = {}) {
  const prev = tinta(MADERA);
  ctx.save(); ctx.translate(x, footY - s * 0.3); ctx.rotate(tilt);
  for (const [u, k] of [[-0.18, 1], [0.05, 1.15], [0.27, 0.95]]) saco(ctx, u * s, -s * 0.18, s * 0.25 * k, t, seed + 60 + u * 50, { col: '#e8d5a8' });
  const b = [[-0.42 * s, -0.24 * s], [0.46 * s, -0.24 * s], [0.42 * s, 0], [-0.38 * s, 0]];
  fillPoly(ctx, b); ln(ctx, b, t, seed, { w: 6, close: true, sk: 0.4 }); hatch(ctx, b, t, seed + 1, { gap: 14, a: 0.25, ang: 0 });
  for (let i = 1; i < 4; i++) ln(ctx, [[(-0.4 + i * 0.215) * s, -0.24 * s], [(-0.37 + i * 0.2) * s, 0]], t, seed + 2 + i, { w: 4 });
  ln(ctx, [[0.42 * s, -0.05 * s], [0.86 * s, -0.02 * s]], t, seed + 8, { w: 9 });
  const wheel = (cx, cy, r, sd) => {
    const o = ring(cx, cy, r, r, 0, TAU, 26); fillPoly(ctx, o); ln(ctx, o, t, sd, { w: 8, sk: 0.4 }); ln(ctx, ring(cx, cy, r * 0.8, r * 0.8, 0, TAU, 22), t, sd + 1, { w: 3 });
    for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + giro; ln(ctx, [[cx + Math.cos(q) * r * 0.16, cy + Math.sin(q) * r * 0.16], [cx + Math.cos(q) * r * 0.8, cy + Math.sin(q) * r * 0.8]], t, sd + 2 + i, { w: 5 }); }
    const c = ring(cx, cy, r * 0.16, r * 0.16, 0, TAU, 10); fillPoly(ctx, c); ln(ctx, c, t, sd + 12, { w: 5 });
  };
  wheel(-0.2 * s, 0.1 * s, 0.22 * s, seed + 20); wheel(0.26 * s, 0.1 * s, 0.22 * s, seed + 40);
  ctx.restore(); tinta(prev);
  if (lodo) {
    const m = []; for (let i = 0; i <= 20; i++) { const u = i / 20; m.push([x - s * 0.62 + u * s * 1.3, footY - s * 0.08 + Math.sin(u * 17 + seed) * 7 - Math.sin(u * Math.PI) * 10]); }
    const p = [...m, [x + s * 0.72, footY + 90], [x - s * 0.66, footY + 90]]; fillPoly(ctx, p, '#17120c'); ln(ctx, m, t, seed + 90, { w: 5, col: '#a07a4c', sk: 0.5 }); hatch(ctx, p, t, seed + 91, { gap: 13, a: 0.4, col: '#a07a4c', ang: 0.1 });
    for (let i = 0; i < 4; i++) ln(ctx, ring(x - s * 0.4 + i * s * 0.27, footY + 30 + (i % 2) * 20, 30, 8, 0, TAU, 10), t, seed + 92 + i, { w: 3, col: '#a07a4c', alpha: 0.8 });
  }
}
// Hormiga de lado cargando una migaja más grande que ella. s = largo.
export function hormiga(ctx, x, footY, s, t, seed, { dir = 1, paso = 3, carga = true, col = '#ffb36b' } = {}) {
  const ph = t * paso * Math.PI + seed, y = footY - s * 0.26 - Math.abs(Math.sin(ph)) * s * 0.02;
  ctx.save(); ctx.translate(x, 0); ctx.scale(dir, 1);
  for (let i = 0; i < 3; i++) for (const sg of [-1, 1]) {
    const bx = (-0.05 + i * 0.09) * s, sw = Math.sin(ph + i * 2.1 + (sg > 0 ? Math.PI : 0)) * s * 0.07;
    ln(ctx, [[bx, y], [bx + (i - 1) * s * 0.16 + sw * 0.6, y - s * 0.09], [bx + (i - 1) * s * 0.25 + sw, footY]], t, seed + i * 3 + sg, { w: Math.max(2.4, s * 0.028), col, alpha: sg > 0 ? 1 : 0.55, j: 1 });
  }
  for (const [u, rx, ry] of [[-0.34, 0.2, 0.15], [0.02, 0.12, 0.09], [0.28, 0.13, 0.12]]) { const c = ring(u * s, y, rx * s, ry * s, 0, TAU, 14); fillPoly(ctx, c); ln(ctx, c, t, seed + 20 + u * 9, { w: Math.max(3, s * 0.03), col, sk: 0.4 }); hatch(ctx, c, t, seed + 25 + u * 9, { gap: Math.max(5, s * 0.05), a: 0.4, col }); }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.33 * s, y - 0.03 * s, Math.max(2.5, s * 0.025), 0, TAU); ctx.fill();
  for (const d of [0.1, 0.2]) ln(ctx, [[0.33 * s, y - 0.1 * s], [(0.36 + d) * s, y - (0.24 + 0.05 * Math.sin(ph + d * 9)) * s], [(0.45 + d) * s, y - 0.2 * s]], t, seed + 30 + d * 10, { w: Math.max(2.4, s * 0.02), col });
  if (carga) panecillo(ctx, 0.12 * s, y - 0.38 * s, s * 0.32, t, seed + 40);
  ctx.restore();
}
// Hombre tirado boca arriba (dormido o caído): rayitas de «Z» si duerme. (x, footY) = centro en el suelo; s = largo.
export function acostado(ctx, x, footY, s, t, seed, { dir = 1, col = '#c9a7ff', z = true, triste = false, a = 1 } = {}) {
  if (a <= 0) return;
  const prev = tinta(col), br = Math.sin(t * 1.8) * s * 0.012; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, footY); ctx.scale(dir, 1);
  const L = (p) => p.map(([u, v]) => [u * s, v * s]), lw = Math.max(4, s * 0.012);
  for (const o of [0, 0.05]) { ln(ctx, L([[0.2, -0.06 - o], [0.45, -0.05 - o * 1.6], [0.47, -0.13 - o]]), t, seed + o * 40, { w: lw * 2.6 }); }
  const b = L([[-0.3, -0.02], [-0.3, -0.13], [-0.1, -0.2], [0.12, -0.17], [0.27, -0.11], [0.27, -0.01]]); b[2][1] -= br; b[3][1] -= br;
  fillPoly(ctx, b); ln(ctx, b, t, seed + 2, { w: lw, close: true, sk: 0.4 }); hatch(ctx, b, t, seed + 3, { gap: 12, a: 0.35 });
  ln(ctx, L([[-0.22, -0.12], [-0.08, -0.06], [0.06, -0.13]]), t, seed + 4, { w: lw * 2 });
  const hd = ring(-0.4 * s, -0.105 * s, 0.095 * s, 0.09 * s, 0, TAU, 18); fillPoly(ctx, hd); ln(ctx, hd, t, seed + 5, { w: lw, sk: 0.4 });
  hatch(ctx, ring(-0.42 * s, -0.105 * s, 0.1 * s, 0.095 * s, Math.PI * 0.6, Math.PI * 1.45, 10), t, seed + 6, { gap: 6, a: 0.8 }); ln(ctx, ring(-0.41 * s, -0.105 * s, 0.1 * s, 0.1 * s, Math.PI * 0.6, Math.PI * 1.5, 10), t, seed + 7, { w: lw * 1.4 });
  ln(ctx, ring(-0.38 * s, -0.15 * s, 0.022 * s, 0.012 * s, 0.2, Math.PI - 0.2, 6), t, seed + 8, { w: lw * 0.9 });
  ln(ctx, triste ? L([[-0.325, -0.1], [-0.335, -0.085], [-0.325, -0.072]]) : ring(-0.325 * s, -0.09 * s, 0.013 * s, 0.013 * s + Math.abs(br), 0, TAU, 8), t, seed + 9, { w: lw * 0.9 });
  ctx.restore(); tinta(prev);
  if (z) for (let i = 0; i < 3; i++) { const u = ((t * 0.45 + i / 3) % 1 + 1) % 1; txt(ctx, 'Z', x - dir * s * 0.36 + dir * u * s * 0.16, footY - s * 0.26 - u * s * 0.3, s * (0.07 + 0.05 * u), t, seed + 20 + i, { col, prog: 1, outline: 0.2 }); }
}

// ---------- ley y libros ----------
// Las dos tablas de la ley. s = alto. textos: [izq, der] (renglones); si no hay, rayitas.
export function tablas(ctx, x, footY, s, t, seed, { prog = 1, textos = null, w = 0.62 } = {}) {
  if (prog <= 0) return;
  for (const sg of [-1, 1]) {
    const cx = x + sg * s * (w / 2 + 0.03), hw = s * w / 2, p = [[cx - hw, footY], [cx - hw, footY - s * 0.72], ...ring(cx, footY - s * 0.72, hw, s * 0.27, Math.PI, TAU, 14).slice(1, -1), [cx + hw, footY - s * 0.72], [cx + hw, footY]];
    fillPoly(ctx, p); ln(ctx, p, t, seed + sg, { w: Math.max(4, s * 0.016), close: true, col: '#d9d4c8', prog, sk: 0.5 });
    ln(ctx, p.map(([px, py]) => [lerp(px, cx, 0.09), lerp(py, footY - s * 0.45, 0.07)]), t, seed + 2 + sg, { w: 2.4, close: true, col: '#d9d4c8', alpha: 0.5, prog });
    if (prog < 0.8) continue;
    const T = textos ? textos[sg < 0 ? 0 : 1] : null;
    for (let i = 0; i < 5; i++) { const yy = footY - s * (0.76 - i * 0.145); if (T && T[i]) txt(ctx, T[i], cx, yy, s * 0.09, t, seed + 10 + i + sg * 7, { maxW: hw * 1.75 }); else { ln(ctx, [[cx - hw * 0.7, yy], [cx + hw * (0.66 - 0.25 * hz(seed + i * 3 + sg)), yy + 2]], t, seed + 10 + i + sg * 7, { w: Math.max(3, s * 0.014), col: '#d9d4c8', alpha: 0.75 }); } }
  }
}
// Libro parado con título en la portada (los evangelios).
export function libro(ctx, x, footY, w, h, nombre, t, seed, { prog = 1, col = INK } = {}) {
  if (prog <= 0) return;
  const s = back(prog), W = w * s, H = h * s, sp = W * 0.16;
  const c = [[x - W / 2, footY], [x - W / 2, footY - H], [x + W / 2, footY - H], [x + W / 2, footY]], pg = [[x + W / 2, footY - 4], [x + W / 2 + sp, footY - H * 0.05], [x + W / 2 + sp, footY - H * 0.98], [x + W / 2, footY - H]];
  fillPoly(ctx, pg); ln(ctx, pg, t, seed + 1, { w: 3.5, close: true, col }); for (let i = 1; i < 4; i++) ln(ctx, [[x + W / 2 + sp * i / 4, footY - H * 0.03], [x + W / 2 + sp * i / 4, footY - H * 0.98]], t, seed + 2 + i, { w: 1.6, alpha: 0.6, col });
  fillPoly(ctx, c); ln(ctx, c, t, seed, { w: 6, close: true, col, sk: 0.5 }); ln(ctx, [[x - W * 0.38, footY], [x - W * 0.38, footY - H]], t, seed + 7, { w: 3.5, col });
  ln(ctx, box(x + W * 0.06, footY - H * 0.5, W * 0.72, H * 0.86), t, seed + 8, { w: 2.4, close: true, alpha: 0.6, col });
  txt(ctx, nombre, x + W * 0.06, footY - H * 0.62, H * 0.17, t, seed + 9, { maxW: W * 0.66, col });
  ln(ctx, [[x + W * 0.06, footY - H * 0.42], [x + W * 0.06, footY - H * 0.16]], t, seed + 10, { w: 6, col }); ln(ctx, [[x - W * 0.05, footY - H * 0.34], [x + W * 0.17, footY - H * 0.34]], t, seed + 11, { w: 6, col });
}
// Barda de cárcel: rejas verticales sobre todo el cuadro. a = opacidad.
export function rejas(ctx, y0, y1, t, seed, { n = 7, a = 1, col = PLATA } = {}) {
  for (const y of [y0 + 26, y1 - 26]) { const b = box(540, y, 1180, 34); fillPoly(ctx, b, BG, a); ln(ctx, b, t, seed + y, { w: 4, close: true, col, alpha: a }); }
  for (let i = 0; i < n; i++) { const x = 60 + i * 960 / (n - 1), b = box(x, (y0 + y1) / 2, 26, y1 - y0); fillPoly(ctx, b, BG, a); ln(ctx, b, t, seed + i, { w: 4, close: true, col, alpha: a }); ln(ctx, [[x + 6, y0 + 40], [x + 6, y1 - 40]], t, seed + 20 + i, { w: 2, col, alpha: 0.5 * a }); }
}
// Persona de rodillas: la figura de gente.js cortada en el suelo, con las piernas dobladas hacia atrás.
export function arrodillado(ctx, x, footY, h, t, seed, o = {}) {
  const dir = o.dir ?? 1, col = o.col || '#f2c46d', w = Math.max(4, h * 0.03);
  ln(ctx, [[x - dir * h * 0.04, footY - h * 0.03], [x - dir * h * 0.27, footY - h * 0.02], [x - dir * h * 0.3, footY - h * 0.07]], t, seed + 95, { w, col });
  ctx.save(); ctx.beginPath(); ctx.rect(x - h * 2, footY - h * 2, h * 4, h * 2 + 4); ctx.clip();
  const r = persona(ctx, x, footY + h * 0.2, h, t, seed, { brazos: 'orar', ...o, col, paso: 0 }); ctx.restore();
  return r;
}
// Jesús de cuerpo entero junto a otra gente: mismo dibujo, contorno rojo (el rojo es solo para él).
export const jesus = (ctx, x, foot, h, t, seed, o = {}) => persona(ctx, x, foot, h, t, seed, { tipo: 'hombre', barba: true, barbaL: 1.15, col: RED, cara: 'sereno', ...o });
// Lágrimas que caen de una cabeza (cx, cy = coronilla; r = radio de la cabeza).
export function lagrimas(ctx, cx, cy, r, t, seed, a = 1, dir = 1) {
  for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) {
    const u = ((t * 0.8 + i / 2 + sg * 0.17 + seed * 0.13) % 1 + 1) % 1, x = cx + sg * r * 0.4 + dir * r * 0.1, y = cy + r * (1.02 + u * 0.95), g = r * 0.17;
    ctx.save(); ctx.globalAlpha *= a * (1 - u * 0.6); ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.moveTo(x, y - g * 1.6); ctx.quadraticCurveTo(x + g, y, x, y + g * 0.7); ctx.quadraticCurveTo(x - g, y, x, y - g * 1.6); ctx.fill(); ctx.restore();
  }
}
export { box };
