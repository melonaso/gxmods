// Muestra de calidad «cine» (22 dic 2026): gancho + escena estrella de «¿Y si el mar se fuera de la playa?».
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { boat } from '../../engine2d/boats.js';
import { crab, bird } from '../../engine2d/sea3.js';
import { hero as heroe } from '../../engine2d/hero.js';
import { seaWorld, proj, lit, puff, palm, hutBeach, umbrella, pez, starfish, wallBend, TAU, INK, clamp, ease, lerp } from '../../engine2d/cine.js';

const hazeAt = (d) => clamp((1 - Math.exp(-Math.max(0, d - 8) * 0.012)) * 0.85);
const shadow = (ctx, x, y, r, a = 0.35) => hq.groundShadow(ctx, x, y, r, a);
/** Coloca un dibujo del mundo: hM = alto y wM = ancho en metros (caja), draw(g, x, y, k). */
function put(ctx, cam, X, Z, wM, hM, draw, o = {}) {
  const p = proj(cam, X, o.Y ?? 0, Z); if (p.d < 0.6) return;
  lit(ctx, p.x - wM * p.k / 2, p.y - hM * p.k, wM * p.k, hM * p.k * 1.18 + 10, (g) => draw(g, p.x, p.y, p.k), { rim: Math.min(3.5, 0.012 * p.k + 0.8), rimA: 0.6, haze: hazeAt(p.d), ...o });
}
function hero(ctx, cam, X, Z, t, pose, o = {}) {
  const p = proj(cam, X, 0, Z), h = 1.75 * p.k; shadow(ctx, p.x - h * 0.05, p.y, h * 0.34, 0.4);
  // Reflejo en la arena mojada.
if (o.refl) lit(ctx, p.x - h * 0.6, p.y, h * 1.2, h * 0.95, (g) => {
    g.save(); g.translate(0, p.y * 2 - 6); g.scale(1, -1); heroe(g, p.x + 3 * Math.sin(t * 5), p.y, h, { t, ...pose, shadow: false }); g.restore();
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = hq.vgrad(g, 0, p.y, p.y + h * 0.8, [[0, `rgba(0,0,0,${o.refl})`], [1, 'rgba(0,0,0,0)']]); g.fillRect(p.x - h, p.y - 20, h * 2, h * 2); g.globalCompositeOperation = 'source-over';
  }, { rim: 0, shade: 0.5 });
  lit(ctx, p.x - h * 0.6, p.y - h * 1.25, h * 1.2, h * 1.35, (g) => heroe(g, p.x, p.y, h, { t, ...pose, shadow: false }), { rim: 3, rimA: 0.6, shade: 0.4, ...o });
}

