// Short 108: ¿y si pudieras caminar de Inglaterra a Europa? (Doggerland)
// Cuentas: el sur del mar del Norte mide en su mayor parte menos de ≈ 50 m de hondo (el banco de Dogger, 15–36 m):
// si el mar bajara 50 m, Inglaterra quedaría unida a Holanda y Dinamarca. Hace ≈ 10,000 años esa tierra (Doggerland)
// medía lo que Reino Unido; el mar la cubrió al derretirse el hielo (lo último, hace ≈ 8,000 años).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter, water } from '../../engine2d/sea.js';
import { skyGrad, ridge, walkPose } from '../../engine2d/fx.js';
import { boat, ship } from '../../engine2d/boats.js';
import { mammoth, deer, hut, bone, blob, arrow, fishy } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function daySky(ctx, W, y1, t) {
  skyGrad(ctx, W, -80, y1, [[0, '#38bdf8'], [0.7, '#7dd3fc'], [1, '#e0f2fe']]);
  hq.glow(ctx, 860, 520, 260, 'rgba(255,237,160,A)', 0.5); kit.sun(ctx, 860, 520, 60, { t });
  cloud(ctx, ((200 + t * 18) % 1400 + 1400) % 1400 - 160, 600, 110); cloud(ctx, ((760 + t * 12) % 1400 + 1400) % 1400 - 160, 690, 80, '#f1f5f9');
}

function grass(ctx, W, H, y, { seed = 2 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#84cc16'], [1, '#3f6212']]); ctx.fillRect(-60, y, W + 120, H - y + 60);
  const R = kit.rng(seed); ctx.strokeStyle = 'rgba(54,83,20,0.6)'; ctx.lineWidth = 4;
  for (let i = 0; i < 60; i++) { const x = R() * W, yy = y + 20 + R() * (H - y); ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 6, yy - 18); ctx.moveTo(x, yy); ctx.lineTo(x + 6, yy - 16); ctx.stroke(); }
}

function river(ctx, pts, w = 26) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + 10, INK], [w, '#38bdf8']]) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke(); }
  ctx.restore();
}

function signpost(ctx, x, base, text, dir) {
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#92400e'; ctx.fillRect(x - 10, base - 260, 20, 260); ctx.strokeRect(x - 10, base - 260, 20, 260);
  ctx.font = `900 30px ${kit.FONT}`; const w = ctx.measureText(text).width + 44;
  ctx.beginPath(); const x0 = dir > 0 ? x - 20 : x + 20 - w, y0 = base - 300;
  if (dir > 0) { ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w + 30, y0 + 34); ctx.lineTo(x0 + w, y0 + 68); ctx.lineTo(x0, y0 + 68); }
  else { ctx.moveTo(x0 + w, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0 - 30, y0 + 34); ctx.lineTo(x0, y0 + 68); ctx.lineTo(x0 + w, y0 + 68); }
  ctx.closePath(); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke();
  kit.text(ctx, text, x0 + w / 2, y0 + 36, { size: 30, fill: '#78350f', stroke: null });
  ctx.restore();
}

function pine(ctx, x, base, h) { kit.tree(ctx, x, base, h, { pine: true, leaf: '#15803d', lw: 5 }); }

