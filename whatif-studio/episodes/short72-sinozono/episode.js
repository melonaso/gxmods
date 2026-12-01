// Short 72: ¿y si desapareciera la capa de ozono?  (SERIE EL AIRE · 6)
// La capa de ozono (a ~15–35 km de altura) absorbe casi toda la luz ultravioleta más dañina (UV-B y UV-C) del Sol.
// Sin ella: quemaduras de sol mucho más rápidas, daño a cosechas y al fitoplancton (base de la cadena alimenticia del
// mar). Real: el agujero sobre la Antártida se publicó en 1985; el Protocolo de Montreal (1987) prohibió los gases
// que lo causaban (CFC de aerosoles y refrigeradores); la ONU (2023) calcula que sobre la Antártida se recupera hacia 2066.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, cloud, sea, fish, puff, HERO } from '../../engine2d/props.js';
import { drawGlobe, project } from '../../engine2d/earth.js';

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

const UV = '#a855f7';

/** Rayo violeta en zigzag de (x0,y0) a (x1,y1). */
function uvRay(ctx, x0, y0, x1, y1, t, a = 1, i = 0) {
  if (a <= 0) return;
  const n = 10, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[14, INK], [7, UV]]) {
    ctx.beginPath();
    for (let k = 0; k <= n; k++) { const u = k / n, off = (k % 2 ? 1 : -1) * 12 * Math.sin(t * 8 + i); ctx.lineTo(x0 + dx * u + nx * off, y0 + dy * u + ny * off); }
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
  }
  ctx.restore();
}

/** Capa (escudo) transparente atravesando el cielo a la altura y; k = 1 entera, 0 desaparecida; crack = grietas. */
function shield(ctx, W, y, k, crack, t) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.beginPath(); ctx.moveTo(-20, y + 40); ctx.quadraticCurveTo(W / 2, y - 60, W + 20, y + 40); ctx.lineTo(W + 20, y + 90); ctx.quadraticCurveTo(W / 2, y - 10, -20, y + 90); ctx.closePath();
  ctx.fillStyle = 'rgba(125,211,252,0.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0ea5e9'; ctx.stroke();
  if (crack > 0) {
    const R = kit.rng(4); ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) { let x = 80 + i * 180, yy = y + 10 + R() * 30; ctx.beginPath(); ctx.moveTo(x, yy); for (let j = 0; j < 4 * crack; j++) { x += (R() - 0.5) * 70; yy += 15; ctx.lineTo(x, yy); } ctx.stroke(); }
  }
  ctx.restore();
}

