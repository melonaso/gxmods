// Biblia a Lápiz — gente, animales y lugares para las historias largas (ciudades vivas, caminos, barcos).
// Mismo estilo que lapiz.js: línea blanca temblorosa, relleno negro (tapa lo de atrás) y sombreado a lápiz.
// Todo en coordenadas lógicas; (x, footY) = pie del objeto al centro.
import { BG, INK, GOLD, RED, clamp, hz, lerp, ln, ring, xf, fillPoly, hatch, cordero, TINTA, tinta } from './lapiz.js';

// Colores de contorno por tipo de persona (tonos de gis sobre negro; nunca rojo: el rojo es solo para Jesús).
// o.col fija uno; si no, se elige de la lista del tipo con la semilla (cada persona sale siempre del mismo color).
export const COLORES = {
  hombre: ['#f2c46d', '#b5e06b', '#c9a7ff', '#ffb36b', '#7fe0d0'],
  mujer: ['#ff9ec7', '#c9a7ff', '#7fe0d0', '#ffd27f'],
  nino: ['#ffe066', '#8ee08e', '#ffb36b', '#7fe0d0'],
  nina: ['#ff9ec7', '#ffe066', '#c9a7ff', '#7fe0d0'],
  anciano: ['#e8d5a8', '#d9c9ff'],
  marinero: ['#6fe0b0', '#57d3c1'],
  capitan: ['#ffb36b'],
  rey: ['#c9a0ff'],
  luto: ['#c9b28f'],   // tela áspera (de luto)
};
export function colorDe(tipo, seed, luto) {
  const l = COLORES[luto ? 'luto' : tipo] || COLORES.hombre;
  return l[Math.floor(hz(seed * 2.71 + 0.37) * l.length) % l.length];
}

const TAU = Math.PI * 2;

