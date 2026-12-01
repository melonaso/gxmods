// Short 67: ¿y si el aire fuera el doble de espeso?  (SERIE EL AIRE · 1)
// Gancho: ¿podrías volar? → no, pero los aviones despegarían en la mitad de pista (la fuerza que los levanta crece con la
// densidad del aire: con el doble, basta ~70 % de la velocidad y ~la mitad de pista) y el viento empujaría el doble →
// un globo de helio jalaría el doble → la Tierra se calentaría (más aire, cobija más gruesa) → Venus: aire ~90 veces más
// espeso (92 bar), como estar a ~900 m bajo el mar.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, cloud, bushyTree, thermometer, space, HERO } from '../../engine2d/props.js';
import { drawGlobe } from '../../engine2d/earth.js';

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

/** «Aire espeso»: puntitos que flotan (más densos con k). */
function thickAir(ctx, W, y0, y1, t, k) {
  const R = kit.rng(3), n = Math.round(160 * k);
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < n; i++) { const x = (R() * W + t * 30 * (0.5 + R())) % W, y = y0 + R() * (y1 - y0) + 6 * Math.sin(t + i); ctx.beginPath(); ctx.arc(x, y, 3 + R() * 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function plane(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(-170, -30, -120, -32); ctx.lineTo(140, -30); ctx.quadraticCurveTo(190, -20, 190, 0); ctx.quadraticCurveTo(190, 18, 140, 20); ctx.lineTo(-120, 20); ctx.closePath();
  ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-130, -28); ctx.lineTo(-165, -90); ctx.lineTo(-130, -90); ctx.lineTo(-90, -28); ctx.closePath(); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-70, 60); ctx.lineTo(-30, 60); ctx.lineTo(50, 4); ctx.closePath(); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-60 + i * 30, -10, 7, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function balloon(ctx, x, y, r, c, sx, sy) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.quadraticCurveTo(x + 10, (y + sy) / 2, sx, sy); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.18, r * 0.3, -0.4, 0, TAU); ctx.fill();
}

