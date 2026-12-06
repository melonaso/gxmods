// Short 87 (El agua · 14): ¿y si cayera de golpe toda el agua del cielo?
// Datos (USGS): agua en la atmósfera ≈ 12,900 km³. Repartida en la Tierra (510 millones de km²): 12,900 ÷ 510,000,000
// = 0.0000253 km = 2.5 cm. Sobre México (1.96 millones de km²): 12,900 ÷ 1,964,000 = 0.0066 km ≈ 6.6 m. Sobre la
// Ciudad de México (1,495 km²): 12,900 ÷ 1,495 ≈ 8.6 km; el Everest mide 8.85 km. Una molécula de agua pasa en el aire
// unos 9 días en promedio: el cielo «se vuelve a llenar» cada ~9 días.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud, rain } from '../../engine2d/props.js';
import { drawGlobe } from '../../engine2d/earth.js';
import { counter, stars } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, splash, lightWash } from '../../engine2d/fx.js';
import { MEXICO, proj, polyPath, landShape, mapSea, cityRow, tower, angel, ruler, casa } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

function umbrella(c, flip, t) {
  c.save(); c.lineWidth = 6; c.strokeStyle = INK; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -230); c.stroke();
  const f = flip; // 0 normal → 1 volteado por el viento
  c.beginPath(); c.moveTo(-170, -220 + 120 * f); c.quadraticCurveTo(0, -330 + 220 * f + 10 * Math.sin(t * 9), 170, -220 + 120 * f);
  for (let i = 4; i >= 0; i--) { const x = -170 + i * 85; c.quadraticCurveTo(x + 42, -200 + 80 * f, x, -220 + 120 * f); }
  c.closePath(); c.fillStyle = '#ef4444'; c.fill(); c.stroke();
  c.restore();
}
// Muro de lluvia: cortinas grises con rayas.
function downpour(ctx, W, y0, y1, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 7; i++) { const x = i * 170 - 40 + 30 * Math.sin(t + i); const g = ctx.createLinearGradient(x, 0, x + 140, 0); g.addColorStop(0, 'rgba(148,163,184,0)'); g.addColorStop(0.5, 'rgba(203,213,225,0.35)'); g.addColorStop(1, 'rgba(148,163,184,0)'); ctx.fillStyle = g; ctx.fillRect(x, y0, 160, y1 - y0); }
  ctx.restore();
  rain(ctx, W, y0, y1, t * 1.4, a, 140);
}
function house2(ctx, x, base, w, h, { color = '#fca5a5' } = {}) {
  // Casa de dos pisos (h = altura total), con tinaco.
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, x, base - h, w, h, 6); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, hq.shade(color, 0.12)], [1, hq.shade(color, -0.15)]]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, base - h / 2); ctx.lineTo(x + w, base - h / 2); ctx.stroke();
  for (const fy of [base - h * 0.85, base - h * 0.35]) for (const fx of [x + w * 0.15, x + w * 0.6]) { ctx.fillStyle = '#bae6fd'; ctx.fillRect(fx, fy, w * 0.25, h * 0.18); ctx.strokeRect(fx, fy, w * 0.25, h * 0.18); }
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(x + w * 0.42, base - h * 0.3, w * 0.16, h * 0.3); ctx.strokeRect(x + w * 0.42, base - h * 0.3, w * 0.16, h * 0.3);
  ctx.fillStyle = '#1f2937'; hq.roundRectPath(ctx, x + w * 0.7, base - h - 60, w * 0.22, 56, 10); ctx.fill(); ctx.stroke();
}
function waterBox(ctx, x0, x1, y, yb, t, a = 0.78) {
  ctx.beginPath(); ctx.moveTo(x0, yb); for (let x = x0; x <= x1; x += 14) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + t * 3)); ctx.lineTo(x1, yb); ctx.closePath();
  ctx.fillStyle = `rgba(14,116,144,${a})`; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = x0; x <= x1; x += 14) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + t * 3)); ctx.stroke();
}
function everest(ctx, x, base, w, h) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.18, base - h * 0.62); ctx.lineTo(x - w * 0.06, base - h * 0.7); ctx.lineTo(x + w * 0.02, base - h); ctx.lineTo(x + w * 0.14, base - h * 0.78); ctx.lineTo(x + w * 0.24, base - h * 0.74); ctx.lineTo(x + w / 2, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#94a3b8'], [1, '#334155']]); ctx.fill();
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(x - w, base - h * 0.55); for (let xx = x - w; xx <= x + w; xx += 24) ctx.lineTo(xx, base - h * 0.55 + 22 * Math.sin(xx * 0.05)); ctx.lineTo(x + w, base - h - 20); ctx.lineTo(x - w, base - h - 20); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - w * 0.18, base - h * 0.62); ctx.lineTo(x - w * 0.06, base - h * 0.7); ctx.lineTo(x + w * 0.02, base - h); ctx.lineTo(x + w * 0.14, base - h * 0.78); ctx.lineTo(x + w * 0.24, base - h * 0.74); ctx.lineTo(x + w / 2, base); ctx.stroke();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Las nubes se desploman: un muro de agua cae sobre la ciudad; el paraguas se voltea.
    const c1 = cue(1), base = 1080, lvl = base - 40 - 90 * ease(clamp((local + 0.4) / 3.4));
    ctx.save(); kit.shake(ctx, 6, t); hq.camera(ctx, 1.04 + 0.03 * clamp(local / 3.5), 540, 900);
    skyGrad(ctx, W, -60, base, [[0, '#0f172a'], [0.5, '#1e293b'], [1, '#475569']]);
    cityRow(ctx, -40, W + 40, base, { seed: 7, hMin: 160, hMax: 420, colors: ['#334155', '#475569', '#64748b'], lit: 0.6 });
    // Cubierta de nubes que baja.
    const cy = 420 + 40 * Math.sin(t * 0.5);
    for (let i = 0; i < 7; i++) cloud(ctx, -60 + i * 190, cy + (i % 2) * 40, 230, '#64748b');
    for (let i = 0; i < 6; i++) cloud(ctx, 40 + i * 200, cy - 110 + (i % 2) * 30, 200, '#94a3b8');
    downpour(ctx, W, cy + 60, base + 40, t);
    // Agua subiendo en la calle.
    ctx.fillStyle = hq.vgrad(ctx, 0, base - 10, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(-60, base - 10, W + 120, H);
    waterBox(ctx, -60, W + 60, lvl, H + 60, t, 0.7);
    for (let i = 0; i < 6; i++) splash(ctx, 90 + i * 180, lvl + 10, fr(t * 2.2 + i * 0.37), 110, { n: 8, seed: i });
    ctx.restore();
    rain(ctx, W, 1100, H, t * 1.6, 0.9, 60);
    hq.toon(ctx, 360, 1890, 540, { ...HEROC, t, seed: 3, armL: [2.6, 0.2], armR: [0.5, 0.4], eyes: 'wide', mouth: 'o', brows: 1, look: [0.4, -1], hold: (c, hands) => { const [hx, hy] = hands.L; c.save(); c.translate(hx, hy + 30); c.rotate(-0.2); umbrella(c, clamp((local - 0.8) / 0.4), t); c.restore(); } });
    waterBox(ctx, -60, W + 60, 1800, H + 60, t, 0.55);
    if (local > c1 - 0.1) hq.bubble(ctx, 700, 1480, 480, 96, 460, 1400, '¿SE INUNDA TODO?', { size: 48 });
  },

  mundo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Todo el planeta con una capa de agua delgadísima (exagerada para verse).
      const k = ease(clamp(local / 1.4));
      skyGrad(ctx, W, -60, H, [[0, '#020617'], [1, '#0f172a']]); stars(ctx, W, H, t, 90);
      for (let i = 0; i < 24; i++) { const u = fr(t * 0.7 + i / 24), a = (i / 24) * TAU; const r = lerp(600, 362, u * k); ctx.fillStyle = `rgba(125,211,252,${0.8 * (1 - u)})`; ctx.beginPath(); ctx.arc(540 + Math.cos(a) * r, 790 + Math.sin(a) * r, 8, 0, TAU); ctx.fill(); }
      drawGlobe(ctx, 540, 790, 350, { lon0: -100 + local * 8, lat0: 15 });
      ctx.beginPath(); ctx.arc(540, 790, 356, 0, TAU); ctx.lineWidth = 10 * k; ctx.strokeStyle = 'rgba(56,189,248,0.95)'; ctx.stroke();
      hq.tag(ctx, 540, 1215 - 1215 + 395, 'UNA CAPA DE AGUA', { size: 38, fill: '#bae6fd' });
      counter(ctx, `${(2.5 * k).toFixed(1)} cm`, 'EN TODO EL PLANETA', { color: '#bae6fd' });
    } else {
      // Un charquito: no llega ni al tobillo.
      const k = ease(clamp((local - c1) / 0.6));
      skyGrad(ctx, W, -60, 1000, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
      cloudBands(ctx, W, t, 340, { a: 0.5, seed: 3 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#a3a3a3'], [1, '#525252']]); ctx.fillRect(-60, 1000, W + 120, H);
      // Zoom a los pies (protagonista grande, cortado).
      hq.toon(ctx, 540, 1790, 1420, { ...HEROC, t, seed: 4, armL: [0.3, 0.2], armR: [0.3, 0.2], eyes: 'happy', mouth: 'smile', look: [0, 1] });
      waterBox(ctx, -60, W + 60, 1790 - 42 * k, H + 60, t, 0.6);
      ruler(ctx, 900, 1790, 168, 16.8, '', { w: 70, every: 5 });
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(780, 1790 - 42); ctx.lineTo(1000, 1790 - 42); ctx.stroke(); ctx.setLineDash([]);
      hq.tag(ctx, 900, 1530, '2.5 cm', { size: 46, fill: '#fde047' });
      counter(ctx, '2.5 cm', 'NI TE MOJA LOS TOBILLOS');
    }
  },

  mexico(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mapa de México que se llena de agua hasta 6.6 m.
      const k = ease(clamp(local / 2.4)), P = proj(560, 800, 30);
      mapSea(ctx, W, H, t, { top: '#0c4a6e', bottom: '#082f49' });
      landShape(ctx, MEXICO, P, { fill: ['#bef264', '#4d7c0f'] });
      const ys = MEXICO.map(([lo, la]) => P(lo, la)[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      ctx.save(); polyPath(ctx, MEXICO, P); ctx.clip(); waterBox(ctx, -60, W + 60, lerp(y1 + 20, y0 - 20, k), y1 + 40, t, 0.75); ctx.restore();
      polyPath(ctx, MEXICO, P); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      rain(ctx, W, 300, 1150, t, 0.6, 50);
      counter(ctx, `${(6.6 * k).toFixed(1)} m`, 'SI CAYERA TODA SOBRE MÉXICO', { color: '#bae6fd' });
    } else {
      // Casa de dos pisos con el agua hasta el techo; el protagonista arriba, junto al tinaco.
      const k = ease(clamp((local - c1) / 0.9)), base = 1100, hh = 500;
      skyGrad(ctx, W, -60, base, [[0, '#475569'], [1, '#cbd5e1']]);
      cloudBands(ctx, W, t, 360, { a: 0.6, seed: 5, color: '100,116,139' });
      house2(ctx, 260, base, 440, hh, { color: '#fdba74' });
      hq.toon(ctx, 560, base - hh - 4, 260, { ...HEROC, t, seed: 6, armL: [2.6, 0.3], armR: [2.6, 0.3], eyes: 'wide', mouth: 'o', look: [0.5, 0.6] });
      waterBox(ctx, -60, W + 60, lerp(base, base - hh + 20, k), H + 60, t, 0.72);
      ruler(ctx, 880, base, (hh - 20) * k, (hh - 20) / 6.6, '', { w: 70, every: 1 });
      hq.tag(ctx, 915, base - (hh - 20) * k - 44, '6.6 m', { size: 44, fill: '#fde047' });
      counter(ctx, '2 PISOS', 'DE AGUA EN TODO MÉXICO');
    }
  },

  cdmx(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Una columna de agua de 8.6 km sobre la Ciudad de México: la cámara se aleja desde la base.
      const k = ease(clamp(local / 2.6)), z = lerp(2.2, 1, k), base = 1080;
      ctx.save(); hq.camera(ctx, z, 540, base);
      skyGrad(ctx, W, -2400, base, [[0, '#020617'], [0.5, '#1e3a8a'], [1, '#7dd3fc']]);
      for (let i = 0; i < 5; i++) cloud(ctx, 120 + i * 220, 760 + (i % 2) * 60, 90, '#f8fafc', 0.9);
      // Columna.
      const cx0 = 300, cx1 = 780, topY = base - 760;
      ctx.fillStyle = hq.vgrad(ctx, 0, topY, base, [[0, 'rgba(56,189,248,0.85)'], [1, 'rgba(3,105,161,0.95)']]); ctx.fillRect(cx0, topY, cx1 - cx0, base - topY);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 8; i++) { const y = topY + fr(t * 0.2 + i / 8) * (base - topY); ctx.beginPath(); ctx.moveTo(cx0, y); ctx.lineTo(cx1, y + 20); ctx.stroke(); }
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(cx0, topY, cx1 - cx0, base - topY);
      ctx.fillStyle = '#a8a29e'; ctx.fillRect(-60, base, W + 120, 200);
      cityRow(ctx, -40, cx0 - 4, base, { seed: 2, hMin: 12, hMax: 40, colors: ['#64748b', '#94a3b8'], lit: 0.4 }); cityRow(ctx, cx1 + 4, W + 40, base, { seed: 5, hMin: 12, hMax: 40, colors: ['#64748b', '#94a3b8'], lit: 0.4 });
      angel(ctx, 960, base, 46, { t });
      // Avión volando a media altura.
      ctx.save(); ctx.translate(lerp(980, 900, k), base - 640); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 8, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-20, 22); ctx.lineTo(6, 2); ctx.fill(); ctx.restore();
      ctx.restore();
      hq.tag(ctx, 540, 1040, 'CDMX', { size: 40, fill: '#fde68a' });
      ctx.fillStyle = hq.vgrad(ctx, 0, 1300, H, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fillRect(-60, 1330, W + 120, H);
      hq.toon(ctx, 250, 1890, 520, { ...HEROC, t, seed: 8, armL: [0.5, 0.3], armR: [2.4, 0.5], eyes: 'wide', mouth: 'o', brows: 1, look: [0.6, -1] });
      counter(ctx, `${(8.6 * k).toFixed(1)} km`, 'DE AGUA SOLO SOBRE LA CDMX', { color: '#bae6fd' });
    } else {
      // Columna junto al Everest: casi igual de alta.
      const k = ease(clamp((local - c1) / 0.8)), base = 1100, hpx = 620;
      skyGrad(ctx, W, -60, base, [[0, '#0f172a'], [1, '#60a5fa']]);
      stars(ctx, W, 600, t, 40);
      const ch = hpx * 8.6 / 8.85;
      ctx.fillStyle = hq.vgrad(ctx, 0, base - ch, base, [[0, '#38bdf8'], [1, '#0369a1']]); ctx.fillRect(110, base - ch, 300, ch); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(110, base - ch, 300, ch);
      everest(ctx, 760, base, 600 * (0.6 + 0.4 * k), hpx * (0.6 + 0.4 * k));
      ctx.fillStyle = '#57534e'; ctx.fillRect(-60, base, W + 120, H);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(60, base - hpx); ctx.lineTo(1020, base - hpx); ctx.moveTo(60, base - ch); ctx.lineTo(420, base - ch); ctx.stroke(); ctx.restore();
      hq.tag(ctx, 260, base - ch - 50, 'AGUA 8.6 km', { size: 38, fill: '#bae6fd' });
      hq.tag(ctx, 780, base - hpx - 50, 'EVEREST 8.8 km', { size: 38, fill: '#e2e8f0' });
      hq.toon(ctx, 250, 1890, 480, { ...HEROC, t, seed: 9, armL: [0.5, 0.3], armR: [2.4, 0.5], eyes: 'wide', mouth: 'o', look: [0.6, -1] });
      counter(ctx, 'CASI', 'TAN ALTO COMO EL EVEREST');
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // El ciclo: el mar evapora y las nubes se vuelven a llenar; calendario de 9 días.
      const day = Math.min(9, 1 + Math.floor(local / 0.25));
      skyGrad(ctx, W, -60, 1000, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#0ea5e9'], [1, '#0c4a6e']]); ctx.fillRect(-60, 1000, W + 120, H);
      const fill = clamp(local / 2.2);
      for (let i = 0; i < 4; i++) cloud(ctx, 160 + i * 250, 480 + (i % 2) * 50, 120 + 60 * fill, lerpC('#f8fafc', '#64748b', fill));
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { const u = fr(t * 0.6 + i / 6), x = 120 + i * 170; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); for (let j = 0; j <= 8; j++) ctx.lineTo(x + 14 * Math.sin(j + t * 4), 980 - u * 360 - j * 14); ctx.stroke(); } ctx.globalAlpha = 1;
      // Calendario.
      const cx = 540, cy = 1520; hq.roundRectPath(ctx, cx - 170, cy - 160, 340, 320, 24); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#ef4444'; hq.roundRectPath(ctx, cx - 170, cy - 160, 340, 80, 24); ctx.fill(); ctx.stroke(); kit.text(ctx, 'DÍA', cx, cy - 118, { size: 40 });
      kit.text(ctx, String(day), cx, cy + 50, { size: 150, fill: '#0f172a', stroke: null });
      counter(ctx, 'CADA 9 DÍAS', 'EL CIELO SE VUELVE A LLENAR');
    } else {
      // Pruébalo: vaso con una marca a 2.5 cm.
      const k = ease(clamp((local - c1 - 0.4) / 1.2)), gx = 540, gb = 1080, gw = 300, gh = 460, px = 34; // 1 cm = 34 px
      skyGrad(ctx, W, -60, 1000, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#b45309'], [1, '#78350f']]); ctx.fillRect(-60, 1000, W + 120, H);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); ctx.stroke();
      const glass = () => { ctx.beginPath(); ctx.moveTo(gx - gw / 2, gb - gh); ctx.lineTo(gx - gw * 0.42, gb); ctx.lineTo(gx + gw * 0.42, gb); ctx.lineTo(gx + gw / 2, gb - gh); };
      glass(); ctx.fillStyle = 'rgba(224,242,254,0.4)'; ctx.fill();
      ctx.save(); glass(); ctx.clip(); waterBox(ctx, gx - gw, gx + gw, gb - 2.5 * px * k, gb + 10, t, 0.8); ctx.restore();
      glass(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(gx - gw * 0.46, gb - 2.5 * px); ctx.lineTo(gx - gw * 0.2, gb - 2.5 * px); ctx.stroke();
      ruler(ctx, gx + 230, gb, 10 * px, px, '', { w: 60, every: 5 });
      hq.tag(ctx, gx - 300, gb - 2.5 * px, '2.5 cm', { size: 44, fill: '#fca5a5' });
      hq.tag(ctx, 540, 460, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      hq.toon(ctx, 820, 1890, 500, { ...HEROC, t, seed: 7, armL: [2.2, 1.4], armR: [0.4, 0.3], eyes: 'open', mouth: 'smile', look: [-1, -0.6] });
      counter(ctx, '2.5 cm', 'TODA EL AGUA DEL CIELO');
    }
  },
};

function lerpC(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, k)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