// ---------- personas ----------
// persona: figura con túnica, de cuerpo entero, que puede caminar (paso = pasos por segundo; 0 = quieta).
// o.tipo: 'hombre' | 'mujer' | 'nino' | 'nina' | 'anciano' | 'marinero' | 'rey' | 'capitan'
// o.dir: 1 mira/camina a la derecha, −1 a la izquierda. o.cara: 'feliz' | 'sereno' | 'serio' | 'triste' | 'miedo' | 'grito'
// o.brazos: 'normal' | 'arriba' | 'remar' | 'jalar' | 'carga' | 'mano' (dar la mano hacia dir) | 'orar' | 'senalar' | 'cabeza'
// o.baston, o.cantaro (en la cabeza), o.canasta (en el brazo), o.luto (túnica de tela áspera), o.prog, o.fase
// o.gorro (gorro frigio de los magos, como en los mosaicos antiguos), o.barbaL (largo de la barba: 1 normal, 2 muy larga)
// Devuelve { manoI, manoD, cabeza } para unir manos (padres e hijos) o poner cosas.
export function persona(ctx, x, footY, h, t, seed, o = {}) {
  const tipo = o.tipo ?? 'hombre', dir = o.dir ?? 1, R = (k) => hz(seed * 1.37 + k * 5.11);
  const nino = tipo === 'nino' || tipo === 'nina', mujer = tipo === 'mujer' || tipo === 'nina';
  const barba = o.barba ?? (tipo === 'anciano' || tipo === 'rey' || tipo === 'capitan' || (tipo === 'hombre' && R(1) < 0.75) || (tipo === 'marinero' && R(1) < 0.5));
  const paso = o.paso ?? 0, ph = (o.fase ?? R(2) * TAU) + t * paso * Math.PI;
  const sw = paso ? Math.sin(ph) : 0, bob = paso ? Math.abs(Math.cos(ph)) * h * 0.012 : Math.sin(t * 1.6 + seed) * h * 0.004;
  const r = h * (nino ? 0.11 : 0.082), lw = Math.max(2.4, h * 0.011);
  const y0 = footY - bob, hemY = footY - h * (mujer || tipo === 'rey' ? 0.07 : tipo === 'marinero' ? 0.3 : 0.2);
  const shY = footY - h + r * 2.25, waist = lerp(shY, hemY, 0.38), shw = h * (nino ? 0.2 : 0.23) * (tipo === 'rey' ? 1.12 : 1), hw = h * (mujer || tipo === 'rey' ? 0.34 : 0.28);
  const a = o.alpha ?? 1;
  if (a <= 0) return {};
  const prevInk = tinta(o.col || colorDe(tipo, seed, o.luto));
  ctx.save(); ctx.globalAlpha *= a * clamp((o.prog ?? 1) / 0.25);
  ctx.translate(0, -bob);
  // piernas (debajo de la túnica): dos líneas por pierna, sandalias
  const leg = (side, ang) => {
    const hip = [x + side * h * 0.045, hemY - h * 0.08], L = footY - hip[1];
    const fx = hip[0] + Math.sin(ang) * L * dir, fy = hip[1] + Math.cos(ang) * L;
    const off = h * 0.018;
    ln(ctx, [[hip[0] - off, hip[1]], [fx - off, fy]], t, seed + 10 + side, { w: lw });
    ln(ctx, [[hip[0] + off, hip[1]], [fx + off, fy]], t, seed + 12 + side, { w: lw });
    const foot = [[fx - off * 1.4, fy], [fx + dir * h * 0.06, fy + 1], [fx + dir * h * 0.06, fy - h * 0.014], [fx - off * 1.4, fy - h * 0.02]];
    fillPoly(ctx, foot, TINTA.c, 0.9);
  };
  leg(-1, sw * 0.32); leg(1, -sw * 0.32);
  // brazos (el de atrás primero)
  const sh = (side) => [x + side * shw / 2, shY + h * 0.03];
  const armLen = h * 0.16;
  const pose = o.brazos ?? 'normal';
  const armAng = (side) => {   // [ángulo del brazo, ángulo del antebrazo] desde la vertical hacia abajo, positivo = hacia dir
    const back = side === -dir;
    switch (pose) {
      case 'arriba': return back ? [-2.5, -2.85] : [2.5, 2.85];
      case 'remar': { const c = Math.sin(t * 3 + seed); return [1.0 + 0.35 * c, 1.5 + 0.3 * c]; }
      case 'jalar': { const c = Math.sin(t * 2.4 + seed); return [1.3 + 0.2 * c, 1.1 + 0.25 * c]; }
      case 'orar': return [0.35, 2.4];
      case 'cabeza': return back ? [-2.5, -3.7] : [2.5, 3.7];
      case 'carga': return back ? [0.2 - sw * 0.3, 0.4] : [0.15, 1.9];
      case 'mano': return back ? [-sw * 0.4, -sw * 0.3 + 0.2] : [0.55, 0.6];
      case 'senalar': return back ? [-sw * 0.3, 0.3] : [1.55, 1.6];
      default: return [(back ? 1 : -1) * sw * 0.45, (back ? 1 : -1) * sw * 0.45 + 0.35];
    }
  };
  const arm = (side) => {
    const [a1, a2] = armAng(side), s0 = sh(side);
    const el = [s0[0] + Math.sin(a1) * armLen * dir, s0[1] + Math.cos(a1) * armLen];
    const hd = [el[0] + Math.sin(a2) * armLen * dir, el[1] + Math.cos(a2) * armLen];
    const sleeve = [s0, [lerp(s0[0], el[0], 0.55), lerp(s0[1], el[1], 0.55)]];
    ln(ctx, [s0, el, hd], t, seed + 20 + side, { w: lw * 2.6, col: TINTA.c });
    ln(ctx, [s0, el, hd], t, seed + 22 + side, { w: lw * 1.2, col: BG, j: 0.6 });
    ln(ctx, sleeve, t, seed + 24 + side, { w: lw * 3.4, col: TINTA.c, j: 0.8 });
    ln(ctx, sleeve, t, seed + 26 + side, { w: lw * 1.8, col: BG, j: 0.5 });
    fillPoly(ctx, ring(hd[0], hd[1], h * 0.017, h * 0.017, 0, TAU, 8)); ln(ctx, ring(hd[0], hd[1], h * 0.017, h * 0.017, 0, TAU, 8), t, seed + 28 + side, { w: lw * 0.9, j: 0.5 });
    return hd;
  };
  const backSide = -dir, frontSide = dir;
  const hb = arm(backSide);
  // túnica
  const tun = [[x - h * 0.05, shY - h * 0.005], [x - shw / 2, shY + h * 0.02], [x - shw / 2 - h * 0.012, waist], [x - hw / 2, hemY], [x + hw / 2, hemY],
    [x + shw / 2 + h * 0.012, waist], [x + shw / 2, shY + h * 0.02], [x + h * 0.05, shY - h * 0.005]];
  if (paso) { tun[3][0] += sw * h * 0.015 * dir; tun[4][0] += sw * h * 0.015 * dir; }
  fillPoly(ctx, tun); ln(ctx, tun, t, seed + 30, { w: lw * 1.2, close: true, sk: 0.45 });
  hatch(ctx, [[x + dir * shw * 0.18, shY + h * 0.03], tun[dir > 0 ? 6 : 1], tun[dir > 0 ? 5 : 2], tun[dir > 0 ? 4 : 3], [x + dir * hw * 0.2, hemY]], t, seed + 31,
    { gap: Math.max(4, h * 0.022), a: 0.4, w: Math.max(1.2, lw * 0.55) });
  if (o.luto) hatch(ctx, tun, t, seed + 32, { gap: Math.max(4, h * 0.018), a: 0.55, cross: true, w: Math.max(1.1, lw * 0.5) });
  for (let i = -1; i <= 1; i += 2) ln(ctx, [[x + i * shw * 0.2, waist + h * 0.03], [x + i * hw * 0.22, hemY - h * 0.01]], t, seed + 33 + i, { w: lw * 0.6, alpha: 0.6 });   // pliegues
  // faja o cinturón
  ln(ctx, [[x - shw / 2 - h * 0.01, waist], [x + shw / 2 + h * 0.01, waist + h * 0.004]], t, seed + 36, { w: lw * (tipo === 'rey' ? 2.2 : 1.5), col: tipo === 'rey' ? GOLD : TINTA.c });
  if (tipo === 'rey') {   // manto real con borde
    ln(ctx, [[x - shw / 2, shY + h * 0.02], [x - hw / 2 - h * 0.03, hemY + h * 0.02]], t, seed + 37, { w: lw * 1.3, col: GOLD });
    ln(ctx, [[x + shw / 2, shY + h * 0.02], [x + hw / 2 + h * 0.03, hemY + h * 0.02]], t, seed + 38, { w: lw * 1.3, col: GOLD });
  }
  if (tipo === 'marinero') ln(ctx, [[x - shw * 0.45, shY + h * 0.06], [x + shw * 0.45, waist - h * 0.02]], t, seed + 39, { w: lw, alpha: 0.7 });   // cinta cruzada
  // cuello en V
  ln(ctx, [[x - h * 0.045, shY], [x, shY + h * 0.06], [x + h * 0.045, shY]], t, seed + 40, { w: lw * 0.9 });
  // cabeza
  const hx = x + dir * h * 0.008, hy = shY - r * 1.05;
  const ret = { cabeza: [hx, hy - r] };
  if (mujer || o.manto) {   // manto que cae a los hombros (detrás de la cabeza)
    const veil = [[hx - r * 1.2, hy - r * 0.3], [hx - r * 1.35, hy + r * 0.8], [x - shw / 2 - h * 0.01, shY + h * 0.06], [x + shw / 2 + h * 0.01, shY + h * 0.06], [hx + r * 1.35, hy + r * 0.8], [hx + r * 1.2, hy - r * 0.3]];
    fillPoly(ctx, veil); ln(ctx, veil.slice(0, 3), t, seed + 41, { w: lw }); ln(ctx, veil.slice(3), t, seed + 42, { w: lw });
  }
  const head = ring(hx, hy, r * 0.94, r, 0, TAU, 18);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 43, { w: lw * 1.1, sk: 0.35 });
  const face = o.cara ?? 'feliz';
  if (barba) {
    const L = r * (tipo === 'anciano' ? 1.55 : 1.15 + R(3) * 0.3) * (o.barbaL ?? 1);
    const bp = [[hx - r * 0.88, hy + r * 0.05], [hx - r * 0.5, hy + r * 0.32], [hx, hy + r * 0.3], [hx + r * 0.5, hy + r * 0.32], [hx + r * 0.88, hy + r * 0.05],
      [hx + r * 0.7, hy + r * 0.78], [hx + r * 0.25, hy + L * 0.95], [hx, hy + L], [hx - r * 0.25, hy + L * 0.95], [hx - r * 0.7, hy + r * 0.78]];
    fillPoly(ctx, bp); ln(ctx, bp, t, seed + 44, { w: lw * 0.9, close: true, j: 0.8 });
    hatch(ctx, bp, t, seed + 45, { gap: Math.max(3, r * 0.2), ang: 1.4, a: tipo === 'anciano' ? 0.3 : 0.55, w: Math.max(1, lw * 0.45) });
  }
  // pelo o tocado
  if (o.gorro) {   // gorro frigio: copa blanda con la punta doblada hacia adelante
    const g = [[-1.02, -0.25], [-0.98, -0.9], [-0.55, -1.4], [0.1, -1.62], [0.7, -1.5], [0.98, -1.12], [0.7, -1.02], [0.86, -0.78], [1.02, -0.25]].map(([u, v]) => [hx + u * dir * r, hy + v * r]);
    fillPoly(ctx, g); ln(ctx, g, t, seed + 46, { w: lw * 1.1, close: true, sk: 0.35 });
    hatch(ctx, g, t, seed + 47, { gap: Math.max(3, r * 0.17), a: 0.45, w: Math.max(1, lw * 0.5) });
    ln(ctx, [[hx - r * 1.02, hy - r * 0.3], [hx, hy - r * 0.44], [hx + r * 1.02, hy - r * 0.3]], t, seed + 48, { w: lw * 2 });
  } else if (tipo === 'marinero') {
    ln(ctx, [[hx - r * 0.98, hy - r * 0.38], [hx, hy - r * 0.52], [hx + r * 0.98, hy - r * 0.38]], t, seed + 46, { w: lw * 2.2 });   // banda
    ln(ctx, [[hx - dir * r * 0.9, hy - r * 0.4], [hx - dir * r * 1.4, hy - r * 0.1 + Math.sin(t * 5) * r * 0.1]], t, seed + 47, { w: lw * 1.4 });
    hatch(ctx, ring(hx, hy, r, r, Math.PI * 1.05, Math.PI * 1.95, 10), t, seed + 48, { gap: Math.max(3, r * 0.2), a: 0.6, w: Math.max(1, lw * 0.5) });
  } else if (mujer || o.manto) {
    const cap = ring(hx, hy - r * 0.05, r * 1.18, r * 1.18, Math.PI * 1.0, Math.PI * 2.0, 14);
    fillPoly(ctx, cap); ln(ctx, cap, t, seed + 49, { w: lw });
    ln(ctx, [[hx - r * 0.95, hy - r * 0.35], [hx, hy - r * 0.48], [hx + r * 0.95, hy - r * 0.35]], t, seed + 50, { w: lw * 1.2 });
    if (mujer && !nino) for (let i = 0; i < 3; i++) ln(ctx, [[hx - r * 0.85 + i * r * 0.1, hy - r * 0.3], [hx - r * 0.95 + i * r * 0.08, hy + r * 0.5]], t, seed + 51 + i, { w: lw * 0.6, alpha: 0.7 });   // pelo bajo el manto
  } else if (tipo !== 'anciano') {
    const hp = [];
    for (let i = 0; i < 7; i++) { const an = Math.PI * (1.05 + i * 0.15); hp.push([hx + Math.cos(an) * r * 1.06, hy + Math.sin(an) * r * 1.06 - (i % 2) * r * 0.12]); }
    fillPoly(ctx, [...hp, [hx + r * 0.9, hy - r * 0.35], [hx - r * 0.9, hy - r * 0.35]]);
    ln(ctx, hp, t, seed + 54, { w: lw * 1.2 });
    hatch(ctx, ring(hx, hy, r, r, Math.PI * 1.05, Math.PI * 1.95, 10), t, seed + 55, { gap: Math.max(3, r * 0.18), a: 0.65, w: Math.max(1, lw * 0.5) });
  } else {   // anciano: calvo con pelo a los lados
    for (const sg of [-1, 1]) ln(ctx, [[hx + sg * r * 0.95, hy - r * 0.2], [hx + sg * r * 1.05, hy + r * 0.2]], t, seed + 56 + sg, { w: lw * 1.6, alpha: 0.7 });
  }
  if ((tipo === 'rey' && o.corona !== false) || o.corona) {   // o.corona: false quita la del rey
    const cy0 = hy - r * 0.92, cw = r * 0.78;
    const cr = [[hx - cw, cy0], [hx - cw, cy0 - r * 0.5], [hx - cw * 0.5, cy0 - r * 0.22], [hx, cy0 - r * 0.62], [hx + cw * 0.5, cy0 - r * 0.22], [hx + cw, cy0 - r * 0.5], [hx + cw, cy0]];
    fillPoly(ctx, cr, GOLD, 0.92); ln(ctx, cr, t, seed + 58, { w: lw, close: true, col: GOLD });
  }
  if (tipo === 'capitan') {
    const hat = [[hx - r * 1.1, hy - r * 0.45], [hx - r * 0.7, hy - r * 1.3], [hx + r * 0.7, hy - r * 1.3], [hx + r * 1.1, hy - r * 0.45]];
    fillPoly(ctx, hat); ln(ctx, hat, t, seed + 59, { w: lw, close: true }); hatch(ctx, hat, t, seed + 60, { gap: Math.max(3, r * 0.2), a: 0.55, w: Math.max(1, lw * 0.5) });
  }
  // cara: ojos (miran hacia dir), cejas, nariz, boca
  const ey = hy - r * 0.1, ex = r * 0.34, lk = dir * r * 0.12;
  const blink = o.ojos === 'cerrados' || ((t + R(4) * 5) % 3.3) < 0.12;   // o.ojos: 'cerrados' (dormido u orando)
  const brow = face === 'triste' || face === 'miedo' ? 0.12 : face === 'serio' ? -0.06 : face === 'sereno' ? 0.05 : 0;
  for (const sg of [-1, 1]) {
    ln(ctx, [[hx + sg * ex - r * 0.16 + lk, ey - r * 0.26 + sg * brow * r * -1], [hx + sg * ex + r * 0.16 + lk, ey - r * 0.3 + sg * brow * r]], t, seed + 61 + sg, { w: lw * 0.8, j: 0.5 });
    if (blink && face !== 'miedo') ln(ctx, [[hx + sg * ex - r * 0.09 + lk, ey], [hx + sg * ex + r * 0.09 + lk, ey]], t, seed + 63 + sg, { w: lw * 0.7, j: 0.3 });
    else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + sg * ex + lk, ey, Math.max(1.4, r * (face === 'miedo' ? 0.13 : 0.1)), 0, TAU); ctx.fill(); }
  }
  ln(ctx, [[hx + lk * 1.4, ey + r * 0.05], [hx + lk * 1.4 + dir * r * 0.16, hy + r * 0.24], [hx + lk * 0.6, hy + r * 0.28]], t, seed + 65, { w: lw * 0.7, j: 0.4 });
  const my = hy + r * (barba ? 0.5 : 0.48), mx = hx + lk;
  if (barba) fillPoly(ctx, ring(mx, my, r * 0.24, r * 0.12, 0, TAU, 8));
  if (face === 'feliz') ln(ctx, ring(mx, my - r * 0.1, r * 0.26, r * 0.16, Math.PI * 0.12, Math.PI * 0.88, 7), t, seed + 66, { w: lw * 0.85, j: 0.4 });
  else if (face === 'sereno') ln(ctx, ring(mx, my - r * 0.06, r * 0.2, r * 0.08, Math.PI * 0.12, Math.PI * 0.88, 6), t, seed + 66, { w: lw * 0.85, j: 0.3 });   // calma: sonrisa apenas
  else if (face === 'triste') ln(ctx, ring(mx, my + r * 0.08, r * 0.22, r * 0.12, Math.PI * 1.15, Math.PI * 1.85, 7), t, seed + 66, { w: lw * 0.85, j: 0.4 });
  else if (face === 'miedo' || face === 'grito') { fillPoly(ctx, ring(mx, my, r * 0.13, r * (face === 'grito' ? 0.2 : 0.14), 0, TAU, 10), INK, 0.9); }
  else ln(ctx, [[mx - r * 0.18, my], [mx + r * 0.18, my + r * 0.01]], t, seed + 66, { w: lw * 0.85, j: 0.3 });
  if (face === 'feliz' && !barba) for (const sg of [-1, 1]) ln(ctx, ring(hx + sg * r * 0.55 + lk, hy + r * 0.2, r * 0.12, r * 0.06, 0, Math.PI, 4), t, seed + 67 + sg, { w: lw * 0.5, alpha: 0.5, j: 0.2 });   // cachetes
  // brazo de adelante encima de la túnica
  const hf = arm(frontSide);
  ret.manoI = dir > 0 ? hb : hf; ret.manoD = dir > 0 ? hf : hb; ret.manoAdelante = hf; ret.manoAtras = hb;
  if (o.baston) {
    const top = [hf[0] + dir * h * 0.02, hf[1] - h * 0.18], bot = [hf[0] + dir * h * 0.06, footY];
    ln(ctx, [top, bot], t, seed + 70, { w: lw * 1.4, sk: 0.3 });
    ln(ctx, ring(top[0] - dir * h * 0.025, top[1], h * 0.025, h * 0.03, Math.PI, TAU * 0.95, 7), t, seed + 71, { w: lw * 1.3 });
  }
  if (o.cantaro) {   // cántaro en la cabeza (sostenido con la mano)
    const cx0 = hx, cy0 = hy - r * 1.05, s = r * 1.1;
    const jar = [[cx0 - s * 0.35, cy0], [cx0 - s * 0.7, cy0 - s * 0.6], [cx0 - s * 0.45, cy0 - s * 1.1], [cx0 - s * 0.2, cy0 - s * 1.25], [cx0 + s * 0.2, cy0 - s * 1.25], [cx0 + s * 0.45, cy0 - s * 1.1], [cx0 + s * 0.7, cy0 - s * 0.6], [cx0 + s * 0.35, cy0]];
    fillPoly(ctx, jar); ln(ctx, jar, t, seed + 72, { w: lw, close: true }); hatch(ctx, jar.slice(4).concat([[cx0, cy0]]), t, seed + 73, { gap: 5, a: 0.5, w: 1.3 });
    ln(ctx, [[cx0 - s * 0.6, cy0 - s * 0.8], [cx0 + s * 0.6, cy0 - s * 0.8]], t, seed + 74, { w: lw * 0.6, alpha: 0.7 });
  }
  if (o.canasta) {
    const c0 = ret.manoAdelante, s = h * 0.07;
    const bk = [[c0[0] - s, c0[1] + s * 0.2], [c0[0] + s, c0[1] + s * 0.2], [c0[0] + s * 0.8, c0[1] + s * 1.2], [c0[0] - s * 0.8, c0[1] + s * 1.2]];
    fillPoly(ctx, bk); ln(ctx, bk, t, seed + 75, { w: lw, close: true }); hatch(ctx, bk, t, seed + 76, { gap: 4, a: 0.6, cross: true, w: 1.1 });
    for (let i = 0; i < 3; i++) { const fr = ring(c0[0] - s * 0.5 + i * s * 0.5, c0[1] + s * 0.05, s * 0.28, s * 0.26, 0, TAU, 8); fillPoly(ctx, fr); ln(ctx, fr, t, seed + 77 + i, { w: lw * 0.7 }); }
  }
  ctx.restore();
  tinta(prevInk);
  return ret;
}

