// Short 112: ¿y si el mar entrara de golpe a un desierto? (inundación zancliense, hace ≈ 5.3 millones de años)
// Cuentas: el Mediterráneo se había secado casi por completo (crisis del Messiniense). Al romperse el paso de Gibraltar,
// el Atlántico entró con un caudal estimado de hasta ≈ 100 millones de m³/s; el Amazonas lleva ≈ 0.2 millones de m³/s:
// 100 ÷ 0.2 ≈ 500 → «cientos o mil veces el Amazonas». En lo peor, el nivel subía hasta ≈ 10 m por día, y se llenó
// en meses o pocos años.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, palm } from '../../engine2d/props.js';
import { counter, water } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { deer, blob, pm } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function desertSky(ctx, W, y1, t) {
  skyGrad(ctx, W, -80, y1, [[0, '#60a5fa'], [0.7, '#bae6fd'], [1, '#fef3c7']]);
  hq.glow(ctx, 860, 520, 260, 'rgba(255,237,160,A)', 0.55); kit.sun(ctx, 860, 520, 60, { t });
}

function dunes(ctx, W, H, y, { seed = 2 } = {}) {
  ridge(ctx, W, H, y, 90, { seed, top: '#fcd34d', bottom: '#d97706', lw: 4, rough: 0.5 });
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#fbbf24'], [1, '#b45309']]); ctx.fillRect(-60, y, W + 120, H - y + 60);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; const R = kit.rng(seed); for (let i = 0; i < 10; i++) { const x = R() * W, yy = y + 60 + R() * (H - y - 60); ctx.beginPath(); ctx.ellipse(x, yy, 120 + R() * 80, 16, 0, 0, TAU); ctx.fill(); }
}

