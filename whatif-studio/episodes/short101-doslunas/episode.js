// Short 101: ¿y si la Tierra tuviera dos lunas? (una segunda luna igual a la nuestra). Pregunta en la voz desde el segundo 0.
// Datos: con dos lunas iguales llega el doble de luz reflejada; alineadas, el jalón de marea de la Luna se suma (×2 en la
// parte lunar); el doble de ocasiones de eclipse. Muchos corales sueltan sus huevos pocas noches después de la luna llena.
// 2024 PT5: roca de ≈ 10 m atrapada por la Tierra del 29 sep al 25 nov de 2024 (57 días); un autobús mide ≈ 12 m.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx, mixc } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter, moon, skyline } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

function nightSky(ctx, W, H, y1, t, { top = '#0b1640', bottom = '#1e3a8a', seed = 7, n = 80 } = {}) {
  skyGrad(ctx, W, -80, y1, [[0, top], [1, bottom]]);
  const R = kit.rng(seed); ctx.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const x = R() * W, y = R() * y1, r = 1.5 + R() * 2.5, ph = R() * 6; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 1.5 + ph); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// Reflejo de las lunas sobre el agua: franjas de luz que tiemblan.
function moonPath(ctx, x, y0, y1, w, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(241,245,249,0.75)';
  for (let y = y0, i = 0; y < y1; y += 22, i++) { const ww = w * (0.4 + 0.6 * (y - y0) / (y1 - y0)) * (0.6 + 0.4 * Math.sin(t * 3 + i)); ctx.fillRect(x - ww / 2 + 10 * Math.sin(t * 2 + i * 1.3), y, ww, 7); }
  ctx.restore();
}

// Gancho: dos lunas llenas, una junto a la otra, sobre la ciudad.
function hookView(ctx, o, u) {
  const { W, H } = o;
  nightSky(ctx, W, H, 1400, u);
  hq.glow(ctx, 540, 640, 760, 'rgba(191,219,254,A)', 0.35);
  moon(ctx, 360 + 6 * Math.sin(u * 0.4), 640, 165, { glowK: 1.2 });
  moon(ctx, 760 + 6 * Math.sin(u * 0.4 + 1), 560, 140, { glowK: 1.2 });
  cloud(ctx, ((140 + u * 26) % 1400 + 1400) % 1400 - 160, 880, 0.8, '#94a3b8', 0.55);
  // Bahía con el reflejo y la ciudad.
  ctx.fillStyle = hq.vgrad(ctx, 0, 1240, H, [[0, '#1e3a8a'], [1, '#0b1640']]); ctx.fillRect(-60, 1240, W + 120, H);
  moonPath(ctx, 360, 1260, 1520, 260, u); moonPath(ctx, 760, 1260, 1520, 220, u + 1);
  // Ciudad en penumbra (sin ctx.filter: en el procesador es muy lento).
  skyline(ctx, -20, 1250, 12, 5, 1.1); ctx.fillStyle = hq.vgrad(ctx, 0, 700, 1252, [[0, 'rgba(11,22,64,0)'], [0.5, 'rgba(11,22,64,0.4)'], [1, 'rgba(11,22,64,0.45)']]); ctx.fillRect(-60, 700, W + 120, 552);
  ctx.fillStyle = '#1e293b'; ctx.fillRect(-60, 1520, W + 120, H);
  ctx.fillStyle = '#334155'; ctx.fillRect(-60, 1520, W + 120, 18);
  hq.toon(ctx, 230, 1860, 430, { ...HERO, t: u, seed: 2, armL: [2.75, 0.4], armR: [0.6, 1.0], eyes: 'wide', mouth: 'o', look: [0.6, -1], brows: 1 });
  hq.toon(ctx, 820, 1880, 380, { shirt: '#f59e0b', pants: '#334155', hair: '#1f2937', hairStyle: 'long', t: u, seed: 5, armL: [0.5, 0.6], armR: [2.4, 0.5], eyes: 'wide', mouth: 'o', look: [-0.4, -1] });
}

function house(ctx, x, y, s, lit = 0) {
  kit.house(ctx, x, y, 220 * s, 170 * s, { wall: '#cbd5e1', roofC: '#7c2d12', lit });
}