function polarCap(ctx, latEdge, lon0, lat0, R, fill) {
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) { const [x, y, v] = project(i * 5, latEdge, lon0, lat0, R); const k = v ? 1 : R / Math.max(1e-6, Math.hypot(x, y)); i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function sprayCan(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  hq.roundRectPath(ctx, -40, -120, 80, 160, 14); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = '#3b82f6'; ctx.fillRect(-40, -70, 80, 50); ctx.strokeRect(-40, -70, 80, 50);
  hq.roundRectPath(ctx, -18, -150, 36, 32, 6); ctx.fillStyle = '#9ca3af'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

function bigX(ctx, x, y, s, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.lineCap = 'round';
  for (const [w, c] of [[30, INK], [18, '#ef4444']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); ctx.stroke(); }
  ctx.restore();
}

function crop(ctx, x, base, h, wilt, t) {
  ctx.lineCap = 'round';
  const tx = x + wilt * 40, ty = base - h * (1 - 0.35 * wilt);
  for (const [w, c] of [[14, INK], [7, mixc('#65a30d', '#a16207', wilt)]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x, base - h * 0.6, tx, ty); ctx.stroke(); }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 22, base - h * 0.45 + wilt * 20, 26, 10, s * (0.5 + wilt), 0, TAU); ctx.fillStyle = mixc('#84cc16', '#ca8a04', wilt); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(tx, ty, 14, 30 * (1 - 0.4 * wilt), wilt * 0.8, 0, TAU); ctx.fillStyle = mixc('#facc15', '#a16207', wilt); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: la capa ya está agrietada y revienta en pedazos; los rayos violeta caen sobre la playa.
    const c1 = cue(1), crack = clamp((local + 0.3) / 0.35), gone = ease((local + 0.02) / 0.35);
    sky(ctx, W, 0, 1080, '#38bdf8', '#e0f2fe');
    sunDisc(ctx, 180, 540, 60, t);
    sea(ctx, W, H, 1000, t, {});
    ctx.fillStyle = hq.vgrad(ctx, 0, 1040, H, [[0, '#fde68a'], [1, '#d97706']]);
    ctx.beginPath(); ctx.moveTo(0, 1060); ctx.quadraticCurveTo(540, 1020, W, 1060); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 4; i++) { const x1 = lerp(300 + i * 70, 520 + i * 90, gone), y1 = lerp(680, 1010, gone); uvRay(ctx, 220 + i * 18, 590, x1, y1, t, 1, i); }
    shield(ctx, W, 640, 1 - gone, crack, t);
    // Pedazos de la capa que caen girando.
    const tb = local + 0.02;
    if (tb > 0 && tb < 1.4) { const R = kit.rng(8); ctx.save(); ctx.globalAlpha = clamp(1.4 - tb); for (let i = 0; i < 16; i++) { const x = 40 + i * 64 + (R() - 0.5) * 80 * tb, y = 660 + (R() - 0.5) * 40 + 520 * tb * tb + 120 * tb * R(); ctx.save(); ctx.translate(x, y); ctx.rotate(tb * (2 + R() * 4)); ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(18, -16); ctx.lineTo(24, 12); ctx.lineTo(-12, 18); ctx.closePath(); ctx.fillStyle = 'rgba(125,211,252,0.85)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0369a1'; ctx.stroke(); ctx.restore(); } ctx.restore(); }
    kit.text(ctx, 'OZONO', 820, 560, { size: 44, fill: '#0369a1', stroke: '#ffffff' });
    hq.toon(ctx, 720, 1070, 340, { ...HERO, t, seed: 1, armL: [0.3, 0.2], armR: [2.3, 1.2], eyes: 'wide', mouth: 'o', brows: 1, look: [-1, -1] });
    if (local > c1 + 0.2) hq.bubble(ctx, 870, 640, 280, 90, 760, 720, '¿Y ESO?', { size: 44 });
  },

  piel(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // En la playa, el protagonista se pone rojo en segundos.
      const k = ease(local / Math.max(1.4, c1 - 0.2));
      sky(ctx, W, 0, 1000, '#38bdf8', '#e0f2fe');
      sunDisc(ctx, 860, 560, 70, t);
      sea(ctx, W, H, 960, t, {});
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#fde68a'], [1, '#d97706']]); ctx.fillRect(0, 1020, W, H - 1020); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 1020); ctx.lineTo(W, 1020); ctx.stroke();
      for (let i = 0; i < 3; i++) uvRay(ctx, 800 - i * 40, 640, 520 + i * 40, 900, t, 1, i);
      // Sombrilla cerrada a un lado.
      hq.toon(ctx, 480, 1040, 340, { ...HERO, skin: mixc(HERO.skin, '#ef4444', k * 0.8), t, seed: 2, armL: [0.5, 0.3], armR: [0.5, 0.3], eyes: k > 0.5 ? 'closed' : 'open', mouth: k > 0.5 ? 'o' : 'smile', brows: k > 0.5 ? -1 : 0 });
      hq.tag(ctx, 540, 410, 'TE QUEMARÍAS MUY RÁPIDO', { size: 48, fill: '#fca5a5' });
    } else {
      // La capa deja pasar la luz amarilla y frena la violeta.
      sky(ctx, W, 0, 1100, '#1e3a8a', '#7dd3fc');
      ground(ctx, W, H, 1100, '#86efac', '#15803d');
      sunDisc(ctx, 540, 520, 60, t);
      shield(ctx, W, 760, 1, 0, t);
      kit.text(ctx, 'OZONO', 900, 760, { size: 40, fill: '#e0f2fe' });
      for (let i = 0; i < 3; i++) uvRay(ctx, 340 + i * 30, 600, 300 + i * 40, 760, t, 1, i);
      ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { for (const [w, c] of [[16, INK], [8, '#fde047']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(660 + i * 40, 600); ctx.lineTo(720 + i * 60, 1060); ctx.stroke(); } } ctx.restore();
      kit.text(ctx, 'PASA', 820, 980, { size: 44, fill: '#fde047' });
      kit.text(ctx, 'NO PASA', 300, 880, { size: 44, fill: '#e9d5ff' });
      hq.tag(ctx, 540, 410, 'FRENA LA LUZ QUE QUEMA', { size: 48, fill: '#e9d5ff' });
    }
  },

  plantas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Milpa: las matas se achican y se marchitan bajo los rayos.
      const k = ease((local - 0.3) / Math.max(1.4, c1 - 0.5));
      sky(ctx, W, 0, 1060, '#7dd3fc', '#f0f9ff');
      sunDisc(ctx, 880, 540, 56, t);
      ground(ctx, W, H, 1060, '#a16207', '#451a03');
      for (let i = 0; i < 4; i++) uvRay(ctx, 820 - i * 60, 620, 220 + i * 200, 860, t, 0.9, i);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) crop(ctx, 100 + i * 175 + r * 60, 1050 + r * 0, lerp(260, 200, r) * (1 - 0.3 * k), k, t);
      hq.tag(ctx, 540, 410, 'COSECHAS MÁS CHICAS', { size: 50, fill: '#fde68a' });
    } else {
      // Mar: el plancton (puntitos verdes) se apaga y los peces se quedan sin comida.
      const k = ease((local - c1 - 0.2) / 1.6);
      sky(ctx, W, 0, 600, '#7dd3fc', '#e0f2fe');
      sea(ctx, W, H, 600, t, { top: '#0ea5e9', bottom: '#082f49' });
      for (let i = 0; i < 4; i++) uvRay(ctx, 200 + i * 220, 470, 180 + i * 220, 700, t, 1, i);
      const R = kit.rng(9);
      for (let i = 0; i < 70; i++) { const x = R() * W, y = 640 + R() * 440 + 8 * Math.sin(t * 2 + i); ctx.globalAlpha = (1 - k * 0.85); ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(x, y, 6 + R() * 5, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
      fish(ctx, 330 + 30 * Math.sin(t), 860, 1.4, '#f97316', { sick: k, t, seed: 1, dir: 1 });
      fish(ctx, 760 + 30 * Math.sin(t + 2), 980, 1.1, '#facc15', { sick: k, t, seed: 2, dir: -1 });
      hq.tag(ctx, 540, 410, 'LA BASE DE LA COMIDA DEL MAR', { size: 42, fill: '#bbf7d0' });
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    const c1 = cue(1);
    ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#020617'], [1, '#1e1b4b']]); ctx.fillRect(0, 0, W, H);
    const lon0 = 20 + t * 5, lat0 = -62, cx = 540, cy = 730, R = 260;
    // Tamaño del agujero: crece en los 80, luego (tras la prohibición) se va cerrando hacia 2066.
    const grow = ease(local / Math.max(1.4, c1 - 0.3)), shrink = local < c1 ? 0 : ease((local - c1 - 0.6) / Math.max(1.6, s.dur - c1 - 1.2));
    const size = 22 * grow * (1 - shrink);
    drawGlobe(ctx, cx, cy, R, { lon0, lat0, northCap: false, extra: (c, RR) => { if (size > 0.5) polarCap(c, -90 + size, lon0, lat0, RR, 'rgba(168,85,247,0.75)'); } });
    if (local < c1) {
      kit.text(ctx, 'ANTÁRTIDA', cx, cy + R + 36, { size: 44, fill: '#e2e8f0' });
      hq.tag(ctx, 540, 410, 'AÑOS 80: UN AGUJERO', { size: 52, fill: '#e9d5ff' });
    } else {
      // Se prohíben los gases: latas tachadas; el año avanza hasta 2066.
      const xk = ease((local - c1) / 0.4);
      sprayCan(ctx, 140, 640, 0.9, -0.2); sprayCan(ctx, 950, 640, 0.9, 0.2);
      bigX(ctx, 140, 590, 0.9, xk); bigX(ctx, 950, 590, 0.9, xk);
      const year = Math.round(lerp(1987, 2066, shrink));
      kit.text(ctx, String(year), cx, cy + R + 40, { size: 60, fill: shrink >= 1 ? '#86efac' : '#ffffff' });
      hq.tag(ctx, 540, 410, shrink >= 1 ? 'SE CIERRA PARA 2066' : 'SE PROHÍBEN LOS GASES', { size: 50, fill: '#bbf7d0' });
    }
  },
};
