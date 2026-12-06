// Short 81 (El hielo · 2): ¿y si el iceberg más grande del mundo llegara a tu ciudad?
// Datos: B-15 se soltó de la plataforma de Ross (Antártida) en marzo de 2000: ~295 × 37 km, ~11,000 km² (como Jamaica),
// grosor medio ~200 m (NASA), ~30 m sobre el agua → bajo el agua ~170 m (≈ 5.7 veces). 11,000 ÷ 1,495 km² (CDMX) ≈ 7.4.
// Volumen ~2,200 km³ de agua dulce; México usa ~89 km³ al año (usos consuntivos, Conagua) → 2,200 ÷ 89 ≈ 25 años.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO } from '../../engine2d/props.js';
import { water, counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, iceBlock, reflection, splash, lightWash } from '../../engine2d/fx.js';
import { MEXICO, proj, polyPath, landShape, mapSea, tower, cityRow } from '../../engine2d/maps.js';
import { fish } from '../../engine2d/props.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.32 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };

// Muro de hielo visto de frente (iceberg tabular): cima plana que se aleja en perspectiva, acantilado con columnas
// verticales de luz y sombra, muesca oscura que cava el oleaje en la línea del agua y nieve en el borde.
function iceWall(ctx, x0, x1, topL, topR, wy, seed = 3) {
  const R = kit.rng(seed), topAt = (x) => lerp(topL, topR, (x - x0) / (x1 - x0)) + 6 * Math.sin(x * 0.02 + seed);
  const pts = [[x0, wy + 30]]; for (let x = x0; x <= x1; x += 40) pts.push([x, topAt(x)]); pts.push([x1, wy + 30]);
  iceBlock(ctx, pts, { light: '#f8fafc', mid: '#bae6fd', dark: '#38bdf8', lines: 6, seed });
  ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  // Columnas verticales (acantilado estriado).
  for (let x = x0; x < x1; x += 26 + R() * 30) { const w = 10 + R() * 26; ctx.fillStyle = R() < 0.5 ? 'rgba(14,116,144,0.22)' : 'rgba(255,255,255,0.35)'; ctx.fillRect(x, topAt(x) + 20, w, wy - topAt(x)); }
  // Sombra hacia la base y muesca del oleaje.
  ctx.fillStyle = hq.vgrad(ctx, 0, (topL + wy) / 2, wy + 30, [[0, 'rgba(8,47,73,0)'], [1, 'rgba(8,47,73,0.55)']]); ctx.fillRect(x0, topR, x1 - x0, wy + 40 - topR);
  ctx.fillStyle = '#0c4a6e'; ctx.beginPath(); ctx.moveTo(x0, wy - 26); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, wy - 26 + 8 * Math.sin(x * 0.05)); ctx.lineTo(x1, wy + 30); ctx.lineTo(x0, wy + 30); ctx.closePath(); ctx.fill();
  // Nieve en la orilla de arriba.
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x0, topAt(x0) - 2); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, topAt(x) - 2); for (let x = x1; x >= x0; x -= 20) ctx.lineTo(x, topAt(x) + 16 + 6 * Math.sin(x * 0.09)); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function seagull(ctx, x, y, s, t, seed) {
  const f = Math.sin(t * 9 + seed) * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, -8 - 18 * f); ctx.quadraticCurveTo(-14, -18 - 10 * f, 0, 0); ctx.quadraticCurveTo(14, -18 - 10 * f, 34, -8 - 18 * f); ctx.stroke(); ctx.restore();
}

// Silueta aproximada de la Ciudad de México (vista desde arriba), centrada en (x, y), tamaño s.
const CDMX = [[-0.35, -0.55], [0.1, -0.6], [0.45, -0.35], [0.5, 0.05], [0.3, 0.3], [0.38, 0.62], [0.05, 0.7], [-0.2, 0.45], [-0.42, 0.2], [-0.5, -0.2]];
function cdmx(ctx, x, y, s, k, n) {
  if (k <= 0) return;
  const sc = s * (1.4 - 0.4 * ease(k)), a = clamp(k * 2);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - (1 - ease(k)) * 120); ctx.beginPath(); CDMX.forEach(([u, v], i) => (i ? ctx.lineTo(u * sc, v * sc) : ctx.moveTo(u * sc, v * sc))); ctx.closePath();
  ctx.fillStyle = 'rgba(251,191,36,0.82)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(120,53,15,0.55)'; const R = kit.rng(n + 3); for (let i = 0; i < 9; i++) ctx.fillRect((R() - 0.5) * sc * 0.6, (R() - 0.5) * sc * 0.8, 8, 8);
  ctx.restore();
}

