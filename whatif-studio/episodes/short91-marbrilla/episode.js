// Short 91 (El mar · 9): ¿y si todo el mar brillara de noche?
// Datos: la bioluminiscencia del mar la producen microorganismos del plancton (dinoflagelados, p. ej. Noctiluca o
// Lingulodinium): brillan cuando el agua se agita (olas, peces, una mano). En Holbox (Quintana Roo) se ve en verano.
// En 2019 el satélite Suomi NPP (sensor VIIRS) detectó un «mar lechoso» al sur de Java de ~100,000 km², casi el tamaño
// de Islandia (~103,000 km²).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, fish } from '../../engine2d/props.js';
import { counter, stars } from '../../engine2d/sea.js';
import { splash } from '../../engine2d/fx.js';
import { drawGlobe, project, geoBlob } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#020617'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);
const CY = '103,232,249';

// Línea que brilla (tres pasadas sumando luz).
function glowLine(ctx, pts, w, rgb = CY, a = 1) {
  if (a <= 0.01 || pts.length < 2) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [k, al] of [[5, 0.07], [2.4, 0.2], [1, 0.85]]) { ctx.strokeStyle = `rgba(${rgb},${al * a})`; ctx.lineWidth = w * k; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
  ctx.restore();
}
function glowDot(ctx, x, y, r, rgb = CY, a = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(${rgb},${0.12 * a})`; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(${rgb},${0.3 * a})`; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(230,255,255,${0.9 * a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}
function moon(ctx, x, y, r) {
  hq.glow(ctx, x, y, r * 2.6, 'rgba(226,232,240,A)', 0.4);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#f1f5f9'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(148,163,184,0.5)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.16], [-0.05, 0.4, 0.12]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
}
// Mar de noche con olas que son líneas de luz y se acercan.
function nightSea(ctx, W, H, y, t, { lines = 8, glow = 1, speed = 0.08 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#0b2545'], [1, '#020617']]); ctx.fillRect(-60, y, W + 120, H + 60 - y);
  for (let i = 0; i < lines; i++) {
    const u = fr(i / lines + t * speed), d = u * u, yy = y + 8 + (H + 40 - y) * d, amp = 3 + 26 * d, pts = [];
    for (let x = -40; x <= W + 40; x += 24) pts.push([x, yy + amp * Math.sin((x * 0.012) / (0.25 + d) + i * 2 + t * 0.8)]);
    glowLine(ctx, pts, 2 + 9 * d, CY, glow * (0.35 + 0.65 * d) * Math.min(1, (1 - u) * 5));
  }
}
function satellite(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.2 * Math.sin(t * 0.5)); ctx.scale(s, s); ctx.lineWidth = 4; ctx.strokeStyle = INK;
  for (const sd of [-1, 1]) { ctx.fillStyle = '#1d4ed8'; ctx.fillRect(sd > 0 ? 40 : -130, -22, 90, 44); ctx.strokeRect(sd > 0 ? 40 : -130, -22, 90, 44); ctx.strokeStyle = 'rgba(191,219,254,0.7)'; ctx.lineWidth = 2; for (let i = 1; i < 4; i++) { const xx = (sd > 0 ? 40 : -130) + i * 22; ctx.beginPath(); ctx.moveTo(xx, -22); ctx.lineTo(xx, 22); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = 4; }
  hq.roundRectPath(ctx, -40, -34, 80, 68, 10); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(-30, -24, 60, 12);
  ctx.beginPath(); ctx.arc(0, 44, 14, 0, TAU); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
// Dinoflagelado (célula redonda con un flagelo), que brilla según b (0..1).
function cell(ctx, x, y, r, t, b, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(seed);
  ctx.strokeStyle = 'rgba(186,230,253,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(r + u * r * 1.4, 10 * Math.sin(u * 8 - t * 8 + seed)); } ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = 'rgba(14,116,144,0.55)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(165,243,252,0.9)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.25, 0.3, 0, TAU); ctx.strokeStyle = 'rgba(165,243,252,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  glowDot(ctx, x, y, r * 0.5, CY, b);
}
const CITIES = [[-99.1, 19.4], [-74, 40.7], [-87.6, 41.9], [-118.2, 34], [-46.6, -23.5], [-58.4, -34.6], [-43.2, -22.9], [-0.1, 51.5], [2.3, 48.9], [-3.7, 40.4], [12.5, 41.9], [31.2, 30], [3.4, 6.5], [18.4, -33.9], [-77, -12], [-74, 4.6], [-66.9, 10.5], [-79.4, 43.7], [-95.4, 29.8], [28, -26.2], [36.8, -1.3], [-17.4, 14.7]];

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Playa de noche: las olas son líneas de luz azul y cada paso enciende el agua.
    const c1 = cue(1);
    ctx.save(); hq.camera(ctx, 1.06 + 0.03 * clamp(local / 3), 540, 1200);
    stars(ctx, W, H, t, 120); moon(ctx, 820, 560, 64);
    nightSea(ctx, W, H, 900, t, { lines: 10, glow: 1.4 });
    // Reflejo de la luna.
    for (let i = 0; i < 8; i++) { const y = 930 + i * i * 9, w = 30 + i * 14; ctx.fillStyle = `rgba(226,232,240,${0.25 - i * 0.02})`; ctx.fillRect(820 - w / 2 + 10 * Math.sin(t * 2 + i), y, w, 5 + i); }
    ctx.restore();
    // Él en la orilla, con el agua hasta las rodillas.
    hq.toon(ctx, 420, 1900, 520, { ...HEROC, t, seed: 3, armL: [1.0, 0.6], armR: [1.3, 0.5], eyes: 'wide', mouth: 'o', look: [0.3, -0.4] });
    ctx.fillStyle = 'rgba(2,6,23,0.4)'; ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.fillStyle = 'rgba(11,37,69,0.75)'; ctx.fillRect(-60, 1760, W + 120, H);
    for (let i = 0; i < 3; i++) { const k = fr(t * 0.7 + i / 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${CY},${0.9 * (1 - k)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(420, 1770, 90 + 200 * k, 18 + 40 * k, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const pts = []; for (let x = -40; x <= W + 40; x += 20) pts.push([x, 1762 + 6 * Math.sin(x * 0.02 + t * 2)]); glowLine(ctx, pts, 6, CY, 0.9);
    splash(ctx, 640, 1700, clamp((local + 0.1) / 1.3), 320, { seed: 6, color: 'rgba(103,232,249,0.95)' });
    for (let i = 0; i < 18; i++) { const r = kit.rng(i + 4), x = r() * W, y = 1780 + r() * 120; glowDot(ctx, x, y, 3 + r() * 4, CY, 0.5 + 0.5 * Math.sin(t * 3 + i)); }
    if (local > c1 - 0.1) hq.bubble(ctx, 770, 1430, 460, 96, 520, 1400, '¿DESDE EL ESPACIO?', { size: 38 });
  },

  olas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      stars(ctx, W, H, t, 110); moon(ctx, 250, 520, 52);
      nightSea(ctx, W, H, 760, t, { lines: 11, glow: 1.2, speed: 0.12 });
      // La ola grande que rompe al frente.
      const k = fr(t * 0.35), y = 1500 + 60 * Math.sin(k * Math.PI), pts = []; for (let x = -40; x <= W + 40; x += 20) pts.push([x, y - 80 * Math.exp(-(((x - 300 - 500 * k) / 180) ** 2)) + 10 * Math.sin(x * 0.02 + t * 3)]);
      glowLine(ctx, pts, 14, CY, 1);
      for (let i = 0; i < 20; i++) { const r = kit.rng(i + 30), x = r() * W, yy = y - 20 - r() * 90; glowDot(ctx, x, yy, 2 + r() * 4, CY, 0.4 + 0.6 * fr(t * 1.5 + r())); }
      counter(ctx, 'LÍNEAS DE LUZ', 'CADA OLA SERÍA', { color: '#a5f3fc' });
    } else {
      // Bajo el agua: cada pez deja una estela brillante.
      ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#082f49'], [1, '#020617']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      const path = (i, tt) => [540 + 420 * Math.sin(tt * (0.5 + i * 0.07) + i * 1.7), 560 + i * 230 + 120 * Math.sin(tt * (0.9 + i * 0.1) + i)];
      for (let i = 0; i < 6; i++) {
        const pts = []; for (let j = 0; j < 26; j++) pts.push(path(i, t - j * 0.05));
        glowLine(ctx, pts, 7, i === 2 ? '196,181,253' : CY, 0.9);
        const [x, y] = pts[0], [px, py] = pts[1], ang = Math.atan2(y - py, x - px), right = Math.cos(ang) > 0;
        ctx.save(); ctx.translate(x, y); ctx.rotate(right ? ang : ang + Math.PI); fish(ctx, 0, 0, 1.25, ['#38bdf8', '#a5f3fc', '#c4b5fd', '#67e8f9', '#bae6fd', '#99f6e4'][i], { t, seed: i, dir: right ? -1 : 1 }); ctx.restore();
      }
      counter(ctx, 'ESTELAS', 'CADA PEZ DEJARÍA', { color: '#a5f3fc' });
    }
  },

  nadar(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Nadar entre puntitos de luz, como en el espacio.
      ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#0b1d3a'], [1, '#020617']]); ctx.fillRect(-60, -60, W + 120, H + 120);
      for (let i = 0; i < 110; i++) { const r = kit.rng(i + 90), x = fr(r() - t * 0.02 * (0.5 + r())) * (W + 100) - 50, y = r() * H; glowDot(ctx, x, y, 1.5 + r() * 3.5, r() > 0.85 ? '216,180,254' : CY, 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i))); }
      const hx = 520 + 40 * Math.sin(t * 0.6), hy = 800, sw = Math.sin(t * 3);
      const hands = [[hx + 330, hy - 60 + 60 * sw], [hx + 330, hy + 60 - 60 * sw]], feet = [[hx - 300, hy - 30 * sw], [hx - 300, hy + 30 * sw]];
      for (const [x, y] of [...hands, ...feet]) { const pts = []; for (let j = 0; j < 14; j++) pts.push([x - j * 22, y + 10 * Math.sin(t * 3 - j * 0.4)]); glowLine(ctx, pts, 5, CY, 0.8); }
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.PI / 2);
      hq.toon(ctx, 0, 300, 600, { ...HEROC, t, seed: 4, armL: [2.9 + 0.2 * sw, 0.2], armR: [2.9 - 0.2 * sw, 0.2], eyes: 'happy', mouth: 'smile', legs: 0.05 + 0.04 * sw });
      ctx.restore();
      ctx.fillStyle = 'rgba(2,6,23,0.3)'; ctx.fillRect(-60, -60, W + 120, H + 120);
      for (let i = 0; i < 26; i++) { const r = kit.rng(i + 300), a = r() * TAU, d = 220 + r() * 260; glowDot(ctx, hx + Math.cos(a + t * 0.2) * d, hy + Math.sin(a + t * 0.2) * d * 0.7, 2 + r() * 3, CY, 0.7); }
      counter(ctx, 'ESTRELLAS', 'NADAR DE NOCHE ENTRE', { color: '#a5f3fc' });
    } else {
      // La Tierra de noche: los océanos encendidos.
      const u = local - c1, k = ease(clamp(u / 1.2)), lon0 = -40 + 8 * u;
      stars(ctx, W, H, t, 140);
      hq.glow(ctx, 540, 900, 760, `rgba(${CY},A)`, 0.35 * k);
      drawGlobe(ctx, 540, 900, 500, { lon0, lat0: 12, ocean: lerp(0, 1, k) > 0.5 ? '#0891b2' : '#0c4a6e', land: '#0b1120', ice: '#1e293b', glow: false, northCap: false,
        extra: (c, R) => {
          c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, `rgba(${CY},${0.35 * k})`); g.addColorStop(1, `rgba(${CY},${0.1 * k})`); c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R); c.restore();
          for (const [lo, la] of CITIES) { const [x, y, v] = project(lo, la, lon0, 12, R); if (v) glowDot(c, x, y, 4, '253,224,71', 0.9); }
        } });
      satellite(ctx, 220 + 80 * u, 520 - 30 * u, 0.7, t);
      counter(ctx, 'ENCENDIDOS', 'LOS OCÉANOS, DESDE EL ESPACIO', { color: '#a5f3fc' });
    }
  },

  causa(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#0b2545'], [1, '#020617']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    if (local < c1) {
      // Una lupa sobre el agua: adentro se ven los seres diminutos que brillan.
      for (let i = 0; i < 60; i++) { const r = kit.rng(i + 7); glowDot(ctx, r() * W, r() * H, 1.5, CY, 0.4 + 0.4 * Math.sin(t * 2 + i)); }
      const k = ease(clamp(local / 0.8)), lx = 540, ly = 820, LR = 360 * k;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(0.8); ctx.fillStyle = '#7c2d12'; hq.roundRectPath(ctx, LR * 0.9, -36, 420 * k, 72, 30); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, LR, 0, TAU); ctx.fillStyle = '#082f49'; ctx.fill(); ctx.clip();
      for (let i = 0; i < 9; i++) { const r = kit.rng(i + 50), x = lx - 260 + r() * 520 + 20 * Math.sin(t + i), y = ly - 260 + r() * 520 + 20 * Math.cos(t * 0.8 + i); cell(ctx, x, y, 40 + r() * 26, t, 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3), r() * 6); }
      ctx.restore();
      ctx.beginPath(); ctx.arc(lx, ly, LR, 0, TAU); ctx.lineWidth = 22; ctx.strokeStyle = '#cbd5e1'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, Math.max(0.1, LR - 14), 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.ellipse(lx - 120, ly - 160, 140, 60, -0.6, 0, TAU); ctx.fill(); ctx.restore();
      counter(ctx, 'PLANCTON', 'SERES DIMINUTOS', { color: '#a5f3fc' });
    } else {
      // Él revuelve el agua con un palo: la luz sigue el movimiento.
      const u = local - c1, tip = (tt) => [540 + 280 * Math.cos(tt * 2.6), 900 + 170 * Math.sin(tt * 2.6)];
      for (let i = 0; i < 60; i++) { const r = kit.rng(i + 7); glowDot(ctx, r() * W, r() * H, 1.5, CY, 0.25); }
      const pts = []; for (let j = 0; j < 56; j++) pts.push(tip(t - j * 0.03)); glowLine(ctx, pts, 22, CY, 0.95);
      for (let j = 0; j < 56; j += 3) { const [x, y] = tip(t - j * 0.03); for (let q = 0; q < 2; q++) { const r = kit.rng(j * 7 + q), a = r() * TAU, d = 30 + r() * 60; glowDot(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 3 + r() * 3, CY, 0.9 * (1 - j / 56)); } }
      const [tx, ty] = tip(t);
      ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(W + 80, 380); ctx.stroke(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 16; ctx.stroke();
      hq.tag(ctx, 540, 1500, 'LO MUEVES… Y BRILLA', { size: 44, fill: '#a5f3fc' });
      void u;
      counter(ctx, 'BRILLA', 'CUANDO EL AGUA SE MUEVE', { color: '#a5f3fc' });
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Holbox: muelle de madera, palmeras y el agua que se enciende al tocarla.
      stars(ctx, W, H, t, 120); moon(ctx, 560, 470, 50);
      nightSea(ctx, W, H, 860, t, { lines: 8, glow: 0.8 });
      // Muelle.
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.moveTo(-60, 1020); ctx.lineTo(380, 900); ctx.lineTo(380, 920); ctx.lineTo(-60, 1080); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 6; i++) { const x = -20 + i * 75, y = 1030 - i * 24; ctx.fillStyle = '#451a03'; ctx.fillRect(x, y, 14, 90 - i * 10); ctx.strokeRect(x, y, 14, 90 - i * 10); glowLine(ctx, [[x - 20, y + 90 - i * 10], [x + 34, y + 90 - i * 10]], 3, CY, 0.7); }
      // Palmeras (siluetas).
      for (const [px, s] of [[960, 1], [1040, 0.8]]) { ctx.save(); ctx.translate(px, 900); ctx.scale(s, s); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -200, 10, -380); ctx.stroke(); ctx.fillStyle = '#0f172a'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + 0.05 * Math.sin(t + i); ctx.beginPath(); ctx.ellipse(10 + Math.cos(a) * 90, -380 + Math.sin(a) * 50, 110, 22, a, 0, TAU); ctx.fill(); } ctx.restore(); }
      hq.toon(ctx, 560, 1990, 600, { ...HEROC, t, seed: 3, armL: [0.4, 0.3], armR: [0.12, 0.08], eyes: 'happy', mouth: 'smile', look: [0.4, 0.5] });
      ctx.fillStyle = 'rgba(2,6,23,0.35)'; ctx.fillRect(-60, -60, W + 120, H + 120);
      ctx.fillStyle = 'rgba(11,37,69,0.8)'; ctx.fillRect(-60, 1740, W + 120, H);
      const pts = []; for (let x = -40; x <= W + 40; x += 20) pts.push([x, 1742 + 6 * Math.sin(x * 0.02 + t * 2)]); glowLine(ctx, pts, 5, CY, 0.7);
      const hx = 700;
      for (let i = 0; i < 4; i++) { const k = fr(t * 0.6 + i / 4); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${CY},${0.95 * (1 - k)})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(hx, 1750, 40 + 300 * k, 10 + 70 * k, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
      glowDot(ctx, hx, 1750, 18, CY, 1);
      hq.tag(ctx, 540, 640, 'HOLBOX, QUINTANA ROO', { size: 44, fill: '#a5f3fc' });
      counter(ctx, 'HOLBOX', 'Y EXISTE: EN MÉXICO', { color: '#a5f3fc' });
    } else {
      // 2019: un satélite ve un mar brillando al sur de Java, del tamaño de Islandia.
      const u = local - c1, k = ease(clamp(u / 1.0)), lon0 = 104 + 3 * u, lat0 = -2;
      stars(ctx, W, H, t, 140);
      drawGlobe(ctx, 540, 1000, 560, { lon0, lat0, ocean: '#0c4a6e', land: '#14532d', ice: '#1e293b', glow: true, northCap: false, night: 0.6,
        extra: (c, R) => {
          c.save(); c.globalCompositeOperation = 'lighter';
          geoBlob(c, 108, -10.5, 3.2 * k, 1.5 * k, lon0, lat0, R, `rgba(${CY},0.35)`, 0.25);
          geoBlob(c, 108, -10.5, 2.2 * k, 1.0 * k, lon0, lat0, R, 'rgba(224,255,255,0.75)', 0.2);
          c.restore();
        } });
      const [bx, by] = project(108, -10.5, lon0, lat0, 560); const px = 540 + bx, py = 1000 + by;
      const sx = 760, sy = 470;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(253,224,71,0.18)'; ctx.beginPath(); ctx.moveTo(sx, sy + 40); ctx.lineTo(px - 120, py); ctx.lineTo(px + 120, py); ctx.closePath(); ctx.fill(); ctx.restore();
      satellite(ctx, sx, sy, 0.8, t);
      glowDot(ctx, px, py, 14, CY, 0.8 + 0.2 * Math.sin(t * 4));
      if (k > 0.6) hq.tag(ctx, 540, 1560, 'DEL TAMAÑO DE ISLANDIA', { size: 42, fill: '#a5f3fc' });
      counter(ctx, '2019', 'LO VIO UN SATÉLITE', { color: '#a5f3fc' });
    }
  },
};
