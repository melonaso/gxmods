// Short 100: ¿y si se vaciara todo el mar? Pregunta en la voz desde el segundo 0; termina en el dato real y vuelve al gancho.
// Datos: canal de Yucatán ≈ 200 km de ancho y ≈ 2–2.8 km de hondo (con 3 km menos de agua queda en seco). Dorsal del fondo
// del mar ≈ 65,000 km; vuelta a la Tierra ≈ 40,000 km → 65,000 / 40,000 ≈ 1.6. Chimeneas del fondo: agua hasta ≈ 400 °C (no
// hierve por la presión). Fosa de las Marianas ≈ 10.9 km; un avión vuela a 10–12 km. Seabed 2030: ≈ 26 % del fondo medido con
// detalle (2024); la Luna tiene mapa completo.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx, fish } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter, moon } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { MEXICO, CUBA, proj, landShape, pin } from '../../engine2d/maps.js';
import { boat, ship } from '../../engine2d/boats.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const MUD = ['#a8a29e', '#57534e'];

// Lodo del fondo con charcos que reflejan el cielo.
function seabed(ctx, W, H, y0, u, { seed = 4 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, '#a89f91'], [0.5, '#7c6f5f'], [1, '#4a4036']]); ctx.fillRect(-60, y0, W + 120, H - y0 + 60);
  const R = kit.rng(seed);
  for (let i = 0; i < 9; i++) {
    const x = R() * W, y = y0 + 60 + R() * (H - y0 - 100), rx = 50 + R() * 110, ry = rx * 0.22;
    ctx.fillStyle = 'rgba(125,211,252,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.4, ry * 0.3, 0, 0, TAU); ctx.stroke();
  }
  // Grietas del lodo que se seca.
  ctx.strokeStyle = 'rgba(41,37,36,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const x = R() * W, y = y0 + 40 + R() * (H - y0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 - R() * 60, y + 20 + R() * 20); ctx.lineTo(x + 50 - R() * 100, y + 40 + R() * 20); ctx.stroke(); }
}

// Algas caídas y estrellas de mar sobre el lodo.
function weeds(ctx, x, y, s, u, seed = 1) {
  const R = kit.rng(seed); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = -0.9 + R() * 1.8 + 0.08 * Math.sin(u * 2 + i); ctx.lineWidth = 9 * s; ctx.strokeStyle = ['#166534', '#15803d', '#65a30d'][i % 3]; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * 60 * s, y - 40 * s, x + Math.sin(a) * 120 * s, y - 20 * s); ctx.stroke(); }
  ctx.restore();
}
function starfish(ctx, x, y, r, c = '#f97316') {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.6); }
  ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}

// Gancho: el mar ya no está; barcos tirados en el lodo y montañas que antes estaban bajo el agua. u = tiempo propio.
function hookView(ctx, o, u, c2 = 3.2) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, 760, [[0, '#38bdf8'], [0.75, '#bae6fd'], [1, '#fde68a']]);
  kit.sun(ctx, 860, 430, 54, { t: u });
  cloud(ctx, 230 + 12 * u, 520, 0.7);
  // Montes que nadie ha visto: se iluminan en la tercera frase.
  const gl = clamp((u - c2 + 0.2) / 0.5);
  ridge(ctx, W, H, 800, 330, { seed: 21, top: '#7c8aa0', bottom: '#475569', lw: 3, rough: 1.3 });
  if (gl > 0) { ctx.save(); ctx.globalAlpha = 0.35 * gl * (0.7 + 0.3 * Math.sin(u * 6)); ridge(ctx, W, H, 800, 330, { seed: 21, top: '#fde68a', bottom: 'rgba(253,230,138,0)', lw: 0, rough: 1.3 }); ctx.restore(); }
  // Marca blanca de donde llegaba el agua en los montes.
  ctx.save(); ctx.setLineDash([22, 14]); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, 560); ctx.lineTo(W + 20, 560); ctx.stroke(); ctx.restore();
  hq.tag(ctx, 200, 600, 'AQUÍ ESTABA EL MAR', { size: 30 });
  ridge(ctx, W, H, 880, 170, { seed: 9, top: '#a8a29e', bottom: '#78716c', lw: 4 });
  seabed(ctx, W, H, 840, u);
  // Buque tirado de lado y una lancha más cerca.
  ship(ctx, 640, 1040, 860, { tilt: -0.16, rust: 0.6 });
  weeds(ctx, 210, 1110, 1, u, 3); weeds(ctx, 930, 1090, 0.8, u, 5);
  boat(ctx, 820, 1560, 380, { tilt: 0.22, hull: '#0ea5e9' });
  starfish(ctx, 560, 1640, 34); starfish(ctx, 980, 1700, 26, '#f43f5e');
  // Un pez que salta en un charco.
  const jy = Math.abs(Math.sin(u * 3.2)) * 60;
  ctx.fillStyle = 'rgba(125,211,252,0.7)'; ctx.beginPath(); ctx.ellipse(470, 1500, 120, 26, 0, 0, TAU); ctx.fill();
  fish(ctx, 470, 1488 - jy, 0.7, '#fbbf24', { t: u, seed: 2 });
  hq.toon(ctx, 200, 1880, 430, { ...HERO, t: u, seed: 2, armL: [2.7, 0.5], armR: [0.9, 1.1], eyes: 'wide', mouth: 'o', look: [1, -0.6], brows: 1 });
}