// Une dos manos con un trazo corto (padres que llevan al niño de la mano).
export function manos(ctx, a, b, t, seed) {
  if (!a || !b) return;
  ln(ctx, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 6], b], t, seed, { w: 4 });
}

// ---------- animales ----------
function patas(ctx, xs, top, footY, t, seed, ph, paso, lw, dir) {
  xs.forEach((lx, i) => {
    const a = paso ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.3 : 0;
    const fx = lx + Math.sin(a) * (footY - top) * dir;
    ln(ctx, [[lx, top], [lerp(lx, fx, 0.5) - dir * 4, (top + footY) / 2], [fx, footY]], t, seed + i, { w: lw, alpha: i % 2 ? 0.75 : 1 });
    fillPoly(ctx, [[fx - 7, footY - 10], [fx + 7, footY - 10], [fx + 8, footY], [fx - 8, footY]], INK, 0.9);
  });
}

// Contorno de una pata con grosor (dos líneas) que dobla en la rodilla; pezuña negra.
function pata(ctx, top, knee, foot, wd, t, seed, a = 1, lw = 4) {
  const off = (p, q, k) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * k, p[1] + dx / L * k]; };
  const L1 = [off(top, knee, wd), off(knee, foot, wd * 0.75), off(foot, knee, -wd * 0.6)];
  const R1 = [off(top, knee, -wd), off(knee, foot, -wd * 0.75), off(foot, knee, wd * 0.6)];
  const poly = [L1[0], L1[1], [foot[0] - wd * 0.7, foot[1] - wd * 0.9], [foot[0] + wd * 0.7, foot[1] - wd * 0.9], R1[1], R1[0]];
  ctx.save(); ctx.globalAlpha *= a;
  fillPoly(ctx, poly); ln(ctx, [L1[0], L1[1], [foot[0] - wd * 0.7, foot[1] - wd * 0.9]], t, seed, { w: lw }); ln(ctx, [R1[0], R1[1], [foot[0] + wd * 0.7, foot[1] - wd * 0.9]], t, seed + 1, { w: lw });
  fillPoly(ctx, [[foot[0] - wd * 0.8, foot[1] - wd * 1.1], [foot[0] + wd * 0.8, foot[1] - wd * 1.1], [foot[0] + wd * 0.95, foot[1]], [foot[0] - wd * 0.95, foot[1]]], INK, 0.95);
  ctx.restore();
}
// Patas que caminan: xs = posiciones de cadera; las de atrás (índices impares) más tenues.
export function andar(ctx, xs, top, len, t, seed, ph, paso, wd, lw, kneeDir = 1) {
  xs.forEach((lx, i) => {
    const a = paso ? Math.sin(ph + (i < 2 ? 0 : Math.PI) + (i % 2 ? Math.PI : 0)) * 0.28 : 0;
    const foot = [lx + Math.sin(a) * len, top + Math.cos(a) * len];
    const knee = [lerp(lx, foot[0], 0.5) + kneeDir * len * 0.04 + Math.max(0, a) * len * 0.15, lerp(top, foot[1], 0.5)];
    pata(ctx, [lx, top], knee, foot, wd, t, seed + i * 3, i % 2 ? 0.7 : 1, lw);
  });
}
// Polígono «gordo» a partir de una línea central (cuello, cola): ancho w0 al inicio y w1 al final.
export function tubo(pts, w0, w1) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (pts.length - 1)) / 2;
    L.push([p[0] - dy / n * w, p[1] + dx / n * w]); R.push([p[0] + dy / n * w, p[1] - dx / n * w]);
  });
  return [...L, ...R.reverse()];
}

