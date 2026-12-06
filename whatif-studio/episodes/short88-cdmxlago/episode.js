// Short 88 (El agua · 15): ¿y si la Ciudad de México volviera a ser un lago?
// Datos: el lago de Texcoco y los de Xochimilco y Chalco cubrían el oriente y sur del valle: hoy, aeropuerto (AICM),
// Iztapalapa, Tláhuac, Nezahualcóyotl. Tenochtitlan se fundó en un islote. El hundimiento por extracción del acuífero
// llega a ~30–40 cm/año en zonas del oriente (CENAPRED, estudios InSAR). Al Ángel de la Independencia (1910) se le
// agregaron 14 escalones (de 9 a 23) porque el suelo a su alrededor bajó. Inundación de 1629: la ciudad estuvo bajo el
// agua unos 5 años (hasta ~1634).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, reflection, splash, lightWash } from '../../engine2d/fx.js';
import { cityRow, tower, angel, cathedral, volcano, pin, ruler } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

function lakeWater(ctx, W, H, y, t, { top = '#0e7490', bottom = '#083344', a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.lineTo(-60, y); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, y + 5 * Math.sin(x * 0.03 + t * 2)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, top], [1, bottom]]); ctx.fill();
  ctx.strokeStyle = 'rgba(204,251,241,0.7)'; ctx.lineWidth = 4; for (let i = 0; i < 7; i++) { const yy = y + 30 + i * 60; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, yy + 5 * Math.sin(x * 0.025 + t * 2 + i)); ctx.globalAlpha = a * (0.7 - i * 0.08); ctx.stroke(); }
  ctx.restore();
}
// Trajinera de Xochimilco (de lado), base en (x, y).
function trajinera(ctx, x, y, w, t, { name = 'LUPITA', arch = '#f43f5e', seed = 0 } = {}) {
  const bob = 5 * Math.sin(t * 2 + seed);
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(0.02 * Math.sin(t * 1.6 + seed)); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  // Casco.
  ctx.beginPath(); ctx.moveTo(-w / 2, -40); ctx.lineTo(w / 2, -40); ctx.lineTo(w / 2 - 30, 10); ctx.lineTo(-w / 2 + 30, 10); ctx.closePath(); ctx.fillStyle = '#16a34a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(-w / 2 + 14, -34, w - 28, 10);
  // Postes y arco con el nombre.
  ctx.fillStyle = '#92400e'; for (const px of [-w / 2 + 30, w / 2 - 40]) { ctx.fillRect(px, -150, 10, 112); ctx.strokeRect(px, -150, 10, 112); }
  ctx.beginPath(); ctx.moveTo(-w / 2 + 10, -150); ctx.quadraticCurveTo(0, -230, w / 2 - 10, -150); ctx.lineTo(w / 2 - 10, -120); ctx.quadraticCurveTo(0, -200, -w / 2 + 10, -120); ctx.closePath(); ctx.fillStyle = arch; ctx.fill(); ctx.stroke();
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, ax = lerp(-w / 2 + 10, w / 2 - 10, u), ay = -150 - Math.sin(u * Math.PI) * 60; ctx.fillStyle = ['#facc15', '#22d3ee', '#a3e635', '#fb923c', '#e879f9', '#ffffff'][i]; ctx.beginPath(); ctx.arc(ax, ay + 12, 12, 0, TAU); ctx.fill(); }
  kit.text(ctx, name, 0, -132, { size: 26, fill: '#ffffff' });
  // Techo de tela.
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-w / 2 + 30, -120, w - 60, 14);
  ctx.restore();
}
function sponge(ctx, x, y, w, h, squeeze, t) {
  const sh = h * (1 - 0.45 * squeeze), sw = w * (1 + 0.08 * squeeze);
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, -sw / 2, -sh, sw, sh, 18); ctx.fillStyle = hq.vgrad(ctx, 0, -sh, 0, [[0, '#fde047'], [1, '#eab308']]); ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -sw / 2, -sh, sw, sh * 0.25, 14); ctx.fillStyle = '#16a34a'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(161,98,7,0.5)'; const R = kit.rng(4); for (let i = 0; i < 22; i++) { ctx.beginPath(); ctx.ellipse(-sw / 2 + 20 + R() * (sw - 40), -sh * 0.7 + R() * sh * 0.6, 7, 5 * (1 - 0.4 * squeeze), 0, 0, TAU); ctx.fill(); }
  ctx.restore(); void t;
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // La Ciudad de México inundada: el Ángel y la Torre con agua a media altura; trajineras por las avenidas.
    const c1 = cue(1), wy = 900 - 40 * ease(clamp((local + 0.5) / 3.5));
    ctx.save(); hq.camera(ctx, 1.03 + 0.04 * clamp(local / 4), 540, 1000);
    skyGrad(ctx, W, -60, wy, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
    cloudBands(ctx, W, t, 380, { a: 0.5, seed: 2 });
    volcano(ctx, 880, 760, 360, 170, t, { snowK: 0.4, smoke: 0.3 });
    const city = (c) => { cityRow(c, -40, 300, 1000, { seed: 4, hMin: 160, hMax: 360, colors: ['#94a3b8', '#cbd5e1', '#a8a29e'], lit: 0.2 }); tower(c, 330, 1000, 110, 520, { color: '#64748b', seed: 9, lit: 0.3, roof: (c, x, top, w) => { c.fillStyle = '#475569'; c.fillRect(x + w * 0.2, top - 50, w * 0.6, 50); c.lineWidth = 5; c.strokeStyle = INK; c.strokeRect(x + w * 0.2, top - 50, w * 0.6, 50); c.beginPath(); c.moveTo(x + w / 2, top - 50); c.lineTo(x + w / 2, top - 160); c.stroke(); } }); cityRow(c, 470, W + 40, 1000, { seed: 8, hMin: 140, hMax: 320, colors: ['#94a3b8', '#cbd5e1', '#a8a29e'], lit: 0.2 }); angel(c, 760, 1060, 560, { t }); };
    city(ctx);
    lakeWater(ctx, W, H, wy, t, { top: '#0f766e', bottom: '#134e4a' });
    reflection(ctx, W, 1500, wy, city, { a: 0.18, t });
    trajinera(ctx, 300 + 40 * Math.sin(t * 0.4), wy + 120, 360, t, { name: 'LUPITA', seed: 1 });
    trajinera(ctx, 860 - 30 * Math.sin(t * 0.5), wy + 70, 260, t, { name: 'ZÓCALO', arch: '#8b5cf6', seed: 3 });
    ctx.restore();
    // Protagonista remando en una trajinera, en primer plano.
    ctx.save(); ctx.translate(0, 0);
    trajinera(ctx, 560, 1780, 760, t, { name: 'CUENTAS LOCAS', arch: '#0ea5e9', seed: 5 });
    hq.toon(ctx, 400, 1740, 420, { ...HEROC, t, seed: 3, armL: [1.2, 0.6], armR: [0.6, 0.6], eyes: 'wide', mouth: 'o', look: [0.6, -0.6] });
    ctx.restore();
    lakeWater(ctx, W, H, 1800, t, { top: '#0f766e', bottom: '#134e4a', a: 0.85 });
    if (local > c1 - 0.1) hq.bubble(ctx, 740, 1470, 440, 96, 480, 1400, '¿HASTA DÓNDE?', { size: 42 });
  },

  lago(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Mapa estilizado del Valle de México: la mancha urbana y el lago que regresa por el oriente y el sur.
    const k = ease(clamp(local / 2.4));
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    // Montañas alrededor.
    ctx.fillStyle = '#78350f'; const R = kit.rng(3); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, x = 540 + Math.cos(a) * 560, y = 800 + Math.sin(a) * 520; ctx.beginPath(); ctx.moveTo(x - 60, y + 40); ctx.lineTo(x, y - 50 - R() * 30); ctx.lineTo(x + 60, y + 40); ctx.closePath(); ctx.fill(); }
    // Valle (ciudad gris con cuadrícula).
    ctx.beginPath(); ctx.ellipse(540, 800, 470, 430, 0, 0, TAU); ctx.fillStyle = '#9ca3af'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(55,65,81,0.35)'; ctx.lineWidth = 3; for (let x = 60; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, 360); ctx.lineTo(x + 30, 1240); ctx.stroke(); } for (let y = 380; y < 1240; y += 46) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y - 20); ctx.stroke(); }
    // Lago antiguo (Texcoco + Xochimilco + Chalco), aparece.
    const lake = () => { ctx.beginPath(); ctx.moveTo(560, 420); ctx.quadraticCurveTo(780, 380, 860, 560); ctx.quadraticCurveTo(900, 760, 820, 900); ctx.quadraticCurveTo(900, 1050, 760, 1120); ctx.quadraticCurveTo(560, 1140, 400, 1090); ctx.quadraticCurveTo(330, 1020, 430, 980); ctx.quadraticCurveTo(560, 960, 560, 860); ctx.quadraticCurveTo(470, 760, 520, 640); ctx.quadraticCurveTo(470, 520, 560, 420); ctx.closePath(); };
    ctx.save(); lake(); ctx.clip(); lakeWater(ctx, W, H, lerp(1240, 380, k), t, { top: '#0ea5e9', bottom: '#0369a1', a: 0.88 }); ctx.restore();
    lake(); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(11,15,26,${0.8 * k})`; ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(540, 800, 470, 430, 0, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    if (local < c1) {
      if (k > 0.5) { pin(ctx, 700, 640, 'AEROPUERTO', { t, color: '#0ea5e9' }); pin(ctx, 640, 900, 'IZTAPALAPA', { t, color: '#f97316' }); pin(ctx, 720, 1060, 'TLÁHUAC', { t, color: '#a855f7' }); }
      pin(ctx, 420, 700, 'CENTRO', { t, color: '#ef4444' });
      counter(ctx, 'EL LAGO', 'VUELVE DONDE ESTABA', { color: '#bae6fd' });
    } else {
      // Tenochtitlan: islote con el Templo Mayor y calzadas.
      const u = ease(clamp((local - c1) / 0.8)), ix = 470, iy = 700;
      ctx.save(); ctx.globalAlpha = u;
      ctx.lineWidth = 16; ctx.strokeStyle = '#d6d3d1'; ctx.lineCap = 'round'; for (const [x, y] of [[ix, 420], [300, iy], [ix, 1000], [700, iy + 30]]) { ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(x, y); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(ix, iy, 120, 90, 0, 0, TAU); ctx.fillStyle = '#84cc16'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 4; i++) { const w = 120 - i * 26; ctx.fillStyle = i % 2 ? '#e7e5e4' : '#d6d3d1'; ctx.fillRect(ix - w / 2, iy + 20 - i * 22, w, 22); ctx.lineWidth = 4; ctx.strokeRect(ix - w / 2, iy + 20 - i * 22, w, 22); }
      for (const sx of [-18, 10]) { ctx.fillStyle = sx < 0 ? '#ef4444' : '#2563eb'; ctx.fillRect(ix + sx, iy - 90, 22, 22); ctx.strokeRect(ix + sx, iy - 90, 22, 22); }
      ctx.restore();
      hq.tag(ctx, ix, iy + 150, 'TENOCHTITLAN', { size: 42, fill: '#fde68a' });
      counter(ctx, 'UNA ISLA', 'EN MEDIO DEL AGUA');
    }
  },

  hunde(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), sink = ease(clamp((local - 0.4) / 3.6));
    // Corte del suelo: edificios arriba, arcilla con agua abajo; una bomba saca el agua y el suelo baja.
    const g0 = 760 + 90 * sink;
    skyGrad(ctx, W, -60, g0, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
    // Capas: arcilla con agua (se aplasta), roca abajo.
    ctx.fillStyle = hq.vgrad(ctx, 0, g0, 1500, [[0, '#a16207'], [1, '#78350f']]); ctx.fillRect(-60, g0, W + 120, 1500 - g0);
    ctx.fillStyle = 'rgba(56,189,248,0.7)'; const R = kit.rng(6); for (let i = 0; i < 90; i++) { const x = R() * W, y = g0 + 30 + R() * (1460 - g0); if (R() > sink * 0.8) { ctx.beginPath(); ctx.arc(x, y, 7 * (1 - 0.5 * sink), 0, TAU); ctx.fill(); } }
    ctx.fillStyle = hq.vgrad(ctx, 0, 1500, H, [[0, '#57534e'], [1, '#292524']]); ctx.fillRect(-60, 1500, W + 120, H);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, g0); ctx.lineTo(W + 60, g0); ctx.moveTo(-60, 1500); ctx.lineTo(W + 60, 1500); ctx.stroke();
    kit.text(ctx, 'ARCILLA CON AGUA', 300, 1440 - 10, { size: 32, fill: '#fde68a' });
    { const RR = kit.rng(11); for (let i = 0; i < 26; i++) { const x = RR() * W, y = 1540 + RR() * 360, r = 18 + RR() * 30; ctx.fillStyle = RR() > 0.5 ? '#78716c' : '#44403c'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, RR(), 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11,15,26,0.5)'; ctx.stroke(); } kit.text(ctx, 'ROCA', 540, 1720, { size: 40, fill: '#e7e5e4' }); }
    // Edificios (uno se inclina).
    tower(ctx, 80, g0, 140, 300, { color: '#94a3b8', seed: 2, lit: 0.2 });
    ctx.save(); ctx.translate(380, g0); ctx.rotate(-0.06 * sink); tower(ctx, 0, 0, 150, 380, { color: '#cbd5e1', seed: 5, lit: 0.2 }); ctx.restore();
    tower(ctx, 900, g0, 120, 260, { color: '#a8a29e', seed: 7, lit: 0.2 });
    // Pozo con bomba: el agua sube por el tubo.
    const px = 700; ctx.fillStyle = '#e5e7eb'; ctx.fillRect(px - 16, g0 - 40, 32, 1480 - g0); ctx.strokeRect(px - 16, g0 - 40, 32, 1480 - g0);
    ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 8; i++) { const y = 1460 - fr(t * 0.8 + i / 8) * (1460 - g0 + 40); ctx.beginPath(); ctx.arc(px, y, 9, 0, TAU); ctx.fill(); }
    hq.roundRectPath(ctx, px - 60, g0 - 130, 120, 90, 14); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.stroke(); kit.text(ctx, 'BOMBA', px, g0 - 85, { size: 26 });
    ctx.lineCap = 'round'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px + 60, g0 - 100); ctx.quadraticCurveTo(px + 160, g0 - 120, px + 180, g0 - 40); ctx.stroke();
    if (local >= c1) {
      // Regla: el suelo bajó 30 cm (exagerado).
      ruler(ctx, 1000, 760 + 90, 90 * sink, 30, '', { w: 50 }); hq.tag(ctx, 930, 690, '−30 cm', { size: 44, fill: '#fca5a5' });
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 760); ctx.lineTo(W + 60, 760); ctx.stroke(); ctx.restore();
    }
    counter(ctx, local < c1 ? 'SE HUNDE' : '30 cm', local < c1 ? 'LE SACAN EL AGUA DE ABAJO' : 'AL AÑO, EN ALGUNAS ZONAS');
  },

  angel(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), k = ease(clamp(local / 2.6)), steps = 9 + Math.round(14 * k);
    // El Ángel: el suelo de alrededor baja y aparecen escalones nuevos (de 9 a 23).
    const base0 = 1090, h = 900, stepH = h * 0.012, drop = (steps - 9) * stepH;
    skyGrad(ctx, W, -60, base0, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    cloudBands(ctx, W, t, 320, { a: 0.5, seed: 4 });
    cityRow(ctx, -40, 260, base0 + drop - 10, { seed: 3, hMin: 140, hMax: 300, colors: ['#94a3b8', '#cbd5e1'], lit: 0 });
    cityRow(ctx, 820, W + 40, base0 + drop - 10, { seed: 6, hMin: 140, hMax: 300, colors: ['#94a3b8', '#cbd5e1'], lit: 0 });
    angel(ctx, 540, base0 + drop, h * 0.92, { steps, t });
    ctx.fillStyle = hq.vgrad(ctx, 0, base0 + drop, H, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fillRect(-60, base0 + drop, W + 120, H);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, base0 + drop); ctx.lineTo(W + 60, base0 + drop); ctx.stroke();
    // Nivel original del suelo.
    ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(120, base0); ctx.lineTo(960, base0); ctx.stroke(); ctx.restore();
    if (k > 0.2) hq.tag(ctx, 860, base0 - 40, 'SUELO EN 1910', { size: 34, fill: '#fca5a5' });
    hq.toon(ctx, 230, 1890, 480, { ...HEROC, t, seed: 4, armL: [0.4, 0.3], armR: [2.3, 0.5], eyes: 'wide', mouth: 'o', look: [1, -0.8] });
    counter(ctx, local < c1 ? `+${steps - 9} ESCALONES` : 'EL SUELO BAJÓ', local < c1 ? 'AL ÁNGEL DE LA INDEPENDENCIA' : 'A SU ALREDEDOR');
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Pintura vieja (sepia): la ciudad de 1629 bajo el agua, canoas entre las casas.
      const k = ease(clamp(local / 1.2));
      skyGrad(ctx, W, -60, 1500, [[0, '#57534e'], [1, '#292524']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1500, H, [[0, '#92400e'], [1, '#451a03']]); ctx.fillRect(-60, 1500, W + 120, H); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.lineTo(W + 60, 1500); ctx.stroke();
      hq.glow(ctx, 540, 760, 620, 'rgba(253,230,138,0.25)', 1);
      ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.02 + 0.008 * Math.sin(t)); ctx.translate(-540, -760);
      ctx.fillStyle = '#7c5a2a'; ctx.fillRect(90, 380, 900, 760); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(90, 380, 900, 760);
      ctx.save(); ctx.beginPath(); ctx.rect(120, 410, 840, 700); ctx.clip();
      skyGrad(ctx, W, 410, 900, [[0, '#d6c7a1'], [1, '#efe3c2']]);
      cathedral(ctx, 540, 860, 560, { color: '#c8a77a' });
      for (const [x, w, h] of [[140, 120, 160], [260, 90, 130], [800, 110, 150], [900, 90, 120]]) { ctx.fillStyle = '#b89b72'; ctx.fillRect(x, 860 - h, w, h); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(x, 860 - h, w, h); }
      lakeWater(ctx, W, 1110, 800, t, { top: '#8a7a55', bottom: '#5c4e32' });
      for (let i = 0; i < 3; i++) { const x = 220 + i * 280 + 30 * Math.sin(t * 0.6 + i), y = 900 + i * 50; ctx.fillStyle = '#5b3a1a'; ctx.beginPath(); ctx.moveTo(x - 80, y); ctx.lineTo(x + 80, y); ctx.lineTo(x + 60, y + 22); ctx.lineTo(x - 60, y + 22); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); hq.toon(ctx, x, y + 4, 90, { shirt: '#78716c', pants: '#44403c', t, seed: i, armL: [1.2, 0.4], armR: [0.6, 0.4], eyes: 'open', mouth: 'o' }); }
      ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a16207'; ctx.fillRect(120, 410, 840, 700); ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      ctx.restore();
      hq.tag(ctx, 540, 392, '1629', { size: 50, fill: '#fde68a' });
      hq.toon(ctx, 230, 1890, 480, { ...HEROC, t, seed: 7, armL: [0.4, 0.3], armR: [2.2, 0.5], eyes: 'wide', mouth: 'o', look: [1, -0.9] });
      counter(ctx, `${Math.round(5 * k)} AÑOS`, 'LA CIUDAD BAJO EL AGUA');
    } else {
      // Pruébalo: exprimir una esponja mojada: sale el agua y se encoge.
      const u = local - c1, sq = ease(clamp((u - 0.4) / 1.0));
      skyGrad(ctx, W, -60, 1000, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#94a3b8'], [1, '#475569']]); ctx.fillRect(-60, 1000, W + 120, H);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); ctx.stroke();
      // Recipiente que se llena.
      hq.roundRectPath(ctx, 340, 900, 400, 120, 20); ctx.fillStyle = 'rgba(224,242,254,0.6)'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(348, 1010 - 90 * sq, 384, 90 * sq);
      const sy = 760; sponge(ctx, 540, sy, 300, 220, sq, t);
      // Manos que aprietan.
      for (const sd of [-1, 1]) { const hx = 540 + sd * (170 - 20 * sq); ctx.save(); ctx.translate(hx, sy - 110 * (1 - 0.45 * sq) / 2 - 50); ctx.scale(sd, 1); ctx.fillStyle = HERO.skin; ctx.beginPath(); ctx.ellipse(0, 0, 60, 80, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); for (let i = 0; i < 3; i++) { hq.roundRectPath(ctx, -80, -50 + i * 34, 60, 28, 14); ctx.fill(); ctx.stroke(); } ctx.restore(); }
      // Chorros de agua.
      if (sq > 0.05 && sq < 0.98) { ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = 440 + i * 50, y = fr(t * 3 + i / 5); ctx.beginPath(); ctx.moveTo(x, sy + 6 + y * 100); ctx.lineTo(x, sy + 46 + y * 100); ctx.stroke(); } }
      hq.tag(ctx, 540, 460, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      if (sq > 0.5) { hq.tag(ctx, 840, 640, 'SE ENCOGE', { size: 42, fill: '#fca5a5' }); }
      hq.toon(ctx, 220, 1890, 480, { ...HEROC, t, seed: 6, armL: [0.4, 0.3], armR: [2.3, 0.6], eyes: 'happy', mouth: 'smile', look: [1, -0.6] });
      counter(ctx, 'ASÍ SE HUNDE', 'LA CIUDAD');
    }
  },
};