/** Cascada ancha: de (x0..x1, top) hasta bottom, con espuma y niebla abajo. */
function falls(ctx, x0, x1, top, bottom, t) {
  ctx.save();
  ctx.fillStyle = hq.vgrad(ctx, 0, top, bottom, [[0, '#38bdf8'], [0.5, '#0ea5e9'], [1, '#e0f2fe']]); ctx.fillRect(x0, top, x1 - x0, bottom - top);
  ctx.beginPath(); ctx.rect(x0, top, x1 - x0, bottom - top); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 6;
  for (let i = 0; i < 18; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / 18, ph = pm(t * 900 + i * 137, 400); for (let y = top - 400 + ph; y < bottom; y += 400) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y + 160); ctx.stroke(); } }
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x0, top, x1 - x0, bottom - top);
  // Niebla en la base.
  for (let i = 0; i < 12; i++) { const x = lerp(x0 - 120, x1 + 160, i / 11), r = 110 + 40 * Math.sin(t * 2 + i); ctx.globalAlpha = 0.85; ctx.fillStyle = i % 2 ? '#f8fafc' : '#e0f2fe'; ctx.beginPath(); ctx.arc(x, bottom - 20 + 20 * Math.sin(t * 3 + i), r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// Mapa dibujado a mano: Europa arriba, África abajo, Atlántico a la izquierda y la cuenca del Mediterráneo.
const MED = [[130, 1000], [260, 930], [420, 960], [520, 880], [600, 960], [680, 900], [780, 980], [900, 930], [1010, 990], [1060, 1080], [980, 1180], [820, 1220], [640, 1170], [480, 1240], [300, 1200], [160, 1060]];
function medMap(ctx, W, H, t, fill) {
  ctx.fillStyle = hq.vgrad(ctx, 0, 300, H, [[0, '#4d7c0f'], [0.42, '#84cc16'], [0.6, '#e9c46a'], [1, '#c2884a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
  // Atlántico.
  ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(90, -60); ctx.lineTo(70, 600); ctx.lineTo(110, 960); ctx.lineTo(80, 1040); ctx.lineTo(60, 1500); ctx.lineTo(30, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0369a1'], [1, '#0c4a6e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // Cuenca: fondo seco con sal (manchas blancas) o agua según fill (0..1, avanza de izquierda a derecha).
  blob(ctx, MED, { fill: '#f5f5f4', fill2: '#d6d3d1', lw: 6 });
  ctx.save(); blob(ctx, MED, { fill: 'rgba(0,0,0,0)', lw: 0 }); ctx.clip();
  const R = kit.rng(6); ctx.fillStyle = 'rgba(168,162,158,0.5)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse(160 + R() * 880, 900 + R() * 320, 40 + R() * 50, 14 + R() * 12, 0, 0, TAU); ctx.fill(); }
  if (fill > 0) {
    const fx = lerp(120, 1100, fill);
    ctx.beginPath(); ctx.moveTo(0, 800); ctx.lineTo(fx, 800); for (let y = 800; y <= 1300; y += 20) ctx.lineTo(fx + 30 * Math.sin(y * 0.03 + t * 4), y); ctx.lineTo(0, 1300); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, 880, 1240, [[0, '#0ea5e9'], [1, '#075985']]); ctx.fill();
    ctx.strokeStyle = '#f0f9ff'; ctx.lineWidth = 10; ctx.beginPath(); for (let y = 800; y <= 1300; y += 20) ctx.lineTo(fx + 30 * Math.sin(y * 0.03 + t * 4), y); ctx.stroke();
  }
  ctx.restore();
  blob(ctx, MED, { fill: 'rgba(0,0,0,0)', lw: 6 });
  hq.tag(ctx, 560, 600, 'EUROPA', { size: 32 }); hq.tag(ctx, 600, 1560, 'ÁFRICA', { size: 32 });
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.6));
  desertSky(ctx, W, 1700, u);
  // Mar arriba a la izquierda, sobre el acantilado; cae al desierto.
  ctx.fillStyle = hq.vgrad(ctx, 0, 560, 760, [[0, '#0ea5e9'], [1, '#0369a1']]); ctx.fillRect(-60, 600, 640, 160);
  water(ctx, 580, 760, 600, u, { amp: 1 });
  ctx.beginPath(); ctx.moveTo(-60, 760); ctx.lineTo(600, 760); ctx.lineTo(640, 1720); ctx.lineTo(-60, 1720); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 760, 1720, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  dunes(ctx, W, H, 1680);
  falls(ctx, 140, 600, 610, 1700, u);
  palm(ctx, 900, 1760, 1.2);
  hq.toon(ctx, 820, 1880, 260, { ...HERO, t: u, seed: 2, armL: [2.6, 0.3], armR: [0.5, 1.0], eyes: 'wide', mouth: 'o', brows: 1, look: [-1, -0.6] });
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 370, 1480, '× 1,000 AMAZONAS', { size: 40, fill: '#7dd3fc' }); ctx.globalAlpha = 1; }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  sube(ctx, o) {
    const { W, H, local, t, s } = o;
    const p = clamp(local / Math.max(1, s.dur - 0.3)), day = 1 + Math.floor(p * 3.99), lvl = 1880 - 110 * (p * 3.99);
    desertSky(ctx, W, 1000, t);
    dunes(ctx, W, H, 960, { seed: 4 });
    palm(ctx, 320, 1890, 1.6); palm(ctx, 560, 1890, 1.0);
    ctx.fillStyle = 'rgba(14,116,144,0.6)'; ctx.fillRect(-60, lvl, W + 120, H);
    water(ctx, W, H, lvl, t, { amp: 0.8 });
    // Regla con marcas cada 10 m.
    ctx.save(); ctx.fillStyle = '#fde047'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(820, 1400, 60, 500); ctx.strokeRect(820, 1400, 60, 500);
    for (let i = 0; i <= 4; i++) { const y = 1880 - 110 * i; ctx.beginPath(); ctx.moveTo(820, y); ctx.lineTo(900, y); ctx.stroke(); if (y > 1380) kit.text(ctx, `${i * 10} M`, 960, y, { size: 32 }); }
    ctx.restore();
    hq.tag(ctx, 540, 1000, `DÍA ${day}`, { size: 40, fill: '#fde047' });
    counter(ctx, '+10 M AL DÍA', 'EL AGUA SUBIRÍA', { color: '#7dd3fc' });
  },

  meses(ctx, o) {
    const { W, H, local, t, s } = o;
    const p = ease(clamp(local / Math.max(1, s.dur - 0.4))), lvl = lerp(1900, 900, p);
    desertSky(ctx, W, 1000, t);
    ridge(ctx, W, H, 980, 300, { seed: 7, top: '#d6a46c', bottom: '#92400e', lw: 4 });
    dunes(ctx, W, H, 1240, { seed: 9 });
    palm(ctx, 260, 1420, 1.4); palm(ctx, 820, 1520, 1.1);
    // Caravana de camellos chiquitos.
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.ellipse(460 + i * 70, 1330, 28, 16, 0, 0, TAU); ctx.fill(); ctx.fillRect(452 + i * 70, 1330, 6, 24); ctx.fillRect(470 + i * 70, 1330, 6, 24); }
    ctx.fillStyle = 'rgba(14,116,144,0.82)'; ctx.fillRect(-60, lvl, W + 120, H);
    water(ctx, W, H, lvl, t, { amp: 1 });
    counter(ctx, `MES ${1 + Math.floor(p * 5.99)}`, 'EL DESIERTO, BAJO EL MAR', { color: '#7dd3fc' });
  },

  animales(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), lvl = lerp(1700, local < c1 ? 1300 : lerp(1300, 900, ease(clamp((local - c1) / 1.2))), ease(clamp(local / (c1 + 0.2))));
    desertSky(ctx, W, 1400, t);
    // Dos montañas que se volverán islas.
    const peak = (x, base, w, h, c) => { ctx.beginPath(); ctx.moveTo(x - w, base); ctx.quadraticCurveTo(x - w * 0.3, base - h * 0.6, x, base - h); ctx.quadraticCurveTo(x + w * 0.35, base - h * 0.6, x + w, base); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, c], [1, hq.shade(c, -0.35)]]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); };
    peak(280, 1900, 380, 1260, '#a8a29e'); peak(820, 1900, 320, 1060, '#d6a46c');
    // Animales subiendo por la ladera.
    const run = ease(clamp(local / (c1 * 0.7)));
    deer(ctx, lerp(560, 360, run), lerp(1640, 1000, run), 120, t, { dir: -1, run: 1 });
    deer(ctx, lerp(560, 400, run) + 60, lerp(1720, 1100, run), 100, t + 0.5, { dir: -1, run: 1 });
    deer(ctx, lerp(560, 720, run), lerp(1700, 1080, run), 100, t + 1, { dir: 1, run: 1 });
    ctx.fillStyle = 'rgba(14,116,144,0.85)'; ctx.fillRect(-60, lvl, W + 120, H);
    water(ctx, W, H, lvl, t, { amp: 1 });
    if (local < c1) counter(ctx, 'A LO ALTO', 'LOS ANIMALES HUIRÍAN', { color: '#fde68a' });
    else { hq.tag(ctx, 280, 560, 'ISLA', { size: 32 }); hq.tag(ctx, 820, 760, 'ISLA', { size: 32 }); counter(ctx, 'ISLAS', 'LAS MONTAÑAS SE VOLVERÍAN', { color: '#7dd3fc' }); }
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    medMap(ctx, W, H, t, 0);
    if (local < c1) counter(ctx, '5 MILLONES', 'Y YA PASÓ, HACE … DE AÑOS', { color: '#fde68a' });
    else { hq.tag(ctx, 600, 1060, 'SECO', { size: 44, fill: '#fca5a5' }); counter(ctx, 'SECO', 'EL MEDITERRÁNEO ESTABA', { color: '#fca5a5' }); }
  },

  gibraltar(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    const c1 = cue(1), p = ease(clamp((local - 0.5) / Math.max(1, s.dur - 1)));
    medMap(ctx, W, H, t, p);
    // Chorro en Gibraltar.
    const k = 0.7 + 0.3 * Math.sin(t * 8);
    hq.glow(ctx, 130, 1000, 120, 'rgba(240,249,255,A)', 0.6 * k);
    ctx.fillStyle = '#f0f9ff'; for (let i = 0; i < 8; i++) { const u = pm(t * 1.8 + i / 8, 1); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(130 + u * 140, 1000 + (i % 3 - 1) * 20 * u, 18 + 20 * u, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    hq.tag(ctx, 210, 860, 'GIBRALTAR', { size: 30, fill: '#7dd3fc' });
    counter(ctx, local < c1 ? 'GIBRALTAR' : 'DE GOLPE', local < c1 ? 'EL ATLÁNTICO ROMPIÓ' : 'Y LO LLENÓ CASI', { color: '#7dd3fc' });
  },
};