// Burro con alforjas (carga). s = escala (largo ≈ 330·s). Mira a la derecha con dir = 1.
export function burro(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, carga = true, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI, bob = paso ? Math.abs(Math.cos(ph)) * 4 : 0;
  ctx.save(); ctx.translate(x, footY - bob * s); ctx.scale(dir * s, s);
  const lw = 4 / Math.max(0.5, s);
  andar(ctx, [-80, 75, -58, 98], -120, 120 + bob, t, seed, ph, paso, 11, lw);
  const body = ring(5, -150, 125, 52, 0, TAU, 30).map(([px, py]) => [px, py + (py < -150 ? Math.max(0, Math.abs(px) - 60) * 0.12 : 0)]);
  const tail = tubo([[-118, -165], [-140, -140 + Math.sin(t * 3 + seed) * 6], [-148, -100]], 9, 5);
  fillPoly(ctx, tail); ln(ctx, tail, t, seed + 40, { w: lw * 0.8, close: true });
  ln(ctx, [[-148, -100], [-158, -80], [-148, -84], [-140, -78]], t, seed + 41, { w: lw * 1.3 });
  fillPoly(ctx, body); ln(ctx, body, t, seed + 10, { w: lw * 1.2, close: true, sk: 0.45 });
  hatch(ctx, ring(5, -138, 115, 40, 0.1, Math.PI - 0.1, 14), t, seed + 11, { gap: 8, a: 0.4, w: 1.6 });
  const neck = tubo([[95, -168], [130, -215], [150, -240]], 62, 40);
  fillPoly(ctx, neck); ln(ctx, neck, t, seed + 12, { w: lw * 1.2, close: true });
  for (let i = 0; i < 7; i++) { const u = i / 6, px = lerp(88, 140, u), py = lerp(-190, -262, u); ln(ctx, [[px, py], [px - 10, py - 12]], t, seed + 50 + i, { w: lw * 0.9 }); }   // crin parada
  const head = xf(ring(0, 0, 58, 25, 0, TAU, 20).map(([px, py]) => [px, py * (px > 20 ? 0.85 : 1)]), 178, -228, 0.75, 1);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 13, { w: lw * 1.2, close: true, sk: 0.4 });
  const ear = (dx, rot) => { const e = xf(ring(0, -34, 9, 34, 0, TAU, 12), 150 + dx, -250, rot + Math.sin(t * 2 + seed + dx) * 0.06, 1); fillPoly(ctx, e); ln(ctx, e, t, seed + 14 + dx, { w: lw, close: true }); ln(ctx, xf([[0, -8], [0, -56]], 150 + dx, -250, rot, 1), t, seed + 16 + dx, { w: 1.6, alpha: 0.6 }); };
  ear(-10, -0.5); ear(8, -0.2);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(172, -238, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = BG; ctx.beginPath(); ctx.arc(173.5, -239.5, 1.6, 0, TAU); ctx.fill();
  ln(ctx, ring(207, -195, 9, 6, 0, TAU, 8), t, seed + 17, { w: lw * 0.7 });
  ln(ctx, ring(205, -186, 14, 8, 0.2, Math.PI - 0.2, 6), t, seed + 18, { w: lw * 0.7, alpha: 0.7 });
  if (carga) {
    const blanket = [[-60, -205], [60, -205], [66, -150], [-66, -150]];
    fillPoly(ctx, blanket); ln(ctx, blanket, t, seed + 20, { w: lw, close: true }); hatch(ctx, blanket, t, seed + 21, { gap: 7, a: 0.45, ang: 0.6, w: 1.4 });
    for (const dx of [-35, 30]) {
      const bag = ring(dx, -135, 30, 38, 0, TAU, 14);
      fillPoly(ctx, bag); ln(ctx, bag, t, seed + 22 + dx, { w: lw, close: true }); hatch(ctx, bag, t, seed + 24 + dx, { gap: 6, a: 0.5, cross: true, w: 1.2 });
    }
  }
  ctx.restore();
}