function windLines(ctx, W, y0, y1, t, n = 7, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + 0.5) / n), off = ((t * 900 + i * 230) % (W + 600)) - 300; ctx.beginPath(); ctx.moveTo(off, y); ctx.quadraticCurveTo(off + 120, y - 26, off + 260, y); ctx.stroke(); }
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: aire espeso a chorros, un avión despegando en picada detrás y el protagonista aleteando a ver si vuela.
    const c1 = cue(1);
    sky(ctx, W, 0, 1150, '#93c5fd', '#e0e7ff');
    sunDisc(ctx, 880, 560, 52, t);
    cloud(ctx, 260 + 40 * local, 620, 110, '#ffffff');
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 1112, W, 34); ctx.fillStyle = '#ffffff'; for (let x = 20; x < W; x += 110) ctx.fillRect(x, 1124, 60, 8);
    for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(900 + i * 140, 1150); ctx.rotate(0.22 + 0.06 * Math.sin(t * 9 + i)); bushyTree(ctx, 0, 0, 240, { seed: 3 + i }); ctx.restore(); }
    const px = 200 + 430 * local, py = 900 - 240 * local;
    plane(ctx, px, py, 0.95, -0.5);
    thickAir(ctx, W, 470, 1150, t * 3, 1.4);
    windLines(ctx, W, 520, 1080, t, 6, 0.8);
    const flap = Math.sin(t * 15), hover = 14 + 16 * Math.abs(flap);
    hq.toon(ctx, 480, 1130 - hover, 380, { ...HERO, t, seed: 1, armL: [1.7 + 0.9 * flap, -0.5], armR: [1.7 + 0.9 * flap, -0.5], legs: 0.1, eyes: 'wide', mouth: 'o', brows: 1, look: [1, -1] });
    if (local > c1 + 0.2) hq.bubble(ctx, 720, 590, 320, 96, 580, 730, '¿Y SI VUELO?', { size: 44 });
  },

  aviones(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Pista (arriba de los subtítulos): el avión despega a la mitad.
      sky(ctx, W, 0, 900, '#93c5fd', '#e0e7ff');
      thickAir(ctx, W, 480, 900, t, 0.8);
      ground(ctx, W, H, 900, '#a3e635', '#4d7c0f');
      ctx.fillStyle = '#334155'; ctx.fillRect(0, 920, W, 120); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(-10, 920, W + 20, 120);
      ctx.fillStyle = '#ffffff'; for (let x = 20; x < W; x += 110) ctx.fillRect(x, 974, 60, 12);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(540, 880); ctx.lineTo(540, 1060); ctx.stroke(); ctx.restore();
      kit.text(ctx, 'MITAD DE PISTA', 540, 860, { size: 40, fill: '#fde047' });
      const u = ease(local / Math.max(1.6, c1)), x = lerp(-160, 1180, u), lift = x > 540 ? (x - 540) * 0.55 : 0;
      plane(ctx, x, 930 - lift, 1.0, x > 540 ? -0.3 : 0);
      hq.tag(ctx, 540, 410, 'DESPEGA EN LA MITAD', { size: 48, fill: '#fde68a' });
    } else {
      // Ventarrón: árboles doblados, el protagonista agarrado de un poste.
      sky(ctx, W, 0, 1150, '#94a3b8', '#e2e8f0');
      ground(ctx, W, H, 1150, '#84cc16', '#3f6212');
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(180 + i * 360, 1160); ctx.rotate(0.35 + 0.05 * Math.sin(t * 8 + i)); bushyTree(ctx, 0, 0, 240, { seed: i }); ctx.restore(); }
      ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(600, 1160); ctx.lineTo(600, 760); ctx.stroke(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 14; ctx.stroke();
      hq.toon(ctx, 760, 1120, 360, { ...HERO, t: t * 2, seed: 2, lean: 0.55, armL: [2.2, -0.2], armR: [2.0, 0.1], legs: 0.1, eyes: 'closed', mouth: 'o', brows: -1 });
      windLines(ctx, W, 560, 1100, t, 8);
      kit.text(ctx, '×2', 300, 640, { size: 110, fill: '#ffffff' });
      hq.tag(ctx, 540, 410, 'EL VIENTO EMPUJA EL DOBLE', { size: 44, fill: '#ffffff' });
    }
  },

  globos: (ctx, o) => {
    const { W, H, local, t } = o;
    // Con globos de helio el protagonista se despega del suelo.
    const k = ease((local - 0.3) / 1.2), up = 110 * k + 12 * Math.sin(t * 2);
    sky(ctx, W, 0, 1150, '#7dd3fc', '#f0f9ff');
    thickAir(ctx, W, 480, 1150, t, 0.7);
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    hq.groundShadow(ctx, 540, 1160, 90, 0.3 * (1 - k * 0.6));
    const hx = 600, hy = 1150 - up - 320 * 0.62;
    [[440, 560, '#ef4444'], [560, 520, '#facc15'], [680, 570, '#3b82f6'], [500, 660, '#22c55e'], [640, 670, '#a855f7']].forEach(([x, y, c]) => balloon(ctx, x, y - up * 0.6, 70, c, hx, hy));
    hq.toon(ctx, 540, 1150 - up, 320, { ...HERO, t, seed: 3, armR: [2.6, -0.2], armL: [0.6, 0.3], eyes: 'happy', mouth: 'smile', legs: 0.1 });
    hq.tag(ctx, 540, 410, 'JALAN EL DOBLE', { size: 50, fill: '#fde68a' });
  },

  calor(ctx, o) {
    const { W, H, local, cue, t } = o;
    // La Tierra con una capa de aire más gruesa: el calor rebota de vuelta.
    const c1 = cue(1), k = ease((local - 0.2) / 1.4);
    space(ctx, W, H, t);
    const cx = 540, cy = 860, R = 330;
    ctx.beginPath(); ctx.arc(cx, cy, R + 40 + 60 * k, 0, TAU); ctx.fillStyle = `rgba(125,211,252,${0.25 + 0.3 * k})`; ctx.fill();
    drawGlobe(ctx, cx, cy, R, { lon0: -60 + t * 8, lat0: 15 });
    // Flechas de calor que salen y rebotan en la capa.
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.85 + i * 0.34, u = (t * 0.6 + i / 6) % 1, r0 = R, r1 = R + 40 + 60 * k, rr = u < 0.5 ? lerp(r0, r1, u * 2) : lerp(r1, r0, (u - 0.5) * 2);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 14, 0, TAU); ctx.fillStyle = '#f87171'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    }
    ctx.restore();
    thermometer(ctx, 960, 1300, 320, lerp(0.45, 0.85, k), '#ef4444');
    hq.tag(ctx, 540, 410, local < c1 ? 'LA TIERRA SE CALIENTA' : 'UNA COBIJA MÁS GRUESA', { size: 46, fill: '#fca5a5' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Venus: planeta envuelto en nubes espesas.
      space(ctx, W, H, t);
      const cx = 540, cy = 860, R = 340;
      ctx.beginPath(); ctx.arc(cx, cy, R + 50, 0, TAU); ctx.fillStyle = 'rgba(253,224,71,0.25)'; ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, cy - R, cy + R, [[0, '#fef3c7'], [1, '#d97706']]); ctx.fill(); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 26; for (let i = 0; i < 7; i++) { ctx.beginPath(); const y = cy - R + 60 + i * 100; for (let x = cx - R; x <= cx + R; x += 20) ctx.lineTo(x, y + 20 * Math.sin(x * 0.02 - t * 1.2 + i)); ctx.stroke(); }
      ctx.restore(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      kit.text(ctx, 'VENUS', cx, cy, { size: 84, fill: '#ffffff' });
      hq.tag(ctx, 540, 410, 'AIRE 90 VECES MÁS ESPESO', { size: 44, fill: '#fde68a' });
    } else {
      // Como 900 m bajo el mar: flechas de presión que aprietan.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#38bdf8'], [0.4, '#1d4ed8'], [1, '#0b1440']]); ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 520 + 6 * Math.sin(x * 0.02 + t * 2)); ctx.stroke();
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(960, 530); ctx.lineTo(960, 980); ctx.stroke(); ctx.restore();
      kit.text(ctx, '900 M', 880, 760, { size: 60, fill: '#fde68a' });
      hq.toon(ctx, 470, 1100, 300, { ...HERO, t, seed: 4, armL: [0.9, 1.4], armR: [0.9, 1.4], eyes: 'closed', mouth: 'flat', brows: -1 });
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU, p = 0.85 + 0.1 * Math.sin(t * 4 + i), x0 = 470 + Math.cos(a) * 280, y0 = 950 + Math.sin(a) * 260, x1 = 470 + Math.cos(a) * 200 * p, y1 = 950 + Math.sin(a) * 190 * p;
        for (const [w, c] of [[16, INK], [9, '#fde047']]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
      }
      ctx.restore();
      hq.tag(ctx, 540, 410, 'COMO 900 M BAJO EL MAR', { size: 46, fill: '#bae6fd' });
    }
  },
};
