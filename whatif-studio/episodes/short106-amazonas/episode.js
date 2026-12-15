// Short 106: ¿y si se secara el río Amazonas? Pregunta en la voz desde el segundo 0.
// Datos: el Amazonas lleva ≈ 200,000 m³/s, ≈ 1/5 del agua de río que llega al mar. Sequía de 2023: lagos como el de
// Tefé llegaron a ≈ 39–40 °C y murieron más de 150 delfines rosados; en Manaus el río bajó a su mínimo en 120 años y en
// Ponta das Lajes aparecieron rostros tallados en la roca de hace hasta ≈ 2,000 años. La selva recicla la lluvia y la manda
// al sur («ríos voladores»).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter } from '../../engine2d/sea.js';
import { skyGrad } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { riverboat } from '../../engine2d/boats.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const LEAF = ['#166534', '#15803d', '#14532d', '#16a34a'];
// Pared de selva: copas redondas en capas.
function jungle(ctx, x0, x1, yTop, yBot, seed, t) {
  const R = kit.rng(seed);
  for (let layer = 0; layer < 4; layer++) {
    const y = lerp(yTop, yBot, layer / 3);
    for (let x = x0; x < x1; x += 70 + R() * 50) {
      const r = (50 + R() * 40) * lerp(0.6, 1.4, layer / 3), xx = x + 6 * Math.sin(t * 0.8 + x * 0.01 + layer);
      ctx.fillStyle = '#3f2a1d'; ctx.fillRect(xx - r * 0.08, y, r * 0.16, r * 1.4);
      ctx.beginPath(); ctx.arc(xx, y, r, 0, TAU); ctx.fillStyle = LEAF[(layer + Math.floor(R() * 4)) % 4]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,15,26,0.6)'; ctx.stroke();
    }
  }
}

// Cauce seco en perspectiva: angosto en el horizonte, ancho abajo.
const HZ = 760;
const bedW = (y) => lerp(60, 720, clamp((y - HZ) / (1920 - HZ)));
function dryBed(ctx, W, H, t, { water = 0 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, HZ, H, [[0, '#d6b27a'], [1, '#b08350']]);
  ctx.beginPath(); ctx.moveTo(540 - bedW(HZ), HZ); ctx.lineTo(540 + bedW(HZ), HZ); for (let y = HZ; y <= H + 60; y += 40) ctx.lineTo(540 + bedW(y) + 30 * Math.sin(y * 0.01), y); for (let y = H + 60; y >= HZ; y -= 40) ctx.lineTo(540 - bedW(y) + 30 * Math.sin(y * 0.01 + 1), y); ctx.closePath(); ctx.fill();
  // Grietas y charcos.
  ctx.strokeStyle = 'rgba(120,53,15,0.45)'; ctx.lineWidth = 4; const R = kit.rng(21);
  for (let i = 0; i < 26; i++) { const y = HZ + 60 + R() * (H - HZ), x = 540 + (R() - 0.5) * 1.6 * bedW(y); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 * (R() - 0.5), y + 30); ctx.lineTo(x + 70 * (R() - 0.5), y + 50); ctx.stroke(); }
  ctx.fillStyle = 'rgba(56,189,248,0.55)'; ctx.beginPath(); ctx.ellipse(540, HZ + 90, 40, 6, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(700, 1420, 120, 18, 0, 0, TAU); ctx.fill();
  if (water > 0) { ctx.fillStyle = `rgba(120,85,50,${0.9 * water})`; ctx.fillRect(-60, HZ, W + 120, H); }
}

