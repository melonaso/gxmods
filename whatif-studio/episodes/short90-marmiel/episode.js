// Short 90 (El mar · 8): ¿y si el mar fuera de miel?
// Datos: la miel pesa ~1.4 kg por litro; un cuerpo (~1.0) flota con 1/1.4 ≈ 0.71 sumergido → ≈ 29 % afuera («un tercio»).
// Viscosidad: agua ≈ 0.001 Pa·s; miel ≈ 2–10 Pa·s → miles de veces más espesa (≈ 14,000× a temperatura ambiente).
// La miel tiene muy poca agua (~17 %): por ósmosis le saca el agua al cuerpo de los peces (los deshidrata).
// Boston, 15 ene 1919: se rompió un tanque de melaza y una ola de hasta ~8 m corrió a ~56 km/h por el North End.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, fish, cloud } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, splash, walkPose } from '../../engine2d/fx.js';
import { tower } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);
const FISHC = ['#f97316', '#38bdf8', '#f472b6', '#a3e635', '#facc15'];

// Mar de miel: superficie lenta y gruesa, brillos, color ámbar.
function honeySea(ctx, W, H, y, t, { a = 1, amp = 1, deep = '#78350f' } = {}) {
  const surf = (x) => y + amp * (16 * Math.sin(x * 0.006 + t * 0.45) + 7 * Math.sin(x * 0.017 - t * 0.3));
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, surf(x)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y - 24, H, [[0, '#fde68a'], [0.12, '#fbbf24'], [0.55, '#d97706'], [1, deep]]); ctx.fill();
  ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, surf(x)); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, surf(x) + 10); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,251,235,0.7)'; ctx.stroke();
  for (let i = 0; i < 9; i++) { const x = fr(i * 0.37 + t * 0.012) * (W + 300) - 150, yy = y + 50 + i * i * 12; ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.ellipse(x, yy, 90 + i * 12, 6 + i * 1.5, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  return surf;
}
// Hilo de miel entre dos puntos (cuelga un poco).
function strand(ctx, x0, y0, x1, y1, w = 14, sag = 40) {
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.globalAlpha = 0.5; ctx.stroke();
  ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = w * 0.25; ctx.stroke(); ctx.restore();
}
function drip(ctx, x, y, len, w = 18) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.3, y + len * 0.7, x - w * 0.55, y + len); ctx.arc(x, y + len, w * 0.55, Math.PI, 0, true); ctx.quadraticCurveTo(x + w * 0.3, y + len * 0.7, x + w / 2, y); ctx.closePath();
  ctx.fillStyle = '#f59e0b'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - w * 0.2, y + len, w * 0.15, w * 0.25, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function bee(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + 8 * Math.sin(t * 9)); ctx.scale(s, s); ctx.lineWidth = 4; ctx.strokeStyle = INK;
  const fl = 0.6 + 0.4 * Math.sin(t * 60); ctx.fillStyle = 'rgba(224,242,254,0.85)';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 14, -26, 14, 22 * fl, sd * 0.5, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0, 0, TAU); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = INK; for (const sx of [-12, 6]) ctx.fillRect(sx, -30, 9, 60); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-22, -6, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-24, -6, 3, 0, TAU); ctx.fill();
  ctx.restore();
}
// Ola de miel (mira a la derecha): gruesa, brillante y temblorosa como gelatina.
function honeyWave(ctx, x, baseY, h, t, { jig = 1, color = ['#fde68a', '#f59e0b', '#92400e'], drips = true } = {}) {
  const j = Math.sin(t * 3.2) * 0.045 * jig;
  ctx.save(); ctx.translate(x, baseY); ctx.scale(1 + j, 1 - j);
  const L = h * 0.55, back = -h * 2.4;
  const shape = () => { ctx.beginPath(); ctx.moveTo(back, 0); ctx.lineTo(back, -h * 0.92); ctx.bezierCurveTo(-h * 0.9, -h * 1.02, -L * 0.6, -h * 1.08, -L * 0.05, -h); ctx.bezierCurveTo(L * 0.45, -h * 0.94, L * 0.6, -h * 0.66, L * 0.36, -h * 0.5); ctx.bezierCurveTo(L * 0.18, -h * 0.4, L * 0.02, -h * 0.55, L * 0.12, -h * 0.66); ctx.bezierCurveTo(-L * 0.1, -h * 0.62, -L * 0.25, -h * 0.35, 0, 0); ctx.closePath(); };
  shape(); ctx.fillStyle = hq.vgrad(ctx, 0, -h, 0, [[0, color[0]], [0.35, color[1]], [1, color[2]]]); ctx.fill(); ctx.lineWidth = Math.max(6, h * 0.012); ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); shape(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(6, h * 0.02);
  for (let i = 0; i < 5; i++) { const yy = -h * (0.2 + i * 0.15); ctx.beginPath(); ctx.moveTo(back, yy + 8 * Math.sin(t + i)); ctx.quadraticCurveTo(-L, yy - h * 0.05, -L * 0.2 * (1 - i * 0.1), yy - h * 0.02); ctx.stroke(); }
  ctx.restore();
  if (drips) for (let i = 0; i < 4; i++) { const u = fr(t * 0.25 + i * 0.27); drip(ctx, L * (0.18 + i * 0.06), -h * 0.52 + i * 6, 20 + u * h * 0.25, Math.max(10, h * 0.03)); }
  ctx.restore();
}
function snail(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 4; ctx.strokeStyle = INK;
  const st = 1 + 0.08 * Math.sin(t * 4);
  ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50 * st, 0); ctx.quadraticCurveTo(70 * st, -10, 64 * st, -34); ctx.lineTo(50 * st, -20); ctx.lineTo(-50, -6); ctx.closePath(); ctx.fillStyle = '#d6d3d1'; ctx.fill(); ctx.stroke();
  for (const dx of [0, 10]) { ctx.beginPath(); ctx.moveTo(58 * st + dx * 0.2, -30); ctx.lineTo(62 * st + dx, -60); ctx.stroke(); ctx.beginPath(); ctx.arc(62 * st + dx, -62, 5, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, -36, 34, 0, TAU); ctx.fillStyle = '#c2410c'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); for (let a = 0; a < TAU * 2.2; a += 0.2) { const r = 30 - a * 2; ctx.lineTo(Math.cos(a) * r, -36 + Math.sin(a) * r); } ctx.stroke();
  ctx.restore();
}
function ship(ctx, x, base, w, t, { tilt = 0, hull = '#dc2626' } = {}) {
  ctx.save(); ctx.translate(x, base); ctx.rotate(tilt); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  const h = w * 0.22;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h); ctx.lineTo(w / 2 + 30, -h); ctx.lineTo(w / 2 - 20, 0); ctx.lineTo(-w / 2 + 20, 0); ctx.closePath(); ctx.fillStyle = hull; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1e293b'; ctx.fillRect(-w / 2 + 10, -h * 0.35, w - 10, h * 0.2);
  const cols = ['#2563eb', '#f59e0b', '#16a34a', '#a855f7', '#ef4444', '#0ea5e9'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const cw = w * 0.1; ctx.fillStyle = cols[(i + j * 2) % 6]; ctx.fillRect(-w * 0.28 + i * cw, -h - (j + 1) * cw * 0.55, cw - 4, cw * 0.55 - 4); ctx.lineWidth = 3; ctx.strokeRect(-w * 0.28 + i * cw, -h - (j + 1) * cw * 0.55, cw - 4, cw * 0.55 - 4); }
  ctx.lineWidth = 6; ctx.fillStyle = '#f8fafc'; ctx.fillRect(-w * 0.46, -h - w * 0.2, w * 0.14, w * 0.2); ctx.strokeRect(-w * 0.46, -h - w * 0.2, w * 0.14, w * 0.2);
  ctx.fillStyle = '#1e293b'; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.445 + i * w * 0.042, -h - w * 0.17, w * 0.03, w * 0.03);
  ctx.fillStyle = '#334155'; ctx.fillRect(-w * 0.42, -h - w * 0.3, w * 0.05, w * 0.1); ctx.strokeRect(-w * 0.42, -h - w * 0.3, w * 0.05, w * 0.1);
  ctx.restore();
}
function glassCup(ctx, x, base, w, h, liquid, level) {
  ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  const lw = w * 0.86;
  ctx.beginPath(); ctx.moveTo(x - lw / 2 + 4, base - h * level); ctx.lineTo(x + lw / 2 - 4, base - h * level); ctx.lineTo(x + lw / 2 - 10, base - 8); ctx.lineTo(x - lw / 2 + 10, base - 8); ctx.closePath(); ctx.fillStyle = liquid; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - w / 2, base - h); ctx.lineTo(x - lw / 2, base); ctx.lineTo(x + lw / 2, base); ctx.lineTo(x + w / 2, base - h); ctx.fillStyle = 'rgba(224,242,254,0.18)'; ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - w / 2 + 24, base - h + 30); ctx.lineTo(x - lw / 2 + 24, base - 30); ctx.stroke();
  ctx.restore();
}
function marble(ctx, x, y, r, t) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(56,189,248,0.9)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r * 0.55, t * 0.5, t * 0.5 + 2.4); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU); ctx.fill(); ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Playa con mar de miel: una ola espesa se derrumba en cámara lenta; el protagonista atorado con su flotador.
    const c1 = cue(1);
    ctx.save(); hq.camera(ctx, 1.05 + 0.03 * clamp(local / 2.5), 540, 1100);
    skyGrad(ctx, W, -60, 900, [[0, '#38bdf8'], [1, '#fef3c7']]);
    cloudBands(ctx, W, t, 420, { a: 0.5, seed: 2 });
    hq.glow(ctx, 840, 560, 220, 'rgba(253,224,71,0.8)', 0.7); ctx.beginPath(); ctx.arc(840, 560, 70, 0, TAU); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    honeySea(ctx, W, H, 880, t);
    honeyWave(ctx, 420 + 30 * Math.sin(t * 0.3), 1180, 430, t);
    splash(ctx, 640, 1080, clamp((local + 0.1) / 1.4), 300, { seed: 4, color: 'rgba(251,191,36,0.95)' });
    // Arena.
    ctx.fillStyle = hq.vgrad(ctx, 0, 1560, H, [[0, '#fde68a'], [1, '#d4a35a']]); ctx.beginPath(); ctx.moveTo(-60, 1620); ctx.quadraticCurveTo(540, 1540, W + 60, 1600); ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    // Él, metido hasta la cintura en la miel, con el flotador pegado.
    const pull = 0.5 + 0.5 * Math.sin(t * 1.6);
    ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, W + 120, 1680); ctx.clip();
    hq.toon(ctx, 560, 1840, 520, { ...HEROC, t, seed: 3, armL: [2.4 + 0.2 * pull, 0.5], armR: [2.2, 0.6], eyes: 'wide', mouth: 'o', look: [0.4, -0.6] });
    ctx.restore();
    honeySea(ctx, W, H, 1640, t * 0.7, { amp: 0.5 });
    ctx.save(); ctx.translate(560, 1640); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(0, 0, 200, 54, 0, 0, TAU); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; for (const a of [0.4, 2.0, 3.6, 5.2]) { ctx.beginPath(); ctx.ellipse(Math.cos(a) * 190, Math.sin(a) * 50, 26, 22, 0, 0, TAU); ctx.fill(); } ctx.restore();
    strand(ctx, 420, 1420, 360, 1640, 14, 60 * pull); strand(ctx, 700, 1410, 760, 1640, 12, 50);
    for (let i = 0; i < 3; i++) drip(ctx, 420 + i * 130, 1670, 30 + 40 * fr(t * 0.3 + i * 0.4), 16);
    bee(ctx, 860 + 60 * Math.sin(t * 1.3), 1000 + 40 * Math.cos(t * 1.7), 1.2, t); bee(ctx, 200 + 50 * Math.cos(t * 1.1), 880 + 30 * Math.sin(t * 2), 1, t + 1);
    if (local > c1 - 0.1) hq.bubble(ctx, 830, 1450, 320, 96, 670, 1420, '¿NADAR?', { size: 48 });
  },

  nadar(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Flota con un tercio del cuerpo afuera; los brazos apenas se mueven entre hilos de miel.
      const S0 = 920, bob = 6 * Math.sin(t * 0.8);
      skyGrad(ctx, W, -60, S0, [[0, '#38bdf8'], [1, '#fef3c7']]);
      cloudBands(ctx, W, t, 420, { a: 0.5, seed: 5 });
      const hh = 660, feet = S0 + bob + hh * 0.66;
      // Cuerpo bajo la miel (visto a través).
      hq.toon(ctx, 540, feet, hh, { ...HEROC, t, seed: 4, armL: [1.3 + 0.12 * Math.sin(t * 0.7), 0.6], armR: [1.3 - 0.12 * Math.sin(t * 0.7), 0.6], eyes: 'wide', mouth: 'flat', look: [0.5, -0.3], legs: 0.08 });
      const surf = honeySea(ctx, W, H, S0, t, { a: 0.74, amp: 0.6 });
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, W + 120, S0 + bob - 2); ctx.clip();
      hq.toon(ctx, 540, feet, hh, { ...HEROC, t, seed: 4, armL: [1.3 + 0.12 * Math.sin(t * 0.7), 0.6], armR: [1.3 - 0.12 * Math.sin(t * 0.7), 0.6], eyes: 'wide', mouth: 'flat', look: [0.5, -0.3], legs: 0.08 });
      ctx.restore();
      { const R = kit.rng(12); for (let i = 0; i < 14; i++) { const x = R() * W, y = 1350 + R() * 520 - 12 * fr(t * 0.02 + i * 0.1), r = 8 + R() * 22; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(255,251,235,0.35)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,53,15,0.6)'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, TAU); ctx.fill(); } }
      strand(ctx, 300, surf(300), 330, S0 - 60 + 10 * Math.sin(t * 0.7), 16, 30); strand(ctx, 780, surf(780), 750, S0 - 60 - 10 * Math.sin(t * 0.7), 16, 30);
      // Marca: 1/3 afuera.
      const top = feet - hh;
      ctx.lineWidth = 6; ctx.strokeStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(880, top + 10); ctx.lineTo(910, top + 10); ctx.lineTo(910, S0); ctx.lineTo(880, S0); ctx.stroke();
      hq.tag(ctx, 910, top - 40, '1/3 AFUERA', { size: 40, fill: '#fde047' });
      bee(ctx, 200 + 40 * Math.sin(t), 600 + 30 * Math.sin(t * 1.4), 1, t);
      counter(ctx, 'FLOTARÍAS', 'CON UN TERCIO AFUERA');
    } else {
      // Carrera: en el agua se nada rápido; en la miel, un caracol te gana.
      const u = local - c1;
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-60, -60, W + 120, H + 120);
      // Carril de agua.
      ctx.fillStyle = hq.vgrad(ctx, 0, 420, 900, [[0, '#7dd3fc'], [1, '#0284c7']]); ctx.fillRect(0, 420, W, 480); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(0, 420, W, 480);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 470 + i * 90 + 6 * Math.sin(x * 0.03 + t * 4 + i)); ctx.stroke(); }
      const sx = fr(u * 0.45) * (W + 400) - 200;
      ctx.save(); ctx.translate(sx, 660); ctx.rotate(Math.PI / 2); hq.toon(ctx, 0, 0, 300, { ...HERO, shirt: '#0ea5e9', t, seed: 1, armL: [2.6 + Math.sin(t * 12), 0.3], armR: [2.6 - Math.sin(t * 12), 0.3], eyes: 'closed', mouth: 'smile' }); ctx.restore();
      splash(ctx, sx + 40, 660, fr(t * 3), 120, { seed: 7 });
      hq.tag(ctx, 160, 470, 'AGUA', { size: 42, fill: '#bae6fd' });
      // Carril de miel.
      ctx.fillStyle = hq.vgrad(ctx, 0, 1380, 1860, [[0, '#fbbf24'], [1, '#b45309']]); ctx.fillRect(0, 1380, W, 480); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(0, 1380, W, 480);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(200 + i * 240, 1440 + (i % 2) * 300, 90, 8, 0, 0, TAU); ctx.fill(); }
      const hx = 300 + 14 * u;
      ctx.save(); ctx.translate(hx, 1620); ctx.rotate(Math.PI / 2); hq.toon(ctx, 0, 0, 300, { ...HEROC, t, seed: 2, armL: [2.2 + 0.1 * Math.sin(t), 0.4], armR: [2.2 - 0.1 * Math.sin(t), 0.4], eyes: 'wide', mouth: 'o' }); ctx.restore();
      strand(ctx, hx + 40, 1520, hx + 40, 1390, 14, 10); strand(ctx, hx + 60, 1720, hx + 80, 1850, 14, 10);
      snail(ctx, 160 + 140 * u, 1370, 1.2, t);
      hq.tag(ctx, 160, 1430, 'MIEL', { size: 42, fill: '#fde68a' });
      counter(ctx, '14,000 VECES', 'MÁS ESPESA QUE EL AGUA');
    }
  },

  olas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Una ola de miel en cámara lenta, temblando como gelatina; él surfeando, sin avanzar.
      const k = ease(clamp(local / 2.2));
      skyGrad(ctx, W, -60, 1000, [[0, '#0ea5e9'], [1, '#fde68a']]);
      cloudBands(ctx, W, t, 400, { a: 0.5, seed: 8 });
      honeySea(ctx, W, H, 1000, t);
      const wh = lerp(620, 760, k);
      honeyWave(ctx, 780, 1500, wh, t, { jig: 2.2 });
      // Surfista en la cresta.
      const cx = 780 - wh * 0.6, cy = 1500 - wh * 1.03;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.15 + 0.05 * Math.sin(t * 3.2));
      hq.roundRectPath(ctx, -150, -10, 300, 30, 15); ctx.fillStyle = '#22d3ee'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      hq.toon(ctx, 0, -6, 260, { ...HEROC, t, seed: 5, armL: [1.6, 0.4], armR: [1.6, 0.4], eyes: 'bored', mouth: 'flat', legs: 0.12 });
      ctx.restore();
      honeySea(ctx, W, H, 1560, t * 0.8, { amp: 0.4 });
      counter(ctx, 'COMO GELATINA', 'OLAS LENTÍSIMAS');
    } else {
      // Puerto: el barco no avanza; la hélice enrolla miel.
      const u = local - c1;
      skyGrad(ctx, W, -60, 1060, [[0, '#38bdf8'], [1, '#fef3c7']]);
      cloud(ctx, 260, 520, 1, '#ffffff', 0.9); cloud(ctx, 820, 640, 0.8, '#ffffff', 0.8);
      tower(ctx, 860, 1060, 60, 380, { color: '#f97316', seed: 4, lit: 0 });
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(890, 700); ctx.lineTo(1040, 700); ctx.lineTo(1040, 820); ctx.stroke();
      honeySea(ctx, W, H, 1060, t, { amp: 0.5 });
      ship(ctx, 470 + 4 * Math.sin(t * 6), 1130, 720, t, { tilt: 0.02 * Math.sin(t * 5) });
      // Hélice que gira en la miel (detrás, a la izquierda) y la remueve.
      ctx.save(); ctx.translate(90, 1150); for (let i = 0; i < 3; i++) { ctx.rotate(t * 6 + (i * TAU) / 3); ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.ellipse(0, -30, 14, 34, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = 'rgba(146,64,14,0.6)'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(90, 1150, 50 + i * 26, t * 2 + i, t * 2 + i + 4); ctx.stroke(); }
      for (let i = 0; i < 5; i++) strand(ctx, 160 + i * 140, 1120, 180 + i * 140, 1065, 12, 0);
      hq.toon(ctx, 760, 1890, 500, { ...HEROC, t, seed: 7, armL: [0.5, 0.4], armR: [2.4, 0.5], eyes: 'wide', mouth: 'o', look: [-1, -0.4] });
      hq.tag(ctx, 480, 760, 'PEGADO', { size: 46, fill: '#fca5a5' });
      void u;
      counter(ctx, 'PEGADOS', 'LOS BARCOS');
    }
  },

  peces(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Bajo la miel: la luz entra dorada; los peces se quedan quietos.
    ctx.fillStyle = hq.vgrad(ctx, 0, -60, H, [[0, '#fbbf24'], [0.5, '#d97706'], [1, '#78350f']]); ctx.fillRect(-60, -60, W + 120, H + 120);
    ctx.strokeStyle = 'rgba(255,251,235,0.18)'; ctx.lineWidth = 40; for (let i = 0; i < 5; i++) { const x = 100 + i * 240 + 30 * Math.sin(t * 0.3 + i); ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x - 200, H); ctx.stroke(); }
    if (local < c1) {
      const k = ease(clamp(local / 1.1));
      for (let i = 0; i < 6; i++) { const r = kit.rng(i + 3), x = 140 + r() * 800, y = 600 + r() * 900; fish(ctx, x + 30 * Math.sin(t * 0.4 + i) * (1 - k), y, 1 + r() * 0.5, FISHC[i % 5], { t: t * (1 - k), seed: i, sick: 0.25 * k, dir: i % 2 ? 1 : -1 }); strand(ctx, x - 40, y + 30, x - 60, y + 160, 10, 20); }
      counter(ctx, 'LOS PECES', 'MORIRÍAN', { color: '#fca5a5' });
    } else {
      // Un pez grande: la miel le saca el agua (gotitas que salen) y se arruga.
      const u = local - c1, k = ease(clamp(u / 1.4)), fx = 540, fy = 820;
      ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 1 - 0.35 * k); fish(ctx, 0, 0, 3.4 - 0.8 * k, '#38bdf8', { t, seed: 2, sick: 0.35 * k, dir: 1 }); ctx.restore();
      ctx.strokeStyle = 'rgba(11,15,26,0.35)'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(fx - 120 + i * 50, fy - 40 * (1 - k * 0.3)); ctx.lineTo(fx - 110 + i * 50, fy + 40 * (1 - k * 0.3)); ctx.globalAlpha = k; ctx.stroke(); } ctx.globalAlpha = 1;
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, d = fr(t * 0.7 + i * 0.13), r = 160 + d * 260; const x = fx + Math.cos(a) * r * 1.3, y = fy + Math.sin(a) * r * 0.8; ctx.globalAlpha = (1 - d) * clamp(u * 2); ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + 16, y, x, y + 14); ctx.quadraticCurveTo(x - 16, y, x, y - 22); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.globalAlpha = 1;
      hq.tag(ctx, 540, 1480, 'SE QUEDA SIN AGUA', { size: 44, fill: '#bae6fd' });
      counter(ctx, 'SIN AGUA', 'LA MIEL SE LA SACA', { color: '#fca5a5' });
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Boston, 1919: una ola de melaza corre por la calle entre edificios de ladrillo.
      const k = ease(clamp((local - 0.3) / 4.5)), G = 1500;
      skyGrad(ctx, W, -60, G, [[0, '#94a3b8'], [1, '#e7e5e4']]);
      const bricks = (x, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, G - h, w, h); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(x, G - h, w, h); ctx.fillStyle = '#fef3c7'; for (let r = 0; r < Math.floor(h / 110); r++) for (let cI = 0; cI < Math.floor(w / 80); cI++) { ctx.fillRect(x + 24 + cI * 80, G - h + 30 + r * 110, 34, 56); ctx.lineWidth = 3; ctx.strokeRect(x + 24 + cI * 80, G - h + 30 + r * 110, 34, 56); } };
      bricks(-40, 300, 820, '#b45309'); bricks(280, 260, 640, '#9a3412'); bricks(560, 280, 900, '#c2410c'); bricks(860, 260, 700, '#92400e');
      // Vía elevada del tren.
      ctx.fillStyle = '#475569'; ctx.fillRect(-60, 980, W + 120, 40); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-60, 980, W + 120, 40);
      for (let x = 40; x < W; x += 200) { ctx.fillRect(x, 1020, 26, G - 1020); ctx.strokeRect(x, 1020, 26, G - 1020); }
      ctx.fillStyle = hq.vgrad(ctx, 0, G, H, [[0, '#a8a29e'], [1, '#57534e']]); ctx.fillRect(-60, G, W + 120, H); ctx.beginPath(); ctx.moveTo(-60, G); ctx.lineTo(W + 60, G); ctx.stroke();
      // Gente que corre.
      for (let i = 0; i < 3; i++) { const wp = walkPose(t + i, 2.2), x = 640 + i * 150 + 220 * k; hq.toon(ctx, x, G + 40 + i * 30, 230, { shirt: ['#334155', '#78716c', '#1e3a8a'][i], pants: '#1c1917', t, seed: i, legs: wp.legs * 1.4, armL: [2.3, 0.6], armR: [2.1, 0.6], eyes: 'wide', mouth: 'o', look: [-1, 0] }); }
      // La ola de melaza.
      honeyWave(ctx, lerp(-160, 560, k), G + 200, 820, t, { jig: 0.6, color: ['#c2410c', '#6b2f0e', '#1c0a02'] });
      ctx.fillStyle = hq.vgrad(ctx, 0, G - 40, H, [[0, '#5b2a0c'], [1, '#1c0a02']]); ctx.fillRect(-60, G + 140, lerp(-100, 640, k) + 60, H);
      // Toque de foto vieja.
      ctx.fillStyle = 'rgba(120,80,30,0.16)'; ctx.fillRect(-60, -60, W + 120, H + 120);
      hq.tag(ctx, 830, 420, 'BOSTON, 1919', { size: 44, fill: '#fde68a' });
      const v = clamp((local - 0.3) / 3.0);
      counter(ctx, `${Math.round(56 * v)} km/h`, 'UNA OLA DE MELAZA', { color: '#fdba74' });
    } else {
      // Pruébalo: dos canicas, una en agua y otra en miel.
      const u = local - c1, base = 1080, hh = 520;
      skyGrad(ctx, W, -60, base - 20, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, base - 20, H, [[0, '#b45309'], [1, '#78350f']]); ctx.fillRect(-60, base - 20, W + 120, H);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, base - 20); ctx.lineTo(W + 60, base - 20); ctx.stroke();
      const top = base - hh * 0.9, bot = base - 40;
      glassCup(ctx, 300, base, 300, hh, 'rgba(56,189,248,0.55)', 0.9);
      glassCup(ctx, 780, base, 300, hh, 'rgba(245,158,11,0.88)', 0.9);
      const dropW = clamp((u - 0.5) / 0.35), dropH = clamp((u - 0.5) / 2.8);
      const yW = u < 0.5 ? 480 : lerp(480, bot - 30, dropW * dropW), yH = u < 0.5 ? 480 : (u < 0.62 ? lerp(480, top, (u - 0.5) / 0.12) : lerp(top, bot - 30, dropH));
      marble(ctx, 300, yW, 30, t); marble(ctx, 780, yH, 30, t);
      if (u > 0.62 && dropH < 1) strand(ctx, 780, top, 780, yH - 30, 10, 0);
      hq.tag(ctx, 120, 640, 'AGUA', { size: 40, fill: '#bae6fd' }); hq.tag(ctx, 960, 640, 'MIEL', { size: 40, fill: '#fde68a' });
      hq.tag(ctx, 540, 390, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      hq.toon(ctx, 220, 1890, 480, { ...HEROC, t, seed: 6, armL: [0.4, 0.3], armR: [2.3, 0.6], eyes: 'happy', mouth: 'smile', look: [1, -0.6] });
      counter(ctx, '¿CUÁL LLEGA?', 'DOS CANICAS');
    }
  },
};