function asteroid(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const R = kit.rng(12); ctx.beginPath();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, rr = r * (0.75 + R() * 0.35); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); }
  ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, -r, r, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.06); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(41,37,36,0.35)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.14], [0.05, -0.4, 0.1]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, rr * r, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function bus(ctx, x, y, w) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK; const h = w * 0.28;
  hq.roundRectPath(ctx, -w / 2, -h - 30, w, h, 18); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#bae6fd'; for (let i = 0; i < 6; i++) { hq.roundRectPath(ctx, -w / 2 + 30 + i * (w - 60) / 6, -h - 10, (w - 60) / 6 - 14, h * 0.4, 6); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#0f172a'; ctx.fillRect(-w / 2 + 10, -50, w - 20, 10);
  for (const f of [-0.32, 0.3]) { ctx.beginPath(); ctx.arc(f * w, -30, 36, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(f * w, -30, 14, 0, TAU); ctx.fillStyle = '#94a3b8'; ctx.fill(); }
  ctx.restore();
}

function coral(ctx, x, y, s, col, t, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const br = (len, a, d) => { if (d > 3) return; ctx.save(); ctx.rotate(a + 0.05 * Math.sin(t * 1.5 + seed + d)); ctx.lineWidth = 30 - d * 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len); ctx.stroke(); ctx.lineWidth = 22 - d * 6; ctx.strokeStyle = col; ctx.stroke(); ctx.translate(0, -len); br(len * 0.7, -0.45, d + 1); br(len * 0.7, 0.45, d + 1); ctx.restore(); };
  br(90, 0, 0); ctx.restore();
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  luz(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp((local - c1 + 0.15) / 0.4)), bright = 0.45 + 0.45 * k;
    nightSky(ctx, W, H, 1250, t, { top: mixc('#0b1640', '#1e3a8a', k), bottom: mixc('#1e3a8a', '#3b82f6', k) });
    moon(ctx, 330, 560, 120, { glowK: 0.8 + k });
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; moon(ctx, 760, 520, 120, { glowK: 1 + k }); ctx.restore(); }
   
    ridge(ctx, W, H, 1250, 200, { seed: 4, top: '#4d7c0f', bottom: '#14532d', lw: 3 });
    ctx.fillStyle = hq.vgrad(ctx, 0, 1300, H, [[0, '#4d7c0f'], [1, '#14532d']]); ctx.fillRect(-60, 1300, W + 120, H);
    house(ctx, 760, 1480, 1.3, 1); kit.tree(ctx, 180, 1520, 300, { leaf: '#16a34a' });
    ctx.fillStyle = `rgba(2,6,23,${0.9 * (1 - bright)})`; ctx.fillRect(-60, 1052, W + 120, H);
    // Dos sombras del protagonista cuando salen las dos lunas.
    const hx = 520, hy = 1820;
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.ellipse(hx + 120, hy - 10, 160, 26, 0.15, 0, TAU); ctx.fill();
    if (k > 0) { ctx.globalAlpha = 0.35 * k; ctx.beginPath(); ctx.ellipse(hx - 130, hy - 10, 160, 26, -0.15, 0, TAU); ctx.fill(); }
    ctx.restore();
    hq.toon(ctx, hx, hy, 420, { ...HERO, t, seed: 3, armL: [1.0, 0.5], armR: [2.5, 0.3], eyes: k > 0.5 ? 'wide' : 'open', mouth: k > 0.5 ? 'o' : 'smile', look: [0.3, -0.8], brows: k });
    if (local < c1) counter(ctx, 'LUNA LLENA', 'LAS NOCHES DE', { color: '#e2e8f0' });
    else counter(ctx, '×2', 'EL DOBLE DE LUZ', { color: '#fde047' });
  },

  mareas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), al = ease(clamp(local / (c1 - 0.3))), up = ease(clamp((local - c1 + 1.6) / 2.4));
    nightSky(ctx, W, H, 1000, t, { top: '#0f1d4d', bottom: '#3b5bb5' });
    // Las dos lunas se acercan hasta alinearse (una detrás de la otra).
    moon(ctx, lerp(260, 540, al), 520, 120, { glowK: 0.8 });
    moon(ctx, lerp(820, 560, al), lerp(470, 500, al), 120, { glowK: 0.8 });
    if (al > 0.95) hq.glow(ctx, 545, 510, 260, 'rgba(253,224,71,A)', 0.4 * (0.6 + 0.4 * Math.sin(t * 8)));
    // Playa vista desde la arena: el mar está arriba (horizonte) y la orilla baja hacia nosotros
    // hasta tragarse las sombrillas.
    const SY = lerp(1180, 1960, up);
    ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#fde68a'], [1, '#d6a46b']]); ctx.fillRect(-60, 1000, W + 120, H);
    const wave = (x) => SY + 14 * Math.sin(x * 0.018 + t * 3);
    ctx.fillStyle = hq.vgrad(ctx, 0, 1000, Math.max(1100, SY), [[0, '#1e3a8a'], [1, '#38bdf8']]);
    ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); for (let x = W + 60; x >= -60; x -= 20) ctx.lineTo(x, wave(x)); ctx.closePath(); ctx.fill();
    moonPath(ctx, 545, 1010, Math.min(SY, 1900), 200, t, 0.5);
    for (const [x, by, c] of [[220, 1700, '#ef4444'], [560, 1800, '#3b82f6'], [880, 1720, '#f59e0b']]) {
      const fl = clamp((SY - by + 60) / 120), yy = lerp(by, SY - 30, fl) + fl * 10 * Math.sin(t * 2.5 + x);
      ctx.save(); ctx.translate(x + fl * 40 * Math.sin(t + x), yy); ctx.rotate(fl * (0.5 + 0.2 * Math.sin(t * 2 + x))); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -190); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-120, -160); ctx.quadraticCurveTo(0, -280, 120, -160); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, wave(x)); ctx.stroke();
    if (local < c1) counter(ctx, 'SE ALINEAN', 'LAS DOS LUNAS', { color: '#e2e8f0' });
    else counter(ctx, 'GIGANTES', 'MAREAS', { color: '#7dd3fc' });
  },

  eclipses(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Eclipse de Sol: una luna tapa al Sol (y la otra espera su turno).
      const k = ease(clamp(local / 1.1));
      skyGrad(ctx, W, -80, H, [[0, mixc('#38bdf8', '#0f172a', k)], [1, mixc('#bae6fd', '#1e293b', k)]]);
      hq.glow(ctx, 540, 820, 420, 'rgba(254,240,138,A)', 0.8);
      kit.sun(ctx, 540, 820, 170, { t });
      ctx.beginPath(); ctx.arc(lerp(180, 540, k), 820, 172, 0, TAU); ctx.fillStyle = '#0f172a'; ctx.fill();
      // Debajo, el paisaje se queda a oscuras.
      ctx.fillStyle = mixc('#4d7c0f', '#0f172a', k * 0.8); ctx.fillRect(-60, 1500, W + 120, H);
      hq.toon(ctx, 540, 1880, 380, { ...HERO, t, seed: 4, armL: [2.6, 0.5], armR: [0.5, 0.9], eyes: 'wide', mouth: 'o', look: [0, -1], brows: 1 });
      counter(ctx, '×2', 'ECLIPSES', { color: '#fde047' });
    } else {
      // Una luna pasa frente a la otra.
      const k = ease(clamp((local - c1) / 1.4));
      nightSky(ctx, W, H, H, t);
      moon(ctx, 540, 820, 220);
      ctx.save(); ctx.beginPath(); ctx.arc(lerp(1000, 590, k), 860, 190, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, 670, 1050, [[0, '#94a3b8'], [1, '#475569']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
      counter(ctx, '¡TAPADA!', 'UNA LUNA TAPA A LA OTRA', { color: '#e2e8f0' });
    }
  },

  corales(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Arrecife de noche: arriba, a través del agua, se ven las dos lunas.
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#1e3a8a'], [0.5, '#0c4a6e'], [1, '#082f49']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.save(); ctx.globalAlpha = 0.55; moon(ctx, 330, 470, 80, { glowK: 1.4 }); moon(ctx, 760, 430, 80, { glowK: 1.4 }); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const x = 120 + i * 170 + 30 * Math.sin(t * 0.6 + i); ctx.fillStyle = 'rgba(186,230,253,0.06)'; ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 160, H); ctx.lineTo(x - 20, H); ctx.closePath(); ctx.fill(); } ctx.restore();
    ctx.fillStyle = hq.vgrad(ctx, 0, 1580, H, [[0, '#d6c39a'], [1, '#8b7350']]); ctx.beginPath(); ctx.moveTo(-60, 1600); for (let x = -60; x <= W + 60; x += 40) ctx.lineTo(x, 1600 + 20 * Math.sin(x * 0.01)); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.fill();
    const cols = ['#fb7185', '#f97316', '#c084fc', '#facc15', '#2dd4bf'];
    [[120, 1640, 1.2], [300, 1690, 1.6], [520, 1650, 1.3], [720, 1700, 1.7], [940, 1650, 1.2]].forEach(([x, y, s], i) => coral(ctx, x, y, s, cols[i], t, i));
    // Huevos que suben: antes, todos hacia arriba; después, unos a cada luna, con dudas.
    const R = kit.rng(5);
    for (let i = 0; i < 60; i++) {
      const sx = 80 + R() * 920, sp = 0.25 + R() * 0.3, k = ((t * sp + R()) % 1 + 1) % 1, conf = local >= c1 ? 1 : 0;
      const tx = conf ? (i % 2 ? 330 : 760) : sx, x = lerp(sx, tx, k * 0.6) + 20 * Math.sin(t * 2 + i) * (1 + conf * 2), y = lerp(1600, 500, k);
      ctx.globalAlpha = 0.9 * (1 - k * 0.6); ctx.fillStyle = ['#fecdd3', '#fed7aa', '#f5d0fe'][i % 3]; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (local >= c1) {
      const a = clamp((local - c1) / 0.3);
      ctx.save(); ctx.globalAlpha = a; for (const [x, y, s] of [[220, 1440, 90], [560, 1400, 110], [860, 1450, 90]]) kit.text(ctx, '?', x + 8 * Math.sin(t * 5 + x), y, { size: s, fill: '#fde047' }); ctx.restore();
      counter(ctx, '¿A CUÁL?', 'LOS CORALES SE CONFUNDEN', { color: '#fde047' });
    } else counter(ctx, 'LUNA LLENA', 'LOS CORALES SE GUÍAN CON LA', { color: '#fecdd3' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    nightSky(ctx, W, H, H, t, { top: '#020617', bottom: '#111827', n: 110 });
    if (local < c1) {
      // La Tierra atrapa una piedrita que da una vuelta y se va (57 días).
      const GY = 760;
      drawGlobe(ctx, 540, GY, 250, { lon0: -60 + 15 * local, lat0: 15 });
      const k = clamp(local / (c1 - 0.2)), a = -2.6 + k * 4.4, rx = 400, ry = 230;
      ctx.save(); ctx.setLineDash([10, 14]); ctx.strokeStyle = 'rgba(253,224,71,0.7)'; ctx.lineWidth = 5; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const aa = -2.6 + (i / 60) * 4.4 * k; ctx.lineTo(540 + rx * Math.cos(aa) * (1 + 0.15 * Math.sin(aa * 2)), GY + ry * Math.sin(aa)); } ctx.stroke(); ctx.restore();
      asteroid(ctx, 540 + rx * Math.cos(a) * (1 + 0.15 * Math.sin(a * 2)), GY + ry * Math.sin(a), 30, t);
      hq.tag(ctx, 540, 1540, `DÍA ${Math.min(57, Math.round(57 * k))} DE 57`, { size: 52, fill: '#fde047' });
      counter(ctx, '2024', 'UNA SEGUNDA LUNA', { color: '#fde047' });
    } else {
      // Del tamaño de un autobús.
      const k = ease(clamp((local - c1) / 0.5));
      ctx.fillStyle = hq.vgrad(ctx, 0, 1350, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(-60, 1350, W + 120, H);
      bus(ctx, 540, 1720, 820);
      asteroid(ctx, lerp(1400, 540, k), 860, 330, 0.2 * (1 - k));
      ctx.lineWidth = 6; ctx.strokeStyle = '#fde047'; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(130, 1380); ctx.lineTo(950, 1380); ctx.stroke(); ctx.setLineDash([]);
      hq.tag(ctx, 540, 1430, '≈ 10 m', { size: 44, fill: '#fde047' });
      counter(ctx, 'UN AUTOBÚS', 'DEL TAMAÑO DE', { color: '#fde047' });
    }
  },
};