function scene0(ctx, o, t) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, HZ + 40, [[0, '#7dd3fc'], [1, '#fef3c7']]);
  hq.glow(ctx, 860, 540, 300, 'rgba(253,224,71,A)', 0.6); kit.sun(ctx, 860, 540, 70, { t });
  jungle(ctx, -80, W + 80, HZ - 50, HZ - 20, 3, t);
  dryBed(ctx, W, H, t);
  // Orillas: selva a los lados, siguiendo la curva del cauce.
  ctx.save(); ctx.beginPath(); ctx.moveTo(-60, HZ - 10); for (let y = HZ - 10; y <= H + 60; y += 40) ctx.lineTo(540 - bedW(y) + 30 * Math.sin(y * 0.01 + 1) - 20, y); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#14532d'; ctx.fillRect(-60, HZ - 20, W + 120, H); jungle(ctx, -100, 480, HZ + 40, H, 7, t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(W + 60, HZ - 10); for (let y = HZ - 10; y <= H + 60; y += 40) ctx.lineTo(540 + bedW(y) + 30 * Math.sin(y * 0.01) + 20, y); ctx.lineTo(W + 60, H + 60); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#14532d'; ctx.fillRect(-60, HZ - 20, W + 120, H); jungle(ctx, 600, W + 100, HZ + 40, H, 9, t); ctx.restore();
}

// Gancho: barcos de río atorados en la arena, en plena selva.
function hookView(ctx, o, u) {
  const c1 = o.s.cueTimes[1][0];
  scene0(ctx, o, u);
  riverboat(ctx, 620, 1060, 220, { tilt: 0.12, color: '#16a34a' });
  riverboat(ctx, 440, 1640, 560, { tilt: -0.13, color: '#2563eb' });
  ctx.fillStyle = 'rgba(120,53,15,0.35)'; ctx.beginPath(); ctx.ellipse(440, 1650, 300, 30, 0, 0, TAU); ctx.fill();
  hq.toon(ctx, 760, 1760, 300, { ...HERO, t: u, seed: 4, armL: [2.6, 0.4], armR: [0.6, 0.9], eyes: 'wide', mouth: 'o', look: [-0.8, -0.3], brows: 1 });
  // Guacamayas que cruzan.
  for (const [x0, y, c] of [[100, 560, '#ef4444'], [-120, 620, '#2563eb']]) { const x = ((x0 + u * 160) % 1400 + 1400) % 1400 - 100, f = Math.sin(u * 9 + x0) * 14; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 30, 12, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x - 20, y - 30 - f); ctx.lineTo(x + 15, y - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (u > c1) hq.tag(ctx, 440, 1390, 'ATORADO', { size: 36, fill: '#fde047' });
}

const AMAZON = [[-73.5, -4.5], [-70.5, -3.6], [-67, -3.2], [-63.5, -3.5], [-60, -3.1], [-57, -2.6], [-54.5, -2.2], [-51.8, -1.4], [-50, -0.3]];
function dolphin(ctx, x, y, s, t, a = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineWidth = 6 / s; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-40, -60, 60, -30); ctx.quadraticCurveTo(110, -20, 170, -12); ctx.lineTo(170, -2); ctx.quadraticCurveTo(100, 10, 60, 24); ctx.quadraticCurveTo(-40, 40, -120, 0); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -60, 40, [[0, '#f9a8d4'], [1, '#f472b6']]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -44); ctx.lineTo(-40, -74); ctx.lineTo(10, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-170, -30 + 10 * Math.sin(t * 6)); ctx.lineTo(-160, 20 + 10 * Math.sin(t * 6)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(70, -16, 6, 0, TAU); ctx.fill();
  ctx.restore();
}

