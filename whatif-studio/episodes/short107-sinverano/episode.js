// Short 107: ¿y si un año no hubiera verano? Pregunta en la voz desde el segundo 0.
// Datos: el Tambora (Indonesia) hizo erupción en abril de 1815; su velo de azufre enfrió el planeta ≈ 0.4–0.7 °C
// y 1816 fue «el año sin verano»: nevó en junio en Nueva Inglaterra (EE. UU.), hubo heladas en julio y agosto, se perdieron
// cosechas y hubo hambre en Europa. Atardeceres rojos (los pintó Turner). En junio de 1816, encerrada por la lluvia junto al
// lago de Ginebra, Mary Shelley (18 años) empezó a escribir Frankenstein.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx, mixc } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge, snowfall } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { pin } from '../../engine2d/maps.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// Mata de maíz; frost 0→1 la cubre de hielo.
function corn(ctx, x, y, h, t, frost = 0, dead = 0) {
  const sway = 0.04 * Math.sin(t * 1.5 + x * 0.01) * (1 - frost);
  const green = mixc(mixc('#22c55e', '#a16207', dead), '#bfdbfe', frost * 0.7);
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway + dead * 0.25 * Math.sin(x)); ctx.lineCap = 'round';
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h); ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = green; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const yy = -h * (0.25 + i * 0.18), s = i % 2 ? 1 : -1, droop = dead * 0.6;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(s * h * 0.25, yy - h * (0.12 - droop * 0.2), s * h * 0.35, yy + h * (0.05 + droop * 0.25));
    ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = green; ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(h * 0.06, -h * 0.55, h * 0.05, h * 0.12, 0.2, 0, TAU); ctx.fillStyle = mixc('#facc15', '#e0f2fe', frost * 0.8); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  if (frost > 0) { ctx.fillStyle = `rgba(255,255,255,${0.9 * frost})`; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(((i % 2) ? 1 : -1) * h * 0.18, -h * (0.28 + i * 0.18), h * 0.1, h * 0.025, 0, 0, TAU); ctx.fill(); } }
  ctx.restore();
}

function calendar(ctx, x, y, s, month, sub = '') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.05); ctx.lineWidth = 7; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, -150, -150, 300, 300, 26); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -150, -150, 300, 90, 26); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  kit.text(ctx, month, 0, -104, { size: 50, fill: '#ffffff' });
  kit.text(ctx, sub || '21', 0, 40, { size: sub ? 80 : 120, fill: '#0f172a', stroke: null });
  ctx.restore();
}

function field(ctx, o, t, { snow = 0, frost = 0, dead = 0, sky = 0 } = {}) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, 1060, [[0, mixc('#7dd3fc', '#64748b', sky)], [1, mixc('#e0f2fe', '#cbd5e1', sky)]]);
  ridge(ctx, W, H, 1080, 180, { seed: 2, top: mixc('#65a30d', '#e2e8f0', snow), bottom: mixc('#3f6212', '#94a3b8', snow), lw: 4 });
  ctx.fillStyle = hq.vgrad(ctx, 0, 1040, H, [[0, mixc('#4d7c0f', '#e2e8f0', snow)], [1, mixc('#365314', '#cbd5e1', snow)]]); ctx.fillRect(-60, 1040, W + 120, H);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = 40 + i * 165 + (r % 2) * 80, y = 1150 + r * 230; corn(ctx, x, y, 200 + r * 90, t + r, frost, dead); }
}

