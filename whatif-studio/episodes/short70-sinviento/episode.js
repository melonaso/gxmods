// Short 70: ¿y si dejara de soplar el viento?  (SERIE EL AIRE · 4)
// El viento es aire que se mueve de donde hay más presión a donde hay menos; lleva las nubes del mar a tierra, reparte
// el calor del ecuador hacia los polos y se lleva el humo de las ciudades. Final real (NASA, satélite CALIPSO): cada año
// el viento cruza el Atlántico con ~182 millones de toneladas de polvo del Sahara; ~27.7 millones caen en el Amazonas
// y traen ~22,000 toneladas de fósforo, un abono que la lluvia le quita a la selva.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, cloud, rain, sea, cracks, bushyTree, tower, puff, HERO } from '../../engine2d/props.js';
import { drawGlobe, project, geoBlob, geoArrow } from '../../engine2d/earth.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.save();
  hq.camera(ctx, 1 + 0.05 * Math.min(1, local / s.dur), 540, 760);
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.06, vig: 0.3 });
  return {};
}

function windLines(ctx, W, y0, y1, t, a = 1, n = 9) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const y = y0 + ((i * 97) % (y1 - y0)), x = ((i * 233 + t * 900) % (W + 400)) - 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 90, y - 18, x + 180, y); ctx.stroke(); }
  ctx.restore();
}

/** Bandera en un asta: w=1 ondea con viento, w=0 cuelga. */
function flag(ctx, x, top, base, w, t) {
  ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, top - 20); ctx.stroke(); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8; ctx.stroke();
  const wave = (u) => w * 18 * Math.sin(u * 6 - t * 9) * u;
  const fx = (u, v) => lerp(x + 8 + 30 * u * (1 - v * 0.3), x + 8 + 240 * u, w), fy = (u, v) => lerp(top + v * 120 + 150 * u, top + v * 130 + wave(u), w);
  for (const [v0, v1, col] of [[0, 0.5, '#22c55e'], [0.5, 1, '#1e3a8a']]) {
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const u = i / 12; i ? ctx.lineTo(fx(u, v0), fy(u, v0)) : ctx.moveTo(fx(u, v0), fy(u, v0)); }
    for (let i = 12; i >= 0; i--) { const u = i / 12; ctx.lineTo(fx(u, v1), fy(u, v1)); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
}

