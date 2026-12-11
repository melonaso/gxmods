// Short 94 (loop cerrado, con voz): ¿y si naciera un volcán en tu milpa? El final («Así que si un día la tierra se
// abriera en tu milpa…») se lee de corrido con la primera frase («…solo la torre de la iglesia asomaría entre la lava»).
// Datos: el Paricutín nació el 20 de febrero de 1943 en la milpa de Dionisio Pulido (Michoacán). En 24 h el cono medía
// ≈ 50 m (a ≈ 3 m por piso, 50 / 3 ≈ 16.7 → 16 pisos); al año, ≈ 336 m. La Torre Latinoamericana mide 182 m sin antena:
// 336 / 182 ≈ 1.85 → «casi dos». Creció 9 años hasta 424 m. La ceniza llegó a la Ciudad de México (≈ 320 km) y la lava
// sepultó Paricutín y San Juan Parangaricutiro: de San Juan solo quedó la torre de la iglesia.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge, walkPose } from '../../engine2d/fx.js';
import { MEXICO, CITY, proj, landShape, mapSea, pin, ruler, casa } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const HEROC = { ...HERO, shirt: '#0ea5e9' };
const FARMER = { skin: '#c68a5a', hair: '#1c1917', shirt: '#f5f5f4', pants: '#e7e5e4', shoes: '#78350f', iris: '#3b2414' };
const fr = (x) => x - Math.floor(x);
const PARI = [-102.25, 19.49];

