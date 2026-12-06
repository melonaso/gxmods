// Short 80 (prueba de calidad): ¿y si se derritiera toda la Antártida?
// Datos: la capa de hielo de la Antártida equivale a ~58 m de nivel del mar (NASA/JPL; Morlighem et al.). Un piso mide
// ~3 m: 58 ÷ 3 ≈ 19 → «casi un edificio de veinte pisos». Mérida, Cancún y Veracruz están a ~10 m o menos; la planicie
// de Tabasco casi toda bajo 50 m. Prueba: el hielo que flota ya desplaza su peso en agua (Arquímedes): al derretirse no
// sube el nivel; el de la Antártida está sobre roca. NASA (GRACE): pierde ~135–150 mil millones de toneladas al año
// → 135,000,000,000 ÷ 31,536,000 s ≈ 4,300 toneladas por segundo.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, palm, HERO } from '../../engine2d/props.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { water, floater, ring, counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, iceBlock, snowfall, reflection, penguin, splash, lightWash } from '../../engine2d/fx.js';

export function setup() { buildMap(); }

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save();
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.34 });
  return {};
}

const HEROC = { ...HERO, shirt: '#16a34a' };

// ---------- Escena 1: el frente de hielo se desploma ----------

function iceShelf(ctx, x0, top, base, t) {
  iceBlock(ctx, [[x0, top + 30], [x0 + 90, top], [1200, top - 20], [1200, base], [x0 - 20, base]], { light: '#ffffff', mid: '#a5f3fc', dark: '#0e7490', lines: 9, seed: 4 });
  ctx.fillStyle = hq.vgrad(ctx, 0, top, base, [[0, 'rgba(8,47,73,0)'], [1, 'rgba(8,47,73,0.35)']]); ctx.beginPath(); ctx.moveTo(x0, top + 30); ctx.lineTo(1200, top); ctx.lineTo(1200, base); ctx.lineTo(x0 - 20, base); ctx.closePath(); ctx.fill();
  // Nieve encima del frente.
  ctx.beginPath(); ctx.moveTo(x0 - 10, top + 32); ctx.quadraticCurveTo(x0 + 60, top - 14, x0 + 160, top - 4); ctx.lineTo(1200, top - 26); ctx.lineTo(1200, top + 8); ctx.lineTo(x0 + 10, top + 46); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}

function floe(ctx, x0, x1, y, t) {
  const b = 4 * Math.sin(t * 1.6);
  iceBlock(ctx, [[x0, y + b], [x1, y - 6 + b], [x1 - 30, y + 60 + b], [x0 + 20, y + 70 + b]], { light: '#ffffff', mid: '#e0f2fe', dark: '#93c5fd', lines: 4, seed: 9 });
  return b;
}

// ---------- Escena 2: ciudad de playa que se inunda ----------

function hotel(ctx, x, base, w, floors, fh, color, win) {
  const h = floors * fh;
  hq.roundRectPath(ctx, x, base - h, w, h, 10); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, hq.shade(color, 0.15)], [1, hq.shade(color, -0.12)]]); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x + w * 0.7, base - h, w * 0.3, h);
  for (let f = 0; f < floors; f++) {
    const y = base - (f + 1) * fh;
    ctx.fillStyle = win; ctx.fillRect(x + 10, y + fh * 0.28, w - 20, fh * 0.44);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 10, y + fh * 0.28, (w - 20) * 0.35, fh * 0.12);
    ctx.fillStyle = 'rgba(15,23,42,0.35)'; ctx.fillRect(x + 6, y + fh * 0.74, w - 12, 4);
  }
}

// ---------- Escena 3: mapa con relieve que se inunda ----------

const MAP = { x0: 0, y0: 470, w: 1080, h: 660, gw: 216, gh: 132 };
const COAST = [[-10, 470], [140, 470], [170, 560], [190, 650], [230, 720], [300, 790], [380, 830], [460, 850], [540, 850], [600, 820], [640, 760], [680, 690], [700, 620], [720, 590], [800, 585], [900, 580], [970, 575], [985, 620], [960, 700], [950, 800], [930, 900], [900, 1000], [880, 1140], [-10, 1140]];
const CITIES = [['MÉRIDA', 722, 640, 10], ['CANCÚN', 960, 600, 5], ['VERACRUZ', 236, 716, 10], ['VILLAHERMOSA', 470, 884, 10]];
let ELEV = null, SHADE = null, mapCanvas = null;