function stiltHouse(ctx, x, y, w, roof) {
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 12; for (const f of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(x + f * w, y); ctx.lineTo(x + f * w, y + 180); ctx.stroke(); }
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#d97706'; ctx.fillRect(x - w / 2, y - w * 0.55, w, w * 0.55); ctx.strokeRect(x - w / 2, y - w * 0.55, w, w * 0.55);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(x - w * 0.12, y - w * 0.4, w * 0.24, w * 0.4);
  ctx.beginPath(); ctx.moveTo(x - w * 0.62, y - w * 0.5); ctx.lineTo(x, y - w * 0.95); ctx.lineTo(x + w * 0.62, y - w * 0.5); ctx.closePath(); ctx.fillStyle = roof; ctx.fill(); ctx.stroke();
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  grande(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
    if (local < c1) {
      // El río más caudaloso, sobre el globo: brilla y se va apagando hasta quedar en arena.
      const R = 560, lon0 = -60, lat0 = -8, cx = 540, cy = 980, fade = clamp((local - 0.9) / 1.2);
      drawGlobe(ctx, cx, cy, R, { lon0, lat0 });
      const pts = AMAZON.map(([lo, la]) => project(lo, la, lon0, lat0, R));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [lw, col] of [[34, INK], [24, fade > 0.5 ? '#d6b27a' : '#38bdf8']]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y))); ctx.stroke(); }
      if (fade < 0.5) hq.glow(ctx, cx + pts[4][0], cy + pts[4][1], 260, 'rgba(56,189,248,A)', 0.5 * (1 - fade * 2));
      counter(ctx, 'EL MÁS GRANDE', 'EL RÍO CON MÁS AGUA DEL MUNDO', { color: '#38bdf8' });
    } else {
      // De cada 5 gotas de río que llegan al mar, 1 sale del Amazonas.
      const k = ease(clamp((local - c1) / 0.6));
      ctx.fillStyle = hq.vgrad(ctx, 0, 1500, H, [[0, '#1d4ed8'], [1, '#0b1640']]); ctx.fillRect(-60, 1600, W + 120, H);
      for (let i = 0; i < 5; i++) {
        const x = 150 + i * 195, amz = i === 2, y = lerp(520, 640, k) + (amz ? 0 : 0) + 10 * Math.sin(t * 3 + i), r = amz ? 95 : 70;
        ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -r * 1.6); ctx.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.4, 0, r); ctx.bezierCurveTo(-r, r * 0.4, -r * 0.9, -r * 0.4, 0, -r * 1.6); ctx.closePath();
        ctx.fillStyle = amz ? '#38bdf8' : '#64748b'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = amz ? '#fde047' : INK; ctx.stroke(); ctx.restore();
        if (amz) hq.tag(ctx, x, y + 170, 'AMAZONAS', { size: 34, fill: '#fde047' });
      }
      hq.tag(ctx, 540, 1480, 'AL MAR', { size: 36 });
      counter(ctx, '1 DE CADA 5', 'GOTAS DE RÍO QUE LLEGAN AL MAR', { color: '#fde047' });
    }
  },

  delfines(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Lago que se encoge, con delfines rosados y el termómetro subiendo.
      skyGrad(ctx, W, -80, 900, [[0, '#fb923c'], [1, '#fef3c7']]);
      hq.glow(ctx, 860, 600, 300, 'rgba(253,224,71,A)', 0.8); kit.sun(ctx, 860, 600, 80, { t });
      ctx.fillStyle = hq.vgrad(ctx, 0, 880, H, [[0, '#c08a55'], [1, '#8a5a2b']]); ctx.fillRect(-60, 880, W + 120, H);
      jungle(ctx, -80, W + 80, 860, 900, 11, t);
      const k = clamp(local / c1), rx = lerp(520, 330, k), ry = lerp(330, 210, k);
      ctx.beginPath(); ctx.ellipse(540, 1520, rx + 40, ry + 30, 0, 0, TAU); ctx.fillStyle = '#7c5a3a'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(540, 1520, rx, ry, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, 1520 - ry, 1520 + ry, [[0, '#a16207'], [1, '#713f12']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.ellipse(540, 1520, rx, ry, 0, 0, TAU); ctx.clip();
      dolphin(ctx, 450 + 40 * Math.sin(t), 1500, 0.9, t, -0.1); dolphin(ctx, 640 - 40 * Math.sin(t * 0.8), 1600, 0.7, t + 1, 0.1);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 8; i++) { const p = (t * 0.7 + i / 8) % 1; ctx.beginPath(); ctx.arc(380 + i * 45, 1650 - p * 250, 8, 0, TAU); ctx.fill(); }
      ctx.restore();
      for (let i = 0; i < 5; i++) { const p = (t * 0.5 + i / 5) % 1; ctx.save(); ctx.globalAlpha = 0.6 * (1 - p); cloud(ctx, 360 + i * 90, 1360 - p * 200, 0.22 + p * 0.2, '#f8fafc', 1); ctx.restore(); }
      const temp = Math.round(lerp(28, 39, k));
      counter(ctx, `${temp} °C`, 'LAGOS DE LA SELVA', { color: temp > 35 ? '#ef4444' : '#fb923c' });
    } else {
      // Como agua de tina.
      skyGrad(ctx, W, -80, H, [[0, '#e2e8f0'], [1, '#94a3b8']]);
      ctx.fillStyle = '#cbd5e1'; for (let y = 0; y < 1100; y += 110) for (let x = (y / 110) % 2 * 55; x < W; x += 110) ctx.fillRect(x, y, 104, 104);
      ctx.save(); ctx.translate(540, 1600); ctx.lineWidth = 8; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-430, -200); ctx.lineTo(430, -200); ctx.quadraticCurveTo(430, 160, 300, 160); ctx.lineTo(-300, 160); ctx.quadraticCurveTo(-430, 160, -430, -200); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-400, -170); ctx.lineTo(400, -170); ctx.quadraticCurveTo(400, 130, 290, 130); ctx.lineTo(-290, 130); ctx.quadraticCurveTo(-400, 130, -400, -170); ctx.closePath(); ctx.fillStyle = '#7dd3fc'; ctx.fill();
      ctx.restore();
      dolphin(ctx, 540, 1430 + 6 * Math.sin(t * 2), 1.1, t, -0.05);
      for (let i = 0; i < 6; i++) { const p = (t * 0.45 + i / 6) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - p); cloud(ctx, 260 + i * 110, 1380 - p * 300, 0.5 + p * 0.5, '#ffffff', 1); ctx.restore(); }
      counter(ctx, 'AGUA DE TINA', 'CASI 40 °C', { color: '#f472b6' });
    }
  },

  pueblos(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, 900, [[0, '#38bdf8'], [1, '#e0f2fe']]);
    jungle(ctx, -80, W + 80, 760, 980, 13, t);
    ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#d6b27a'], [1, '#a47148']]); ctx.fillRect(-60, 1000, W + 120, H);
    ctx.fillStyle = '#4d7c0f'; ctx.fillRect(-60, 980, W + 120, 60);
    stiltHouse(ctx, 220, 1000, 220, '#a3a3a3'); stiltHouse(ctx, 520, 980, 200, '#b45309'); stiltHouse(ctx, 830, 1000, 230, '#a3a3a3');
    // Canoa en la arena, donde antes estaba el río.
    ctx.save(); ctx.translate(380, 1600); ctx.rotate(-0.06); ctx.beginPath(); ctx.moveTo(-280, -50); ctx.quadraticCurveTo(0, -20, 280, -50); ctx.quadraticCurveTo(220, 40, 0, 40); ctx.quadraticCurveTo(-220, 40, -280, -50); ctx.closePath(); ctx.fillStyle = '#92400e'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    if (local < c1) {
      hq.toon(ctx, 760, 1760, 320, { ...HERO, t, seed: 5, armL: [1.9, 1.2], armR: [1.9, 1.2], eyes: 'open', mouth: 'flat', look: [-0.5, 0], brows: 0.8 });
      counter(ctx, 'AISLADOS', 'LOS PUEBLOS SE QUEDARÍAN', { color: '#fde047' });
    } else {
      // Letrero: la calle es el río.
      ctx.lineWidth = 10; ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(800, 1780); ctx.lineTo(800, 1420); ctx.stroke();
      ctx.save(); ctx.translate(800, 1420); ctx.rotate(0.04 * Math.sin(t * 2)); hq.roundRectPath(ctx, -230, -70, 460, 120, 14); ctx.fillStyle = '#15803d'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#f8fafc'; ctx.stroke();
      kit.text(ctx, 'CALLE: EL RÍO', 0, -10, { size: 50, fill: '#ffffff', stroke: null }); ctx.restore();
      kit.text(ctx, '?', 380, 1470 + 10 * Math.sin(t * 4), { size: 110, fill: '#fde047' });
      counter(ctx, 'SIN CAMINOS', 'EL RÍO ES LA CALLE', { color: '#fde047' });
    }
  },

  lluvia(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // La selva «suda» y hace nubes; sin río, cada vez menos.
      const k = clamp(local / c1);
      skyGrad(ctx, W, -80, 1300, [[0, '#0369a1'], [1, '#7dd3fc']]);
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 1 - k * 0.85; cloud(ctx, 100 + i * 220, 560 + 60 * (i % 2), 1.1, '#f8fafc', 1); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = 80 + i * 115, p = (t * 0.8 + i * 0.13) % 1, y = lerp(1250, 760, p); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 30, x, y - 60); ctx.stroke(); }
      ctx.restore();
      jungle(ctx, -80, W + 80, 1200, 1800, 17, t);
      counter(ctx, 'MENOS LLUVIA', 'SIN RÍO, LA SELVA HARÍA', { color: '#7dd3fc' });
    } else {
      // En el mapa: las nubes que la selva manda al sur se apagan.
      skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
      const R = 600, lon0 = -60, lat0 = -18, cx = 540, cy = 1000, k = clamp((local - c1) / 1.6);
      drawGlobe(ctx, cx, cy, R, { lon0, lat0 });
      for (let i = 0; i < 9; i++) {
        const f = ((t * 0.25 + i / 9) % 1), lon = lerp(-62, -50, f) + 3 * Math.sin(i), lat = lerp(-4, -30, f), [x, y, vis] = project(lon, lat, lon0, lat0, R);
        if (!vis) continue; ctx.save(); ctx.globalAlpha = (1 - k * 0.85) * (1 - f * 0.5); cloud(ctx, cx + x, cy + y, 0.45, '#f8fafc', 1); ctx.restore();
      }
      const [ax, ay] = project(-63, -5, lon0, lat0, R); hq.tag(ctx, cx + ax, cy + ay - 90, 'SELVA', { size: 32, fill: '#86efac' });
      counter(ctx, 'SUDAMÉRICA', 'LLOVERÍA MENOS EN', { color: '#fde047' });
    }
  },

  empezo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, 900, [[0, '#7dd3fc'], [1, '#fef3c7']]);
    jungle(ctx, -80, W + 80, 760, 940, 19, t);
    // Rocas de la orilla que el río destapa.
    const k = local < c1 ? ease(clamp(local / (c1 - 0.2))) : 1, wy = lerp(1000, 1640, k);
    ctx.fillStyle = hq.vgrad(ctx, 0, 960, H, [[0, '#c9a66b'], [1, '#8a6a43']]); ctx.fillRect(-60, 960, W + 120, H);
    const rocks = [[230, 1500, 220], [620, 1460, 260], [900, 1600, 170]];
    rocks.forEach(([x, y, r], i) => {
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.75, 0.1 * i, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, y - r, y + r, [[0, '#57534e'], [1, '#292524']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      if (local >= c1) {
        // Caras talladas: líneas claras grabadas en la piedra.
        const a = ease(clamp((local - c1 - i * 0.3) / 0.5)); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 8; ctx.lineCap = 'round'; const s = r * 0.5;
        ctx.beginPath(); ctx.ellipse(x, y, s, s * 1.15, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(x - s * 0.38, y - s * 0.25, s * 0.14, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(x + s * 0.38, y - s * 0.25, s * 0.14, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - s * 0.1); ctx.lineTo(x, y + s * 0.2); ctx.stroke();
        ctx.beginPath(); i === 1 ? ctx.arc(x, y + s * 0.3, s * 0.35, 0.2, Math.PI - 0.2) : (ctx.moveTo(x - s * 0.35, y + s * 0.5), ctx.lineTo(x + s * 0.35, y + s * 0.5)); ctx.stroke(); ctx.restore();
      }
    });
    ctx.fillStyle = hq.vgrad(ctx, 0, wy, H, [[0, 'rgba(146,97,52,0.95)'], [1, 'rgba(92,60,30,0.98)']]);
    ctx.beginPath(); ctx.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, wy + 8 * Math.sin(x * 0.02 + t * 2)); ctx.lineTo(W + 60, H + 60); ctx.closePath(); ctx.fill();
    if (local < c1) counter(ctx, '2023', 'EL AGUA BAJÓ TANTO', { color: '#fde047' });
    else counter(ctx, 'CARAS', 'TALLADAS HACE HASTA 2,000 AÑOS', { color: '#fde047' });
  },
};