function kite(ctx, x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(60, 0); ctx.lineTo(0, 110); ctx.lineTo(-60, 0); ctx.closePath();
  ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, 110); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 110); for (let i = 1; i <= 6; i++) ctx.lineTo(14 * Math.sin(i * 1.4), 110 + i * 26); ctx.stroke();
  for (let i = 1; i <= 3; i++) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(14 * Math.sin(i * 2 * 1.4), 110 + i * 52, 9, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** Franja de latitudes (latA..latB) en la cara visible del globo; usar dentro de opts.extra. */
function band(ctx, latA, latB, lon0, lat0, R, fill) {
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const [x, y] = project(lon0 - 89 + (178 * i) / 40, latA, lon0, lat0, R); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  for (let i = 40; i >= 0; i--) { const [x, y] = project(lon0 - 89 + (178 * i) / 40, latB, lon0, lat0, R); ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function smogCloud(ctx, x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#78716c';
  for (const [dx, dy, r] of [[-0.6, 0.1, 0.4], [-0.2, -0.15, 0.5], [0.3, -0.05, 0.45], [0.7, 0.12, 0.35]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el viento se corta de golpe: el papalote ya va cayendo y la bandera se desinfla.
    const c1 = cue(1), still = ease((local + 0.25) / 0.8), w = 1 - still;
    sky(ctx, W, 0, 1150, '#7dd3fc', '#f0f9ff');
    sunDisc(ctx, 900, 560, 50, t);
    cloud(ctx, 300 + 200 * Math.min(local, 0.2), 560, 100, '#ffffff');
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(880 + i * 150, 1150); ctx.rotate(w * (0.18 + 0.06 * Math.sin(t * 7 + i))); bushyTree(ctx, 0, 0, 260, { seed: 5 + i }); ctx.restore(); }
    flag(ctx, 150, 640, 1150, w, t);
    windLines(ctx, W, 520, 1100, t, w);
    const kx = lerp(760, 700, still), ky = lerp(560 + 20 * Math.sin(t * 3), 1080, still), kr = lerp(0.25 * Math.sin(t * 2), 1.3, still);
    hq.toon(ctx, 480, 1130, 360, { ...HERO, t, seed: 1, armR: [1.9, -0.3], armL: [0.3, 0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -1],
      hold: (c, h) => { const [hx, hy] = h.R; c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(lerp(hx + 100, hx + 60, still), lerp(hy - 300, hy + 80, still), kx - 480, ky + 20 - 1130); c.stroke(); c.restore(); } });
    kite(ctx, kx, ky, kr);
    if (still > 0.97 && still < 1) puff(ctx, kx, 1110, (still - 0.97) / 0.03, 70, '#d6d3d1');
    if (local > c1 + 0.2) hq.bubble(ctx, 380, 600, 380, 96, 460, 740, '¿Y EL VIENTO?', { size: 44 });
  },

  nubes(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mar a la izquierda, tierra a la derecha: las nubes llueven en el mar y no avanzan.
      sky(ctx, W, 0, 1000, '#93c5fd', '#e0f2fe');
      sea(ctx, W, H, 1000, t, {});
      ctx.beginPath(); ctx.moveTo(560, H); ctx.lineTo(620, 990); ctx.quadraticCurveTo(820, 960, W, 980); ctx.lineTo(W, H); ctx.closePath();
      ctx.fillStyle = hq.vgrad(ctx, 0, 960, H, [[0, '#d6a95c'], [1, '#92400e']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      cracks(ctx, 660, 1010, 1060, 1120, 3, 1, 10);
      for (const x of [760, 940]) { ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, 985); ctx.quadraticCurveTo(x + 10, 930, x + 40, 920); ctx.stroke(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 6; ctx.stroke(); }
      ctx.save(); ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = 40 + ((i * 157.3) % 500), y = 660 + ((i * 263.7 + t * 1300) % 340); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 36); ctx.stroke(); } ctx.restore();
      for (const [x, y, sz] of [[160, 620, 130], [420, 580, 150]]) cloud(ctx, x + 4 * Math.sin(t * 2), y, sz, '#cbd5e1');
      sunDisc(ctx, 880, 560, 50, t);
      kit.text(ctx, 'MAR', 260, 930, { size: 50, fill: '#e0f2fe' });
      kit.text(ctx, 'TIERRA', 860, 880, { size: 50, fill: '#fef3c7' });
      hq.tag(ctx, 540, 410, 'LAS NUBES NO SE MUEVEN', { size: 48, fill: '#ffffff' });
    } else {
      // Tierra adentro: campo seco, plantas marchitas, el protagonista sudando.
      sky(ctx, W, 0, 1080, '#fde68a', '#fef3c7');
      sunDisc(ctx, 820, 600, 70, t);
      ground(ctx, W, H, 1080, '#d6a95c', '#92400e');
      cracks(ctx, 40, 1100, 1040, 1700, 9, 1, 18);
      for (let i = 0; i < 4; i++) { const x = 120 + i * 260; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, 1080); ctx.quadraticCurveTo(x + 6, 990, x + 50, 985 + (i % 2) * 20); ctx.stroke(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 6; ctx.stroke(); }
      hq.toon(ctx, 480, 1070, 340, { ...HERO, t, seed: 2, armR: [2.4, 1.2], armL: [0.3, 0.2], eyes: 'closed', mouth: 'o', brows: -1, blush: 0.9 });
      ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; ctx.beginPath(); ctx.arc(560 + i * 18, 760 + u * 120, 9, 0, TAU); ctx.fill(); }
      hq.tag(ctx, 540, 410, 'SIN LLUVIA TIERRA ADENTRO', { size: 46, fill: '#fde68a' });
    }
  },

  calor(ctx, o) {
    const { W, H, local, t } = o;
    // El ecuador se pone rojo y los polos azules: el viento ya no los mezcla.
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(0, 0, W, H);
    const k = ease((local - 0.3) / 1.6), lon0 = -40 + t * 6, lat0 = 8, cx = 520, cy = 740, R = 270;
    drawGlobe(ctx, cx, cy, R, { lon0, lat0, extra: (c, RR) => {
      band(c, -18, 18, lon0, lat0, RR, `rgba(239,68,68,${0.6 * k})`);
      band(c, 50, 89, lon0, lat0, RR, `rgba(96,165,250,${0.7 * k})`);
      band(c, -50, -89, lon0, lat0, RR, `rgba(96,165,250,${0.7 * k})`);
    } });
    // Flechas del viento (ecuador → polos) tachadas.
    const a = clamp((local - 0.8) / 0.5);
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a;
      for (const sgn of [-1, 1]) {
        ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(cx, cy, R + 45, -0.2 * sgn - (sgn > 0 ? 0 : Math.PI), -0.95 * sgn - (sgn > 0 ? 0 : Math.PI), sgn > 0); ctx.stroke();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 10; ctx.stroke();
      }
      ctx.restore();
      const xk = ease((local - 1.3) / 0.4);
      if (xk > 0) for (const [x, y] of [[cx + (R + 45) * Math.cos(-0.6), cy + (R + 45) * Math.sin(-0.6)], [cx - (R + 45) * Math.cos(-0.6), cy + (R + 45) * Math.sin(-0.6)]]) {
        ctx.save(); ctx.translate(x, y); ctx.scale(xk, xk); ctx.lineCap = 'round';
        for (const [w, c] of [[24, INK], [14, '#ef4444']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-34, -34); ctx.lineTo(34, 34); ctx.moveTo(34, -34); ctx.lineTo(-34, 34); ctx.stroke(); }
        ctx.restore();
      }
    }
    kit.text(ctx, 'MÁS CALOR', 930, 750, { size: 40, fill: '#fca5a5' });
    kit.text(ctx, 'MÁS FRÍO', 930, 600, { size: 40, fill: '#93c5fd' });
    kit.text(ctx, 'MÁS FRÍO', 930, 960, { size: 40, fill: '#93c5fd' });
    hq.tag(ctx, 540, 410, 'EL CALOR YA NO SE REPARTE', { size: 46, fill: '#fde68a' });
  },

  smog(ctx, o) {
    const { W, H, local, t } = o;
    // Ciudad: el humo de chimeneas y coches sube y se queda; el cielo se pone café.
    const k = ease(local / 2.6);
    sky(ctx, W, 0, 1100, mixc('#7dd3fc', '#a8a29e', k), mixc('#f0f9ff', '#d6d3d1', k));
    sunDisc(ctx, 860, 540, 50, t, 1 - 0.7 * k);
    for (let i = 0; i < 7; i++) tower(ctx, 30 + i * 150, 1100, 120, 6 + (i * 5) % 9, ['#94a3b8', '#64748b', '#cbd5e1'][i % 3], 30);
    // Chimenea.
    hq.roundRectPath(ctx, 900, 760, 60, 340, 6); ctx.fillStyle = '#b91c1c'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 6; i++) { const u = (t * 0.35 + i / 6) % 1; smogCloud(ctx, 930 - u * 500, 720 - u * 140, 60 + u * 80, 0.6 * (1 - u * 0.3)); }
    // Capa de humo que se queda encima de la ciudad.
    for (let i = 0; i < 5; i++) smogCloud(ctx, 120 + i * 220 + 10 * Math.sin(t + i), 560 + (i % 2) * 40, 150, 0.55 * k);
    ground(ctx, W, H, 1100, '#475569', '#1e293b');
    hq.toon(ctx, 300, 1090, 320, { ...HERO, t, seed: 3, armL: [1.7, 1.6], armR: [0.4, 0.3], eyes: 'closed', mouth: 'o', brows: -1 });
    hq.tag(ctx, 540, 410, 'EL HUMO SE QUEDA', { size: 52, fill: '#e7e5e4' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Globo: una nube de polvo cruza el Atlántico del Sahara al Amazonas.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(0, 0, W, H);
      const k = ease((local - 0.3) / 1.8), lon0 = -22, lat0 = 6;
      drawGlobe(ctx, 540, 760, 300, { lon0, lat0, extra: (c, R) => {
        geoBlob(c, 10, 21, 22, 9, lon0, lat0, R, 'rgba(234,179,8,0.55)');
        geoBlob(c, -62, -4, 14, 9, lon0, lat0, R, 'rgba(21,128,61,0.75)');
        for (let i = 0; i < 26; i++) { const u = ((i / 26) + t * 0.15) % 1; if (u > k) continue; const lon = lerp(5, -55, u), lat = lerp(16, 0, u) + 4 * Math.sin(i * 2.3); const [x, y, v] = project(lon, lat, lon0, lat0, R); if (!v) continue; c.fillStyle = 'rgba(253,230,138,0.9)'; c.beginPath(); c.arc(x, y, 8 + (i % 3) * 3, 0, TAU); c.fill(); }
        if (k > 0.2) geoArrow(c, 9, 4, lerp(4, -52, k), lon0, lat0, R, { color: '#fde68a', lw: 12 });
      } });
      kit.text(ctx, 'SAHARA', 800, 610, { size: 42, fill: '#fde68a' });
      kit.text(ctx, 'AMAZONAS', 260, 960, { size: 42, fill: '#86efac' });
      hq.tag(ctx, 540, 410, 'DEL SAHARA AL AMAZONAS', { size: 48, fill: '#fde68a' });
    } else {
      // Selva: el polvo cae como abono y los árboles crecen.
      const k = ease((local - c1) / 2.0);
      sky(ctx, W, 0, 1120, '#a8a29e', '#fef3c7');
      ctx.fillStyle = 'rgba(253,230,138,0.85)';
      for (let i = 0; i < 40; i++) { const x = (i * 137) % W, y = 480 + ((i * 89 + t * 120) % 620); ctx.beginPath(); ctx.arc(x, y, 5 + (i % 3) * 2, 0, TAU); ctx.fill(); }
      ground(ctx, W, H, 1120, '#15803d', '#052e16');
      for (let i = 0; i < 6; i++) bushyTree(ctx, 70 + i * 190, 1130, lerp(220, 340, k) + (i % 2) * 60, { seed: 20 + i, leaf: '#16a34a' });
      hq.tag(ctx, 540, 410, '28 MILLONES DE TONELADAS AL AÑO', { size: 40, fill: '#fde68a' });
      hq.tag(ctx, 540, 510, 'ABONAN LA SELVA', { size: 44, fill: '#86efac' });
    }
  },
};