export function beach(ctx, C, T, local) {
  const { W, H } = C;
  const run = ease((T - 2.7) / 0.35), sh = run * 5;
  const cam = { x: lerp(-0.5, 0.25, ease(T / 4.5)), y: 2.15, z: lerp(-0.5, 0.9, T / 4.5), f: 1080, hor: 800 + 14 * Math.sin(T * 0.9) + sh * Math.sin(T * 41), roll: 0.004 * Math.sin(T * 1.1) };
  const edge = 9.5 + 95 * Math.pow(clamp((T + 0.12) / 4.4), 1.35), rise = ease((T + 0.5) / 4.6);
  const wall = { z: lerp(430, 215, T / 4.5), h: 46 * rise }, sun = [0.27, 0.21];
  seaWorld(ctx, W, H, T + 3, { cam, edge, wall, sun, dark: 0.1 + 0.45 * rise });
  for (let i = 0; i < 6; i++) bird(ctx, 180 + i * 120 + T * 95, 560 + 46 * Math.sin(i * 2.1) - T * 22, 15 + 4 * (i % 3), T * 1.5 + i * 0.6, { seed: i, color: '#f8fafc' });
  // Lanchas: flotan y, cuando el agua se va, caen de lado.
  const boats = [[-15, 62, 9, '#f59e0b', -1], [7.5, 34, 7.5, '#2563eb', -1], [2.5, 13.5, 5.2, '#ef4444', -1]];
  for (const [X, Z, w, hull, dir] of boats) {
    const k = clamp((edge - Z) / (Z * 0.28)), fall = k < 1 ? ease(k) : 1 + 0.12 * Math.exp(-(edge - Z * 1.28) * 0.3) * Math.sin((edge - Z) * 0.9), p = proj(cam, X, 0, Z), bob = (1 - clamp(k)) * 0.06 * Math.sin(T * 5 + X);
    shadow(ctx, p.x, p.y + 3, w * p.k * 0.55, 0.45 * clamp(k + 0.35));
    put(ctx, cam, X, Z, w * 1.5, w * 0.95, (g, x, y, s) => boat(g, x, y + s * (0.12 - 0.05 * fall + bob), w * s, { hull, dir, tilt: 0.3 * fall * dir + bob * 0.4 }), { side: 1 });
  }
  // Peces y cangrejos que se quedaron sin agua.
  const R = kit.rng(12), F = []; for (let i = 0; i < 16; i++) F.push([(R() - 0.5) * 9, 5.6 + R() * 15, R(), i]); F.push([0.62, 3.35, 0.35, 20], [-1.05, 3.0, 0.7, 21], [0.75, 6.4, 0.9, 22], [-1.7, 6.2, 0.1, 23]);
  for (const f of F) if (Math.abs(f[0] + 0.7) < 0.75 && f[1] > 5 && f[1] < 12) f[0] -= 1.7;
  F.sort((a, b) => b[1] - a[1]);
  for (const [X, Z, r, i] of F) {
    if (edge < Z + 0.8) continue;
    const ph = (T * (1.7 + r) + r * 5) % 1, hop = Math.pow(Math.sin(Math.PI * Math.min(1, ph / 0.55)) * (ph < 0.55 ? 1 : 0), 1), p = proj(cam, X, 0, Z), s = p.k * (Z < 4 ? 0.36 : 0.5) * (0.85 + r * 0.4);
    shadow(ctx, p.x, p.y, p.k * 0.24 * (1 - hop * 0.4), 0.4);
    if (i % 5 === 4) crab(ctx, p.x + 30 * Math.sin(T * 2 + i), p.y, s * 0.8, T * 2, { seed: i });
    else pez(ctx, p.x, p.y - p.k * (0.07 + (Z < 4 ? 0.3 : 0.5) * hop), s, T, { color: ['#f97316', '#facc15', '#38bdf8', '#f472b6'][i % 4], dir: i % 2 ? 1 : -1, rot: 0.9 * Math.sin(ph * TAU + i), seed: i });
    if (ph < 0.2) for (let j = 0; j < 5; j++) { ctx.fillStyle = `rgba(235,248,250,${0.9 - ph * 4})`; ctx.beginPath(); ctx.arc(p.x + (j - 2) * p.k * 0.09, p.y - p.k * (0.02 + ph * (0.9 + 0.3 * (j % 2))), p.k * 0.013, 0, TAU); ctx.fill(); }
  }
  for (const [X, Z, r, c] of [[-1.55, 4.3, 0.17, '#f97352'], [0.15, 2.75, 0.13, '#fb923c'], [1.3, 3.6, 0.15, '#c084fc'], [-0.2, 7, 0.2, '#f97352']]) { const p = proj(cam, X, 0, Z); starfish(ctx, p.x, p.y, r * p.k, X * 3, c); }
  put(ctx, cam, -4.1, 7.6, 9, 9, (g, x, y, s) => palm(g, x, y, 6.6 * s, T, { wind: -0.18 - 0.35 * run, seed: 3, dir: 1 }), { haze: 0 });
  const u = proj(cam, 2.15, 0, 5.6); shadow(ctx, u.x - 20, u.y, u.k * 0.95, 0.4);
  put(ctx, cam, 2.15, 5.6, 3.4, 2.9, (g, x, y, s) => umbrella(g, x, y, 2.3 * s, { rot: 0.1 + 0.02 * Math.sin(T * 3) - 0.12 * run }));
  // Protagonista: mira hacia atrás, se da cuenta y levanta los brazos.
  const look = ease((T - 0.55) / 0.3), q = T * 19;
  hero(ctx, cam, -0.62 + 0.25 * ease((T - 2.8) / 1.9), 4.55 - 0.55 * ease((T - 2.8) / 1.9), T, run > 0.02
    ? { run: q, armL: [lerp(0.3, 2.35, run) + 0.25 * Math.sin(q), 0.35], armR: [lerp(1.0, 2.35, run) - 0.25 * Math.sin(q), 0.35], handL: 'spread', handR: 'spread', eyes: 'wide', mouth: 'scream', brows: 1.4, worry: 1, sweat: run, turn: 0.75 * (1 - run), look: [0.3 * Math.sin(T * 5), -0.1], tilt: 0.05 * Math.sin(q), wind: -0.3 }
    : { armL: [0.22 + 0.04 * Math.sin(T * 3), 0.15 + 0.1 * look], armR: [lerp(0.22, 0.42, look), lerp(0.15, 2.35, look)], handR: 'open', eyes: look > 0.3 ? 'wide' : 'open', mouth: 'o', brows: lerp(0.2, 1.2, look), worry: 0.6 * look, turn: 0.85 * look, look: [lerp(0, 0.8, look), -0.2], tilt: 0.05 * look, lean: 0.015 * Math.sin(T * 2), wind: 0.25 }, { refl: 0.3 * clamp(1.4 - T * 0.45) + 0.1 });
}