// Vaso y cubito (prueba de casa).
function glassBack(ctx, x, base, w, h, level, t) {
  const wy = base - h * level;
  ctx.save(); hq.roundRectPath(ctx, x - w / 2 + 8, base - h, w - 16, h - 8, 18); ctx.clip();
  ctx.fillStyle = hq.vgrad(ctx, 0, wy, base, [[0, 'rgba(125,211,252,0.7)'], [1, 'rgba(14,116,144,0.85)']]); ctx.fillRect(x - w / 2, wy, w, base - wy);
  ctx.restore();
  return wy;
}
function glassFront(ctx, x, base, w, h, wy, t) {
  ctx.save(); hq.roundRectPath(ctx, x - w / 2 + 8, base - h, w - 16, h - 8, 18); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); for (let xx = x - w / 2; xx <= x + w / 2; xx += 10) ctx.lineTo(xx, wy + 2 * Math.sin(xx * 0.1 + t * 4)); ctx.stroke(); ctx.restore();
  hq.roundRectPath(ctx, x - w / 2, base - h, w, h, 26); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; hq.roundRectPath(ctx, x - w / 2 + 20, base - h + 24, 18, h - 70, 9); ctx.fill();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: un muro de hielo sin fin ya llena el horizonte frente al malecón y sigue acercándose.
    const c1 = cue(1), wy = 960, k = local / 4, top = lerp(640, 540, ease(k)), push = lerp(0, 1, clamp(local / 3));
    const cam = 1.02 + 0.06 * clamp(local / 4);
    ctx.save(); hq.camera(ctx, cam, 540, 900);
    skyGrad(ctx, W, 0, wy, [[0, '#172554'], [0.45, '#1d4ed8'], [0.85, '#60a5fa'], [1, '#93c5fd']]);
    hq.glow(ctx, 900, 470, 300, 'rgba(255,236,190,A)', 0.55);
    cloudBands(ctx, W, t, 380, { a: 0.35, seed: 4 });
    // Niebla fría que sale del hielo.
    const wall = (c) => { iceWall(c, -80, W + 80, top, top + 150, wy, 5); };
    reflection(ctx, W, H, wy, wall, { a: 0.24, t });
    wall(ctx);
    ctx.save(); for (let i = 0; i < 8; i++) { const x = ((i * 160 + t * 30) % (W + 300)) - 150; const g = ctx.createRadialGradient(x, wy - 10, 0, x, wy - 10, 220); g.addColorStop(0, 'rgba(241,245,249,0.55)'); g.addColorStop(1, 'rgba(241,245,249,0)'); ctx.fillStyle = g; ctx.fillRect(x - 220, wy - 230, 440, 300); } ctx.restore();
    water(ctx, W, H, wy, t, { dark: 0.1, amp: 1 + push });
    // Olas empujadas por el muro hacia el malecón.
    for (let i = 0; i < 3; i++) { const u = ((t * 0.5 + i / 3) % 1), y = wy + 30 + u * 150; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + t * 3)); ctx.stroke(); }
    // Ciudad en la orilla (izquierda y derecha) y el malecón.
    cityRow(ctx, -40, 300, 1130, { seed: 7, hMin: 120, hMax: 330, colors: ['#f59e0b', '#fca5a5', '#e2e8f0', '#93c5fd'], lit: 0.2, win: '#1e3a8a' });
    cityRow(ctx, 800, W + 60, 1130, { seed: 11, hMin: 110, hMax: 300, colors: ['#e2e8f0', '#a7f3d0', '#fde68a'], lit: 0.2, win: '#1e3a8a' });
    for (let i = 0; i < 5; i++) seagull(ctx, ((i * 230 + t * 70) % (W + 200)) - 100, 560 + 60 * Math.sin(i * 2.1) + 10 * Math.sin(t * 2 + i), 0.9, t, i);
    ctx.fillStyle = hq.vgrad(ctx, 0, 1130, H, [[0, '#d6d3d1'], [1, '#78716c']]); ctx.fillRect(-60, 1130, W + 120, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-60, 1130); ctx.lineTo(W + 60, 1130); ctx.stroke();
    ctx.lineWidth = 5; for (let x = 20; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, 1130); ctx.lineTo(x, 1080); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-60, 1080); ctx.lineTo(W + 60, 1080); ctx.stroke();
    ctx.restore();
    // Protagonista (abajo de los subtítulos) señalando el hielo.
    hq.toon(ctx, 330, 1880, 520, { ...HEROC, t, seed: 2, armL: [0.3, 0.3], armR: [2.6, 0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [0.6, -1] });
    hq.toon(ctx, 760, 1890, 470, { shirt: '#f97316', pants: '#334155', skin: '#c68642', hair: '#111827', t, seed: 5, armL: [2.9, 0.4], armR: [2.9, 0.4], eyes: 'wide', mouth: 'o', look: [-0.3, -1] });
    if (local > c1 - 0.1) hq.bubble(ctx, 560, 640, 300, 96, 420, 1500, '¿CABRÍA?', { size: 50 });
  },

  tamano(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Vista de satélite: el témpano mide 295 × 37 km; caen siluetas de la Ciudad de México hasta llenarlo (7.4).
    const c1 = cue(1), grow = ease(local / 1.2);
    mapSea(ctx, W, H, t);
    ctx.save(); ctx.translate(540, 780); ctx.rotate(-0.08);
    const L = 900 * grow, Wd = 118;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
    iceBlock(ctx, [[-L / 2, -Wd / 2], [L / 2 - 10, -Wd / 2 - 6], [L / 2, Wd / 2], [-L / 2 + 14, Wd / 2 + 4]], { light: '#ffffff', mid: '#e0f2fe', dark: '#7dd3fc', lines: 8, seed: 21 });
    ctx.restore();
    // Medida del largo.
    if (grow > 0.9) { ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-450, -110); ctx.lineTo(450, -110); ctx.stroke(); for (const sx of [-450, 450]) { ctx.beginPath(); ctx.moveTo(sx, -130); ctx.lineTo(sx, -90); ctx.stroke(); } }
    // Siluetas de la CDMX cayendo una por una.
    const n = local < c1 ? 0 : 7.4 * ease((local - c1) / 1.8);
    for (let i = 0; i < 8; i++) { const k = clamp(n - i); cdmx(ctx, -388 + i * 111, 0, 118, i === 7 ? Math.min(k, 0.4) : k, i); }
    ctx.restore();
    kit.text(ctx, 'ICEBERG B-15', 540, 1030, { size: 52, fill: '#e0f2fe' });
    kit.text(ctx, 'VISTO DESDE EL ESPACIO', 540, 1090, { size: 34, fill: '#bae6fd' });
    if (local < c1) counter(ctx, `${Math.round(295 * grow)} km`, 'DE LARGO');
    else counter(ctx, `× ${kit.nf(Math.min(7.4, n), 1)}`, 'CIUDADES DE MÉXICO');
  },

  punta(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Corte: arriba asoma lo que mide un edificio de 10 pisos (30 m); abajo, 170 m. La cámara baja al 2.º subtítulo.
    const c1 = cue(1), dive = ease((local - c1 + 0.2) / 1.1), cam = -560 * dive, wy = 860, px = 4.6;
    ctx.save(); ctx.translate(0, cam);
    skyGrad(ctx, W, -60, wy, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    cloudBands(ctx, W, t, 420, { a: 0.6, seed: 9 });
    const top = wy - 30 * px, bot = wy + 170 * px;
    const berg = (c) => iceBlock(c, [[300, top + 20], [380, top], [900, top + 6], [960, top + 30], [990, wy + 10], [1010, wy + 300], [950, bot - 120], [700, bot], [420, bot - 60], [250, wy + 380], [220, wy + 60]], { light: '#ffffff', mid: '#a5f3fc', dark: '#0e7490', lines: 9, seed: 31 });
    berg(ctx);
    // Edificio de 10 pisos (30 m) para comparar, sobre un islote.
    tower(ctx, 60, wy + 4, 150, 30 * px, { color: '#f59e0b', seed: 6, lit: 0.7, win: '#fef9c3' });
    ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(135, wy + 12, 110, 26, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    if (dive < 0.3) kit.text(ctx, '10 PISOS', 135, top - 40, { size: 42, fill: '#fde047' });
    water(ctx, W, H + 900, wy, t, { dark: 0.25 });
    // Peces alrededor de la parte sumergida.
    for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (60 + i * 10)) % (W + 200)) - 100, y = wy + 250 + i * 110; fish(ctx, x, y, 0.7, ['#f97316', '#facc15', '#38bdf8', '#a78bfa', '#f472b6'][i], { t, seed: i }); }
    // Cotas.
    const tagX = 1020;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tagX, top); ctx.lineTo(tagX, wy); ctx.stroke();
    if (dive < 0.3) kit.text(ctx, '30 m', tagX - 70, (top + wy) / 2, { size: 46 });
    if (dive > 0.3) { ctx.globalAlpha = clamp((dive - 0.3) / 0.4); ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(tagX, wy + 10); ctx.lineTo(tagX, bot); ctx.stroke(); kit.text(ctx, '170 m', tagX - 90, wy + 420, { size: 52, fill: '#fde047' }); ctx.globalAlpha = 1; }
    ctx.restore();
    if (local < c1) counter(ctx, 'LA PUNTA', 'LO QUE SE VE');
    else counter(ctx, '× 6 ABAJO', 'LO QUE NO SE VE', { color: '#7dd3fc' });
  },

  agua(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Se atora: la quilla toca el fondo lejos de la playa; el hielo empieza a gotear.
      const wy = 760, slide = ease(local / 1.4), x0 = lerp(-200, 40, slide);
      skyGrad(ctx, W, -60, wy, [[0, '#7dd3fc'], [1, '#fef9c3']]);
      hq.glow(ctx, 900, 480, 260, 'rgba(255,230,150,A)', 0.7);
      // Fondo del mar que sube hacia la playa (derecha).
      ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.quadraticCurveTo(500, 1460, 760, 1060); ctx.quadraticCurveTo(880, 860, W + 60, 740); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath();
      ctx.fillStyle = hq.vgrad(ctx, 0, 740, H, [[0, '#fde68a'], [1, '#a16207']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      tower(ctx, 930, 752, 80, 170, { color: '#fca5a5', seed: 4, lit: 0.2, win: '#1e3a8a' }); tower(ctx, 1010, 748, 90, 230, { color: '#e2e8f0', seed: 8, lit: 0.2, win: '#1e3a8a' });
      const berg = (c) => iceBlock(c, [[x0, wy - 140], [x0 + 520, wy - 150], [x0 + 560, wy + 80], [x0 + 470, 1460], [x0 + 120, 1420], [x0 - 20, wy + 200]], { light: '#ffffff', mid: '#a5f3fc', dark: '#0e7490', lines: 8, seed: 41 });
      berg(ctx);
      water(ctx, W, H, wy, t, { dark: 0.15 });
      if (slide > 0.95) { ctx.fillStyle = 'rgba(253,224,71,0.9)'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; ctx.beginPath(); ctx.arc(x0 + 400 + Math.cos(a) * 60, 1440 + Math.sin(a) * 40, 8, 0, TAU); ctx.fill(); } }
      // Goteo de agua dulce.
      ctx.fillStyle = '#e0f2fe'; for (let i = 0; i < 8; i++) { const u = (t * 1.2 + i / 8) % 1; ctx.beginPath(); ctx.arc(x0 + 60 + i * 60, wy - 140 + u * 140, 7, 0, TAU); ctx.fill(); }
      hq.tag(ctx, 540, 420, 'SE ATORA LEJOS DE LA PLAYA', { size: 44, fill: '#fde68a' });
    } else {
      // Su agua dulce llena México: el mapa se va llenando y cuenta los años.
      const k = ease((local - c1) / 1.8), yrs = 25 * k;
      mapSea(ctx, W, H, t, { top: '#0f172a', bottom: '#020617' });
      const P = proj(540, 780, 34, -101.8, 23.6);
      landShape(ctx, MEXICO, P, { fill: ['#a3e635', '#3f6212'] });
      ctx.save(); polyPath(ctx, MEXICO, P); ctx.clip();
      const yTop = 1110 - 620 * k; ctx.fillStyle = hq.vgrad(ctx, 0, yTop, 1110, [[0, 'rgba(125,211,252,0.85)'], [1, 'rgba(3,105,161,0.9)']]); ctx.fillRect(0, yTop, W, 700);
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 0; x <= W; x += 16) ctx.lineTo(x, yTop + 6 * Math.sin(x * 0.04 + t * 4)); ctx.stroke();
      ctx.restore(); polyPath(ctx, MEXICO, P); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      // Calendario de años que pasan.
      for (let i = 0; i < 5; i++) { const u = ((yrs + i * 0.2) % 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(880, 520 - u * 120); ctx.rotate(0.2 * u); hq.roundRectPath(ctx, -40, -46, 80, 92, 10); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ef4444'; ctx.fillRect(-40, -46, 80, 24); ctx.restore(); }
      counter(ctx, `${Math.round(yrs)} AÑOS`, 'AGUA PARA TODO MÉXICO', { color: '#7dd3fc' });
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Año 2000: vista de satélite, el gran témpano se despega de la plataforma de Ross.
      mapSea(ctx, W, H, t, { top: '#0c1e3a', bottom: '#020617' });
      const g = ease(local / 2.4) * 130;
      iceBlock(ctx, [[-80, 1000], [W + 80, 980], [W + 80, H + 60], [-80, H + 60]], { light: '#ffffff', mid: '#e2e8f0', dark: '#94a3b8', lines: 10, seed: 51 });
      ctx.save(); ctx.translate(540, 900 - g); ctx.rotate(-0.04 - g * 0.0006);
      iceBlock(ctx, [[-470, -60], [470, -76], [480, 50], [-460, 64]], { light: '#ffffff', mid: '#e0f2fe', dark: '#7dd3fc', lines: 8, seed: 52 });
      ctx.restore();
      ctx.fillStyle = '#082f49'; ctx.beginPath(); ctx.moveTo(60, 970 - g * 0.3); ctx.lineTo(1020, 950 - g * 0.3); ctx.lineTo(1020, 980); ctx.lineTo(60, 1000); ctx.closePath(); ctx.fill();
      kit.text(ctx, 'ANTÁRTIDA', 540, 1420, { size: 56, fill: '#334155', stroke: '#ffffff' });
      counter(ctx, 'AÑO 2000', 'SE LLAMÓ B-15');
    } else {
      // Pruébalo: el cubito en el vaso deja casi todo abajo del agua.
      const k = ease((local - c1) / 0.9);
      skyGrad(ctx, W, 0, 1000, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(720, 470, 240, 280); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(720, 470, 240, 280); ctx.beginPath(); ctx.moveTo(840, 470); ctx.lineTo(840, 750); ctx.moveTo(720, 610); ctx.lineTo(960, 610); ctx.stroke();
      hq.toon(ctx, 230, 1140, 500, { ...HEROC, t, seed: 4, armL: [0.3, 0.3], armR: [1.4, 1.2], eyes: 'happy', mouth: 'smile', look: [1, 0.4] });
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, 1000, W + 120, H - 1000); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); ctx.stroke();
      const x = 640, base = 1010, gw = 300, gh = 420;
      const wy = glassBack(ctx, x, base, gw, gh, 0.72, t);
      const s = 130, cy = wy - s * 0.1 + lerp(-260, 0, k) + 5 * Math.sin(t * 2);
      ctx.save(); ctx.translate(x, cy); ctx.rotate(0.12);
      hq.roundRectPath(ctx, -s / 2, -s * 0.1, s, s, 20); ctx.fillStyle = hq.vgrad(ctx, 0, -s * 0.1, s * 0.9, [[0, '#f8fafc'], [1, '#93c5fd']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
      ctx.save(); hq.roundRectPath(ctx, x - gw / 2 + 8, base - gh, gw - 16, gh - 8, 18); ctx.clip(); ctx.fillStyle = 'rgba(14,116,144,0.45)'; ctx.fillRect(x - gw / 2, wy, gw, base - wy); ctx.restore();
      if (k > 0.99 && local - c1 < 1.3) splash(ctx, x, wy, (local - c1 - 0.9) / 0.4, 160, { n: 16 });
      glassFront(ctx, x, base, gw, gh, wy, t);
      // Línea del agua y etiquetas.
      if (k > 0.9) { ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 190, wy); ctx.lineTo(x + 190, wy); ctx.stroke(); ctx.restore(); kit.text(ctx, 'ARRIBA: POQUITO', x, wy - 120, { size: 40, fill: '#ffffff' }); kit.text(ctx, 'ABAJO: CASI TODO', x, wy + 150, { size: 40, fill: '#fde047' }); }
      hq.tag(ctx, 540, 405, 'PRUÉBALO EN CASA', { size: 46, fill: '#fde68a' });
    }
  },
};
