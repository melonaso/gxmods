// Short 85 (El hielo · 6): ¿y si volviera la Edad de Hielo?
// Datos: en el Último Máximo Glacial (~20,000 años) la capa Laurentida cubría Canadá y el norte de EE. UU. con hasta
// ~3 km de espesor; su borde sur llegó a ~39–41° N (Long Island, Nueva York; Chicago quedó bajo el hielo). El mar estaba
// ~120 m más abajo: Beringia unía Asia y América. A México no llegó la capa, pero los glaciares de los volcanes bajaron y
// en el Valle de México vivían mamuts. 2019: en Tultepec (Edomex) el INAH halló trampas excavadas por humanos con más de
// 800 huesos de al menos 14 mamuts.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, bushyTree } from '../../engine2d/props.js';
import { drawGlobe, project } from '../../engine2d/earth.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, ridge, snowfall, iceBlock, lightWash } from '../../engine2d/fx.js';
import { tower, volcano, ruler, MEXICO } from '../../engine2d/maps.js';
const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.32 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

// Mamut caminando, con los pies en (x, y).
function mammoth(ctx, x, y, s, t, { dir = 1, walk = 1, seed = 0, fur = '#7c4a2a', bones = false } = {}) {
  const ph = t * 5 * walk + seed;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  hq.groundShadow(ctx, 0, 0, 160, 0.3);
  const dark = hq.shade(fur, -0.25);
  const leg = (lx, off, col) => { ctx.save(); ctx.translate(lx, -120); ctx.rotate(Math.sin(ph + off) * 0.22 * walk); hq.roundRectPath(ctx, -24, 0, 48, 122, 18); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.restore(); };
  leg(-90, Math.PI, dark); leg(70, 0, dark);
  // Cola.
  ctx.beginPath(); ctx.moveTo(-150, -200); ctx.quadraticCurveTo(-185, -170 + 8 * Math.sin(ph), -175, -130); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6;
  // Cuerpo con joroba y flecos de pelo.
  ctx.beginPath(); ctx.moveTo(-160, -150); ctx.quadraticCurveTo(-175, -280, -60, -300); ctx.quadraticCurveTo(40, -330, 110, -290); ctx.quadraticCurveTo(150, -200, 130, -120);
  for (let xx = 130; xx >= -160; xx -= 22) ctx.lineTo(xx - 11, -95 + 10 * Math.sin(xx * 0.4)); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -330, -95, [[0, hq.shade(fur, 0.15)], [1, dark]]); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const xx = -130 + i * 30; ctx.beginPath(); ctx.moveTo(xx, -260 + Math.abs(i - 5) * 6); ctx.lineTo(xx - 6, -170); ctx.stroke(); } ctx.lineWidth = 6; ctx.strokeStyle = INK;
  leg(-60, Math.PI * 0.5, fur); leg(100, Math.PI * 1.5, fur);
  // Cabeza abombada.
  ctx.beginPath(); ctx.arc(150, -250, 72, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -330, -180, [[0, hq.shade(fur, 0.2)], [1, fur]]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(118, -236, 22, 34, -0.3, 0, TAU); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
  // Trompa.
  const sw = 10 * Math.sin(ph * 0.7);
  ctx.beginPath(); ctx.moveTo(200, -225); ctx.quadraticCurveTo(245 + sw, -140, 205 + sw, -40); ctx.lineWidth = 40; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = fur; ctx.stroke();
  // Colmillos.
  ctx.beginPath(); ctx.moveTo(185, -195); ctx.quadraticCurveTo(300, -150, 250, -70); ctx.lineWidth = 20; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#fef3c7'; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(175, -262, 7, 0, TAU); ctx.fill();
  ctx.restore();
  void bones;
}
// Cráneo de mamut con colmillos (fósil).
function skull(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 46, 0, 0, TAU); ctx.fillStyle = '#e7d8b8'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#57534e'; ctx.beginPath(); ctx.ellipse(-18, -6, 10, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(22, -6, 10, 12, 0, 0, TAU); ctx.fill();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 20, 30); ctx.quadraticCurveTo(sd * 90, 110, sd * 30, 150); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#f5efe0'; ctx.stroke(); }
  ctx.restore();
}
function bone(ctx, x, y, L, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.lineTo(L / 2, 0); ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#e7d8b8'; ctx.stroke();
  for (const sd of [-1, 1]) for (const dy of [-8, 8]) { ctx.beginPath(); ctx.arc(sd * L / 2, dy, 11, 0, TAU); ctx.fillStyle = '#e7d8b8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}
// Polígono geográfico proyectado (todos sus puntos visibles en estas vistas).
function geoPoly(ctx, pts, lon0, lat0, R) { ctx.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = project(lo, la, lon0, lat0, R); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); }
const P = (lo, la, lon0, lat0, R, cx, cy) => { const [x, y] = project(lo, la, lon0, lat0, R); return [cx + x, cy + y]; };
// Capa Laurentida + Cordillerana (aprox., Último Máximo Glacial).
const ICE = [[-168, 70], [-150, 64], [-140, 60], [-131, 53], [-124, 48], [-118, 48.5], [-110, 48.5], [-102, 47], [-97, 44], [-93, 41.5], [-89, 38.8], [-85, 38.6], [-82, 39.8], [-78, 41.2], [-74, 40.6], [-71, 41.3], [-68, 43.5], [-64, 44], [-58, 46.5], [-53, 49], [-55, 54], [-61, 60], [-64, 66], [-72, 74], [-90, 80], [-115, 79], [-135, 74], [-155, 72]];
const BERINGIA = [[-188, 64], [-185, 66.3], [-178, 66.6], [-171, 66.2], [-166, 66.4], [-162, 65.6], [-161, 63.5], [-163, 60.5], [-166, 58.6], [-171, 59.6], [-177, 61.2], [-183, 62.4]];

// Glaciar visto de lado que avanza hacia la derecha; fx = frente.
function glacier(ctx, fx, base, t) {
  const path = () => { ctx.beginPath(); ctx.moveTo(-80, -100); ctx.lineTo(fx - 560, -100); ctx.quadraticCurveTo(fx - 330, 300, fx - 140, 560); ctx.quadraticCurveTo(fx - 40, 720, fx - 30, 900); ctx.lineTo(fx, base); ctx.lineTo(-80, base); ctx.closePath(); };
  path(); ctx.fillStyle = hq.vgrad(ctx, 0, 0, base, [[0, '#ffffff'], [0.5, '#f0f9ff'], [0.85, '#dbeafe'], [1, '#bfdbfe']]); ctx.fill();
  ctx.save(); path(); ctx.clip();
  // Cara del frente más oscura y grietas.
  ctx.fillStyle = 'rgba(59,130,246,0.22)'; ctx.beginPath(); ctx.moveTo(fx - 560, -100); ctx.quadraticCurveTo(fx - 330, 300, fx - 140, 560); ctx.quadraticCurveTo(fx - 40, 720, fx - 30, 900); ctx.lineTo(fx, base); ctx.lineTo(fx - 160, base); ctx.quadraticCurveTo(fx - 200, 700, fx - 330, 500); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,64,175,0.35)'; ctx.lineWidth = 4; const R = kit.rng(3);
  for (let i = 0; i < 26; i++) { const x = fx - 40 - R() * 700, y = 80 + R() * (base - 120); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 - R() * 16, y + 60 + R() * 90); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(100,116,139,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const y = 140 + i * 105; ctx.beginPath(); ctx.moveTo(-80, y); for (let x = -80; x <= fx; x += 40) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + i)); ctx.stroke(); }
  ctx.restore();
  path(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // Nieve que vuela del borde.
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 10; i++) { const u = fr(t * 0.6 + i / 10); ctx.globalAlpha = 0.7 * (1 - u); ctx.beginPath(); ctx.arc(fx - 300 + u * 500, 300 + i * 50 + u * 80, 20 + u * 40, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}
function capClipNorth(ctx, R, lat, lon0, lat0) {
  // Región al norte del paralelo lat (todo visible en estas vistas cercanas): arco + borde superior lejano.
  const pts = []; for (let lo = -200; lo <= 0; lo += 2) pts.push(project(lo, lat, lon0, lat0, R));
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(pts[pts.length - 1][0], -4000); ctx.lineTo(pts[0][0], -4000); ctx.closePath();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Una pared de hielo de kilómetros avanza sobre los rascacielos y los tumba.
    const c1 = cue(1), base = 1060, fx = lerp(470, 700, ease(clamp(local / 3.2)));
    ctx.save(); kit.shake(ctx, 4, t); hq.camera(ctx, 1.03 + 0.03 * clamp(local / 3), 600, 900);
    skyGrad(ctx, W, -60, base, [[0, '#334155'], [0.6, '#64748b'], [1, '#cbd5e1']]);
    cloudBands(ctx, W, t, 300, { a: 0.6, seed: 4, color: '30,41,59' });
    // Ciudad: rascacielos; los que alcanza el hielo se inclinan y caen.
    const blds = [[380, 90, 360, '#94a3b8'], [470, 110, 470, '#cbd5e1'], [580, 80, 300, '#a8a29e'], [660, 120, 560, '#e2e8f0'], [780, 90, 380, '#94a3b8'], [870, 110, 430, '#cbd5e1'], [980, 100, 330, '#a8a29e']];
    for (const [x, w, h, col] of blds) {
      if (x + w < fx - 40) continue;
      const over = clamp((fx + 30 - x) / 140);
      ctx.save(); ctx.translate(x + w, base); ctx.rotate(over * 0.9); ctx.translate(-(x + w), -base);
      tower(ctx, x, base, w, h, { color: col, seed: x, lit: 0.3, win: '#fde68a' }); ctx.fillStyle = '#ffffff'; hq.roundRectPath(ctx, x - 4, base - h - 10, w + 8, 14, 7); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = hq.vgrad(ctx, 0, base, H, [[0, '#e2e8f0'], [1, '#94a3b8']]); ctx.fillRect(-60, base, W + 120, H);
    glacier(ctx, fx, base, t);
    // Escombros de hielo y concreto en el frente.
    for (let i = 0; i < 6; i++) { const x = fx - 20 + i * 26, y = base - 10 - (i % 3) * 22; iceBlock(ctx, [[x - 30, y + 30], [x - 10, y - 20], [x + 30, y - 10], [x + 26, y + 30]], { lines: 2, seed: i + 3 }); }
    ctx.restore();
    // Protagonista abajo, mirando hacia arriba.
    hq.toon(ctx, 800, 1890, 540, { ...HEROC, t, seed: 3, armL: [2.5, 0.5], armR: [2.4, 0.6], eyes: 'wide', mouth: 'o', brows: 1, look: [-0.8, -1] });
    snowfall(ctx, W, H, t, { n: 120, wind: 140 });
    if (local > c1 - 0.1) hq.bubble(ctx, 340, 1440, 500, 100, 700, 1400, '¿HASTA MÉXICO?', { size: 50 });
  },

  canada(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mapa: la capa de hielo baja desde el Ártico y tapa Canadá; se marcan los 3 km de alto.
      const lon0 = -98, lat0 = 44, R = 600, cx = 560, cy = 800, F = lerp(84, 38, ease(clamp(local / 2.4)));
      skyGrad(ctx, W, -60, H, [[0, '#0b1226'], [1, '#1e293b']]);
      drawGlobe(ctx, cx, cy, R, { lon0, lat0, land: '#65a30d', ocean: '#1d4ed8', extra: (c, r) => {
        geoPoly(c, MEXICO, lon0, lat0, r); c.fillStyle = '#84cc16'; c.fill();
        c.save(); capClipNorth(c, r, F, lon0, lat0); c.clip();
        geoPoly(c, ICE, lon0, lat0, r); const g = c.createRadialGradient(-60, -300, 40, -60, -300, 700); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bfdbfe'); c.fillStyle = g; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(15,23,42,0.6)'; c.stroke();
        c.restore();
      } });
      // Domo: sombreado radial para que se vea como montaña.
      const [dx, dy] = P(-95, 58, lon0, lat0, R, cx, cy); hq.glow(ctx, dx, dy, 220, 'rgba(255,255,255,A)', 0.35 * clamp(local / 1.5));
      hq.tag(ctx, dx, dy - 20, 'CANADÁ', { size: 40, fill: '#e0f2fe' });
      const hk = clamp((local - 1.4) / 1.2); if (hk > 0) { ruler(ctx, 80, 1100, 480 * ease(hk), 48, '', { w: 64, every: 5 }); hq.tag(ctx, 112, 1100 - 480 * ease(hk) - 46, '3 km', { size: 44, fill: '#fde047' }); }
      counter(ctx, '3 km DE ALTO', 'UNA MONTAÑA DE HIELO', { color: '#bae6fd' });
    } else {
      // Corte: el domo de hielo de 3 km encima de Chicago y Nueva York (se ven enterradas a través del hielo).
      const k = ease(clamp((local - c1) / 1.0)), base = 1080, kmPx = 200;
      skyGrad(ctx, W, -60, base, [[0, '#475569'], [1, '#cbd5e1']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, base, H, [[0, '#78716c'], [1, '#292524']]); ctx.fillRect(-60, base, W + 120, H);
      const skyline = (x0, n, seed, label) => { const R = kit.rng(seed); for (let i = 0; i < n; i++) { const h = 50 + R() * 90, w = 22 + R() * 14; ctx.fillStyle = '#334155'; ctx.fillRect(x0 + i * 26, base - h, w, h); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(x0 + i * 26, base - h, w, h); } return label; };
      skyline(260, 7, 4); skyline(640, 8, 9);
      // Domo de hielo translúcido.
      const top = base - 3 * kmPx * k;
      ctx.beginPath(); ctx.moveTo(-80, base); ctx.lineTo(-80, top + 40); ctx.quadraticCurveTo(200, top - 20, 520, top + 90); ctx.quadraticCurveTo(820, top + 220, 900, base - 140 * k); ctx.quadraticCurveTo(930, base - 40, 950, base); ctx.closePath();
      ctx.fillStyle = 'rgba(224,242,254,0.62)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(59,130,246,0.3)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-80, top + 80 + i * 70); ctx.quadraticCurveTo(500, top + 100 + i * 80, 960, base - 60 + i * 4); ctx.stroke(); } ctx.restore();
      ruler(ctx, 990, base, 3 * kmPx * k, kmPx / 2, '', { w: 60, every: 2 }); hq.tag(ctx, 1010, base - 3 * kmPx * k - 44, '3 km', { size: 40, fill: '#fde047' });
      if (k > 0.6) { hq.tag(ctx, 350, base - 160, 'CHICAGO', { size: 40, fill: '#ffffff' }); hq.tag(ctx, 740, base - 160, 'NUEVA YORK', { size: 40, fill: '#ffffff' }); }
      // Un rascacielos de verdad a escala para comparar (Empire State, 443 m).
      hq.tag(ctx, 540, 1430, 'LOS RASCACIELOS: CASI NADA', { size: 40, fill: '#e2e8f0' });
      counter(ctx, 'ENTERRADAS', 'NUEVA YORK Y CHICAGO', { color: '#bae6fd' });
      snowfall(ctx, W, H, t, { n: 60, wind: 80 });
    }
  },

  mar(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Estrecho de Bering: el mar baja 120 m, aparece un puente de tierra y se cruza caminando de Asia a América.
    const c1 = cue(1), lon0 = -172, lat0 = 63, R = 2300, cx = 540, cy = 800, k = ease(clamp(local / 1.6));
    skyGrad(ctx, W, -60, H, [[0, '#0b1226'], [1, '#1e293b']]);
    drawGlobe(ctx, cx, cy, R, { lon0, lat0, glow: false, land: '#a3a35a', ocean: '#1d4ed8', extra: (c, r) => {
      geoPoly(c, BERINGIA, lon0, lat0, r); c.fillStyle = `rgba(96,165,250,${1 - k})`; c.fill();
      c.save(); c.globalAlpha = k; geoPoly(c, BERINGIA, lon0, lat0, r); c.fillStyle = '#c3b48a'; c.fill(); c.lineWidth = 5; c.strokeStyle = 'rgba(15,23,42,0.7)'; c.stroke(); c.restore();
    } });
    const [ax, ay] = P(-183, 65.2, lon0, lat0, R, cx, cy), [bx, by] = P(-161, 64.6, lon0, lat0, R, cx, cy);
    hq.tag(ctx, ax - 60, ay - 170, 'ASIA', { size: 46, fill: '#fde68a' }); hq.tag(ctx, bx + 40, by - 170, 'AMÉRICA', { size: 46, fill: '#fde68a' });
    if (local < c1) counter(ctx, `−${Math.round(120 * k)} m`, 'EL MAR BAJA', { color: '#bae6fd' });
    else {
      const u = ease(clamp((local - c1) / 1.8));
      ctx.save(); ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2, ay + 40, bx, by); ctx.stroke(); ctx.restore();
      const qx = lerp(ax, bx, u), qy = lerp(ay, by, u) + 40 * Math.sin(u * Math.PI) * 0.5;
      mammoth(ctx, qx - 70, qy + 12, 0.42, t, { seed: 1 });
      hq.toon(ctx, qx + 60, qy + 12, 170, { ...HEROC, t, seed: 4, armL: [0.4 + 0.3 * Math.sin(t * 9), 0.3], armR: [0.4 - 0.3 * Math.sin(t * 9), 0.3], legs: 0.05 * Math.sin(t * 9), eyes: 'happy', mouth: 'smile', look: [1, 0] });
      counter(ctx, 'A PIE', 'DE ASIA A AMÉRICA');
    }
  },

  mexico(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mapa: el borde del hielo se queda en EE. UU.; México sin hielo, pero con un termómetro que baja.
      const lon0 = -98, lat0 = 40, R = 600, cx = 560, cy = 760, k = ease(clamp(local / 1.6));
      skyGrad(ctx, W, -60, H, [[0, '#0b1226'], [1, '#1e293b']]);
      drawGlobe(ctx, cx, cy, R, { lon0, lat0, land: '#65a30d', ocean: '#1d4ed8', extra: (c, r) => {
        geoPoly(c, MEXICO, lon0, lat0, r); c.fillStyle = '#facc15'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
        geoPoly(c, ICE, lon0, lat0, r); c.fillStyle = '#f1f5f9'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(15,23,42,0.7)'; c.stroke();
        c.fillStyle = `rgba(186,230,253,${0.35 * k})`; c.fillRect(-r, -r, 2 * r, 2 * r);
      } });
      const [mx, my] = P(-102, 24, lon0, lat0, R, cx, cy), [ix, iy] = P(-100, 50, lon0, lat0, R, cx, cy);
      hq.tag(ctx, ix, iy, 'HASTA AQUÍ LLEGA EL HIELO', { size: 38, fill: '#e0f2fe' });
      hq.tag(ctx, mx, my, 'MÉXICO', { size: 44, fill: '#fde68a' });
      // Termómetro.
      const tx = 960, ty = 1060; hq.roundRectPath(ctx, tx - 30, ty - 330, 60, 350, 30); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); const lv = lerp(0.75, 0.25, k); ctx.fillStyle = '#60a5fa'; ctx.fillRect(tx - 13, ty - 10 - 290 * lv, 26, 290 * lv + 12); ctx.beginPath(); ctx.arc(tx, ty + 20, 40, 0, TAU); ctx.fill(); ctx.stroke();
      counter(ctx, 'SIN HIELO', 'PERO MUCHO MÁS FRÍO', { color: '#bae6fd' });
    } else {
      // Valle de México: volcanes con glaciares, lago, pastizal frío y mamuts caminando.
      const u = local - c1, wy = 1000;
      ctx.save(); hq.camera(ctx, 1.02 + 0.03 * clamp(u / 2.5), 540, 1000);
      skyGrad(ctx, W, -60, wy, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
      cloudBands(ctx, W, t, 330, { a: 0.5, seed: 8 });
      volcano(ctx, 300, wy, 560, 430, t, { snowK: 0.55, smoke: 0.4, glacier: 0.1 });
      volcano(ctx, 790, wy, 640, 330, t, { snowK: 0.6, smoke: 0, glacier: 0.1 });
      kit.text(ctx, 'POPOCATÉPETL', 300, wy - 470, { size: 30, fill: '#0f172a', stroke: '#ffffff' });
      kit.text(ctx, 'IZTACCÍHUATL', 790, wy - 370, { size: 30, fill: '#0f172a', stroke: '#ffffff' });
      ctx.fillStyle = hq.vgrad(ctx, 0, wy, H, [[0, '#a3a35a'], [1, '#57534e']]); ctx.fillRect(-60, wy, W + 120, H);
      ctx.fillStyle = hq.vgrad(ctx, 0, wy + 10, wy + 120, [[0, '#60a5fa'], [1, '#2563eb']]); ctx.beginPath(); ctx.ellipse(700, wy + 60, 420, 50, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      // Pasto seco.
      ctx.strokeStyle = 'rgba(120,113,108,0.7)'; ctx.lineWidth = 3; const R = kit.rng(5); for (let i = 0; i < 70; i++) { const x = R() * W, y = wy + 140 + R() * (H - wy - 140); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - 22); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - 20); ctx.stroke(); }
      mammoth(ctx, 240 + 50 * u, 1880, 1.15, t, { seed: 0 });
      mammoth(ctx, 760 + 40 * u, 1700, 0.75, t, { seed: 2, fur: '#92400e' });
      mammoth(ctx, 960 + 30 * u, 1560, 0.5, t, { seed: 4, fur: '#78350f' });
      snowfall(ctx, W, H, t, { n: 40, wind: 40 });
      ctx.restore();
      counter(ctx, 'MAMUTS', 'EN EL VALLE DE MÉXICO');
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Rebobinado: los años corren hacia atrás hasta hace 20,000.
      const k = ease(clamp(local / 1.4));
      skyGrad(ctx, W, -60, H, [[0, '#1e1b4b'], [1, '#0f172a']]);
      ctx.save(); ctx.translate(540, 820); for (let i = 0; i < 3; i++) { ctx.rotate(-t * (2 + i) * 0.6); ctx.strokeStyle = `rgba(165,180,252,${0.5 - i * 0.12})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 220 + i * 90, 0, Math.PI * 1.5); ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.translate(540, 820); ctx.beginPath(); ctx.arc(0, 0, 180, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-t * 9) * 120, Math.sin(-t * 9) * 120); ctx.stroke(); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-t * 1.5) * 80, Math.sin(-t * 1.5) * 80); ctx.stroke(); ctx.restore();
      mammoth(ctx, 300, 1880, 0.9, t, { seed: 1, walk: 0.6 });
      counter(ctx, `${nf(Math.round(20000 * k / 50) * 50)} AÑOS`, 'YA PASÓ: HACE…');
    } else {
      // Excavación en Tultepec: fosa con huesos de mamut; el contador llega a 14.
      const u = local - c1, n = Math.min(14, Math.floor(u / 0.22) + 1);
      skyGrad(ctx, W, -60, 700, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 700, H, [[0, '#a16207'], [1, '#422006']]); ctx.fillRect(-60, 700, W + 120, H);
      // Fosa (trampa) con estratos.
      ctx.beginPath(); ctx.moveTo(60, 720); ctx.lineTo(1020, 720); ctx.lineTo(950, 1110); ctx.lineTo(130, 1110); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 720, 1110, [[0, '#92400e'], [1, '#57290c']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 14, 720 + i * 78); ctx.lineTo(1020 - i * 14, 720 + i * 78); ctx.stroke(); }
      // Cuadrícula de excavación.
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (let x = 160; x < 960; x += 100) { ctx.beginPath(); ctx.moveTo(x, 730); ctx.lineTo(x - 10, 1100); ctx.stroke(); }
      const spots = [[230, 860, 0.9, -0.2], [430, 1000, 1, 0.1], [660, 870, 0.95, 0.3], [860, 990, 0.85, -0.3], [330, 1060, 0.7, 0.5], [760, 1060, 0.7, -0.4], [540, 800, 0.6, 0]];
      for (let i = 0; i < Math.min(n, spots.length); i++) { const [x, y, sc, r] = spots[i]; skull(ctx, x, y - 40, sc, r); }
      const R = kit.rng(7); for (let i = 0; i < Math.max(0, n - 7) * 2; i++) bone(ctx, 180 + R() * 720, 800 + R() * 280, 70 + R() * 50, R() * 3);
      // Arqueólogos.
      hq.toon(ctx, 120, 1880, 420, { ...HEROC, t, seed: 2, armL: [1.2, 1.2], armR: [0.4, 0.4], eyes: 'wide', mouth: 'o', look: [1, -0.5] });
      hq.toon(ctx, 900, 1880, 380, { shirt: '#f97316', pants: '#1e293b', skin: '#c68642', hair: '#1f2937', t, seed: 5, armL: [0.4, 0.4], armR: [1.4, 1.3], eyes: 'open', mouth: 'smile', look: [-1, -0.3] });
      hq.tag(ctx, 540, 640, 'TULTEPEC · JUNTO A LA CDMX', { size: 40, fill: '#fde68a' });
      hq.tag(ctx, 540, 1500, 'TRAMPAS QUE CAVARON PERSONAS', { size: 40, fill: '#ffffff' });
      counter(ctx, `${n} MAMUTS`, 'EN TRAMPAS');
    }
  },
};
