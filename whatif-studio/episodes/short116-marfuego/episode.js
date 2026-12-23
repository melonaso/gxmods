// Short 116 «¿Y si el mar se prendiera en llamas?» — nivel cine. El gancho es también el bucle: la última escena entra en la pantalla del
// celular, que está grabando la misma imagen del gancho.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { boat } from '../../engine2d/boats.js';
import { puff, pez } from '../../engine2d/cine.js';
import { mundo, fondo, mapa, alfiler, prota, put, proj, lit, burbujas, motas, celular, entrar, mezcla, llamita, GENTE, ola, TAU, INK, clamp, ease, lerp } from '../../engine2d/cine2.js';
import { tubo, volante, visor, reloj, alga } from '../../engine2d/objetos.js';

const FUEGO = { warm: '255,150,60', cool: '8,14,40' };
function chispas(ctx, t, { x = 540, y = 1000, n = 46, w = 420, h = 900 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const R = kit.rng(i * 9 + 4), v = (((t * (0.25 + R() * 0.4) + R()) % 1) + 1) % 1, px = x + (R() - 0.5) * w * (1 + v) + 40 * Math.sin(t * 3 + i), py = y - v * h * (0.5 + R() * 0.6), r = (2 + R() * 4) * (1 - v); ctx.fillStyle = `rgba(255,${150 + 80 * R()},60,${0.9 * (1 - v)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); } ctx.restore();
}
// ---- Gancho: el ojo de fuego y el protagonista en la lancha. T puede ser negativo (final del video). ----
function gancho(ctx, T) {
  const sube = ease((T - 1.5) / 1.9), cam = { x: 0.8 * Math.sin(T * 0.45), y: lerp(11, 18, sube), z: 1.4 * T, f: 1120, hor: lerp(735, 640, sube) + 9 * Math.sin(T * 1.1), roll: 0.010 * Math.sin(T * 0.9) };
  mundo(ctx, T + 40, cam, { pal: 'alba', cl: 0.62, amp: 0.38, foam: 0.55, sun: [-0.5, 0.05], hz: 0.0035, plume: { k: 1, x: 0, z: 50, r: 15.5, h: 19, i: 1 + 0.10 * Math.sin(T * 5) + 0.18 * sube } });
  const c = proj(cam, 0, 12, 50); hq.glow(ctx, c.x, c.y + 60, 620, 'rgba(255,120,30,A)', 0.20 + 0.03 * Math.sin(T * 11)); chispas(ctx, T, { x: c.x, y: c.y + 230, w: 560, h: 1050 });
  // Lancha en primer plano.
  const bob = 14 * Math.sin(T * 1.7), til = 0.030 * Math.sin(T * 1.4 + 1), bx = 455, by = 1812 + bob; ctx.save(); ctx.translate(bx, by); ctx.rotate(til); ctx.translate(-bx, -by);
  const mira = ease((T - 0.35) / 0.35), sus = 0.5 + 0.5 * Math.sin(T * 9);
  prota(ctx, 800, 1660, 660, T, { armL: [lerp(1.35, 1.75, mira), lerp(0.25, 0.12, mira) + 0.05 * sus], armR: [lerp(0.35, 0.95, mira), lerp(0.4, 2.2, mira)], handL: 'spread', handR: 'spread', eyes: 'wide', mouth: 'scream', brows: 1.3, worry: 1, turn: lerp(-0.2, -0.75, mira), look: [-0.7, -0.2], lean: 0.06 + 0.012 * Math.sin(T * 8), tilt: 0.05, wind: 0.5, sweat: 1 }, { side: -1, shade: 0.62, rim: 5, rimA: 0.9, sombra: 0, ...FUEGO });
  lit(ctx, -80, by - 780, 1260, 860, (g) => boat(g, bx, by, 1080, { hull: '#e11d48', dir: 1 }), { side: -1, shade: 0.66, rim: 4, rimA: 0.85, ...FUEGO }); ctx.restore();
  for (let i = 0; i < 15; i++) { const v = (((T * 0.55 + i * 0.37) % 1) + 1) % 1; puff(ctx, i, -20 + i * 80 + 20 * v, 1880 + bob * 0.5 - 14 * Math.sin(v * 3.1), 80 + 40 * v, i + T * 0.4, 0.62 * Math.sin(Math.PI * v)); }
}

// ---- El gas sale de un tubo en el fondo ----
function bajoAgua(ctx, t, { hor, brillo = 1, gas = 1, x = 0 }) {
  const cam = { x, y: 2.6, z: t * 0.16, f: 900, hor }; fondo(ctx, t + 9, cam, { u0: '#021223', u1: brillo > 0.3 ? '#0a3a52' : '#0c4a63', u2: '#1f6a7d', sunC: hexMix('#4fb4c4', '#ff8126', brillo), sun: [0, 1.0], ray: 0.9, hz: 0.06, sup: 11, ga: '#3e5653', gb: '#8f9a80' }); motas(ctx, t, { n: 50, a: 0.4 });
  return cam;
}
const hexMix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
function gas(ctx, t) {
  const baja = ease((t - 0.35) / 1.1), hor = lerp(1980, 1080, baja), y = hor + 420; bajoAgua(ctx, t, { hor });
  for (const [a, h] of [[60, 210], [980, 260], [890, 160]]) alga(ctx, a, hor + 330, h, t);
  hq.glow(ctx, 540, hor - 1330, 620, 'rgba(255,120,30,A)', 0.55); burbujas(ctx, t, { x: 540, y0: y - 90, y1: hor - 1300, n: 95, w: 90, s: 1.5, sp: 0.55, ancho: 3.4 }); tubo(ctx, y, 118, { grieta: 1.15 + 0.05 * Math.sin(t * 30) });
  burbujas(ctx, t + 3, { x: 540, y0: y - 80, y1: y - 620, n: 46, w: 70, s: 1.2, sp: 1.3, seed: 8, ancho: 2 });
  for (let i = 0; i < 6; i++) { const u = t * (0.5 + 0.07 * i), d = i % 2 ? 1 : -1, px = 540 + d * (170 + u * 330 + i * 25), py = y - 260 - i * 62 + 22 * Math.sin(t * 5 + i); lit(ctx, px - 110, py - 70, 220, 140, (g) => pez(g, px, py, 118 + i * 9, t * 1.6, { dir: d, color: ['#f97316', '#38bdf8', '#facc15'][i % 3], seed: i }), { rim: 2, shade: 0.45, haze: 0.18, hazeC: '#0a3a52' }); }
}

// ---- Los barcos le echan más agua ----
function chorro(ctx, x0, y0, x1, y1, alto, t, seed) {
  ctx.save(); ctx.lineCap = 'round'; for (const [w, a, d] of [[30, 0.25, 0], [17, 0.5, 0.01], [7, 0.9, 0.02]]) { ctx.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - alto * 4 * u * (1 - u) + 7 * Math.sin(t * 26 + u * 14 + seed) * u; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = w; ctx.strokeStyle = `rgba(225,244,252,${a})`; ctx.stroke(); }
  for (let i = 0; i < 40; i++) { const R = kit.rng(i + seed * 50), u = (t * 1.5 + R()) % 1, x = lerp(x0, x1, u) + (R() - 0.5) * 60 * u, y = lerp(y0, y1, u) - alto * 4 * u * (1 - u) + (R() - 0.3) * 90 * u; ctx.fillStyle = `rgba(240,250,255,${0.85 * (1 - u * 0.5)})`; ctx.beginPath(); ctx.arc(x, y, 2 + R() * 6, 0, TAU); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 9; i++) { const v = (t * 0.8 + i / 9) % 1; puff(ctx, i + seed, x1 + (i - 4) * 16, y1 - v * 190, 46 + 90 * v, i, 0.24 * Math.sin(Math.PI * v)); }
}
function barcos(ctx, t) {
  const fl = ease((t - 1.68) / 0.25), sh = 11 * Math.exp(-Math.max(0, t - 1.7) * 3) * (t > 1.7 ? 1 : 0), cam = { x: 1.6 * Math.sin(t * 0.5 - 0.6), y: 10.5, z: 2.2 * t, f: 1080, hor: 850 + sh * Math.sin(t * 60), roll: 0.012 * Math.sin(t * 1.3) };
  mundo(ctx, t + 60, cam, { pal: 'alba', cl: 0.7, amp: 0.45, foam: 0.6, sun: [0.4, 0.05], plume: { k: 1, x: 0, z: 54, r: 14, h: lerp(17, 23, fl), i: 0.85 + 0.38 * fl + 0.08 * Math.sin(t * 7) } });
  const c = proj(cam, 0, 7, 54); hq.glow(ctx, c.x, c.y, 560 + 260 * fl, 'rgba(255,120,30,A)', 0.2 + 0.18 * fl); chispas(ctx, t, { x: c.x, y: c.y + 180, w: 540, h: 900 + 300 * fl, n: 50 + 60 * fl });
  for (const [X, Z, w, d, hull] of [[-10.5, 36, 13, 1, '#f97316'], [11, 40, 13, -1, '#dc2626'], [-5.6, 23, 10, 1, '#0ea5e9']]) {
    const Y = ola(X, Z, t + 60, 0.45), p = proj(cam, X, Y, Z), W = w * p.k, mx = p.x + d * W * 0.12, my = p.y - W * 0.56, q = proj(cam, X * 0.22, 5, 50);
    lit(ctx, p.x - W * 0.65, p.y - W * 0.75, W * 1.3, W * 0.9, (g) => boat(g, p.x, p.y + W * 0.05, W, { hull, dir: d, tilt: 0.04 * Math.sin(t * 2 + X) }), { side: X < 0 ? 1 : -1, shade: 0.6, rim: 3, ...FUEGO }); chorro(ctx, mx, my, q.x, q.y, 130 + W * 0.25, t, Math.round(Math.abs(X))); for (let i = 0; i < 8; i++) puff(ctx, i, p.x + (i - 3.5) * W * 0.13, p.y + W * 0.05 + 5 * Math.sin(t * 5 + i), W * 0.10, i + t, 0.55);
  }
}

// ---- Cerrar la llave ----
function llave(ctx, t) {
  const cierra = ease((t - 0.7) / 2.2), hor = 1000 + 20 * Math.sin(t), y = 1490; bajoAgua(ctx, t, { hor, brillo: 1 - cierra, x: 0.3 * t });
  const k = 1 + 0.05 * t; ctx.save(); ctx.translate(540, 1300); ctx.scale(k, k); ctx.translate(-540, -1300);
  hq.glow(ctx, 250, -40, 560, 'rgba(255,120,30,A)', 0.6 * (1 - cierra)); burbujas(ctx, t, { x: 250, y0: y - 90, y1: -120, n: 95, w: 90, s: 1.5, sp: 0.6, k: 1 - cierra * 0.97, ancho: 3 });
  tubo(ctx, y, 122); ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.ellipse(250, y - 112, 62, 18, 0, 0, TAU); ctx.fill();
  // Poste de la llave y volante.
  hq.roundRectPath(ctx, 478, y - 330, 64, 230, 14); ctx.fillStyle = hq.vgrad(ctx, 0, y - 330, y - 100, [[0, '#d5dbde'], [1, '#6a757b']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  const g0 = cierra * 7.2 + 0.05 * Math.sin(t * 20) * (1 - cierra), e = 0.09 * Math.sin(t * 9) * (cierra > 0 && cierra < 1 ? 1 : 0.2);
  prota(ctx, 850, 1790 + 8 * Math.sin(t * 2), 800, t, { armL: [1.42 + e * 2, 0.12], armR: [0.55, 1.2 + e], handL: 'fist', handR: 'fist', eyes: cierra > 0.97 ? 'happy' : 'open', mouth: cierra > 0.97 ? 'smile' : 'flat', brows: -0.5, turn: -0.6, look: [-0.7, 0.2], lean: -0.10 + e, legs: 0.05 }, { side: -1, warm: cierra < 0.6 ? '255,170,100' : '170,235,240', cool: '2,20,40', shade: 0.5, encima: (g, r) => visor(g, r.head, 800, { turn: -0.6 }) });
  volante(ctx, 510, y - 300, 165, g0); ctx.restore(); burbujas(ctx, t, { x: 930, y0: 1060, y1: 200, n: 12, w: 30, s: 1.1, sp: 0.5, seed: 21 }); for (const [a, h] of [[40, 230], [1030, 200]]) alga(ctx, a, 1790, h, t);
}

// ---- Golfo de México: mapa y luego la plataforma, con el reloj de 5 horas ----
function golfo(ctx, t) {
  if (t < 3.0) { const z = ease(t / 2.6); const P = mapa(ctx, t, { zona: 'golfo', lon: lerp(-96, -92.6, z), lat: lerp(22, 20.6, z), k: lerp(38, 74, z), cy: 1020, hi: { Mexico: '#f2b04a' } }), [x, y] = P(-92.3, 19.62); kit.text(ctx, 'GOLFO DE MÉXICO', ...P(-93.2, 23.4), { size: 66, fill: '#d6f3ff' }); const f = ease((t - 0.9) / 0.4); hq.glow(ctx, x, y, 210 * f * (1 + 0.08 * Math.sin(t * 12)), 'rgba(255,130,30,A)', 0.75); if (f > 0) llamita(ctx, x, y + 34, 128 * f, t); if (f > 0) { ctx.beginPath(); ctx.arc(x, y, 84 + 8 * Math.sin(t * 6), 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = `rgba(255,240,200,${f})`; ctx.stroke(); } kit.text(ctx, 'Campeche', x + 40, y + 130, { size: 58 * f + 0.01 }); return; }
  const u = t - 3.0, h = lerp(5.25, 10.75, ease(u / 1.75)), dia = ease((h - 5.6) / 3.5), cam = { x: 3 - 1.3 * u, y: 12, z: 3 * u, f: 1050, hor: 830, roll: 0.006 * Math.sin(t) };
  mundo(ctx, t + 20, cam, { pal: mezcla('alba', 'dia', dia), cl: 0.5, amp: 0.35, foam: 0.5, sun: [-0.35, 0.02 + 0.32 * dia], plume: { k: 1, x: -3, z: 50, r: 13, h: 15, i: 1.0 * (1 - 0.35 * ease((h - 9.7) / 1)) } });
  // Plataforma petrolera al fondo.
  put(ctx, cam, 17, 0, 74, 26, 34, (g, x, y, s) => { g.lineWidth = Math.max(3, 0.35 * s); g.strokeStyle = '#1a2433'; for (const a of [-8, -3, 3, 8]) { g.beginPath(); g.moveTo(x + a * s, y); g.lineTo(x + a * 0.8 * s, y - 10 * s); g.stroke(); } for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - (8 - 5.5 * i) * s, y); g.lineTo(x - (2.6 - 5.5 * i) * s, y - 9 * s); g.stroke(); } g.fillStyle = '#d97706'; g.fillRect(x - 10 * s, y - 13 * s, 20 * s, 3 * s); g.strokeRect(x - 10 * s, y - 13 * s, 20 * s, 3 * s); g.fillStyle = '#e5e7eb'; g.fillRect(x - 9 * s, y - 18 * s, 8 * s, 5 * s); g.strokeRect(x - 9 * s, y - 18 * s, 8 * s, 5 * s); g.beginPath(); g.moveTo(x + 2 * s, y - 13 * s); g.lineTo(x + 5 * s, y - 31 * s); g.lineTo(x + 8 * s, y - 13 * s); g.moveTo(x + 3 * s, y - 19 * s); g.lineTo(x + 7 * s, y - 19 * s); g.moveTo(x + 4 * s, y - 25 * s); g.lineTo(x + 6 * s, y - 25 * s); g.stroke(); }, { hk: 0.006, side: -1 });
  reloj(ctx, 540, 1500, 235 * lerp(0.6, 1, ease(u / 0.25)), 5.25, h);
}

// ---- Hay video: la cámara entra al celular y la grabación es el gancho ----
function video(ctx, t, dur) {
  const lh = t - dur - 0.12, u = ease((t - 0.95) / (dur - 0.95 - 0.42)), R0 = [255, 560, 570, 1013];
  entrar(ctx, R0, u, (g) => {
    g.fillStyle = hq.vgrad(g, -400, -400, 2300, [[0, '#46618c'], [0.6, '#22324f'], [1, '#141d31']]); g.fillRect(-900, -900, 2900, 3700); hq.bokeh(g, 1080, 300, 1500, t, { n: 16, color: 'rgba(255,190,120,A)' });
    prota(g, 1010, 1900, 1080, t, { armL: [1.0, 1.25], armR: [0.25, 0.2], handL: 'fist', eyes: 'wide', mouth: 'smile', brows: 0.8, turn: -0.4, look: [-0.7, 0.3], tilt: -0.05 }, { side: -1, warm: '255,170,90' }); prota(g, 70, 1900, 1060, t, { ...GENTE.ana, shirt: '#a855f7', eyes: 'wide', mouth: 'o', brows: 1, turn: 0.5, look: [0.8, 0.3], armL: [0.2, 0.2], armR: [0.55, 2.3], handR: 'open', seed: 3 }, { side: 1, warm: '255,170,90' });
  }, (g) => gancho(g, lh), (g) => { celular(g, ...R0, { rec: u < 0.5 ? t : null });
    for (let i = 0; i < 4; i++) { hq.roundRectPath(g, R0[0] + R0[2] + 2, 1090 + i * 92, 74, 70, 34); g.fillStyle = '#eab68c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); } hq.roundRectPath(g, R0[0] - 66, 1180, 78, 210, 38); g.fillStyle = '#eab68c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }, 68);
  const a = ease((t - (dur - 0.52)) / 0.34); return a > 0 ? { hookTitle: { k: 1.07, a }, subtitle: null } : undefined;
}

export function draw(ctx, C, { t, scene, local }) {
  let r; const s = scene.id;
  if (s === 'hook') { gancho(ctx, local); r = { subtitle: null }; } else if (s === 'gas') gas(ctx, local); else if (s === 'barcos') barcos(ctx, local); else if (s === 'llave') llave(ctx, local); else if (s === 'golfo') golfo(ctx, local); else r = video(ctx, local, scene.dur);
  hq.finish(ctx, C.W, C.H, { paper: 0.03, vig: 0.26 }); return r;
}