// Mapa dibujado a mano: Gran Bretaña, el continente y Doggerland en medio.
const GB = [[250, 380], [330, 420], [360, 560], [420, 640], [470, 820], [520, 960], [500, 1080], [560, 1200], [420, 1260], [250, 1270], [180, 1200], [260, 1100], [220, 960], [160, 860], [210, 720], [170, 560], [200, 450]];
const EU = [[1120, 820], [930, 860], [880, 760], [900, 610], [860, 580], [820, 700], [800, 900], [700, 1040], [640, 1180], [600, 1320], [660, 1500], [580, 1700], [620, 1980], [1120, 1980]];
const DOG = [[470, 760], [600, 720], [760, 760], [840, 860], [760, 1020], [660, 1150], [590, 1260], [520, 1180], [500, 1000]];

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], g1 = ease(clamp((u - c1) / 0.8)), g = 0.7 + 0.3 * g1;
  daySky(ctx, W, 1500, u);
  ridge(ctx, W, H, 1430, 150, { seed: 4, top: '#65a30d', bottom: '#3f6212', lw: 4 });
  grass(ctx, W, H, 1500);
  river(ctx, [[-40, 1560], [300, 1590], [620, 1570], [1120, 1610]], 30);
  for (const [x, h] of [[90, 260], [180, 210], [960, 250], [1040, 200]]) pine(ctx, x, 1540, h);
  mammoth(ctx, 700, 1500, 150, u, { dir: -1, walk: 0.5 });
  signpost(ctx, 300, 1780, 'INGLATERRA', -1); signpost(ctx, 800, 1780, 'EUROPA', 1);
  const wp = walkPose(u), x = 550 + 50 * Math.sin(u * 0.35);
  hq.toon(ctx, x, 1860 - wp.bob, 330, { ...HERO, t: u, seed: 2, legs: wp.legs, armL: wp.armL, armR: [2.5, 0.2], eyes: 'happy', mouth: 'smile', look: [1, -0.3] });
  // El mar de hoy, arriba: barcos sobre una superficie fantasma.
  if (g > 0) {
    ctx.save(); ctx.globalAlpha = g;
    ctx.fillStyle = 'rgba(14,116,144,0.28)'; ctx.fillRect(-60, 600, W + 120, 900);
    ctx.setLineDash([22, 16]); ctx.lineWidth = 8; ctx.strokeStyle = '#e0f2fe'; ctx.beginPath(); for (let xx = -40; xx <= W + 40; xx += 20) ctx.lineTo(xx, 600 + 8 * Math.sin(xx * 0.02 + u * 2)); ctx.stroke(); ctx.setLineDash([]);
    boat(ctx, 260 + 20 * Math.sin(u), 604, 220, { tilt: 0.03 * Math.sin(u * 2) }); ship(ctx, 800, 606, 360, { tilt: 0.02 * Math.sin(u * 1.5 + 1) });
    for (let i = 0; i < 3; i++) fishy(ctx, ((i * 330 + u * 80) % 1300 + 1300) % 1300 - 100, 860 + i * 90, 50, u, { color: ['#f59e0b', '#38bdf8', '#f472b6'][i], seed: i });
    if (g1 > 0) { ctx.globalAlpha = g1; hq.tag(ctx, 540, 1400, 'AQUÍ HOY HAY BARCOS', { size: 40, fill: '#7dd3fc' }); }
    ctx.restore();
  }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  baja(ctx, o) {
    const { W, H, local, t, s } = o;
    const p = ease(clamp((local - 0.2) / Math.max(1, s.dur - 0.9))), lvl = lerp(560, 900, p), m = Math.round(50 * p);
    daySky(ctx, W, 1000, t);
    water(ctx, W, H, lvl, t, { amp: 0.8 });
    // Corte del fondo: acantilado de Inglaterra, banco de Dogger al centro y la costa de Europa.
    const prof = [[-60, 520], [120, 520], [200, 640], [330, 900], [470, 870], [560, 830], [660, 850], [780, 910], [880, 660], [960, 540], [1140, 540]];
    ctx.beginPath(); ctx.moveTo(-60, H + 60); prof.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(1140, H + 60); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, 520, H, [[0, '#a16207'], [0.25, '#78350f'], [1, '#451a03']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    // Pasto donde ya salió del agua.
    ctx.save(); ctx.beginPath(); prof.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineWidth = 18; ctx.strokeStyle = '#65a30d'; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.rect(-60, 0, W + 120, lvl - 4); ctx.clip(); ctx.beginPath(); prof.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 6) : ctx.moveTo(x, y + 6))); ctx.stroke(); ctx.restore();
    for (const x of [40, 1010]) pine(ctx, x, x < 500 ? 520 : 540, 150);
    hq.tag(ctx, 110, 460, 'INGLATERRA', { size: 30 }); hq.tag(ctx, 950, 480, 'EUROPA', { size: 30 });
    // Regla de profundidad a la derecha del banco.
    ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(560, 560); ctx.lineTo(560, lvl); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(530, 560); ctx.lineTo(590, 560); ctx.moveTo(530, lvl); ctx.lineTo(590, lvl); ctx.stroke(); ctx.restore();
    if (p > 0.85) { const k = ease((p - 0.85) / 0.15); ctx.save(); ctx.globalAlpha = k; hq.toon(ctx, 560, 832, 150, { ...HERO, t, seed: 3, armL: [2.6, 0.2], armR: [2.6, 0.2], eyes: 'happy', mouth: 'laugh' }); ctx.restore(); }
    counter(ctx, `−${m} M`, 'SI EL MAR BAJARA', { color: '#7dd3fc' });
  },

  tierra(ctx, o) {
    const { W, H, local, t } = o;
    const k = ease(clamp(local / 1.4)), k2 = ease(clamp((local - 1.3) / 1.2));
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0e7490'], [1, '#083344']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.save(); ctx.strokeStyle = 'rgba(186,230,253,0.14)'; ctx.lineWidth = 3; for (let i = 0; i < 24; i++) { const y = 380 + i * 66; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, y + 8 * Math.sin(x * 0.012 + t + i)); ctx.stroke(); } ctx.restore();
    // Doggerland crece desde el centro.
    ctx.save(); ctx.translate(650, 980); ctx.scale(lerp(0.2, 1, k), lerp(0.2, 1, k)); ctx.translate(-650, -980);
    blob(ctx, DOG, { fill: '#a3e635', fill2: '#4d7c0f', lw: 6 }); ctx.restore();
    blob(ctx, GB, { fill: '#86efac', fill2: '#15803d' }); blob(ctx, EU, { fill: '#86efac', fill2: '#15803d' });
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha = k2;
      river(ctx, [[520, 1150], [600, 1020], [700, 940], [800, 880]], 14); river(ctx, [[560, 800], [640, 900], [700, 940]], 12);
      for (const [x, y, r] of [[620, 830, 34], [700, 1060, 26]]) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r, 0, 0, TAU); ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
      for (const [x, y] of [[540, 900], [580, 960], [760, 980], [650, 1000], [720, 820], [560, 1080]]) pine(ctx, x, y, 70);
      ctx.restore();
    }
    hq.tag(ctx, 310, 820, 'INGLATERRA', { size: 30 }); hq.tag(ctx, 900, 1450, 'EUROPA', { size: 30 });
    if (k > 0.5) hq.tag(ctx, 660, 700, 'DOGGERLAND', { size: 34, fill: '#bef264' });
    counter(ctx, 'UN PAÍS', 'APARECERÍA UNA TIERRA COMO', { color: '#bef264' });
  },

  mamuts(ctx, o) {
    const { W, H, local, t } = o;
    daySky(ctx, W, 1460, t);
    ridge(ctx, W, H, 1400, 170, { seed: 9, top: '#84cc16', bottom: '#4d7c0f', lw: 4 });
    grass(ctx, W, H, 1460, { seed: 5 });
    for (const [x, h] of [[60, 240], [150, 190], [1000, 230]]) pine(ctx, x, 1500, h);
    mammoth(ctx, 760 - 40 * local, 1560, 330, t, { dir: -1 });
    mammoth(ctx, 980 - 30 * local, 1480, 170, t + 1, { dir: -1 });
    deer(ctx, 300 + 60 * local, 1500, 170, t, { dir: 1, run: 1 });
    // Cazador con lanza.
    const spear = (c, hs) => { const [x, y] = hs.R; c.save(); c.translate(x, y); c.rotate(-0.9); c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = INK; c.beginPath(); c.moveTo(-90, 0); c.lineTo(170, 0); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#a16207'; c.stroke();
      c.beginPath(); c.moveTo(170, -16); c.lineTo(214, 0); c.lineTo(170, 16); c.closePath(); c.fillStyle = '#78716c'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.restore(); };
    hq.toon(ctx, 260, 1860, 360, { skin: '#d6a77a', hair: '#3f2a1d', hairStyle: 'long', shirt: '#a16207', pants: '#78350f', t, seed: 6, armL: [0.4, 0.4], armR: [2.2, 0.6], eyes: 'open', mouth: 'flat', brows: -1, look: [1, 0], hold: spear });
    counter(ctx, 'MAMUTS', 'Y AHÍ VERÍAS', { color: '#fde68a' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    const c1 = cue(1), p = ease(clamp((local - c1) / Math.max(1, s.dur - c1 - 0.3)));
    skyGrad(ctx, W, -80, 1500, [[0, mixc('#fb923c', '#64748b', p)], [1, mixc('#fde68a', '#cbd5e1', p)]]);
    ridge(ctx, W, H, 1420, 160, { seed: 12, top: '#65a30d', bottom: '#3f6212', lw: 4 });
    grass(ctx, W, H, 1480, { seed: 8 });
    hut(ctx, 260, 1560, 260, { smoke: 1, t }); hut(ctx, 820, 1530, 220, { smoke: 1, t: t + 2 });
    // Fogata.
    const fx = 560, fy = 1640; ctx.fillStyle = '#78350f'; ctx.fillRect(fx - 60, fy - 10, 120, 18);
    for (let i = 0; i < 3; i++) { const f = 1 + 0.15 * Math.sin(t * 12 + i * 2); ctx.beginPath(); ctx.moveTo(fx - 40 + i * 40 - 22, fy); ctx.quadraticCurveTo(fx - 40 + i * 40, fy - 110 * f, fx - 40 + i * 40 + 22, fy); ctx.fillStyle = ['#f97316', '#facc15', '#ef4444'][i]; ctx.fill(); }
    hq.toon(ctx, 380, 1820, 300, { skin: '#d6a77a', hair: '#3f2a1d', hairStyle: 'curly', shirt: '#a16207', pants: '#78350f', t, seed: 1, armL: [0.9, 1.0], armR: [0.3, 0.3], eyes: p > 0 ? 'wide' : 'happy', mouth: p > 0 ? 'o' : 'smile', look: [1, 0] });
    hq.toon(ctx, 760, 1840, 280, { skin: '#c9946a', hair: '#1f1309', hairStyle: 'long', shirt: '#92400e', pants: '#57534e', t, seed: 4, armL: [0.3, 0.3], armR: [0.9, 1.0], eyes: p > 0 ? 'wide' : 'happy', mouth: p > 0 ? 'o' : 'smile', look: [-1, 0] });
    if (p > 0) water(ctx, W, H, lerp(1950, 760, p), t, { amp: 1.4 });
    if (local < c1) counter(ctx, '10,000 AÑOS', 'HACE', { color: '#fde68a' });
    else counter(ctx, 'SE LA TRAGÓ', 'EL MAR SUBIÓ Y', { color: '#7dd3fc' });
  },

  redes(ctx, o) {
    const { W, H, local, t, s } = o;
    const k = ease(clamp(local / Math.max(1, s.dur - 0.8)));
    skyGrad(ctx, W, -80, 760, [[0, '#94a3b8'], [1, '#e2e8f0']]);
    cloud(ctx, ((300 + t * 15) % 1400 + 1400) % 1400 - 160, 560, 120, '#f1f5f9');
    const by = 740, bx = 380;
    // Red que sube: cuelga del mástil hasta el fondo, con huesos y un colmillo adentro.
    const ny = lerp(1600, 960, k);
    ctx.save(); ctx.strokeStyle = 'rgba(226,232,240,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx + 120, by - 160); ctx.lineTo(620, ny - 230); ctx.stroke(); ctx.restore();
    water(ctx, W, H, by, t, { amp: 1 });
    const net = () => { ctx.beginPath(); ctx.moveTo(470, ny - 230); ctx.quadraticCurveTo(420, ny + 40, 620, ny + 90); ctx.quadraticCurveTo(820, ny + 40, 770, ny - 230); ctx.closePath(); };
    net(); ctx.fillStyle = 'rgba(15,23,42,0.25)'; ctx.fill();
    ctx.save(); net(); ctx.clip();
    bone(ctx, 560, ny - 40, 120, 0.4); bone(ctx, 690, ny - 90, 100, -0.6); bone(ctx, 620, ny + 20, 90, 1.2);
    ctx.beginPath(); ctx.moveTo(520, ny - 150); ctx.bezierCurveTo(600, ny - 60, 720, ny - 120, 740, ny - 200); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#fef3c7'; ctx.stroke();
    ctx.restore();
    ctx.save(); net(); ctx.clip(); ctx.strokeStyle = 'rgba(241,245,249,0.85)'; ctx.lineWidth = 3;
    for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(400 + i * 30, ny - 260); ctx.lineTo(400 + i * 30 + 300, ny + 120); ctx.moveTo(400 + i * 30 + 300, ny - 260); ctx.lineTo(400 + i * 30, ny + 120); ctx.stroke(); }
    ctx.restore(); net(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    // Barco y pescador encima del agua (después del agua para que no quede «sumergido»).
    boat(ctx, bx, by + 30 + 6 * Math.sin(t * 2), 460, { tilt: 0.03 * Math.sin(t * 1.6), hull: '#1d4ed8' });
    hq.toon(ctx, bx - 70, by - 80 + 6 * Math.sin(t * 2), 230, { skin: '#e8b48a', hair: '#78716c', hairStyle: 'short', shirt: '#f59e0b', pants: '#1e3a8a', t, seed: 7, armL: [2.4, 0.4], armR: [2.6, 0.3], eyes: 'wide', mouth: 'o', brows: 1, look: [1, 0.6] });
    if (k > 0.5) hq.tag(ctx, 840, ny - 300, 'HUESOS DE MAMUT', { size: 32, fill: '#fde68a' });
    counter(ctx, 'MAMUT', 'TODAVÍA SACAN HUESOS DE', { color: '#fde68a' });
  },
};