const SIDE = [[-7.4, 12, 'h'], [6.9, 20, 'h2'], [-4.6, 7, 'p'], [4.5, 13, 'p'], [-5.4, 22, 'p'], [5.6, 30, 'p'], [-8.4, 33, 'h2'], [8.2, 42, 'h'], [-6.4, 46, 'p'], [6.0, 55, 'p'], [-9.6, 58, 'h'], [3.1, 26, 'u'], [-2.9, 38, 'b'], [4.4, 3.2, 'p'], [-3.9, -2.5, 'p'], [6.7, 4, 'h'], [-7.2, -6, 'h2'], [4.7, -8, 'p'], [-4.8, -14, 'p'], [6.9, -15, 'h2'], [-3.0, 17, 'u2']];
export function chase(ctx, C, t) {
  const { W, H } = C;
  const D = t < 2.7 ? lerp(105, 30, Math.pow(t / 2.7, 0.8)) : lerp(30, 14.5, Math.pow(clamp((t - 2.7) / 1.4), 1.1)), near = clamp((60 - D) / 50);
  const shake = 3 + 15 * near * near, cz = -7.2 * t, up = ease((t - 1.6) / 2.2);
  const cam = { x: 0.35 * Math.sin(t * 1.3), y: 1.75 - 0.35 * up, z: cz, f: lerp(1120, 860, up), hor: lerp(930, 1130, up) + shake * Math.sin(t * 47) * 0.8, roll: 0.012 * Math.sin(t * 2.1) + 0.0009 * shake * Math.sin(t * 39) };
  const TW = t * 1.15 + 20, wall = { z: cz + D, h: 24 }, dark = 0.5 + 0.35 * near, wz = (X) => wall.z + wallBend(X - 0, TW, wall.h);
  seaWorld(ctx, W, H, TW, { cam, edge: wall.z - 3, wall, sun: [0.24, 0.3 + 0.12 * up], dark });
  // Cresta: espuma que salta y cae.
  const front = wall.z - wall.h * 0.5, base = proj(cam, 0, 0, front), top = proj(cam, 0, wall.h * 0.9, wall.z - wall.h * 0.2);
  const spanB = 620 / base.k, spanT = 640 / top.k;
  for (let i = 0; i < 34; i++) { const r = kit.rng(i + 5)(), v = (t * (0.55 + r * 0.4) + i * 0.618) % 1, X = ((i * 0.618) % 1 - 0.5) * 2 * spanT, p = proj(cam, X, wall.h * (0.76 + 0.07 * r + 0.11 * Math.sin(v * Math.PI) - 0.22 * v * v), wz(X) - wall.h * (0.17 + 0.14 * v)); if (p.d > 1) puff(ctx, i, p.x, p.y, wall.h * p.k * (0.02 + 0.05 * r + 0.06 * v), i + t * 1.5, 0.7 * Math.sin(Math.PI * v)); }
  // Cosas de la playa, de atrás hacia adelante; las que alcanza la ola se levantan y se rompen.
  const list = SIDE.slice().sort((a, b) => b[1] - a[1]);
  let drewBase = false;
  const baseFoam = () => { drewBase = true; for (let j = 0; j < 2; j++) for (let i = 0; i < 26; i++) { const r = kit.rng(i * 3 + 90 + j)(), v = (t * (0.9 + r * 0.7) + i * 0.377) % 1, X = ((i + j * 0.5) / 25 - 0.5) * 2 * spanB, p = proj(cam, X + v, wall.h * (0.015 + 0.17 * Math.sin(v * Math.PI * 0.8) * (0.5 + r)), front + wz(X) - wall.z - 1.2 - 2.5 * v - j); if (p.d > 0.8) puff(ctx, i + j, p.x, p.y, wall.h * p.k * (0.05 + 0.075 * v), i * 2 + t * (r - 0.5) * 4, 0.95 * Math.sin(Math.PI * Math.min(1, v * 1.15 + 0.08))); } };
  for (const [X, Z, kind] of list) {
    const d = Z - cam.z, hit = Z - (front - 1); if (d < 1.1) continue;
    if (hit > 5) continue;
    if (!drewBase && hit < -2) baseFoam();
    const e = clamp(hit / 5), Y = e * 5, sp = e * 1.6 * (X > 0 ? 1 : -1), a = 1 - Math.pow(e, 3), fade = clamp((d - 1.1) / 1.2);
    const wind = clamp(1 - (front - Z) / 34) * 0.95;
    const p = proj(cam, X, Y, Z), hz = hazeAt(d) * 0.75;
    ctx.save(); ctx.globalAlpha = a * fade; ctx.translate(p.x, p.y); ctx.rotate(sp); ctx.translate(-p.x, -p.y);
    if (!e) shadow(ctx, p.x, p.y, p.k * (kind[0] === 'h' ? 2.9 : 0.9), 0.4);
    const o = { haze: hz, Y, side: X > 0 ? -1 : 1, shade: 0.42, rimA: 0.7 };
    if (kind[0] === 'h') put(ctx, cam, X, Z, 6.6, 5.2, (g, x, y, s) => hutBeach(g, x, y, 4.8 * s, kind === 'h' ? {} : { wall: '#ef8f7a', door: '#365314' }), o);
    else if (kind === 'p') put(ctx, cam, X, Z, 9, 9.4, (g, x, y, s) => palm(g, x, y, 6.8 * s, t, { wind: (X > 0 ? 1 : -1) * wind, seed: Math.abs(Z) + 2, dir: X > 0 ? -1 : 1 }), o);
    else if (kind === 'b') put(ctx, cam, X, Z, 7, 4.6, (g, x, y, s) => boat(g, x, y, 4.6 * s, { tilt: 0.2 }), o);
    else put(ctx, cam, X, Z, 3.6, 3, (g, x, y, s) => umbrella(g, x, y, 2.3 * s, { rot: 0.15 + wind * 0.5, colors: kind === 'u' ? ['#ef4444', '#fff7ed'] : ['#0ea5e9', '#fef9c3'] }), o);
    ctx.restore();
    // Tablas y hojas que salen volando al romperse.
    const br = (front - 1 - Z + 1.5); if (hit > -1.5) { const u = clamp((hit + 1.5) / 6.5), RR = kit.rng(Math.round(Z * 7) + 400); for (let j = 0; j < 14; j++) { const px = p.x + (RR() - 0.5) * p.k * (2.5 + 9 * u), py = p.y - p.k * (RR() * 4 + 6 * u * RR() - 5 * u * u), l = p.k * (0.25 + RR() * 0.6); ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.translate(px, py); ctx.rotate(RR() * 6 + t * (RR() - 0.5) * 22); ctx.fillStyle = ['#a9794a', '#d2a35a', '#7c4a24', '#3f9b46'][j % 4]; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, p.k * 0.02); ctx.beginPath(); ctx.rect(-l / 2, -l * 0.09, l, l * 0.18); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  }
  if (!drewBase) baseFoam();
  // Protagonista corriendo hacia la cámara.
  const q = t * 17, Zh = cam.z + 4.1 - 0.9 * near, s1 = Math.sin(q);
  for (let i = 0; i < 12; i++) { const v = (t * 3.2 + i / 12) % 1, p = proj(cam, -0.1 + (i % 2 ? 0.16 : -0.16) + ((i * 0.37) % 1 - 0.5) * 0.8 * v, 0.5 * v * (1 - v) * 2.2, Zh + 0.1 + v * 1.3); ctx.fillStyle = `rgba(235,246,246,${0.8 * (1 - v)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.k * 0.028 * (1 - v * 0.5), 0, TAU); ctx.fill(); }
  hero(ctx, cam, -0.1 + 0.05 * Math.sin(q / 2), Zh, t, { run: q, armL: [0.62 + 0.3 * s1, 1.75 + 0.3 * s1], armR: [0.62 - 0.3 * s1, 1.75 - 0.3 * s1], handL: 'fist', handR: 'fist', eyes: 'wide', mouth: 'scream', brows: 1.4, worry: 1, sweat: 1, wind: -0.5 - 0.5 * near, turn: 0.55 * Math.sin(t * 2.4), look: [0.8 * Math.sin(t * 2.4), -0.1], lean: 0.035 * s1, tilt: -0.05 * s1 }, { shade: 0.42, refl: 0.28 });
  // Rocío que vuela hacia la cámara.
  for (let i = 0; i < 60; i++) { const RR = kit.rng(i + 700), a = RR() * TAU, v = (t * (0.7 + RR()) + RR()) % 1, r = 90 + v * v * 1300, x = 540 + Math.cos(a) * r, y = cam.hor - 260 + Math.sin(a) * r * 1.2, l = 10 + v * 60; ctx.strokeStyle = `rgba(240,250,252,${near * 0.75 * v})`; ctx.lineWidth = 1.5 + v * 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 1.2); ctx.stroke(); }
  // Golpe final: la espuma se come la cámara.
  const z = clamp((t - 3.95) / 0.75);
  if (z > 0) { for (let i = 0; i < 46; i++) { const RR = kit.rng(i + 900), x = RR() * 1080, y0 = -300 + RR() * 1500, dl = RR() * 0.45, u = ease((z - dl * 0.8) / 0.5); puff(ctx, i, x, lerp(y0 - 700, y0 + 420, u), 330 * u + 60, i + t * 2, u * 1.4); } ctx.fillStyle = `rgba(240,249,250,${0.9 * ease((z - 0.72) / 0.28)})`; ctx.fillRect(-60, -60, W + 120, H + 120); }
}

export function draw(ctx, C, { t, scene, local }) {
  if (scene.id === 'regresa') chase(ctx, C, local); else beach(ctx, C, t, local);
  hq.finish(ctx, C.W, C.H, { paper: 0.03, vig: 0.28 });
  if (scene.id === 'hook') return { subtitle: null };
  if (scene.id === 'regresa' && local > 3.6) return { subtitle: null };
}