// Gancho: nieve sobre el maíz… en junio.
function hookView(ctx, o, u) {
  const { W, H } = o;
  const c1 = o.s.cueTimes[1][0], c2 = o.s.cueTimes[2][0];
  const frost = u < c2 ? 0.25 : 0.25 + 0.75 * ease(clamp((u - c2) / 1.2));
  field(ctx, o, u, { snow: 0.55, frost, sky: 0.8 });
  hq.glow(ctx, 820, 760, 220, 'rgba(226,232,240,A)', 0.5);
  ctx.beginPath(); ctx.arc(820, 760, 70, 0, TAU); ctx.fillStyle = 'rgba(241,245,249,0.85)'; ctx.fill();
  snowfall(ctx, W, H, u, { n: 140, seed: 3, wind: 40 });
  calendar(ctx, 250, 620, u > c1 ? 1.05 + 0.08 * Math.max(0, 1 - (u - c1) * 3) : 1, 'JUNIO');
  hq.toon(ctx, 760, 1760, 330, { ...HERO, t: u, seed: 7, armL: [1.9, 1.3], armR: [1.9, 1.3], eyes: 'wide', mouth: 'o', look: [-0.3, -0.6], brows: 1, tilt: 0.03 * Math.sin(u * 40) });
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  volcan(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < 2.2) {
      // Volcán que explota y lanza la ceniza muy alto.
      skyGrad(ctx, W, -80, 1300, [[0, '#475569'], [1, '#f97316']]);
      const k = ease(clamp(local / 1.8));
      for (let i = 0; i < 14; i++) { const p = clamp(k * 1.2 - i * 0.05), y = lerp(1420, 420, p) - i * 10, x = 540 + 50 * Math.sin(i * 1.7 + t) * p + (i % 3 - 1) * 120 * p; cloud(ctx, x, y, 0.5 + p * 0.6, mixc('#57534e', '#a8a29e', i / 14), 1); }
      ctx.fillStyle = hq.vgrad(ctx, 0, 1040, 1900, [[0, '#57534e'], [1, '#1c1917']]);
      ctx.beginPath(); ctx.moveTo(-60, 2000); ctx.lineTo(440, 1440); ctx.lineTo(640, 1440); ctx.lineTo(W + 60, 2000); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      hq.glow(ctx, 540, 1440, 260, 'rgba(249,115,22,A)', 0.9);
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(480, 1440); ctx.lineTo(600, 1440); ctx.lineTo(660, 1700); ctx.lineTo(560, 1580); ctx.lineTo(500, 1780); ctx.closePath(); ctx.fill();
      ctx.fillStyle = hq.vgrad(ctx, 0, 1700, H, [[0, '#365314'], [1, '#1a2e05']]); ctx.fillRect(-60, 1860, W + 120, H);
      counter(ctx, 'UN VOLCÁN', 'BASTARÍA', { color: '#f97316' });
    } else {
      // El velo se reparte alrededor del planeta y tapa parte del Sol.
      skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
      const k = ease(clamp((local - 2.2) / 1.8)), dim = local >= c1 ? ease(clamp((local - c1) / 0.6)) : 0;
      hq.glow(ctx, 880, 560, 260, 'rgba(253,224,71,A)', 0.9 * (1 - 0.5 * dim)); kit.sun(ctx, 880, 560, 90, { t });
      drawGlobe(ctx, 500, 1180, 380, { lon0: 100 + t * 12, lat0: 10 });
      ctx.save(); ctx.beginPath(); ctx.arc(500, 1180, 420, 0, TAU); ctx.arc(500, 1180, 380, 0, TAU, true); ctx.fillStyle = `rgba(168,162,158,${0.75 * k})`; ctx.fill('evenodd'); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(500, 1180, 380, 0, TAU); ctx.clip(); ctx.fillStyle = `rgba(120,113,108,${0.35 * k})`; ctx.fillRect(100, 780, 800, 800); ctx.restore();
      if (dim > 0) { ctx.fillStyle = `rgba(120,113,108,${0.55 * dim})`; ctx.beginPath(); ctx.ellipse(880, 560, 200, 140, 0.3, 0, TAU); ctx.fill(); }
      if (local < c1) counter(ctx, 'UN VELO', 'DE CENIZA Y GAS ALREDEDOR DEL PLANETA', { color: '#d6d3d1' });
      else counter(ctx, 'MENOS SOL', 'TAPARÍA PARTE DEL SOL', { color: '#fde047' });
    }
  },

  grado(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Termómetro gigante que baja apenas un poquito.
      skyGrad(ctx, W, -80, H, [[0, '#bae6fd'], [1, '#e0f2fe']]);
      const k = ease(clamp(local / (c1 - 0.3))), tx = 540, ty = 1700, th = 1150, lv = lerp(0.72, 0.68, k);
      ctx.lineWidth = 10; ctx.strokeStyle = INK; hq.roundRectPath(ctx, tx - 70, ty - th, 140, th, 70); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(tx - 40, ty - th * lv, 80, th * lv); ctx.beginPath(); ctx.arc(tx, ty + 30, 110, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 5; for (let i = 1; i < 10; i++) { const y = ty - th * i / 10; ctx.beginPath(); ctx.moveTo(tx + 70, y); ctx.lineTo(tx + 110, y); ctx.stroke(); }
      if (k > 0.3) { ctx.lineWidth = 6; ctx.strokeStyle = '#2563eb'; ctx.beginPath(); ctx.moveTo(tx + 140, ty - th * 0.72); ctx.lineTo(tx + 140, ty - th * lv); ctx.stroke(); hq.tag(ctx, tx + 250, ty - th * 0.7, 'MENOS DE 1 °C', { size: 34, fill: '#93c5fd' }); }
      counter(ctx, '< 1 °C', 'LA TIERRA SE ENFRIARÍA', { color: '#60a5fa' });
    } else {
      // Helada en pleno verano: hojas verdes con escarcha.
      field(ctx, o, t, { snow: 0.15, frost: ease(clamp((local - c1) / 0.8)), sky: 0.4 });
      calendar(ctx, 820, 620, 0.85, 'JULIO');
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore();
      counter(ctx, 'HELADAS', 'EN PLENO VERANO', { color: '#93c5fd' });
    }
  },

  cosechas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      field(ctx, o, t, { dead: ease(clamp(local / (c1 - 0.2))), sky: 0.6 });
      hq.toon(ctx, 760, 1760, 330, { ...HERO, t, seed: 8, armL: [0.3, 0.4], armR: [0.3, 0.4], eyes: 'bored', mouth: 'flat', look: [-0.6, 0.6], brows: 0.8 });
      counter(ctx, 'SIN COSECHA', 'SE PERDERÍA EL MAÍZ', { color: '#fbbf24' });
    } else {
      // Mercado vacío: canastas sin nada.
      skyGrad(ctx, W, -80, H, [[0, '#78716c'], [1, '#44403c']]);
      ctx.fillStyle = '#92400e'; ctx.fillRect(40, 1540, 640, 40); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(40, 1540, 640, 40);
      ctx.fillStyle = '#b45309'; ctx.fillRect(60, 560, 960, 100); ctx.strokeRect(60, 560, 960, 100);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f8fafc' : '#ef4444'; ctx.beginPath(); ctx.moveTo(60 + i * 160, 660); ctx.lineTo(220 + i * 160, 660); ctx.lineTo(140 + i * 160, 740); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      for (const x of [200, 480]) { ctx.beginPath(); ctx.moveTo(x - 120, 1400); ctx.lineTo(x + 120, 1400); ctx.lineTo(x + 90, 1540); ctx.lineTo(x - 90, 1540); ctx.closePath(); ctx.fillStyle = '#d97706'; ctx.fill(); ctx.stroke(); }
      hq.toon(ctx, 850, 1770, 330, { ...HERO, t, seed: 9, armL: [1.2, 0.3], armR: [1.2, 0.3], hold: null, eyes: 'bored', mouth: 'flat', look: [0, 0.6], brows: 1 });
      counter(ctx, 'HAMBRE', 'EN MUCHOS PAÍSES', { color: '#f87171' });
    }
  },

  atardecer(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), f = local >= c1 ? ease(clamp((local - c1) / 0.6)) : 0;
    skyGrad(ctx, W, -80, 1300, [[0, mixc('#7c2d12', '#450a0a', f)], [0.5, mixc('#ea580c', '#dc2626', f)], [1, '#fbbf24']]);
    // Franjas como pinceladas de fuego.
    ctx.save(); ctx.globalAlpha = 0.35 + 0.4 * f; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = 420 + i * 90; ctx.strokeStyle = ['#fde047', '#fb923c', '#ef4444'][i % 3]; ctx.lineWidth = 30 + 20 * (i % 2); ctx.beginPath(); ctx.moveTo(-60, y + 30 * Math.sin(i)); ctx.bezierCurveTo(300, y - 40 + 20 * Math.sin(t + i), 700, y + 50, W + 60, y - 20); ctx.stroke(); }
    ctx.restore();
    hq.glow(ctx, 540, 1250, 420, 'rgba(253,186,116,A)', 0.9); ctx.beginPath(); ctx.arc(540, 1260, 130, 0, TAU); ctx.fillStyle = '#fde68a'; ctx.fill();
    ctx.fillStyle = '#1c1917'; ridge(ctx, W, H, 1320, 160, { seed: 5, top: '#292524', bottom: '#1c1917', lw: 0 }); ctx.fillRect(-60, 1300, W + 120, H);
    hq.toon(ctx, 300, 1760, 300, { ...HERO, skin: '#1c1917', hair: '#0c0a09', shirt: '#1c1917', pants: '#1c1917', shoes: '#0c0a09', t, seed: 10, armL: [2.4, 0.4], armR: [0.3, 0.5], look: [0.5, -0.6] });
    if (local < c1) counter(ctx, 'ROJOS', 'LOS ATARDECERES SERÍAN', { color: '#fb923c' });
    else counter(ctx, '¡DE FUEGO!', 'COMO PINTADOS', { color: '#fde047' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Indonesia: el volcán Tambora.
      skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
      const R = 520, lon0 = 118 - 3 * local, lat0 = -2, cy = 900;
      drawGlobe(ctx, 540, cy, R, { lon0, lat0 });
      const [x, y] = project(118, -8.25, lon0, lat0, R);
      pin(ctx, 540 + x, cy + y, '', { t, size: 34 });
      hq.tag(ctx, 540 + x, cy + y - 100, 'VOLCÁN TAMBORA', { size: 36, fill: '#fde047' });
      counter(ctx, '1816', 'Y YA PASÓ', { color: '#fde047' });
    } else {
      // Pueblo de Estados Unidos con nieve… en junio de 1816.
      skyGrad(ctx, W, -80, 1100, [[0, '#94a3b8'], [1, '#e2e8f0']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1080, H, [[0, '#f1f5f9'], [1, '#cbd5e1']]); ctx.fillRect(-60, 1080, W + 120, H);
      for (const [x, y, w, c] of [[200, 1320, 300, '#b91c1c'], [560, 1280, 260, '#f8fafc'], [880, 1330, 280, '#1d4ed8']]) {
        kit.house(ctx, x, y, w, w * 0.75, { wall: c, roofC: '#334155', lit: 1 });
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y - w * 0.75 - w * 0.05, w * 0.5, w * 0.08, 0, 0, TAU); ctx.fill();
      }
      for (const x of [80, 380, 720, 1010]) kit.tree(ctx, x, 1500, 240, { pine: true, leaf: '#14532d' });
      snowfall(ctx, W, H, t, { n: 150, seed: 5, wind: 30 });
      calendar(ctx, 540, 640, 1, 'JUNIO', '1816');
      counter(ctx, 'NEVÓ', 'EN JUNIO, EN ESTADOS UNIDOS', { color: '#e0f2fe' });
    }
  },

  frankenstein(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Cuarto de noche con lluvia en la ventana y una vela.
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#292524'], [1, '#1c1917']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const flash = Math.max(0, Math.sin(t * 1.3) > 0.97 ? 1 : 0);
    ctx.save(); ctx.translate(540, 700); ctx.lineWidth = 12; ctx.strokeStyle = '#78350f';
    ctx.fillStyle = flash ? '#cbd5e1' : '#1e293b'; ctx.fillRect(-300, -320, 600, 560); ctx.strokeRect(-300, -320, 600, 560);
    ctx.beginPath(); ctx.moveTo(0, -320); ctx.lineTo(0, 240); ctx.moveTo(-300, -40); ctx.lineTo(300, -40); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,0.7)'; ctx.lineWidth = 3; const R = kit.rng(4);
    for (let i = 0; i < 40; i++) { const x = -290 + R() * 580, y = -310 + ((t * 600 + R() * 560) % 540); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 30); ctx.stroke(); }
    ctx.restore();
    // Mesa, vela y hojas.
    ctx.fillStyle = '#78350f'; ctx.fillRect(60, 1600, 960, 50); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(60, 1600, 960, 50);
    hq.glow(ctx, 880, 1480, 360, 'rgba(253,186,116,A)', 0.55);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(860, 1500, 40, 100); ctx.strokeRect(860, 1500, 40, 100);
    ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(880, 1480 + 3 * Math.sin(t * 9), 12, 24, 0.1 * Math.sin(t * 7), 0, TAU); ctx.fill();
    if (local < c1) {
      hq.toon(ctx, 420, 1800, 360, { hair: '#7c2d12', hairStyle: 'long', shirt: '#7c3aed', pants: '#4c1d95', t, seed: 11, armL: [0.4, 0.6], armR: [1.4, 1.2], eyes: 'bored', mouth: 'flat', look: [0.3, -0.8] });
      counter(ctx, 'LLUVIA', 'ENCERRADA POR LA', { color: '#cbd5e1' });
    } else {
      // Hoja con el título que se escribe letra por letra.
      const k = clamp((local - c1) / 1.6), title = 'FRANKENSTEIN', n = Math.ceil(title.length * k);
      ctx.save(); ctx.translate(560, 1530); ctx.rotate(-0.04); ctx.fillStyle = '#fef9c3'; ctx.fillRect(-260, -90, 520, 120); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-260, -90, 520, 120);
      kit.text(ctx, title.slice(0, n), 0, -30, { size: 58, fill: '#1c1917', stroke: null }); ctx.restore();
      hq.toon(ctx, 180, 1800, 340, { hair: '#7c2d12', hairStyle: 'long', shirt: '#7c3aed', pants: '#4c1d95', t, seed: 11, armL: [0.4, 0.6], armR: [1.2, 1.4], eyes: 'open', mouth: 'smile', look: [0.8, 0.5] });
      counter(ctx, '18 AÑOS', 'UNA JOVEN DE', { color: '#c4b5fd' });
    }
  },
};
