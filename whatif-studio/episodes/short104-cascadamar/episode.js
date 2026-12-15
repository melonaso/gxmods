// Short 104: ¿y si hubiera una cascada en medio del mar? Pregunta en la voz desde el segundo 0.
// Datos: la catarata del estrecho de Dinamarca (entre Groenlandia e Islandia) está bajo el mar: el agua fría que baja del
// Ártico, más densa, cae ≈ 3,505 m por el talud; lleva ≈ 5 millones de m³/s (Niágara ≈ 2,400 m³/s → ≈ 2,000 Niágaras;
// todos los ríos del mundo juntos ≈ 1.2 millones de m³/s). Salto Ángel: 979 m → 3,505 / 979 ≈ 3.6 veces.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { pin } from '../../engine2d/maps.js';
import { boat } from '../../engine2d/boats.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// Chorro de cascada: columna con rayas que bajan y espuma.
function fall(ctx, x0, x1, y0, y1, t, { c0 = '#7dd3fc', c1 = '#1e3a8a', streaks = 14 } = {}) {
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, c0], [1, c1]]); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < streaks; i++) {
    const x = x0 + (i + 0.5) * (x1 - x0) / streaks + 6 * Math.sin(i * 3.1), sp = 700 + 300 * ((i * 37) % 7) / 7, len = 90 + 60 * (i % 3);
    ctx.lineWidth = 4 + (i % 3) * 2;
    for (let k = 0; k < 6; k++) { const y = y0 + ((t * sp + i * 97 + k * (y1 - y0) / 5) % (y1 - y0 + len)) - len; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke(); }
  }
  ctx.restore();
}

function mist(ctx, x, y, w, t, a = 0.8) {
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 7; i++) cloud(ctx, x - w / 2 + (i / 6) * w + 20 * Math.sin(t * 1.3 + i), y + 30 * Math.sin(t + i * 2), 0.8 + 0.3 * (i % 2), '#f1f5f9', 0.75); ctx.restore();
}

// Gancho: el mar se acaba en un precipicio y el barco llega a la orilla.
const EDGE = 650, SEA = 860;
function hookView(ctx, o, u) {
  const { W, H } = o;
  const c1 = o.s.cueTimes[1][0];
  skyGrad(ctx, W, -80, H, [[0, '#38bdf8'], [0.45, '#bae6fd'], [1, '#0f172a']]);
  cloud(ctx, ((120 + u * 22) % 1400 + 1400) % 1400 - 200, 520, 1, '#ffffff', 0.9);
  // Abajo, a lo lejos, el mar de abajo entre niebla.
  ctx.fillStyle = hq.vgrad(ctx, 0, 1600, H, [[0, '#1e3a8a'], [1, '#0b1640']]); ctx.fillRect(-60, 1640, W + 120, H);
  // Pared de agua que cae.
  ctx.save(); ctx.beginPath(); ctx.moveTo(EDGE - 40, SEA); ctx.quadraticCurveTo(EDGE + 90, SEA + 10, EDGE + 120, SEA + 260); ctx.lineTo(EDGE + 160, H + 60); ctx.lineTo(-60, H + 60); ctx.lineTo(-60, SEA); ctx.closePath(); ctx.clip();
  fall(ctx, -60, EDGE + 170, SEA, H + 60, u, { c0: '#38bdf8', c1: '#0c4a6e', streaks: 18 });
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(EDGE - 40, SEA); ctx.quadraticCurveTo(EDGE + 90, SEA + 10, EDGE + 120, SEA + 260); ctx.lineTo(EDGE + 160, H + 60); ctx.stroke();
  mist(ctx, EDGE + 260, 1660, 700, u, 0.9);
  // Mar de arriba: llega hasta el borde.
  ctx.fillStyle = hq.vgrad(ctx, 0, 640, SEA + 40, [[0, '#1d4ed8'], [1, '#38bdf8']]);
  ctx.beginPath(); ctx.moveTo(-60, 640); ctx.lineTo(EDGE - 120, 640); ctx.quadraticCurveTo(EDGE - 40, 700, EDGE - 60, 760); ctx.quadraticCurveTo(EDGE + 20, 800, EDGE - 40, SEA); ctx.lineTo(-60, SEA); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let x = -60; x < EDGE - 90; x += 20) ctx.lineTo(x, 670 + i * 32 + 5 * Math.sin(x * 0.03 + u * 3 + i)); ctx.stroke(); }
  // El barco se acerca al borde y la proa se asoma.
  const bx = 250 + 26 * u, tilt = u < c1 ? 0.02 * Math.sin(u * 2) : 0.03 + 0.1 * ease(clamp((u - c1) / 1.6));
  boat(ctx, bx, 805 + 6 * Math.sin(u * 2), 380, { tilt, hull: '#dc2626' });
  hq.toon(ctx, bx - 40, 720 + 6 * Math.sin(u * 2), 170, { ...HERO, t: u, seed: 3, armL: [2.6, 0.4], armR: [2.6, 0.4], eyes: 'wide', mouth: 'o', look: [1, 0.6], brows: 1 });
  // Pájaros que vuelan sobre el vacío.
  ctx.lineWidth = 5; ctx.strokeStyle = INK; for (const [x, y] of [[820, 640], [930, 700]]) { const f = Math.sin(u * 8 + x) * 8; ctx.beginPath(); ctx.moveTo(x - 30, y - f); ctx.quadraticCurveTo(x - 15, y - 18, x, y); ctx.quadraticCurveTo(x + 15, y - 18, x + 30, y - f); ctx.stroke(); }
}