// Camello con joroba y cuello en S. s = escala (alto ≈ 400·s).
export function camello(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI, bob = paso ? Math.abs(Math.cos(ph)) * 5 : 0;
  ctx.save(); ctx.translate(x, footY - bob * s); ctx.scale(dir * s, s);
  const lw = 4 / Math.max(0.5, s);
  andar(ctx, [-95, 85, -70, 108], -215, 215 + bob, t, seed, ph, paso, 12, lw, -1);
  const tail = tubo([[-140, -265], [-158, -230], [-155, -195]], 10, 5); fillPoly(ctx, tail); ln(ctx, tail, t, seed + 40, { w: lw * 0.8, close: true });
  const body = ring(0, -258, 145, 55, 0, TAU, 30);
  const hump = ring(-15, -300, 75, 70, Math.PI, TAU, 16);
  const bodyAll = [...body.filter(([, py]) => py > -285), ...hump.reverse()];
  fillPoly(ctx, body); fillPoly(ctx, ring(-15, -296, 75, 70, Math.PI, TAU, 16).concat([[60, -290], [-90, -290]]));
  ln(ctx, ring(0, -258, 145, 55, -0.35, Math.PI + 0.35, 20), t, seed + 10, { w: lw * 1.2, sk: 0.45 });
  ln(ctx, ring(-15, -296, 75, 70, Math.PI * 1.02, TAU * 0.99, 16), t, seed + 11, { w: lw * 1.2, sk: 0.45 });
  ln(ctx, [[-145, -262], [-138, -285], [-88, -292]], t, seed + 12, { w: lw * 1.2 }); ln(ctx, [[58, -292], [110, -285], [140, -270]], t, seed + 13, { w: lw * 1.2 });
  void bodyAll;
  hatch(ctx, ring(0, -248, 130, 42, 0.15, Math.PI - 0.15, 14), t, seed + 14, { gap: 8, a: 0.4, w: 1.6 });
  const neckC = [[125, -262], [170, -238], [200, -260], [212, -320], [228, -355]];
  const neck = tubo(neckC, 58, 34); fillPoly(ctx, neck); ln(ctx, neck, t, seed + 15, { w: lw * 1.2, close: true });
  const head = xf(ring(0, 0, 46, 24, 0, TAU, 18).map(([px, py]) => [px, py * (px > 15 ? 0.8 : 1)]), 252, -360, 0.2, 1);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 16, { w: lw * 1.2, close: true, sk: 0.4 });
  const ear = xf(ring(0, -12, 7, 14, 0, TAU, 10), 226, -380, -0.5, 1); fillPoly(ctx, ear); ln(ctx, ear, t, seed + 17, { w: lw * 0.9, close: true });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(250, -370, 5, 0, TAU); ctx.fill();
  ln(ctx, [[246, -378], [258, -380]], t, seed + 18, { w: lw * 0.8 });   // ceja
  ln(ctx, ring(292, -352, 10, 6, 0.2, Math.PI - 0.2, 6), t, seed + 19, { w: lw * 0.7 });
  // manta sobre la joroba con flecos
  const rug = ring(-15, -300, 82, 76, Math.PI * 1.15, Math.PI * 1.85, 12).concat([[45, -262], [-75, -262]]);
  fillPoly(ctx, rug); ln(ctx, rug, t, seed + 20, { w: lw, close: true }); hatch(ctx, rug, t, seed + 21, { gap: 7, a: 0.5, ang: 0.6, w: 1.4 });
  for (let i = 0; i < 7; i++) ln(ctx, [[-72 + i * 19, -262], [-74 + i * 19, -246]], t, seed + 22 + i, { w: 2 });
  ctx.restore();
}

// Buey (o vaca) con cuernos, joroba y papada. s = escala (largo ≈ 360·s).
export function buey(ctx, x, footY, s, t, seed, { dir = 1, paso = 0, fase = 0 } = {}) {
  const ph = fase + t * paso * Math.PI;
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir * s, s);
  const lw = 4 / Math.max(0.5, s);
  andar(ctx, [-105, 80, -80, 105], -110, 110, t, seed, ph, paso, 16, lw);
  const tail = tubo([[-150, -185], [-172, -140 + Math.sin(t * 2 + seed) * 8], [-170, -85]], 8, 5); fillPoly(ctx, tail); ln(ctx, tail, t, seed + 40, { w: lw * 0.8, close: true });
  fillPoly(ctx, ring(-170, -80, 9, 16, 0, TAU, 8), INK, 0.9);
  const body = ring(0, -160, 158, 66, 0, TAU, 32).map(([px, py]) => [px, py - (py < -160 && px > 40 ? (px - 40) * 0.22 : 0) + (py > -160 ? Math.pow(Math.abs(px) / 158, 6) * -20 : 0)]);
  fillPoly(ctx, body); ln(ctx, body, t, seed + 10, { w: lw * 1.3, close: true, sk: 0.5 });
  for (let i = 0; i < 3; i++) { const sp = ring(-90 + i * 75, -175 + (i % 2) * 18, 28 + i * 3, 20, hz(seed + i), TAU + hz(seed + i), 12).map(([px, py], k) => [px + (hz(seed + i * 9 + k) - 0.5) * 8, py]); hatch(ctx, sp, t, seed + 60 + i, { gap: 5, a: 0.75, cross: true, w: 1.4 }); ln(ctx, sp, t, seed + 70 + i, { w: 2, close: true, alpha: 0.6 }); }
  hatch(ctx, ring(0, -145, 145, 50, 0.15, Math.PI - 0.15, 14), t, seed + 11, { gap: 8, a: 0.4, w: 1.6 });
  const dew = [[140, -150], [150, -110], [175, -100], [180, -140]]; fillPoly(ctx, dew); ln(ctx, dew.slice(0, 3), t, seed + 12, { w: lw });
  const head = [[150, -215], [195, -222], [228, -195], [238, -140], [228, -112], [195, -108], [168, -135], [148, -175]];
  fillPoly(ctx, head); ln(ctx, head, t, seed + 13, { w: lw * 1.2, close: true, sk: 0.4 });
  const muz = ring(222, -122, 26, 18, 0, TAU, 12); fillPoly(ctx, muz); ln(ctx, muz, t, seed + 14, { w: lw * 0.9, close: true });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(214, -124, 3.5, 0, TAU); ctx.arc(232, -124, 3.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(200, -180, 5.5, 0, TAU); ctx.fill();
  for (const [hx, sg] of [[170, -1], [205, 1]]) ln(ctx, [[hx, -215], [hx + sg * 22, -240], [hx + sg * 10, -262]], t, seed + 15 + sg, { w: lw * 1.8 });
  const ear = [[160, -200], [128, -195], [150, -185]]; fillPoly(ctx, ear); ln(ctx, ear, t, seed + 18, { w: lw, close: true });
  ctx.restore();
}

// Oveja pequeña (usa el cordero de lapiz.js a escala).
export function oveja(ctx, x, footY, s, t, seed, { mirar = 0, dir = 1 } = {}) {
  ctx.save(); ctx.translate(x, 0); ctx.scale(dir, 1);
  cordero(ctx, 0, footY - 165 * s, s, t, seed, 1, { mirar });
  ctx.restore();
}