function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }

function buildMap() {
  const { gw, gh, x0, y0, w, h } = MAP, land = new Uint8Array(gw * gh), dist = new Float32Array(gw * gh).fill(1e9), q = [];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = x0 + ((i + 0.5) / gw) * w, y = y0 + ((j + 0.5) / gh) * h, k = j * gw + i;
    land[k] = inPoly(x, y, COAST) ? 1 : 0;
    if (!land[k]) { dist[k] = 0; q.push(k); }
  }
  for (let qi = 0; qi < q.length; qi++) { const k = q[qi], i = k % gw, j = (k / gw) | 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= gw || b >= gh) continue; const n = b * gw + a; if (dist[n] > dist[k] + 1) { dist[n] = dist[k] + 1; q.push(n); } } }
  ELEV = new Float32Array(gw * gh); SHADE = new Float32Array(gw * gh);
  const R = kit.rng(12);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, x = x0 + ((i + 0.5) / gw) * w, y = y0 + ((j + 0.5) / gh) * h;
    if (!land[k]) { ELEV[k] = -50 - dist[k] * 0; continue; }
    let reg;
    if (x < 330) reg = 12 + (330 - x) * 2.2 + Math.max(0, y - 900) * 0.6;
    else if (x < 560) reg = 10 + Math.max(0, y - 860) * 0.9;
    else reg = 14 + Math.max(0, y - 600) * 0.36;
    const noise = 4 * Math.sin(x * 0.05) * Math.sin(y * 0.07) + (R() - 0.5) * 3;
    ELEV[k] = Math.max(1, Math.min(reg, 2 + dist[k] * 3.2) + noise);
  }
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i, e = ELEV[k], ex = ELEV[Math.min(gw - 1, i + 1) + j * gw] - ELEV[Math.max(0, i - 1) + j * gw], ey = ELEV[i + Math.min(gh - 1, j + 1) * gw] - ELEV[i + Math.max(0, j - 1) * gw]; SHADE[k] = clamp(0.5 - (ex + ey) * 0.03, 0, 1); }
  mapCanvas = document.createElement('canvas'); mapCanvas.width = gw; mapCanvas.height = gh;
}