// Lava enfriándose: placas de roca oscura con grietas al rojo entre ellas (en perspectiva hacia el horizonte).
const plateCache = new Map();
function plates(y0, H, seed) {
  const key = `${y0}|${H}|${seed}`;
  if (plateCache.has(key)) return plateCache.get(key);
  const R = kit.rng(seed), rows = [], out = [];
  for (let y = y0, h = 26; y < H + 60; y += h, h *= 1.24) rows.push([y, h]);
  for (let r = 0; r < rows.length - 1; r++) {
    const [ya, ha] = rows[r], yb = rows[r + 1][0], w = ha * 2.6, off = R() * w;
    for (let x = -80 - off; x < 1160; x += w * (0.62 + R() * 0.5)) {
      const x1 = x + w * (0.85 + R() * 0.4), cx = (x + x1) / 2, cy = (ya + yb) / 2 + (R() - 0.5) * ha * 0.5, g = 0.1 * ha;
      // Polígono irregular (5–8 vértices) alrededor del centro: rompe el aspecto de ladrillo.
      const nv = 5 + Math.floor(R() * 4), rx = (x1 - x) / 2 - g, ry = (yb - ya) / 2 - g, a0 = R() * TAU, pts = [];
      for (let v = 0; v < nv; v++) { const a = a0 + (v / nv) * TAU, k = 0.78 + R() * 0.32; pts.push([cx + Math.cos(a) * rx * k * 1.45, cy + Math.sin(a) * ry * k * 1.55]); }
      pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
      out.push({ pts, cx, cy, sh: R(), ph: R() * 6 });
    }
  }
  plateCache.set(key, out);
  return out;
}
function lavaField(ctx, W, H, y0, u, { seed = 3, heat = 1 } = {}) {
  const pulse = 0.75 + 0.25 * Math.sin(u * 2.3);
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, mixc('#7c2d12', '#ea580c', 0.5 * heat * pulse)], [0.5, mixc('#9a3412', '#f97316', heat * pulse)], [1, mixc('#7f1d1d', '#fb923c', heat)]]);
  ctx.fillRect(-60, y0, W + 120, H - y0 + 80);
  ctx.save(); ctx.lineJoin = 'round';
  for (const p of plates(y0, H, seed)) {
    ctx.beginPath(); p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = mixc('#292524', '#57534e', p.sh * 0.6); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(251,146,60,${0.35 + 0.3 * heat * (0.5 + 0.5 * Math.sin(u * 3 + p.ph))})`; ctx.stroke();
    const top = p.pts.filter(([, y]) => y < p.cy).sort((a, b) => a[0] - b[0]);
    if (top.length > 1) { ctx.beginPath(); top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 3) : ctx.moveTo(x, y + 3))); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(168,162,158,0.45)'; ctx.stroke(); }
  }
  ctx.restore();
  // Calor que sale de las grietas.
  ctx.fillStyle = hq.vgrad(ctx, 0, y0 - 40, y0 + 120, [[0, 'rgba(251,146,60,0)'], [1, `rgba(251,146,60,${0.18 * heat})`]]); ctx.fillRect(-60, y0 - 40, W + 120, 160);
}

// Cono de ceniza (Paricutín): oscuro, con cráter al rojo, bombas de lava y un río de lava por un costado.
function cone(ctx, x, base, w, h, t, { bombs = 1, flow = 1, glow = 1, seed = 1 } = {}) {
  if (h < 2) return;
  const tw = w * 0.16, top = base - h;
  ctx.save(); ctx.lineJoin = 'round';
  if (glow > 0) hq.glow(ctx, x, top, Math.max(10, w * 0.35), 'rgba(251,146,60,A)', 0.55 * glow);
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.quadraticCurveTo(x - w * 0.2, base - h * 0.35, x - tw, top); ctx.lineTo(x + tw, top); ctx.quadraticCurveTo(x + w * 0.2, base - h * 0.35, x + w / 2, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, top, base, [[0, '#44403c'], [1, '#1c1917']]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x, top - 10, w, h + 20);
  ctx.strokeStyle = 'rgba(168,162,158,0.35)'; ctx.lineWidth = Math.max(1.5, w * 0.006);
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * tw * 0.22, top + 4); ctx.quadraticCurveTo(x + i * w * 0.05, base - h * 0.4, x + i * w * 0.11, base); ctx.stroke(); }
  if (flow > 0) {
    // Lava que baja por el lado izquierdo desde una boca lateral.
    const fx = x - w * 0.12, fy = top + h * 0.3;
    ctx.beginPath(); ctx.moveTo(fx - w * 0.03, fy); ctx.quadraticCurveTo(fx - w * 0.1, base - h * 0.25, x - w * 0.36, base + 4); ctx.lineTo(x - w * 0.22, base + 4); ctx.quadraticCurveTo(fx - w * 0.02, base - h * 0.3, fx + w * 0.03, fy); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, fy, base, [[0, '#fde047'], [0.4, '#f97316'], [1, '#b91c1c']]); ctx.globalAlpha = flow; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.lineWidth = Math.max(3, w * 0.008); ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.quadraticCurveTo(x - w * 0.2, base - h * 0.35, x - tw, top); ctx.lineTo(x + tw, top); ctx.quadraticCurveTo(x + w * 0.2, base - h * 0.35, x + w / 2, base); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, top, tw, Math.max(2, tw * 0.22), 0, 0, TAU); ctx.fillStyle = `rgba(253,186,116,${0.9 * glow})`; ctx.fill(); ctx.stroke();
  // Bombas de lava en parábola.
  if (bombs > 0) {
    const R = kit.rng(seed + 50);
    for (let i = 0; i < 12; i++) {
      const vx = (R() - 0.5) * w * 0.9, vy = h * (0.5 + R() * 0.7) + w * 0.2, k = fr(t * (0.45 + R() * 0.3) + R());
      const bx = x + vx * k, by = top - vy * (2 * k - k * k * 1.6), r = Math.max(2, w * (0.008 + R() * 0.01));
      ctx.globalAlpha = bombs * (1 - k * 0.6);
      ctx.beginPath(); ctx.arc(bx, by, r * 2.2, 0, TAU); ctx.fillStyle = 'rgba(251,146,60,0.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fillStyle = k < 0.5 ? '#fde68a' : '#f97316'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Columna de ceniza que sube y se ensancha (drift: hacia dónde la lleva el viento).
function plume(ctx, x, y, t, s, { drift = 0.5, a = 1, n = 16, rise = 1000 } = {}) {
  ctx.save();
  for (let i = n - 1; i >= 0; i--) {
    const k = fr(t * 0.11 + i / n), r = s * (50 + 190 * k), px = x + drift * rise * k * k + 30 * s * Math.sin(i * 2.1 + t * 0.6), py = y - rise * k;
    ctx.globalAlpha = a * Math.min(1, (1 - k) * 2.2) * 0.9;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fillStyle = mixc('#57534e', '#a8a29e', k); ctx.fill();
    ctx.beginPath(); ctx.arc(px - r * 0.3, py - r * 0.3, r * 0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
  }
  ctx.restore();
}

function embers(ctx, W, y0, y1, t, n = 26, seed = 9) {
  const R = kit.rng(seed);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 0.15 + R() * 0.25, k = fr(t * sp + R()), x = R() * W + 40 * Math.sin(t * 1.3 + i), y = lerp(y1, y0, k);
    ctx.globalAlpha = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(t * 9 + i));
    ctx.beginPath(); ctx.arc(x, y, 3 + R() * 4, 0, TAU); ctx.fillStyle = R() < 0.5 ? '#fdba74' : '#fde047'; ctx.fill();
  }
  ctx.restore();
}

// Torre de la iglesia de San Juan Parangaricutiro (con el resto de la fachada a un lado).
function church(ctx, x, base, s, { stone = ['#d6d3d1', '#a8a29e'] } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  const st = (y0, y1) => hq.vgrad(ctx, 0, y0, y1, [[0, stone[0]], [1, stone[1]]]);
  // Fachada y segunda torre (inconclusa).
  ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(60, -330); ctx.quadraticCurveTo(170, -400, 280, -330); ctx.lineTo(280, 0); ctx.closePath(); ctx.fillStyle = st(-400, 0); ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, 140, -290, 60, 110, 30); ctx.fillStyle = '#292524'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = st(-480, 0); ctx.fillRect(280, -470, 110, 470); ctx.strokeRect(280, -470, 110, 470);
  ctx.fillRect(272, -490, 126, 24); ctx.strokeRect(272, -490, 126, 24);
  hq.roundRectPath(ctx, 310, -440, 50, 80, 25); ctx.fillStyle = '#292524'; ctx.fill(); ctx.stroke();
  // Torre principal: tres cuerpos, cúpula y cruz.
  const body = (y, w, hh) => { ctx.fillStyle = st(y - hh, y); ctx.fillRect(-w / 2, y - hh, w, hh); ctx.strokeRect(-w / 2, y - hh, w, hh); ctx.fillRect(-w / 2 - 10, y - hh - 18, w + 20, 18); ctx.strokeRect(-w / 2 - 10, y - hh - 18, w + 20, 18); };
  body(0, 150, 360); body(-378, 128, 150); body(-546, 104, 120);
  for (const [y, w, hh] of [[-378, 128, 150], [-546, 104, 120]]) { hq.roundRectPath(ctx, -w * 0.22, y - hh * 0.82, w * 0.44, hh * 0.66, w * 0.22); ctx.fillStyle = '#1c1917'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(-20, -404, 14, 0, TAU); ctx.fillStyle = '#ca8a04'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -30, -300, 60, 110, 30); ctx.fillStyle = '#1c1917'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-52, -684); ctx.quadraticCurveTo(-52, -770, 0, -780); ctx.quadraticCurveTo(52, -770, 52, -684); ctx.closePath(); ctx.fillStyle = st(-780, -684); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -780); ctx.lineTo(0, -850); ctx.moveTo(-22, -828); ctx.lineTo(22, -828); ctx.stroke();
  // Hollín de la lava.
  ctx.fillStyle = hq.vgrad(ctx, 0, -300, 0, [[0, 'rgba(28,25,23,0)'], [1, 'rgba(28,25,23,0.55)']]); ctx.fillRect(-90, -300, 500, 300);
  ctx.restore();
}

function sombrero(ctx, [hx, hy], r) {
  ctx.save(); ctx.lineWidth = Math.max(3, r * 0.09); ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.ellipse(hx, hy - r * 0.55, r * 1.9, r * 0.42, 0, 0, TAU); ctx.fillStyle = '#eab308'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - r * 0.75, hy - r * 0.6); ctx.quadraticCurveTo(hx - r * 0.7, hy - r * 1.75, hx, hy - r * 1.75); ctx.quadraticCurveTo(hx + r * 0.7, hy - r * 1.75, hx + r * 0.75, hy - r * 0.6); ctx.closePath(); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(hx - r * 0.74, hy - r * 0.86, r * 1.48, r * 0.2);
  ctx.restore();
}

// Mata de maíz (se mece con el viento).
function corn(ctx, x, base, h, t, seed, { k = 1 } = {}) {
  const sw = 0.05 * Math.sin(t * 1.6 + seed) * h, lw = Math.max(2, h * 0.035);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tip = [x + sw, base - h];
  for (const [w, c] of [[lw + 4, INK], [lw, '#65a30d']]) { ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x, base - h * 0.5, tip[0], tip[1]); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
  for (let i = 0; i < 4; i++) {
    const f = 0.25 + i * 0.17, py = base - h * f, px = x + sw * f * f, sd = i % 2 ? 1 : -1, L = h * (0.42 - i * 0.05) * k;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + sd * L * 0.6, py - L * 0.45, px + sd * L, py - L * 0.05 + Math.sin(t * 2 + i + seed) * L * 0.08);
    ctx.quadraticCurveTo(px + sd * L * 0.55, py - L * 0.25, px, py + 6); ctx.closePath(); ctx.fillStyle = i % 2 ? '#84cc16' : '#4d7c0f'; ctx.fill(); ctx.lineWidth = Math.max(1.5, lw * 0.35); ctx.strokeStyle = INK; ctx.stroke();
  }
  const cy = base - h * 0.48, cx = x + sw * 0.25 + lw;
  ctx.beginPath(); ctx.ellipse(cx + h * 0.04, cy, h * 0.035, h * 0.09, 0.35, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.lineWidth = Math.max(1.5, lw * 0.35); ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] - h * 0.05, tip[1] - h * 0.07); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] + h * 0.05, tip[1] - h * 0.06); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0], tip[1] - h * 0.09);
  ctx.lineWidth = Math.max(2, lw * 0.6); ctx.strokeStyle = '#ca8a04'; ctx.stroke();
  ctx.restore();
}
function milpa(ctx, W, y0, H, t, { rows = 5, skip = null, sepia = 0 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, mixc('#a16207', '#a8a29e', sepia)], [1, mixc('#78350f', '#57534e', sepia)]]); ctx.fillRect(-60, y0, W + 120, H - y0 + 60);
  for (let r = 0; r < rows; r++) {
    const f = r / (rows - 1), y = lerp(y0 + 30, H - 60, f * f * 0.9 + f * 0.1), h = lerp(110, 520, f), gap = lerp(110, 330, f);
    ctx.strokeStyle = 'rgba(69,26,3,0.35)'; ctx.lineWidth = lerp(4, 12, f); ctx.beginPath(); ctx.moveTo(-60, y + 6); ctx.lineTo(W + 60, y + 6); ctx.stroke();
    for (let x = -40 + (r % 2) * gap * 0.5; x < W + 60; x += gap) { if (skip && skip(x, y)) continue; corn(ctx, x, y, h, t, x * 0.01 + r); }
  }
}

// Torre Latinoamericana (182 m sin antena): vidrio azul con remates escalonados.
function torreLatino(ctx, x, base, hh) {
  const w = hh * 0.2;
  ctx.save(); ctx.lineWidth = Math.max(3, hh * 0.008); ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const seg = [[0, 0.78, 1], [0.78, 0.88, 0.8], [0.88, 0.95, 0.6], [0.95, 1, 0.4]];
  for (const [a, b, k] of seg) { const ww = w * k, y0 = base - hh * b, y1 = base - hh * a; ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, '#93c5fd'], [1, '#1d4ed8']]); ctx.fillRect(x - ww / 2, y0, ww, y1 - y0); ctx.strokeRect(x - ww / 2, y0, ww, y1 - y0); }
  ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); for (let y = base - 6; y > base - hh * 0.78; y -= Math.max(4, hh * 0.022)) { ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); } for (const f of [-0.25, 0, 0.25]) { ctx.moveTo(x + f * w, base); ctx.lineTo(x + f * w, base - hh * 0.78); } ctx.stroke();
  ctx.restore();
}

// Imagen del gancho (y del final): lava fría, la torre que asoma y el volcán detrás. u = tiempo propio (negativo antes).
function hookView(ctx, o, u, c1) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, 1060, [[0, '#292524'], [0.35, '#7c2d12'], [0.75, '#ea580c'], [1, '#fdba74']]);
  plume(ctx, 790, 520, u, 1.05, { drift: 0.35, rise: 760, a: 0.95 });
  ridge(ctx, W, H, 1010, 150, { seed: 21, top: '#57534e', bottom: '#292524', lw: 3, rough: 0.8 });
  const blast = c1 < Infinity ? ease(clamp((u - c1) / 0.4)) * (1 - clamp((u - c1 - 0.6) / 1.2)) : 0;
  cone(ctx, 790, 1020, 760, 450, u, { bombs: 1 + blast, glow: 1 + blast, seed: 2 });
  church(ctx, 330, 1240, 0.78);
  lavaField(ctx, W, H, 1040, u, { seed: 4 });
  // Frente de lava alrededor de la torre.
  ctx.save(); ctx.beginPath(); ctx.moveTo(-60, 1060); for (let x = -60; x <= W + 60; x += 30) ctx.lineTo(x, 1046 + 14 * Math.sin(x * 0.045) + 8 * Math.sin(x * 0.13)); ctx.lineTo(W + 60, 1110); ctx.lineTo(-60, 1110); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 1040, 1110, [[0, '#292524'], [0.6, 'rgba(41,37,36,0.85)'], [1, 'rgba(41,37,36,0)']]); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(251,146,60,0.6)'; ctx.stroke(); ctx.restore();
  embers(ctx, W, 700, 1500, u);
  hq.toon(ctx, 230, 1880, 440, { ...HEROC, t: u, seed: 3, legs: 0.08, armL: [0.3, 0.2], armR: [2.2, 1.9], eyes: 'wide', mouth: 'o', look: [0.6, -0.8], brows: 1, tilt: -0.08 });
  if (blast > 0) { ctx.fillStyle = `rgba(253,186,116,${0.18 * blast})`; ctx.fillRect(-60, -60, W + 120, H + 120); }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local, o.cue(1)); },

  grieta(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2), op = ease(clamp((local - c1) / 0.7)), sul = ease(clamp((local - c2) / 0.4));
    skyGrad(ctx, W, -60, 900, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    kit.sun(ctx, 860, 470, 70, { t });
    cloud(ctx, 260 + 15 * Math.sin(t * 0.4), 520, 0.9); cloud(ctx, 760, 650, 0.6);
    ridge(ctx, W, H, 900, 150, { seed: 5, top: '#86efac', bottom: '#4d7c0f', lw: 3 });
    const FY = 1330, sh = op > 0 && op < 1 ? 10 * (1 - op) * Math.sin(t * 60) : 0;
    ctx.save(); ctx.translate(sh, 0);
    milpa(ctx, W, 900, H, t, { skip: (x, y) => op > 0.2 && Math.abs(y - FY) < 120 && x > 120 && x < 980 });
    if (op > 0) {
      // La grieta: se abre a lo ancho de la milpa y brilla por dentro.
      const R = kit.rng(7), pts = []; for (let i = 0; i <= 16; i++) pts.push([lerp(80, 1000, i / 16), FY + (R() - 0.5) * 60]);
      const wdt = 34 * op;
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y - wdt * Math.sin((i / 16) * Math.PI)) : ctx.moveTo(x, y))); for (let i = 16; i >= 0; i--) { const [x, y] = pts[i]; ctx.lineTo(x, y + wdt * Math.sin((i / 16) * Math.PI)); }
      ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, FY - 40, FY + 40, [[0, '#fde047'], [0.5, '#f97316'], [1, '#7f1d1d']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      hq.glow(ctx, 540, FY, 420 * op, 'rgba(251,146,60,A)', 0.45);
      // Humo (y luego azufre amarillo).
      ctx.save();
      for (let i = 0; i < 14; i++) { const k = fr(t * 0.35 + i / 14), x = 140 + (i * 67) % 820 + 30 * Math.sin(t + i), y = FY - 20 - 620 * k; ctx.globalAlpha = op * Math.min(1, (1 - k) * 1.6) * 0.85; ctx.beginPath(); ctx.arc(x, y, 40 + 90 * k, 0, TAU); ctx.fillStyle = mixc('#e7e5e4', '#fde047', sul * (i % 2 ? 1 : 0.6)); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
    // Dionisio: brinca para atrás y se tapa la nariz.
    const jump = op > 0 ? Math.sin(clamp((local - c1) / 0.5) * Math.PI) * 60 : 0;
    const fx = 820, fy = 1810 - jump;
    const hd = hq.toon(ctx, fx, fy, 470, { ...FARMER, t, seed: 2, legs: 0.08, eyes: op > 0 ? 'wide' : 'open', mouth: op > 0 ? 'o' : 'smile', look: op > 0 ? [-0.8, -0.2] : [-0.3, 0], armL: sul > 0 ? [2.3, 2.2] : op > 0 ? [2.6, 0.3] : [0.2, 0.2], armR: op > 0 ? [2.4, 0.4] : [0.25, 0.2], brows: op > 0 ? 1 : 0, lean: op > 0 ? 0.08 : 0 });
    sombrero(ctx, hd.head, 470 * 0.12);
    if (sul > 0) { ctx.save(); ctx.globalAlpha = sul; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.5; ctx.beginPath(); ctx.moveTo(fx - 120 + Math.cos(a) * 40, 1350 + Math.sin(a) * 40); ctx.lineTo(fx - 120 + Math.cos(a) * 90, 1350 + Math.sin(a) * 90); ctx.stroke(); } ctx.restore(); }
    if (local < c1) counter(ctx, 'MILPA', 'PRIMERO, EN UNA', { color: '#bef264' });
    else if (local < c2) counter(ctx, '¡GRIETA!', 'SE ABRE LA TIERRA', { color: '#fdba74' });
    else counter(ctx, 'AZUFRE', 'Y HUELE A', { color: '#fde047' });
  },

  dia(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), BASE = 1640, PX = 16, hm = 50 * ease(clamp((local - 0.1) / (c1 - 0.35)));
    skyGrad(ctx, W, -60, BASE, [[0, '#57534e'], [0.5, '#a8a29e'], [1, '#fed7aa']]);
    plume(ctx, 330, BASE - hm * PX, t, 0.8, { drift: 0.6, rise: 900, a: clamp(hm / 8) });
    ctx.fillStyle = hq.vgrad(ctx, 0, BASE, H, [[0, '#a16207'], [1, '#78350f']]); ctx.fillRect(-60, BASE, W + 120, H);
    for (let i = 0; i < 6; i++) corn(ctx, 40 + i * 30 + (i > 2 ? 520 : 0), BASE, 60, t, i);
    cone(ctx, 330, BASE, Math.max(4, hm * PX * 1.5), hm * PX, t, { bombs: clamp(hm / 10), flow: 0, glow: clamp(hm / 10), seed: 3 });
    const n = Math.min(16, Math.ceil(16 * ease(clamp((local - c1 + 0.1) / 1.0))));
    for (let i = 0; i < n; i++) {
      const y = BASE - (i + 1) * 50; ctx.fillStyle = i % 2 ? '#cbd5e1' : '#e2e8f0'; ctx.fillRect(760, y, 190, 50); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(760, y, 190, 50);
      for (let j = 0; j < 4; j++) { ctx.fillStyle = (i * 3 + j) % 5 ? '#1e3a8a' : '#fde68a'; ctx.fillRect(772 + j * 44, y + 12, 32, 26); }
      if ((i + 1) % 4 === 0 || i === n - 1) kit.text(ctx, String(i + 1), 990, y + 25, { size: 30 });
    }
    ruler(ctx, 620, BASE, hm * PX, 10 * PX, '', { w: 46 });
    hq.toon(ctx, 560, BASE, 27 * 1.2, { ...FARMER, t, seed: 3, eyes: 'wide', mouth: 'o' });
    if (local < c1) counter(ctx, `${Math.round(hm)} m`, 'EN UN DÍA', { color: '#fdba74' });
    else counter(ctx, `${n} PISOS`, 'COMO UN EDIFICIO DE', { color: '#e2e8f0' });
  },

  anio(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), BASE = 1700, PX = 3.0, hm = lerp(50, 336, ease(clamp((local - 0.05) / (c1 - 0.3))));
    skyGrad(ctx, W, -60, BASE, [[0, '#44403c'], [0.45, '#9a3412'], [1, '#fdba74']]);
    plume(ctx, 380, BASE - hm * PX, t, 1, { drift: 0.5, rise: 700 });
    ridge(ctx, W, H, BASE, 90, { seed: 8, top: '#57534e', bottom: '#292524', lw: 3 });
    cone(ctx, 380, BASE, hm * PX * 1.55, hm * PX, t, { seed: 4 });
    ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, BASE - 50 * PX); ctx.lineTo(1020, BASE - 50 * PX); ctx.stroke(); ctx.restore();
    kit.text(ctx, 'AL PRIMER DÍA: 50 m', 250, BASE - 50 * PX - 30, { size: 30 });
    // Dos Torres Latinoamericanas que caen una sobre otra.
    for (let i = 0; i < 2; i++) {
      const k = ease(clamp((local - c1 - i * 0.45) / 0.35)); if (k <= 0) continue;
      const b = BASE - i * 182 * PX - (1 - k) * 1300;
      torreLatino(ctx, 860, b, 182 * PX);
    }
    lavaField(ctx, W, H, BASE, t, { seed: 6, heat: 0.7 });
    if (local < c1) counter(ctx, `${Math.round(hm)} m`, 'EN UN AÑO', { color: '#fdba74' });
    else counter(ctx, '≈ 2 TORRES', 'LATINOAMERICANAS', { color: '#93c5fd' });
  },

  ceniza(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      mapSea(ctx, W, H, t);
      const P = proj(540, 900, 150, -100.7, 19.6);
      ctx.save(); hq.camera(ctx, 1.04 - 0.04 * ease(clamp(local / 2)), 540, 900);
      landShape(ctx, MEXICO, P, { fill: ['#bbf7d0', '#4d7c0f'] });
      const [vx, vy] = P(...PARI), [mx, my] = P(...CITY.cdmx), k = ease(clamp((local - 0.2) / (c1 - 0.5)));
      // Nube de ceniza que viaja con el viento hasta la capital.
      ctx.save();
      for (let i = 0; i < 18; i++) { const f = clamp(k * 1.15 - i * 0.03), x = lerp(vx, mx, f) + 40 * Math.sin(i * 1.7), y = lerp(vy, my, f) - 60 + 50 * Math.cos(i * 2.3) - 70 * Math.sin(f * Math.PI); if (f <= 0) continue; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x, y, 40 + 30 * (i % 3), 0, TAU); ctx.fillStyle = i % 2 ? '#78716c' : '#a8a29e'; ctx.fill(); }
      ctx.restore();
      if (k > 0.9) { ctx.save(); ctx.fillStyle = '#57534e'; const R = kit.rng(4); for (let i = 0; i < 40; i++) { const x = mx + (R() - 0.5) * 220, y = my - 80 + fr(t * 0.6 + R()) * 160; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); } ctx.restore(); }
      ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(vx, vy + 70); ctx.lineTo(mx, my + 70); ctx.stroke(); ctx.restore();
      kit.text(ctx, '320 km', (vx + mx) / 2, vy + 120, { size: 46, fill: '#fde68a' });
      cone(ctx, vx, vy + 10, 90, 60, t, { flow: 0, seed: 5 });
      pin(ctx, mx, my, 'CDMX', { t, color: '#a855f7', size: 40 });
      kit.text(ctx, 'MICHOACÁN', vx - 10, vy + 190, { size: 38 });
      kit.text(ctx, 'OCÉANO PACÍFICO', 330, 1500, { size: 40, fill: 'rgba(186,230,253,0.8)', stroke: 'rgba(0,0,0,0)' });
      ctx.restore();
      counter(ctx, 'CDMX', 'LA CENIZA LLEGA HASTA', { color: '#e7e5e4' });
    } else {
      // La lava avanza despacio sobre el pueblo.
      const u = local - c1, k = ease(clamp(u / (o.s.dur - c1 - 0.2))), GY = 1450, fx = lerp(-200, 1180, k);
      skyGrad(ctx, W, -60, GY, [[0, '#292524'], [0.5, '#7c2d12'], [1, '#fdba74']]);
      plume(ctx, 200, 900, t, 1.2, { drift: 0.4, rise: 900 });
      cone(ctx, 200, GY - 380, 760, 420, t, { seed: 6 });
      ctx.fillStyle = hq.vgrad(ctx, 0, GY - 380, GY, [[0, '#a16207'], [1, '#854d0e']]); ctx.fillRect(-60, GY - 60, W + 120, 60);
      ctx.fillStyle = hq.vgrad(ctx, 0, GY, H, [[0, '#a16207'], [1, '#78350f']]); ctx.fillRect(-60, GY, W + 120, H);
      const houses = [[90, '#fca5a5'], [250, '#fde68a'], [610, '#a5b4fc'], [770, '#fdba74'], [930, '#bbf7d0']];
      for (const [x, c] of houses) casa(ctx, x, GY, 140, 120, { color: c, roof: 'lamina', seed: x });
      church(ctx, 470, GY, 0.42);
      hq.tag(ctx, 250, GY + 120, 'PARICUTÍN', { size: 34, fill: '#fde68a' }); hq.tag(ctx, 800, GY + 120, 'SAN JUAN', { size: 34, fill: '#fde68a' });
      // Frente de lava: placas oscuras con borde al rojo que tapa todo lo que queda atrás.
      ctx.save(); ctx.beginPath(); ctx.moveTo(-100, H + 60); ctx.lineTo(-100, GY - 260);
      for (let y = GY - 260; y <= H + 60; y += 40) ctx.lineTo(fx + 40 * Math.sin(y * 0.03 + t) + (y < GY ? -(GY - y) * 0.6 : 0), y);
      ctx.closePath(); ctx.clip(); lavaField(ctx, W, H + 200, GY - 320, t, { seed: 8 }); ctx.restore();
      hq.glow(ctx, fx, GY - 40, 220, 'rgba(251,146,60,A)', 0.5);
      counter(ctx, '2 PUEBLOS', 'BAJO LA LAVA', { color: '#fdba74' });
    }
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2), born = ease(clamp((local - c1) / 0.5));
    ctx.fillStyle = '#1c1917'; ctx.fillRect(-60, -60, W + 120, H + 120);
    // Foto vieja (sepia) un poco ladeada.
    ctx.save(); ctx.translate(540, 1000); ctx.rotate(-0.035 + 0.01 * Math.sin(t * 0.5)); ctx.translate(-540, -1000);
    hq.roundRectPath(ctx, 70, 380, 940, 1240, 10); ctx.fillStyle = '#f5f0e1'; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(110, 420, 860, 1060); ctx.clip();
    skyGrad(ctx, W, 400, 1060, [[0, '#d6c7a1'], [1, '#efe6cc']]);
    ridge(ctx, W, H, 1020, 140, { seed: 3, top: '#a8977a', bottom: '#8a7a5c', lw: 3 });
    const ch = lerp(60, 330, born);
    plume(ctx, 640, 1040 - ch, t, 0.7 + 0.5 * born, { drift: 0.3, rise: 620, a: 0.85, n: 12 });
    cone(ctx, 640, 1040, ch * 1.6, ch, t, { bombs: 0.4 + 0.6 * born, flow: 0, glow: 0.3, seed: 7 });
    milpa(ctx, W, 1030, 1480, t, { rows: 4, sepia: 0.85 });
    const hd = hq.toon(ctx, 300, 1470, 380, { ...FARMER, shirt: '#e7e0cc', pants: '#d6cbb0', skin: '#a07a55', t, seed: 5, eyes: born > 0 ? 'wide' : 'open', mouth: 'o', look: [1, -0.4], armR: [2.4, 0.5], armL: [0.2, 0.2] });
    sombrero(ctx, hd.head, 380 * 0.12);
    ctx.fillStyle = 'rgba(112,66,20,0.28)'; ctx.fillRect(110, 420, 860, 1060);
    const R = kit.rng(Math.floor(t * 12)); ctx.fillStyle = 'rgba(40,25,10,0.25)'; for (let i = 0; i < 60; i++) ctx.fillRect(110 + R() * 860, 420 + R() * 1060, 2 + R() * 3, 2 + R() * 3);
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.strokeRect(110, 420, 860, 1060);
    kit.text(ctx, 'Michoacán, 20 de febrero de 1943', 540, 1550, { size: 34, fill: '#57534e', stroke: 'rgba(0,0,0,0)', weight: 700 });
    ctx.restore();
    if (local >= c2) { const k = ease(clamp((local - c2) / 0.3)); ctx.save(); ctx.translate(300, 1700); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); hq.tag(ctx, 0, 0, 'DIONISIO PULIDO', { size: 40, fill: '#fde68a' }); ctx.restore(); }
    if (local < c1) counter(ctx, '1943', 'YA PASÓ', { color: '#fde68a' });
    else if (local < c2) counter(ctx, 'PARICUTÍN', 'NACIÓ EL', { color: '#fdba74' });
    else counter(ctx, 'MICHOACÁN', 'EN SU MILPA, EN', { color: '#bef264' });
  },

  // Vuelta: termina exactamente en la imagen del gancho (mismo acercamiento y misma pregunta arriba).
  vuelta(ctx, o) {
    const { W, H, local, s, script } = o;
    const lh = local - s.dur - (script.loop ?? 0.45);
    const k = Math.min(2.2, 1 + script.hookZoom * Math.pow(Math.max(0, 1 - lh / 0.6), 2));
    ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.42);
    hookView(ctx, o, lh, Infinity);
    ctx.restore();
    const a = clamp((lh + 1.3) / 0.12), kk = 1.07 + 0.5 * Math.pow(1 - clamp((lh + 1.3) / 0.22), 2);
    return { hookTitle: { k: kk, a } };
  },
};