// Perrito.
export function perro(ctx, x, footY, s, t, seed, { dir = 1, paso = 0 } = {}) {
  const ph = t * paso * Math.PI;
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir * s, s);
  const lw = 3.5 / Math.max(0.5, s);
  patas(ctx, [-50, 40, -35, 55], -50, 0, t, seed, ph, paso, lw, 1);
  const body = [[-70, -85], [40, -88], [70, -80], [72, -55], [-65, -50], [-80, -68]];
  fillPoly(ctx, body); ln(ctx, body, t, seed + 10, { w: lw, close: true, sk: 0.4 });
  const head = [[55, -85], [70, -115], [100, -118], [118, -100], [110, -88], [80, -78]];
  fillPoly(ctx, head); ln(ctx, head, t, seed + 11, { w: lw, close: true });
  const ear = [[72, -112], [62, -88], [80, -104]]; fillPoly(ctx, ear, INK, 0.8);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(95, -105, 3.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(116, -100, 4, 0, TAU); ctx.fill();
  const wag = Math.sin(t * (paso ? 12 : 8) + seed) * 0.5;
  ln(ctx, xf([[0, 0], [-25, -22], [-35, -45]], -75, -78, wag, 1), t, seed + 12, { w: lw });
  ctx.restore();
}

// Pájaros volando (V que aletean). n pájaros alrededor de (x, y).
export function pajaros(ctx, x, y, n, t, seed, { s = 1, vx = 40 } = {}) {
  for (let i = 0; i < n; i++) {
    const px = x + (hz(seed + i) - 0.5) * 300 * s + t * vx * (0.8 + hz(i) * 0.4), py = y + (hz(seed + i * 3) - 0.5) * 120 * s + Math.sin(t * 1.3 + i) * 8;
    const f = Math.sin(t * 9 + i * 1.7) * 0.6, w = (16 + hz(i + 5) * 10) * s;
    ln(ctx, [[px - w, py - w * 0.4 * f], [px - w * 0.4, py - w * 0.3 - w * 0.2 * f], [px, py], [px + w * 0.4, py - w * 0.3 - w * 0.2 * f], [px + w, py - w * 0.4 * f]], t, seed + i, { w: 3, j: 0.6 });
  }
}

// Gallina picoteando.
export function gallina(ctx, x, footY, s, t, seed, { dir = 1 } = {}) {
  const peck = Math.max(0, Math.sin(t * 3 + seed)) ** 8;
  ctx.save(); ctx.translate(x, footY); ctx.scale(dir * s, s);
  const lw = 3 / Math.max(0.5, s);
  ln(ctx, [[-8, -30], [-10, 0]], t, seed, { w: lw }); ln(ctx, [[8, -30], [10, 0]], t, seed + 1, { w: lw });
  const body = ring(0, -55, 42, 30, 0, TAU, 14); fillPoly(ctx, body); ln(ctx, body, t, seed + 2, { w: lw, sk: 0.4 });
  hatch(ctx, ring(-5, -50, 30, 18, 0, TAU, 10), t, seed + 3, { gap: 5, a: 0.4, w: 1.2 });
  const hx = 38, hy = -80 + peck * 50, head = ring(hx, hy, 15, 15, 0, TAU, 10);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 4, { w: lw });
  fillPoly(ctx, [[hx + 13, hy - 3], [hx + 28, hy + 2], [hx + 13, hy + 6]], INK, 0.9);
  ln(ctx, [[hx - 6, hy - 14], [hx, hy - 24], [hx + 6, hy - 14]], t, seed + 5, { w: lw, col: RED });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + 4, hy - 3, 2.5, 0, TAU); ctx.fill();
  ln(ctx, [[-40, -62], [-62, -85], [-55, -60], [-70, -70]], t, seed + 6, { w: lw });
  ctx.restore();
}