// Mapa del Caribe: Yucatán y Cuba.
const PM = proj(540, 930, 58, -85.5, 21.5);
const CANCUN = [-86.85, 21.16], SANANTONIO = [-84.95, 21.87];

function crab(ctx, x, y, s, u, seed = 0) {
  ctx.save(); ctx.translate(x + 6 * Math.sin(u * 2 + seed), y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 0.3 * Math.sin(u * 8 + i + seed); ctx.beginPath(); ctx.moveTo(sd * 30, 4 + i * 8); ctx.lineTo(sd * (60 + i * 6), -10 + i * 14 + a * 10); ctx.lineTo(sd * (72 + i * 6), 26 + i * 10); ctx.stroke(); }
  // Pinzas peludas (cangrejo yeti).
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30, -8); ctx.lineTo(sd * 60, -40); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * 70, -56, 22, 14, sd * 0.6, 0, TAU); ctx.fillStyle = '#f5f5f4'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(231,229,228,0.9)'; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(sd * (56 + k * 5), -44); ctx.lineTo(sd * (54 + k * 6), -28); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 6; }
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 28, 0, 0, TAU); ctx.fillStyle = '#fafaf9'; ctx.fill(); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 12, -24); ctx.lineTo(sd * 16, -42); ctx.stroke(); ctx.beginPath(); ctx.arc(sd * 16, -46, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}
function tubeWorm(ctx, x, y, h, u, seed = 0) {
  ctx.save(); ctx.lineCap = 'round';
  const sw = 10 * Math.sin(u * 2 + seed);
  ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.4, y - h * 0.5, x + sw, y - h); ctx.stroke();
  ctx.lineWidth = 14; ctx.strokeStyle = '#f5f5f4'; ctx.stroke();
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(x + sw, y - h - 14, 14, 22, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
function chimney(ctx, x, base, h, w, u, seed = 1) {
  const R = kit.rng(seed);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - w / 2, base);
  for (let i = 1; i <= 6; i++) ctx.lineTo(x - w / 2 * (1 - i * 0.07) + (R() - 0.5) * 18, base - h * i / 6);
  for (let i = 6; i >= 1; i--) ctx.lineTo(x + w / 2 * (1 - i * 0.07) + (R() - 0.5) * 18, base - h * i / 6);
  ctx.lineTo(x + w / 2, base); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#a16207'], [0.25, '#78716c'], [1, '#44403c']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  hq.glow(ctx, x, base - h, 90, 'rgba(251,146,60,A)', 0.7 + 0.2 * Math.sin(u * 9 + seed));
  // Humo negro que sube.
  for (let i = 0; i < 9; i++) { const k = ((u * 0.5 + i / 9) % 1 + 1) % 1, r = 30 + 90 * k; ctx.globalAlpha = 0.75 * (1 - k); ctx.fillStyle = i % 2 ? '#57534e' : '#44403c'; ctx.beginPath(); ctx.arc(x + 40 * Math.sin(k * 5 + seed) * k, base - h - 30 - 520 * k, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function plane(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-110, 70); ctx.lineTo(-70, 70); ctx.lineTo(20, 4); ctx.closePath(); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-130, -6); ctx.lineTo(-150, -60); ctx.lineTo(-120, -60); ctx.lineTo(-100, -6); ctx.closePath(); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -160, -20, 330, 40, 20); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0ea5e9'; for (let i = 0; i < 8; i++) ctx.fillRect(-90 + i * 26, -10, 14, 10);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-100, -50); ctx.lineTo(-70, -50); ctx.lineTo(10, -4); ctx.closePath(); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

const RIDGE = [[-18, 64], [-28, 55], [-33, 45], [-37, 35], [-44, 25], [-46, 15], [-40, 8], [-28, 2], [-15, -5], [-13, -15], [-13, -25], [-14, -35], [-16, -45], [-8, -52], [5, -53], [20, -48], [35, -40], [55, -32], [65, -25], [68, -12], [65, 0]];

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local, o.cue(2)); },

  cuba(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), dr = ease(clamp(local / 1.4));
    // Fondo del mar al descubierto, con el canal más hondo al centro.
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#b8a68c'], [1, '#6b5d4a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const [ax, ay] = PM(...CANCUN), [bx, by] = PM(...SANANTONIO);
    ctx.save(); ctx.fillStyle = 'rgba(68,52,36,0.35)'; ctx.beginPath(); ctx.ellipse((ax + bx) / 2, (ay + by) / 2 + 40, 160, 380, -0.5, 0, TAU); ctx.fill(); ctx.restore();
    // Agua que se va.
    ctx.save(); ctx.globalAlpha = 1 - dr; ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0ea5e9'], [1, '#075985']]); ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore();
    landShape(ctx, MEXICO, PM, { fill: ['#86efac', '#15803d'] });
    landShape(ctx, CUBA, PM, { fill: ['#bef264', '#4d7c0f'] });
    kit.text(ctx, 'MÉXICO', 220, 1150, { size: 50 }); kit.text(ctx, 'CUBA', 820, 640, { size: 50 });
    pin(ctx, ax, ay, 'CANCÚN', { t, size: 36 });
    if (local >= c1) {
      const k = ease(clamp((local - c1) / (o.s.dur - c1 - 0.2)));
      ctx.save(); ctx.setLineDash([4, 26]); ctx.lineCap = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, k), lerp(ay, by, k)); ctx.stroke(); ctx.restore();
      hq.toon(ctx, lerp(ax, bx, k), lerp(ay, by, k) + 10, 190, { ...HERO, t: local * 2, seed: 3, legs: 0.25 * Math.sin(local * 14), armL: [0.4 + 0.3 * Math.sin(local * 14), 0.2], armR: [0.4 - 0.3 * Math.sin(local * 14), 0.2], mouth: 'smile' });
      counter(ctx, '≈ 200 km', 'A PIE DE CANCÚN A CUBA', { color: '#fde047' });
    } else counter(ctx, '−3 km', 'DE AGUA', { color: '#7dd3fc' });
  },

  cordillera(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2);
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#0f172a']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const R2 = kit.rng(5); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.3 + 0.6 * R2(); ctx.fillRect(R2() * W, R2() * H, 3, 3); } ctx.globalAlpha = 1;
    if (local < c2) {
      const lon0 = -28 + 14 * ease(clamp(local / c2)), R = 440, k = ease(clamp((local - 0.2) / (c2 - 0.6)));
      drawGlobe(ctx, 540, 1000, R, { lon0, lat0: 0, ocean: '#8a7458', land: '#4ade80', extra: (c) => {
        const pts = RIDGE.map(([lo, la]) => project(lo, la, lon0, 0, R)), n = Math.max(1, Math.floor(k * (pts.length - 1) * 8));
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
        for (const [w, col] of [[26, 'rgba(15,23,42,0.8)'], [14, '#f97316'], [5, '#fde68a']]) {
          c.lineWidth = w; c.strokeStyle = col; c.beginPath();
          for (let i = 0; i <= n; i++) { const f = i / 8, a = Math.floor(f), b = Math.min(pts.length - 1, a + 1), q = f - a; if (!pts[a][2]) continue; const x = lerp(pts[a][0], pts[b][0], q) + 7 * Math.sin(i * 1.7), y = lerp(pts[a][1], pts[b][1], q); i ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        c.restore();
      } });
      if (local < c1) counter(ctx, 'CORDILLERA', 'LA MÁS LARGA DEL PLANETA', { color: '#fdba74' });
      else counter(ctx, `${kit.nf(Math.round(65000 * ease(clamp((local - c1) / 1.2))))} km`, 'MIDE', { color: '#fdba74' });
    } else {
      // Más de una vuelta y media a la Tierra.
      const u = local - c2, p = 1.6 * ease(clamp(u / 1.3)), R = 300;
      drawGlobe(ctx, 540, 1000, R, { lon0: -20 + 20 * u, lat0: 10 });
      ctx.save(); ctx.lineCap = 'round';
      for (let lap = 0; lap < 2; lap++) {
        const f = clamp(p - lap); if (f <= 0) continue; const rr = R + 50 + lap * 46;
        ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(540, 1000, rr, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
        ctx.lineWidth = 20; ctx.strokeStyle = lap ? '#fde047' : '#f97316'; ctx.stroke();
      }
      ctx.restore();
      counter(ctx, `${p.toFixed(1)} VUELTAS`, 'A LA TIERRA', { color: '#fde047' });
    }
  },

  chimeneas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), BASE = 1560;
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#0b1d3a'], [0.6, '#123a5c'], [1, '#1f2937']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    hq.glow(ctx, 540, 1300, 700, 'rgba(56,189,248,A)', 0.18);
    ridge(ctx, W, H, BASE + 40, 160, { seed: 31, top: '#57534e', bottom: '#292524', lw: 3 });
    chimney(ctx, 300, BASE + 40, 520, 120, t, 1); chimney(ctx, 620, BASE + 60, 700, 150, t + 1.3, 2); chimney(ctx, 860, BASE + 40, 420, 100, t + 2.1, 3);
    // Termómetro que sube a 400 °C.
    const k = ease(clamp(local / 1.6));
    ctx.save(); ctx.translate(980, 1050); ctx.scale(1.1, 1.1);
    hq.roundRectPath(ctx, -26, -560, 52, 560, 26); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    hq.roundRectPath(ctx, -12, -30 - 500 * k, 24, 30 + 500 * k, 12); ctx.fillStyle = '#ef4444'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 10, 44, 0, TAU); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
    ctx.restore();
    if (local >= c1) {
      const a = ease(clamp((local - c1) / 0.4));
      ctx.save(); ctx.globalAlpha = a;
      for (const [x, h, sd] of [[120, 200, 1], [180, 260, 2], [240, 180, 6], [440, 230, 3], [500, 170, 4], [780, 220, 5], [840, 160, 7]]) tubeWorm(ctx, x, BASE + 110, h, t, sd);
      crab(ctx, 320, BASE + 190, 1.7, t, 1); crab(ctx, 720, BASE + 220, 1.9, t, 2); crab(ctx, 540, BASE + 300, 1.4, t, 3);
      ctx.restore();
      counter(ctx, 'SIN LUZ', 'CANGREJOS QUE VIVEN', { color: '#e7e5e4' });
    } else counter(ctx, `${Math.round(400 * k)} °C`, 'AGUA A', { color: '#fb923c' });
  },

  charco(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), SL = 1000, FLOOR = 1200, DEEP = 1640;
    skyGrad(ctx, W, -80, SL, [[0, '#1d4ed8'], [1, '#93c5fd']]);
    cloud(ctx, 260 + 10 * t, 760, 0.6); cloud(ctx, 860 - 8 * t, 880, 0.45);
    // Corte del fondo vacío: costa, llanura y la fosa con un charco al fondo.
    ctx.beginPath(); ctx.moveTo(-60, SL); ctx.lineTo(120, SL); ctx.quadraticCurveTo(200, FLOOR - 40, 280, FLOOR); ctx.lineTo(420, FLOOR + 20); ctx.lineTo(560, DEEP); ctx.lineTo(640, DEEP); ctx.lineTo(760, FLOOR + 30); ctx.lineTo(960, FLOOR); ctx.quadraticCurveTo(1030, FLOOR - 60, W + 60, SL); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, SL, H, [[0, '#a89f91'], [1, '#3f3a33']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.setLineDash([22, 14]); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, SL); ctx.lineTo(W + 20, SL); ctx.stroke(); ctx.restore();
    // El charco.
    const sh = 1 + 0.04 * Math.sin(t * 3);
    ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(600, DEEP - 12, 58 * sh, 18, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    hq.tag(ctx, 600, DEEP + 70, 'EL ÚLTIMO CHARCO', { size: 34 });
    // Regla hacia abajo: 11 km.
    const k = ease(clamp(local / 1.0));
    ctx.lineWidth = 8; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(840, SL); ctx.lineTo(840, lerp(SL, DEEP, k)); ctx.stroke();
    for (let i = 0; i <= 11 * k; i++) { const y = SL + (DEEP - SL) * i / 11; ctx.beginPath(); ctx.moveTo(822, y); ctx.lineTo(858, y); ctx.stroke(); }
    kit.text(ctx, '11 km', 940, (SL + DEEP) / 2 + 60, { size: 54, fill: '#fde047' });
    if (local >= c1) {
      // La misma altura hacia arriba: un avión.
      const a = ease(clamp((local - c1) / 0.6)), top = SL - (DEEP - SL);
      ctx.lineWidth = 8; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(840, SL); ctx.lineTo(840, lerp(SL, top, a)); ctx.stroke();
      for (let i = 0; i <= 11 * a; i++) { const y = SL - (DEEP - SL) * i / 11; ctx.beginPath(); ctx.moveTo(822, y); ctx.lineTo(858, y); ctx.stroke(); }
      plane(ctx, lerp(-200, 520, a) + 30 * (local - c1), top + 10, 1.1);
      counter(ctx, 'COMO UN AVIÓN', '11 km DE ALTURA', { color: '#e0f2fe' });
    } else counter(ctx, '11 km', 'DE HONDO', { color: '#7dd3fc' });
  },

  mapas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#111827']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    const R2 = kit.rng(9); ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 80; i++) { ctx.globalAlpha = 0.3 + 0.6 * R2(); ctx.fillRect(R2() * W, R2() * H, 3, 3); } ctx.globalAlpha = 1;
    if (local < c1) {
      // Fondo del mar: una cuarta parte medida (franjas de colores), el resto en niebla.
      const lon0 = -150 + 10 * local, R = 450, k = ease(clamp(local / 1.6));
      drawGlobe(ctx, 540, 1010, R, { lon0, lat0: 5, ocean: '#64748b', land: '#334155', ice: '#475569', under: (c) => {
        const cols = ['#1e3a8a', '#2563eb', '#06b6d4', '#22c55e', '#facc15', '#f97316', '#dc2626'];
        const RR = kit.rng(4);
        for (let i = 0; i < 14; i++) {
          if (i / 14 > k * 1.1) break;
          const y = -R + RR() * 2 * R, x = -R + RR() * 2 * R, w = 120 + RR() * 260, h = 26 + RR() * 30, a = -0.6 + RR() * 1.2;
          c.save(); c.translate(x, y); c.rotate(a);
          for (let j = 0; j < 7; j++) { c.fillStyle = cols[(j + i) % 7]; c.fillRect(-w / 2, -h / 2 + j * h / 7, w, h / 7 + 1); }
          c.restore();
        }
        c.fillStyle = 'rgba(203,213,225,0.9)'; c.font = '900 64px Inter, Arial, sans-serif';
        for (const [x, y] of [[-200, -120], [150, 80], [-60, 260], [240, -260]]) c.fillText('?', x, y);
      } });
      counter(ctx, '25 %', 'DEL FONDO DEL MAR MEDIDO', { color: '#7dd3fc' });
    } else {
      // La Luna: mapa completo, con su cuadrícula.
      const a = ease(clamp((local - c1) / 0.5)), r = 330 * (0.8 + 0.2 * a);
      moon(ctx, 540, 760, r);
      ctx.save(); ctx.beginPath(); ctx.arc(540, 760, r, 0, TAU); ctx.clip(); ctx.strokeStyle = `rgba(253,224,71,${0.55 * a})`; ctx.lineWidth = 3;
      for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.ellipse(540, 760, Math.abs(i) * r / 4.5, r, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(540 - r, 760 + i * r / 4.5); ctx.lineTo(540 + r, 760 + i * r / 4.5); ctx.stroke(); }
      ctx.restore();
      hq.tag(ctx, 540, 1390, 'EL FONDO DEL MAR', { size: 36 });
      // Abajo, el fondo del mar casi en blanco.
      drawGlobe(ctx, 540, 1640, 220, { lon0: -150, lat0: 5, ocean: '#64748b', land: '#334155', ice: '#475569', glow: false });
      kit.text(ctx, '25 %', 540, 1640, { size: 80, fill: '#7dd3fc' });
      counter(ctx, '100 %', 'LA LUNA', { color: '#fde047' });
    }
  },
};