// Corte bajo el mar: el agua fría pasa sobre un umbral y cae por la pendiente hasta el fondo.
const SURF = 560;
const slope = (x) => x < 360 ? 1020 + 20 * Math.sin(x * 0.02) : 1020 + 850 * ease(clamp((x - 360) / 640));
function underwater(ctx, o, t, { flow = 1, label = false } = {}) {
  const { W, H } = o;
  skyGrad(ctx, W, -80, SURF, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
  ctx.fillStyle = hq.vgrad(ctx, 0, SURF, H, [[0, '#1d4ed8'], [1, '#0b1640']]); ctx.fillRect(-60, SURF, W + 120, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, SURF + 6 * Math.sin(x * 0.02 + t * 2)); ctx.stroke();
  // Agua fría: más oscura, ocupa la cuenca de la izquierda y baja pegada a la pendiente.
  if (flow > 0) {
    const th = 150;
    ctx.save(); ctx.globalAlpha = flow;
    ctx.fillStyle = 'rgba(125,211,252,0.42)'; ctx.beginPath(); ctx.moveTo(-60, 860); for (let x = -60; x <= 1140; x += 20) ctx.lineTo(x, slope(x) - th + 12 * Math.sin(x * 0.03 - t * 4)); for (let x = 1140; x >= -60; x -= 20) ctx.lineTo(x, slope(x) + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(224,242,254,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -60; x <= 1140; x += 20) ctx.lineTo(x, slope(x) - th + 12 * Math.sin(x * 0.03 - t * 4)); ctx.stroke();
    // Partículas que bajan por la pendiente (más rápido donde es más empinada).
    const R = kit.rng(9); ctx.fillStyle = 'rgba(240,249,255,0.85)';
    for (let i = 0; i < 60; i++) { const ph = R(), off = 0.15 + R() * 0.7, p = (t * (0.18 + R() * 0.1) + ph) % 1, x = lerp(-40, 1120, p * p), y = slope(x) - th * off; ctx.beginPath(); ctx.arc(x, y, 4 + R() * 5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // Fondo marino.
  ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#57534e'], [1, '#292524']]);
  ctx.beginPath(); ctx.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, slope(x)); ctx.lineTo(W + 60, H + 60); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, slope(x)); ctx.stroke();
  boat(ctx, 560, SURF + 12 + 5 * Math.sin(t * 2), 300, { tilt: 0.03 * Math.sin(t * 1.5), hull: '#dc2626' });
  if (label) { hq.tag(ctx, 160, 820, 'AGUA FRÍA', { size: 36, fill: '#bae6fd' }); }
}

function balance(ctx, t, tip) {
  const px = 540, py = 640, L = 380, a = 0.28 * tip + 0.02 * Math.sin(t * 3) * tip;
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(px - 90, 1080); ctx.lineTo(px + 90, 1080); ctx.lineTo(px + 20, py); ctx.lineTo(px - 20, py); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  const ends = [-1, 1].map((sgn) => [px + sgn * L * Math.cos(a), py + sgn * L * Math.sin(a)]);
  ctx.lineWidth = 14; ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(...ends[0]); ctx.lineTo(...ends[1]); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  return ends.map(([x, y]) => { const pyy = y + 260; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 120, pyy); ctx.moveTo(x, y); ctx.lineTo(x + 120, pyy); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, pyy, 140, 26, 0, 0, Math.PI); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); return [x, pyy]; });
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  alta(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), c2 = cue(2), BASE = 1820, TOP = 440, PX = (BASE - TOP) / 3505;
    skyGrad(ctx, W, -80, H, [[0, '#0c4a6e'], [1, '#082f49']]);
    // Acantilado con la cascada que cae 3.5 km.
    const g = ease(clamp(local / 0.9));
    ctx.fillStyle = hq.vgrad(ctx, 0, TOP, BASE, [[0, '#57534e'], [1, '#292524']]); ctx.fillRect(-60, TOP + (1 - g) * 600, 300, BASE);
    fall(ctx, 230, 470, TOP + (1 - g) * 600, BASE, t, { c0: '#7dd3fc', c1: '#1e40af', streaks: 9 });
    mist(ctx, 360, BASE - 40, 420, t, 0.9);
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-60, BASE, W + 120, H);
    if (local >= c1) {
      const k = ease(clamp((local - c1) / 0.8)), yk = lerp(BASE, TOP, k);
      ctx.lineWidth = 8; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(560, BASE); ctx.lineTo(560, yk); ctx.stroke();
      for (let km = 0; km <= 3; km++) { const y = BASE - km * 1000 * PX; if (y >= yk) { ctx.beginPath(); ctx.moveTo(530, y); ctx.lineTo(590, y); ctx.stroke(); } }
      if (k > 0.9) hq.tag(ctx, 690, TOP + 20, '3.5 km', { size: 48, fill: '#fde047' });
    }
    if (local >= c2) {
      // Salto Ángel a la misma escala: 979 m.
      const k = ease(clamp((local - c2) / 0.5)), hA = 979 * PX * k;
      ctx.fillStyle = hq.vgrad(ctx, 0, BASE - hA, BASE, [[0, '#65a30d'], [1, '#3f6212']]); ctx.fillRect(760, BASE - hA, 360, hA);
      ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(760, BASE - hA, 360, hA);
      fall(ctx, 800, 850, BASE - hA, BASE, t, { c0: '#e0f2fe', c1: '#7dd3fc', streaks: 3 });
      if (k > 0.9) hq.tag(ctx, 900, BASE - hA - 50, 'SALTO ÁNGEL', { size: 34 });
      counter(ctx, '×3.5', 'EL SALTO ÁNGEL', { color: '#fde047' });
    } else if (local >= c1) counter(ctx, '3.5 km', 'DE CAÍDA', { color: '#fde047' });
    else counter(ctx, 'LA MÁS ALTA', 'DEL MUNDO', { color: '#7dd3fc' });
  },

  niagara(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#0f172a'], [1, '#1e3a5f']]);
    if (local < c1) {
      // 2,000 cataratas del Niágara chiquitas que se van llenando.
      const n = Math.round(2000 * ease(clamp(local / (c1 - 0.3)))), cols = 40, cw = 25, ch = 26, x0 = (W - cols * cw) / 2, y0 = 420;
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols), x = x0 + c * cw, y = y0 + r * ch;
        ctx.fillStyle = '#16a34a'; ctx.fillRect(x, y, cw - 3, 6); ctx.fillStyle = (i + Math.floor(t * 10)) % 5 ? '#7dd3fc' : '#e0f2fe'; ctx.fillRect(x + 4, y + 6, cw - 11, ch - 10);
      }
      counter(ctx, kit.nf(n), 'CATARATAS DEL NIÁGARA', { color: '#7dd3fc' });
    } else {
      // Balanza: todos los ríos del mundo contra la cascada.
      const k = ease(clamp((local - c1) / 0.7));
      const [[lx, ly], [rx, ry]] = balance(ctx, t, k);
      drawGlobe(ctx, lx, ly - 110, 100, { lon0: t * 20, lat0: 10 });
      ctx.fillStyle = hq.vgrad(ctx, 0, ry - 260, ry, [[0, '#38bdf8'], [1, '#1e40af']]); hq.roundRectPath(ctx, rx - 125, ry - 250, 250, 250, 24); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = rx - 110; x <= rx + 110; x += 10) ctx.lineTo(x, ry - 220 + i * 50 + 6 * Math.sin(x * 0.06 + t * 4 + i)); ctx.stroke(); }
      hq.tag(ctx, lx, ly + 70, 'TODOS LOS RÍOS', { size: 30 }); hq.tag(ctx, rx, ry + 70, 'LA CASCADA', { size: 30, fill: '#fde047' });
      counter(ctx, 'MÁS QUE', 'TODOS LOS RÍOS DEL MUNDO', { color: '#fde047' });
    }
  },

  invisible(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mar tranquilo: no se ve ni se oye nada.
      skyGrad(ctx, W, -80, 1000, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#2563eb'], [1, '#1e3a8a']]); ctx.fillRect(-60, 1000, W + 120, H);
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -60; x < W + 60; x += 20) ctx.lineTo(x, 1060 + i * 120 + 6 * Math.sin(x * 0.02 + t * 2 + i)); ctx.stroke(); }
      boat(ctx, 540, 1640 + 6 * Math.sin(t * 2), 520, { tilt: 0.02 * Math.sin(t * 1.4), hull: '#dc2626' });
      hq.toon(ctx, 480, 1520 + 6 * Math.sin(t * 2), 240, { ...HERO, t, seed: 5, armL: [1.0, 1.6], armR: [1.0, 1.6], eyes: 'open', mouth: 'flat', look: [0.5, 0], brows: 0.6 });
      for (const [x, y, s] of [[300, 760, 100], [780, 700, 120]]) kit.text(ctx, '?', x + 8 * Math.sin(t * 4 + x), y, { size: s, fill: '#fde047' });
      counter(ctx, '¿DÓNDE?', 'NO LA VERÍAS NI LA OIRÍAS', { color: '#ffffff' });
    } else {
      underwater(ctx, o, t, { flow: ease(clamp((local - c1) / 0.5)) });
      counter(ctx, 'BAJO EL MAR', 'AGUA QUE CAE DENTRO DEL AGUA', { color: '#7dd3fc' });
    }
  },

  porque(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Pecera: agua tibia y, desde el Polo Norte, agua helada que baja y se queda al fondo.
      skyGrad(ctx, W, -80, H, [[0, '#e0f2fe'], [1, '#94a3b8']]);
      const k = clamp(local / (c1 - 0.2)), X0 = 140, X1 = 940, Y0 = 760, Y1 = 1780;
      ctx.fillStyle = 'rgba(251,146,60,0.35)'; ctx.fillRect(X0, Y0 + 60, X1 - X0, Y1 - Y0 - 60);
      const cy = lerp(Y1, Y1 - 360, ease(k));
      ctx.fillStyle = 'rgba(30,64,175,0.85)'; ctx.beginPath(); ctx.moveTo(X0, Y1); for (let x = X0; x <= X1; x += 20) ctx.lineTo(x, cy + 14 * Math.sin(x * 0.02 + t * 2)); ctx.lineTo(X1, Y1); ctx.closePath(); ctx.fill();
      // Chorro frío que entra por la izquierda y baja.
      ctx.strokeStyle = 'rgba(30,64,175,0.9)'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 560); ctx.quadraticCurveTo(260, 700, 240, cy); ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
      // Bloque de hielo del Polo.
      ctx.fillStyle = '#e0f2fe'; hq.roundRectPath(ctx, 40, 430, 240, 150, 16); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
      hq.tag(ctx, 160, 400, 'POLO NORTE', { size: 30 });
      hq.tag(ctx, 760, 700, 'TIBIA', { size: 34, fill: '#fdba74' });
      if (k > 0.4) hq.tag(ctx, 540, Math.min(1700, cy + 100), 'FRÍA', { size: 40, fill: '#bae6fd' });
      counter(ctx, 'PESA MÁS', 'EL AGUA MUY FRÍA', { color: '#7dd3fc' });
    } else {
      underwater(ctx, o, t, { flow: 1, label: true });
      const k = clamp((local - c1) / 1.2), x = lerp(200, 1000, k);
      ctx.save(); ctx.globalAlpha = 0.9; kit.text(ctx, '→', x, slope(x) - 200, { size: 110, fill: '#bae6fd' }); ctx.restore();
      counter(ctx, 'AL FONDO', 'SE HUNDE', { color: '#7dd3fc' });
    }
  },

  existe(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
      const R = 430, lon0 = -32 + 3 * local, lat0 = 55, cy = 820;
      drawGlobe(ctx, 540, cy, R, { lon0, lat0 });
      const [x, y] = project(-27, 66, lon0, lat0, R), [gx, gy] = project(-42, 72, lon0, lat0, R), [ix, iy] = project(-18.5, 65, lon0, lat0, R);
      hq.tag(ctx, 540 + gx - 40, cy + gy - 40, 'GROENLANDIA', { size: 30 });
      hq.tag(ctx, 540 + ix + 90, cy + iy + 70, 'ISLANDIA', { size: 30 });
      pin(ctx, 540 + x, cy + y, '', { t, size: 34 });
      counter(ctx, 'YA EXISTE', 'BAJO EL MAR', { color: '#fde047' });
    } else {
      underwater(ctx, o, t, { flow: 1 });
      hq.toon(ctx, 520, SURF - 60 + 5 * Math.sin(t * 2), 150, { ...HERO, t, seed: 9, armL: [2.6, 0.4], armR: [0.4, 0.4], eyes: 'wide', mouth: 'o', look: [0.4, 1], brows: 1 });
      counter(ctx, 'SECRETA', 'CASI NADIE LA CONOCE', { color: '#fde047' });
    }
  },
};