// ---------- lugares ----------
// Casa de adobe de techo plano (vista de 3/4): frente, costado sombreado, puerta en arco, ventanita, vigas que
// asoman, escalera por fuera al techo y, si se pide, toldo rayado y macetas. (x, footY) = pie del frente al centro.
export function casa(ctx, x, footY, w, h, t, seed, { escalera = true, toldo = false, ventana = true, side = 1, prog = 1, luz = false } = {}) {
  if (prog <= 0) return;
  const R = (k) => hz(seed * 1.7 + k * 3.3), d = w * 0.28 * side, dy = -w * 0.14;
  const x0 = x - w / 2, x1 = x + w / 2, top = footY - h;
  ctx.save(); ctx.globalAlpha *= clamp(prog / 0.3);
  // costado
  const sx = side > 0 ? x1 : x0;
  const sideP = [[sx, footY], [sx, top], [sx + d, top + dy], [sx + d, footY + dy * 0.2]];
  fillPoly(ctx, sideP); ln(ctx, sideP, t, seed, { w: 4, close: true });
  hatch(ctx, sideP, t, seed + 1, { gap: 8, a: 0.45, w: 1.5 });
  // techo (parapeto)
  const roof = [[x0, top], [x0 + (side < 0 ? d : 0), top + (side < 0 ? dy : 0)], [x1 + (side > 0 ? d : 0), top + (side > 0 ? dy : 0)], [x1, top]];
  const roofTop = [[x0, top], [x0 + d, top + dy], [x1 + d, top + dy], [x1, top]];
  fillPoly(ctx, roofTop); ln(ctx, roofTop, t, seed + 2, { w: 3.5, close: true });
  hatch(ctx, roofTop, t, seed + 3, { gap: 6, a: 0.35, ang: 0.2, w: 1.2 });
  void roof;
  // frente
  const front = [[x0, footY], [x0, top], [x1, top], [x1, footY]];
  fillPoly(ctx, front); ln(ctx, front, t, seed + 4, { w: 4.5, close: true, sk: 0.45 });
  ln(ctx, [[x0 - 6, top + 10], [x1 + 6, top + 10]], t, seed + 5, { w: 3 });   // borde del parapeto
  for (let i = 0; i < 4; i++) {   // vigas que asoman
    const bx = x0 + w * (0.15 + i * 0.23);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(bx, top + 24, Math.max(3, w * 0.018), 0, TAU); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {   // grietas y manchas del adobe
    const px = x0 + w * (0.1 + R(i) * 0.8), py = top + h * (0.3 + R(i + 5) * 0.6);
    ln(ctx, [[px, py], [px + 8, py + 6], [px + 4, py + 14]], t, seed + 10 + i, { w: 1.6, alpha: 0.5, j: 0.6 });
  }
  // puerta en arco
  const dw = Math.min(w * 0.26, h * 0.36), dx = x + (R(20) - 0.5) * w * 0.3, dh = h * 0.55;
  const door = [[dx - dw / 2, footY], [dx - dw / 2, footY - dh + dw / 2], ...ring(dx, footY - dh + dw / 2, dw / 2, dw / 2, Math.PI, TAU, 10).slice(1), [dx + dw / 2, footY]];
  fillPoly(ctx, door, luz ? GOLD : BG, luz ? 0.55 : 1); ln(ctx, door, t, seed + 21, { w: 4 });
  if (!luz) hatch(ctx, door, t, seed + 22, { gap: 6, a: 0.7, w: 1.4, ang: 1.57 });
  if (ventana) {
    const vx = dx + (dx < x ? w * 0.28 : -w * 0.28), vy = top + h * 0.35, vw = w * 0.11;
    const win = [[vx - vw, vy - vw * 0.8], [vx + vw, vy - vw * 0.8], [vx + vw, vy + vw * 0.8], [vx - vw, vy + vw * 0.8]];
    fillPoly(ctx, win, luz ? GOLD : BG, luz ? 0.6 : 1); ln(ctx, win, t, seed + 23, { w: 3.5, close: true });
    ln(ctx, [[vx, vy - vw * 0.8], [vx, vy + vw * 0.8]], t, seed + 24, { w: 2.5 });
  }
  if (escalera) {   // escalera por fuera hasta el techo
    const ex0 = side > 0 ? x0 - w * 0.02 : x1 + w * 0.02, s2 = side > 0 ? -1 : 1, n = 6;
    const st = [[ex0, footY]];
    for (let i = 0; i < n; i++) { const yy = footY - (i + 1) * h / n; st.push([ex0 + s2 * w * 0.22 * (1 - i / n), yy + h / n], [ex0 + s2 * w * 0.22 * (1 - i / n), yy]); }
    st.push([ex0, top]);
    fillPoly(ctx, [...st, [ex0, footY]]); ln(ctx, st, t, seed + 25, { w: 3.5 });
  }
  if (toldo) {
    const ay = top + h * 0.18, aw = w * 0.5, ax = dx;
    const aw2 = [[ax - aw / 2, ay], [ax + aw / 2, ay], [ax + aw / 2 + 18, ay + 60], [ax - aw / 2 - 18, ay + 60]];
    fillPoly(ctx, aw2); ln(ctx, aw2, t, seed + 26, { w: 3.5, close: true });
    for (let i = 1; i < 6; i++) { const u = i / 6; ln(ctx, [[lerp(aw2[0][0], aw2[1][0], u), ay], [lerp(aw2[3][0], aw2[2][0], u), ay + 60]], t, seed + 27 + i, { w: i % 2 ? 6 : 2, alpha: 0.8 }); }
    ln(ctx, [[aw2[3][0], ay + 60], [aw2[3][0] + 4, footY]], t, seed + 34, { w: 3 }); ln(ctx, [[aw2[2][0], ay + 60], [aw2[2][0] - 4, footY]], t, seed + 35, { w: 3 });
  }
  ctx.restore();
}

// Palmera datilera: tronco curvo con anillos, penacho de hojas que se mecen y racimo de dátiles.
export function palmera(ctx, x, footY, h, t, seed, { lean = 0.18, prog = 1 } = {}) {
  if (prog <= 0) return;
  const sway = Math.sin(t * 0.9 + seed) * 0.03;
  const trunk = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; trunk.push([x + Math.sin(u * 1.2) * h * (lean + sway), footY - u * h]); }
  const tw = h * 0.035;
  const L = trunk.map(([px, py], i) => [px - tw * (1 - i / 16), py]), Rr = trunk.map(([px, py], i) => [px + tw * (1 - i / 16), py]);
  const body = [...L, ...Rr.reverse()];
  fillPoly(ctx, body); ln(ctx, body, t, seed, { w: 3.5, close: true, sk: 0.35 });
  for (let i = 1; i < 12; i++) { const [px, py] = trunk[i], k = tw * (1 - i / 16); ln(ctx, [[px - k, py + 4], [px, py - 4], [px + k, py + 4]], t, seed + i, { w: 2, alpha: 0.75 }); }
  const [tx, ty] = trunk[12];
  ctx.save(); ctx.globalAlpha *= clamp(prog);
  for (let k = 0; k < 9; k++) {   // hojas en arco con hojitas
    const an = -Math.PI / 2 + (k - 4) * 0.42 + Math.sin(t * 1.2 + k + seed) * 0.05, len = h * (0.36 + hz(seed + k) * 0.1);
    const pts = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, a2 = an + (an > -Math.PI / 2 ? 1 : -1) * u * u * 0.9; pts.push([tx + Math.cos(a2) * len * u, ty + Math.sin(a2) * len * u + u * u * len * 0.35]); }
    ln(ctx, pts, t, seed + 20 + k, { w: 3.5 });
    for (let i = 2; i < 8; i++) {
      const [px, py] = pts[i], [qx, qy] = pts[i + 1], nx = -(qy - py), ny = qx - px, nl = Math.hypot(nx, ny) || 1, lf = len * 0.12 * (1 - i / 10);
      for (const sg of [-1, 1]) ln(ctx, [[px, py], [px + sg * nx / nl * lf + (qx - px) * 0.3, py + sg * ny / nl * lf + lf * 0.6]], t, seed + 40 + k * 10 + i + sg, { w: 1.8, alpha: 0.85, j: 0.5 });
    }
  }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(tx - 14 + (i % 3) * 12, ty + 16 + Math.floor(i / 3) * 12, 6, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// Cerros lejanos (línea suave con rayado tenue).
export function cerros(ctx, y, t, seed, { x0 = -80, x1 = 2000, amp = 70, alpha = 0.6, picos = 4 } = {}) {
  const pts = [];
  for (let x = x0; x <= x1; x += 30) pts.push([x, y - Math.abs(Math.sin((x / (x1 - x0)) * Math.PI * picos + seed)) * amp - Math.sin(x / 90 + seed) * amp * 0.12]);
  ctx.save(); ctx.globalAlpha *= alpha;
  fillPoly(ctx, [...pts, [x1, y + 400], [x0, y + 400]]);
  ln(ctx, pts, t, seed, { w: 3 });
  hatch(ctx, [...pts.map(([px, py]) => [px, py + 6]), [x1, y + 20], [x0, y + 20]], t, seed + 1, { gap: 10, a: 0.3, w: 1.3 });
  ctx.restore();
}

// Nube esponjosa (de buen tiempo).
export function nubeSuave(ctx, x, y, s, t, seed, { alpha = 0.85 } = {}) {
  const c = [];
  for (let i = 0; i < 5; i++) c.push(...ring(x + (i - 2) * 48 * s, y - Math.sin((i / 4) * Math.PI) * 30 * s, 40 * s, 32 * s, Math.PI * 0.9, Math.PI * 2.1, 16));
  c.push([x + 130 * s, y + 18 * s], [x - 130 * s, y + 18 * s]);
  ctx.save(); ctx.globalAlpha *= alpha;
  fillPoly(ctx, c); ln(ctx, c, t, seed, { w: 3.5, close: true, j: 1.5 });
  ln(ctx, [[x - 80 * s, y + 6 * s], [x + 60 * s, y + 8 * s]], t, seed + 1, { w: 2, alpha: 0.5 });
  ctx.restore();
}

// Enramada (choza de ramas para la sombra): cuatro palos y un techo de ramas con hojas.
export function enramada(ctx, x, footY, w, h, t, seed, prog = 1) {
  if (prog <= 0) return;
  const p1 = clamp(prog / 0.5), p2 = clamp((prog - 0.5) / 0.5);
  for (const [px, al] of [[-0.5, 0.6], [0.5, 0.6], [-0.42, 1], [0.42, 1]]) ln(ctx, [[x + px * w, footY - (al < 1 ? 20 : 0)], [x + px * w + 4, footY - h]], t, seed + px * 10 + al, { w: 5, prog: p1, alpha: al, sk: 0.3 });
  if (p2 <= 0) return;
  ctx.save(); ctx.globalAlpha *= p2;
  const roof = [[x - w * 0.6, footY - h + 10], [x - w * 0.45, footY - h - 40], [x + w * 0.45, footY - h - 44], [x + w * 0.62, footY - h + 8]];
  fillPoly(ctx, roof); ln(ctx, roof, t, seed + 5, { w: 4, close: true });
  for (let i = 0; i < 14; i++) ln(ctx, [[x - w * 0.55 + i * w * 0.08, footY - h - 30 + hz(seed + i) * 20], [x - w * 0.6 + i * w * 0.085 + 20, footY - h + 14 + hz(i) * 14]], t, seed + 6 + i, { w: 2.4, alpha: 0.8 });
  hatch(ctx, roof, t, seed + 30, { gap: 7, a: 0.45, cross: true, w: 1.3 });
  ctx.restore();
}

// Altar de piedras con fuego y humo (sacrificio de los marineros).
export function altar(ctx, x, footY, s, t, seed, { fuego = 1 } = {}) {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
    const sx = x + (i - (3 - r) / 2) * 62 * s, sy = footY - 26 * s - r * 46 * s, st = ring(sx, sy, 32 * s, 24 * s, 0, TAU, 10).map(([px, py], k) => [px + (hz(seed + r * 9 + i * 3 + k) - 0.5) * 6 * s, py]);
    fillPoly(ctx, st); ln(ctx, st, t, seed + r * 10 + i, { w: 3.5 }); hatch(ctx, st, t, seed + 50 + r * 10 + i, { gap: 6, a: 0.35, w: 1.3 });
  }
  if (fuego <= 0) return;
  const fy = footY - 150 * s;
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * 22 * s, fh = (70 + hz(seed + i) * 50) * s * fuego * (0.85 + 0.15 * Math.sin(t * 9 + i * 2));
    const fl = [[fx - 18 * s, fy], [fx - 10 * s + Math.sin(t * 7 + i) * 6 * s, fy - fh * 0.6], [fx + Math.sin(t * 8 + i) * 8 * s, fy - fh], [fx + 12 * s, fy - fh * 0.5], [fx + 18 * s, fy]];
    fillPoly(ctx, fl, GOLD, 0.35); ln(ctx, fl, t, seed + 80 + i, { w: 3, col: GOLD });
  }
  for (let i = 0; i < 4; i++) {   // humo que sube
    const u = (t * 0.35 + i / 4) % 1, sy = fy - 120 * s - u * 380 * s, sx = x + Math.sin(u * 5 + i) * 40 * s;
    ctx.save(); ctx.globalAlpha *= (1 - u) * 0.7;
    ln(ctx, ring(sx, sy, (24 + u * 50) * s, (18 + u * 30) * s, 0, TAU * 0.85, 10), t, seed + 90 + i, { w: 2.5 });
    ctx.restore();
  }
}