function drawMap(ctx, level, t) {
  const { gw, gh, x0, y0, w, h } = MAP, g = mapCanvas.getContext('2d'), img = g.createImageData(gw, gh), d = img.data;
  for (let k = 0; k < gw * gh; k++) {
    const e = ELEV[k], i = k * 4;
    if (e < level) {
      const depth = clamp((level - e) / 80), sea = e < 0;
      const c = sea ? [14 + 10 * depth, 116 - 40 * depth, 190 - 40 * depth] : [56 - 30 * depth, 170 - 50 * depth, 230 - 40 * depth];
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    } else {
      const u = clamp(e / 300), s = 0.75 + 0.5 * (SHADE[k] - 0.5);
      const c = [lerp(110, 170, u) * s, lerp(170, 140, u) * s, lerp(80, 90, u) * s];
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(mapCanvas, x0, y0, w, h); ctx.restore();
  // Costa de hoy, punteada.
  ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); COAST.slice(1, -1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
}

// ---------- Escena 4: los dos vasos ----------

function glass(ctx, x, base, w, h, level, t) {
  // Agua.
  const wy = base - h * level;
  ctx.save(); hq.roundRectPath(ctx, x - w / 2 + 8, base - h, w - 16, h - 8, 18); ctx.clip();
  ctx.fillStyle = hq.vgrad(ctx, 0, wy, base, [[0, 'rgba(125,211,252,0.75)'], [1, 'rgba(14,116,144,0.85)']]); ctx.fillRect(x - w / 2, wy, w, base - wy);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - w / 2, wy); for (let xx = x - w / 2; xx <= x + w / 2; xx += 10) ctx.lineTo(xx, wy + 2 * Math.sin(xx * 0.1 + t * 4)); ctx.stroke();
  ctx.restore();
}
function glassFront(ctx, x, base, w, h) {
  hq.roundRectPath(ctx, x - w / 2, base - h, w, h, 22); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; hq.roundRectPath(ctx, x - w / 2 + 18, base - h + 20, 16, h - 60, 8); ctx.fill();
}
function cube(ctx, x, y, s, rot) {
  if (s <= 2) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  hq.roundRectPath(ctx, -s / 2, -s / 2, s, s, s * 0.18); ctx.fillStyle = hq.vgrad(ctx, 0, -s / 2, s / 2, [[0, '#f8fafc'], [1, '#93c5fd']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-s * 0.32, -s * 0.32, s * 0.25, s * 0.12);
  ctx.restore();
}
function check(ctx, x, y, ok) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, 42, 0, TAU); ctx.fillStyle = ok ? '#22c55e' : '#ef4444'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
  if (ok) { ctx.moveTo(-18, 2); ctx.lineTo(-4, 16); ctx.lineTo(20, -14); } else { ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); }
  ctx.stroke(); ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el frente de hielo ya se está agrietando; a los ~0.7 s se desprende un bloque gigante y cae al mar.
    const c1 = cue(1), wy = 980, crack = ease((local + 0.6) / 1.0), tip = clamp((local - 0.6) / 0.7), hit = local - 1.3;
    const cam = 1.04 + 0.05 * clamp(local / 4), sh = hit > 0 && hit < 0.5 ? 12 * (1 - hit / 0.5) : 0;
    ctx.save(); ctx.translate(540, 900); ctx.scale(cam, cam); ctx.translate(-540, -900); if (sh) kit.shake(ctx, sh, t);
    skyGrad(ctx, W, 0, wy, [[0, '#1e3a8a'], [0.45, '#3b82f6'], [0.85, '#bfdbfe'], [1, '#e0f2fe']]);
    hq.glow(ctx, 180, 560, 380, 'rgba(255,240,200,A)', 0.75);
    cloudBands(ctx, W, t, 470, { a: 0.55, seed: 5 });
    ridge(ctx, W, H, wy, 300, { seed: 6, ox: t * 3, top: '#bfdbfe', bottom: '#60a5fa', snow: 'rgba(255,255,255,0.7)', lw: 2 });
    ridge(ctx, W, H, wy, 200, { seed: 3, ox: t * 7, top: '#e0f2fe', bottom: '#7dd3fc', snow: 'rgba(255,255,255,0.9)', lw: 3 });
    // Frente de hielo y el bloque que cae (girando sobre su base).
    const drawCliff = (c) => {
      iceShelf(c, 760, 560, wy + 560, t);
      if (hit < 0.2) {
        c.save(); c.translate(560, wy + 40); c.rotate(-tip * tip * 1.3); c.translate(-560, -(wy + 40));
        iceBlock(c, [[560, 600], [640, 575], [770, 560], [790, wy + 40], [560, wy + 40]], { light: '#ffffff', mid: '#a5f3fc', dark: '#0e7490', lines: 7, seed: 8 });
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(556, 604); c.quadraticCurveTo(650, 560, 774, 556); c.lineTo(776, 576); c.quadraticCurveTo(650, 586, 560, 622); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
        c.restore();
      }
    };
    reflection(ctx, W, H, wy, drawCliff, { a: 0.25, t });
    drawCliff(ctx);
    // Grieta que baja por el frente.
    if (tip < 0.05) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(770, 560); let y = 560, x = 770; while (y < 560 + (wy + 40 - 560) * crack) { y += 30; x += Math.sin(y * 0.09) * 14; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore(); }
    // Bajo el agua: la mayor parte del témpano y un pingüino que nada.
    iceBlock(ctx, [[-60, wy + 20], [600, wy + 10], [640, wy + 160], [480, wy + 420], [180, wy + 470], [-60, wy + 380]], { light: '#e0f2fe', mid: '#7dd3fc', dark: '#0369a1', lines: 5, seed: 13 });
    { const px = ((t * 120) % 1400) - 200, py = wy + 520 + 30 * Math.sin(t * 2); ctx.save(); ctx.translate(px, py); ctx.rotate(-Math.PI / 2 + 0.1 * Math.sin(t * 6)); penguin(ctx, 0, 0, 0.6, t, { waddle: 0, flap: 1, seed: 7 }); ctx.restore(); ctx.fillStyle = 'rgba(224,242,254,0.8)'; for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1; ctx.beginPath(); ctx.arc(px - 60 - i * 8, py - u * 120, 4 + i, 0, TAU); ctx.fill(); } }
    water(ctx, W, H, wy, t, { dark: 0.15 });
    // Golpe: columna de agua, ola y trozos de hielo flotando.
    if (hit > 0) {
      // Domo de espuma, columna de agua, anillo de ola y neblina.
      const fk = clamp(hit / 1.1), dome = Math.sin(Math.min(1, hit / 0.9) * Math.PI);
      ctx.save(); ctx.globalAlpha = 0.9 * dome; ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 12; i++) { const a = Math.PI + (i / 11) * Math.PI, r = 260 * dome; ctx.beginPath(); ctx.arc(470 + Math.cos(a) * r * 1.2, wy + Math.sin(a) * r * 0.9, 50 + 30 * Math.sin(i * 1.7), 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(470, wy, 300 * dome, 230 * dome, 0, Math.PI, TAU); ctx.fill(); ctx.restore();
      splash(ctx, 470, wy, fk, 700, { n: 46 });
      ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - fk)})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(470, wy + 10, 80 + 700 * fk, 18 + 50 * fk, 0, 0, TAU); ctx.stroke(); ctx.restore();
      hq.glow(ctx, 470, wy - 120, 420 * dome + 1, 'rgba(255,255,255,A)', 0.5 * dome);
      for (let i = 0; i < 6; i++) { const R = kit.rng(i + 2), x = 420 + i * 70 + hit * 60 * (R() - 0.3), y = wy + 6 + 4 * Math.sin(t * 2 + i); iceBlock(ctx, [[x - 30, y - 18], [x + 26, y - 24], [x + 34, y + 6], [x - 26, y + 10]], { lines: 2, seed: i, outline: true }); }
    }
    // Primer plano: témpano con pingüinos y el protagonista.
    const b = floe(ctx, -40, 560, 1080, t);
    const scared = hit > 0 ? 1 : 0;
    penguin(ctx, 90, 1086 + b, 0.95, t, { seed: 1, flap: scared, waddle: 0.6 + scared });
    penguin(ctx, 430, 1084 + b, 0.85, t, { seed: 3, flap: scared, dir: -1, waddle: 0.6 + scared, look: 1 });
    hq.toon(ctx, 270, 1090 + b, 330, { ...HEROC, t, seed: 1, armL: [0.4, 0.3], armR: [2.5, 0.5], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -0.4] });
    snowfall(ctx, W, H, t, { n: 70, wind: 40 });
    ctx.restore();
    if (hit > 0 && hit < 0.25) kit.flash(ctx, W, H, 0.35 * (1 - hit / 0.25));
    if (local > c1 + 0.2) hq.bubble(ctx, 470, 620, 360, 96, 320, 760, '¿Y MI CASA?', { size: 46 });
  },

  mar(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Playa con hoteles: el agua sube 58 m (1 m = 11 px) y la cámara sube con ella.
    const c1 = cue(1), k = ease(local / 2.2), rise = 58 * k, px = 11, ground = 1400, lv = ground - rise * px, cam = (ground - 1000) * k * 0.85;
    ctx.save(); ctx.translate(0, cam);
    skyGrad(ctx, W, -cam - 60, ground, [[0, '#38bdf8'], [0.7, '#bae6fd'], [1, '#fef3c7']]);
    hq.glow(ctx, 860, 420 - cam, 300, 'rgba(255,237,160,A)', 0.6);
    cloudBands(ctx, W, t, 360 - cam, { a: 0.6, seed: 8 });
    const drawCity = (c) => {
      hotel(c, 40, ground, 160, 12, 34, '#fde68a', '#7dd3fc');
      hotel(c, 230, ground, 190, 20, 33, '#fca5a5', '#bae6fd');
      hotel(c, 450, ground, 170, 15, 34, '#e9d5ff', '#7dd3fc');
      hotel(c, 650, ground, 150, 9, 34, '#a7f3d0', '#bae6fd');
      hotel(c, 830, ground, 180, 17, 33, '#fed7aa', '#7dd3fc');
      for (const xx of [210, 420, 630, 810]) palm(c, xx, ground + 4, 1.0, {});
    };
    drawCity(ctx);
    ctx.fillStyle = hq.vgrad(ctx, 0, ground, ground + 600, [[0, '#fde68a'], [1, '#d97706']]); ctx.fillRect(-60, ground, W + 120, 900);
    reflection(ctx, W, H + cam + 400, lv, drawCity, { a: 0.22, t });
    floater(ctx, 690, lv, t, { wow: true, seed: 2, wave: true });
    water(ctx, W, ground + 1200, lv, t, { dark: 0.1 });
    ring(ctx, 690, lv, t, 2);
    for (let i = 0; i < 4; i++) { const x = 120 + i * 260 + 20 * Math.sin(t + i), y = lv + 4 * Math.sin(t * 2 + i); ctx.save(); ctx.translate(x, y); ctx.rotate(0.3 * Math.sin(t + i)); ctx.beginPath(); ctx.arc(0, -10, 22, Math.PI, TAU); ctx.fillStyle = ['#ef4444', '#3b82f6', '#facc15', '#22c55e'][i]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
    // Marca del piso 20 en el hotel alto.
    if (local > c1) { const fy = ground - 20 * 33; ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(200, fy); ctx.lineTo(450, fy); ctx.stroke(); ctx.restore(); kit.text(ctx, 'PISO 20', 330, fy - 34, { size: 44, fill: '#fde047' }); }
    ctx.restore();
    counter(ctx, `+${Math.round(rise)} m`, 'TODO EL HIELO DE LA ANTÁRTIDA');
  },

  mexico(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    // Mapa con relieve del sureste de México: el mar entra poco a poco hasta +58 m; las ciudades se hunden.
    const level = 58 * ease(local / Math.max(2.2, s.dur * 0.7)), z = 1 + 0.06 * (local / s.dur);
    skyGrad(ctx, W, 0, H, [[0, '#0b1220'], [1, '#0f172a']]);
    ctx.save(); ctx.translate(600, 760); ctx.scale(z, z); ctx.translate(-600, -760);
    drawMap(ctx, level, t);
    for (const [name, x, y, e] of CITIES) {
      const under = level > e, k = clamp((level - e) / 6);
      ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fillStyle = under ? '#38bdf8' : '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      if (under) { ctx.save(); ctx.globalAlpha = 1 - k * 0.6; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.arc(x, y, 18 + ((t * 30 + r * 14) % 40), 0, TAU); ctx.stroke(); } ctx.restore(); }
      kit.text(ctx, name, x + (x > 900 ? -30 : 0), y - 36, { size: 32, fill: under ? '#bae6fd' : '#ffffff' });
    }
    ctx.restore();
    kit.text(ctx, 'GOLFO DE MÉXICO', 470, 560, { size: 40, fill: '#e0f2fe' });
    kit.text(ctx, 'YUCATÁN', 800, 760, { size: 48, fill: '#fef3c7' });
    kit.text(ctx, 'TABASCO', 470, 980, { size: 44, fill: '#fef3c7' });
    counter(ctx, `+${Math.round(level)} m`, 'SURESTE DE MÉXICO');
  },

  prueba(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Dos vasos llenos hasta el borde: el hielo que flota se derrite y no tira nada; el que está sobre una piedra, sí.
    const c1 = cue(1), m1 = ease(local / Math.max(1.6, c1)), m2 = ease((local - c1) / 1.8);
    skyGrad(ctx, W, 0, 1000, [[0, '#fef3c7'], [1, '#fde68a']]);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(700, 470, 260, 300); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(700, 470, 260, 300); ctx.beginPath(); ctx.moveTo(830, 470); ctx.lineTo(830, 770); ctx.moveTo(700, 620); ctx.lineTo(960, 620); ctx.stroke();
    hq.toon(ctx, 540, 1140, 520, { ...HEROC, t, seed: 4, armL: [0.9, 1.4], armR: [0.9, 1.4], eyes: 'wide', mouth: local > c1 ? 'o' : 'smile', look: [local > c1 ? 1 : -1, 0.6] });
    // Mesa.
    ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, 1000, W + 120, H - 1000); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1000); ctx.lineTo(W + 60, 1000); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 1040 + i * 70); ctx.quadraticCurveTo(540, 1030 + i * 70, W, 1050 + i * 70); ctx.stroke(); }
    const gw = 220, gh = 300, base = 1010;
    // Vaso 1: hielo flotando.
    glass(ctx, 280, base, gw, gh, 0.97, t);
    cube(ctx, 280 + 6 * Math.sin(t * 2), base - gh * 0.97 + 10, lerp(90, 6, m1), 0.2 + 0.1 * Math.sin(t));
    glassFront(ctx, 280, base, gw, gh);
    // Vaso 2: piedra con hielo encima; al derretirse gotea y el agua se sale por el borde.
    const lvl2 = 0.97 + 0.03 * m2;
    glass(ctx, 800, base, gw, gh, Math.min(1, lvl2), t);
    ctx.beginPath(); ctx.moveTo(740, base - 8); ctx.lineTo(760, base - gh * 1.04); ctx.lineTo(850, base - gh * 1.06); ctx.lineTo(862, base - 8); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, base - gh, base, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    cube(ctx, 805, base - gh * 1.06 - 42 * (1 - m2 * 0.9), lerp(86, 8, m2), 0.05);
    if (m2 > 0.05 && m2 < 0.99) { ctx.fillStyle = '#7dd3fc'; for (let i = 0; i < 3; i++) { const u = (t * 1.8 + i / 3) % 1; ctx.beginPath(); ctx.arc(855, base - gh * 1.04 + u * 60, 7, 0, TAU); ctx.fill(); } }
    if (m2 > 0.4) { const f = ease((m2 - 0.4) / 0.6); ctx.save(); ctx.fillStyle = 'rgba(56,189,248,0.85)'; ctx.beginPath(); ctx.moveTo(910, base - gh); ctx.quadraticCurveTo(930, base - gh * 0.5, 925, base - gh + gh * f); ctx.lineTo(912, base - gh + gh * f); ctx.quadraticCurveTo(918, base - gh * 0.5, 902, base - gh); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.ellipse(950, base + 6, 70 * f, 14 * f, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    glassFront(ctx, 800, base, gw, gh);
    kit.text(ctx, 'FLOTA', 280, 640, { size: 50, fill: '#0369a1', stroke: '#ffffff' });
    kit.text(ctx, 'SOBRE TIERRA', 800, 600, { size: 46, fill: '#7c2d12', stroke: '#ffffff' });
    if (m1 > 0.9) check(ctx, 280, 560, true);
    if (m2 > 0.7) check(ctx, 800, 520, false);
    hq.tag(ctx, 540, 410, local < c1 ? 'PRUÉBALO EN CASA' : 'EL DE TIERRA SÍ SUBE EL MAR', { size: 46, fill: '#fde68a' });
  },

  final(ctx, o) {
    const { W, H, local, t } = o;
    // La Antártida vista desde el espacio, soltando icebergs; contador del hielo perdido desde que empezó el video.
    skyGrad(ctx, W, 0, H, [[0, '#020617'], [1, '#1e1b4b']]);
    const R0 = kit.rng(77); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 110; i++) { const x = R0() * W, y = R0() * H, r = 1 + R0() * 2.4; ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 1.4 + i); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    const lon0 = 30 + t * 6, lat0 = -62, R = 330, cx = 540, cy = 790;
    drawGlobe(ctx, cx, cy, R, { lon0, lat0, northCap: false, extra: (c, RR) => {
      for (let i = 0; i < 14; i++) { const rr = kit.rng(i + 40), lon = rr() * 360, d = ((t * 0.08 + rr()) % 1), [x, y, v] = project(lon, -66 + d * 10, lon0, lat0, RR); if (!v) continue; c.save(); c.globalAlpha = 1 - d; c.translate(x, y); c.rotate(rr() * 3); c.fillStyle = '#f8fafc'; c.fillRect(-8, -5, 16, 10); c.restore(); }
    } });
    lightWash(ctx, W, H, { x: 200, y: 500, r: 700, a: 0.18 });
    const tons = Math.round(4300 * o.t);
    hq.tag(ctx, 540, 405, 'HIELO PERDIDO DESDE QUE EMPEZÓ ESTE VIDEO', { size: 32, fill: '#bae6fd' });
    counter(ctx, `${kit.nf(Math.max(0, tons))} t`, 'LA ANTÁRTIDA SE DERRITE', { color: '#e0f2fe' });
  },
};