// Trono de rey con escalones.
export function trono(ctx, x, footY, s, t, seed) {
  const st = [[x - 220 * s, footY], [x - 200 * s, footY - 30 * s], [x + 200 * s, footY - 30 * s], [x + 220 * s, footY]];
  fillPoly(ctx, st); ln(ctx, st, t, seed, { w: 4, close: true }); hatch(ctx, st, t, seed + 1, { gap: 6, a: 0.4, w: 1.3 });
  const back = [[x - 110 * s, footY - 30 * s], [x - 110 * s, footY - 380 * s], [x - 80 * s, footY - 420 * s], [x + 80 * s, footY - 420 * s], [x + 110 * s, footY - 380 * s], [x + 110 * s, footY - 30 * s]];
  fillPoly(ctx, back); ln(ctx, back, t, seed + 2, { w: 5, close: true, sk: 0.4, col: GOLD });
  hatch(ctx, back, t, seed + 3, { gap: 9, a: 0.3, w: 1.4, col: GOLD });
  for (const sg of [-1, 1]) {
    const armr = [[x + sg * 110 * s, footY - 160 * s], [x + sg * 160 * s, footY - 170 * s], [x + sg * 165 * s, footY - 30 * s], [x + sg * 110 * s, footY - 30 * s]];
    fillPoly(ctx, armr); ln(ctx, armr, t, seed + 4 + sg, { w: 4, close: true, col: GOLD });
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + sg * 160 * s, footY - 175 * s, 12 * s, 0, TAU); ctx.fill();
  }
}

// Puesto de mercado: toldo rayado sobre palos, mesa con cántaros y frutas.
export function puesto(ctx, x, footY, w, t, seed) {
  const h = w * 0.75;
  ln(ctx, [[x - w / 2, footY], [x - w / 2, footY - h]], t, seed, { w: 4 }); ln(ctx, [[x + w / 2, footY], [x + w / 2, footY - h]], t, seed + 1, { w: 4 });
  const aw = [[x - w / 2 - 20, footY - h], [x + w / 2 + 20, footY - h], [x + w / 2 + 30, footY - h + 50], [x - w / 2 - 30, footY - h + 50]];
  fillPoly(ctx, aw); ln(ctx, aw, t, seed + 2, { w: 4, close: true });
  for (let i = 1; i < 8; i++) { const u = i / 8; ln(ctx, [[lerp(aw[0][0], aw[1][0], u), footY - h], [lerp(aw[3][0], aw[2][0], u), footY - h + 50]], t, seed + 3 + i, { w: i % 2 ? 7 : 2 }); }
  for (let i = 0; i < 7; i++) { const sx = lerp(aw[3][0], aw[2][0], i / 6); ln(ctx, ring(sx + 12, footY - h + 50, 12, 10, 0, Math.PI, 5), t, seed + 20 + i, { w: 2.5 }); }
  const table = [[x - w / 2 + 10, footY - h * 0.42], [x + w / 2 - 10, footY - h * 0.42], [x + w / 2 - 10, footY - h * 0.36], [x - w / 2 + 10, footY - h * 0.36]];
  fillPoly(ctx, table); ln(ctx, table, t, seed + 30, { w: 3.5, close: true });
  ln(ctx, [[x - w / 2 + 25, footY - h * 0.36], [x - w / 2 + 25, footY]], t, seed + 31, { w: 3 }); ln(ctx, [[x + w / 2 - 25, footY - h * 0.36], [x + w / 2 - 25, footY]], t, seed + 32, { w: 3 });
  for (let i = 0; i < 3; i++) {   // cántaros
    const jx = x - w * 0.3 + i * w * 0.18, jy = footY - h * 0.42, s = w * 0.07;
    const jar = [[jx - s * 0.4, jy], [jx - s * 0.75, jy - s * 0.7], [jx - s * 0.3, jy - s * 1.3], [jx + s * 0.3, jy - s * 1.3], [jx + s * 0.75, jy - s * 0.7], [jx + s * 0.4, jy]];
    fillPoly(ctx, jar); ln(ctx, jar, t, seed + 40 + i, { w: 3, close: true }); hatch(ctx, jar.slice(3).concat([[jx, jy]]), t, seed + 45 + i, { gap: 5, a: 0.5, w: 1.2 });
  }
  for (let i = 0; i < 6; i++) { const fx = x + w * 0.18 + (i % 3) * w * 0.07, fy = footY - h * 0.42 - 12 - Math.floor(i / 3) * 18; const fr = ring(fx, fy, 11, 10, 0, TAU, 8); fillPoly(ctx, fr); ln(ctx, fr, t, seed + 50 + i, { w: 2.5 }); }
}

// Suelo con piedritas y matitas (camino o calle).
export function suelo(ctx, y, t, seed, { x0 = -80, x1 = 2000, n = 26, alpha = 0.8 } = {}) {
  ln(ctx, [[x0, y], [x1, y + 4]], t, seed, { w: 3.5, alpha });
  ctx.save(); ctx.globalAlpha *= alpha;
  for (let i = 0; i < n; i++) {
    const px = x0 + hz(seed + i) * (x1 - x0), py = y + 14 + hz(seed + i * 3) * 110;
    if (i % 3) { ctx.fillStyle = INK; ctx.globalAlpha = alpha * 0.6; ctx.beginPath(); ctx.ellipse(px, py, 3 + hz(i) * 4, 2 + hz(i) * 2, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = alpha; }
    else ln(ctx, [[px - 8, py], [px - 3, py - 12], [px, py], [px + 4, py - 14], [px + 9, py]], t, seed + 40 + i, { w: 2, j: 0.6 });
  }
  ctx.restore();
}

// Cántaro suelto.
export function cantaro(ctx, x, footY, s, t, seed) {
  const jar = [[x - 30 * s, footY], [x - 55 * s, footY - 50 * s], [x - 35 * s, footY - 100 * s], [x - 16 * s, footY - 115 * s], [x - 20 * s, footY - 132 * s], [x + 20 * s, footY - 132 * s], [x + 16 * s, footY - 115 * s], [x + 35 * s, footY - 100 * s], [x + 55 * s, footY - 50 * s], [x + 30 * s, footY]];
  fillPoly(ctx, jar); ln(ctx, jar, t, seed, { w: 3.5, close: true, sk: 0.4 });
  hatch(ctx, jar.slice(6).concat([[x, footY]]), t, seed + 1, { gap: 5, a: 0.5, w: 1.3 });
  ln(ctx, [[x - 50 * s, footY - 65 * s], [x + 50 * s, footY - 65 * s]], t, seed + 2, { w: 2, alpha: 0.7 });
}
