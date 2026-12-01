// Short 69: ¿y si el cielo fuera negro de día?  (SERIE EL AIRE · 3)
// Por qué es azul: el aire desvía (dispersa) mucho más la luz azul que la roja, y esa luz rebotada llega desde todo el
// cielo. Sin eso: estrellas visibles a mediodía, el Sol como disco blanco y sombras casi negras (hoy las rellena la luz
// azul del cielo). Final real: en la Luna (sin aire) el cielo es negro de día; en Marte el polvo fino hace que el
// atardecer se vea azul alrededor del Sol (fotos de los vehículos de la NASA).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, bushyTree, tower, HERO } from '../../engine2d/props.js';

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

const STARS = (() => { const R = kit.rng(11); return Array.from({ length: 90 }, () => [R() * 1080, R() * 1150, 2 + R() * 3.4, R() * 6]); })();

/** Cielo que pasa de azul (k=0) a negro con estrellas (k=1), de 0 a y1. */
function daySky(ctx, W, y1, k, t) {
  sky(ctx, W, 0, y1, mixc('#38bdf8', '#020617', k), mixc('#e0f2fe', '#0f172a', k));
  if (k <= 0) return;
  ctx.fillStyle = '#ffffff';
  for (const [x, y, r, tw] of STARS) { if (y > y1 - 20) continue; ctx.globalAlpha = k * (0.55 + 0.4 * Math.sin(t * 1.6 + tw)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/** Sol blanco sin aire: disco que deslumbra, sin el tono amarillo. */
function whiteSun(ctx, x, y, r, t) {
  hq.glow(ctx, x, y, r * 2.6, 'rgba(255,255,255,A)', 0.5);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25); ctx.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7); ctx.stroke(); }
  ctx.restore();
}

function clock(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78); ctx.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.lineWidth = 4; ctx.stroke(); }
  ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.55); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - r * 0.75); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = INK; ctx.fill();
}

function shadowBlob(ctx, x, y, w, h, color) { ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, TAU); ctx.fill(); ctx.restore(); }

function arrow(ctx, x0, y0, x1, y1, color, lw = 8) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * lw * 1.5, y1 - Math.sin(a) * lw * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - 0.45) * lw * 3, y1 - Math.sin(a - 0.45) * lw * 3); ctx.lineTo(x1 - Math.cos(a + 0.45) * lw * 3, y1 - Math.sin(a + 0.45) * lw * 3); ctx.closePath(); ctx.fill();
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el cielo ya se está volviendo negro de arriba hacia abajo, a mediodía; salen las estrellas.
    const c1 = cue(1), yw = lerp(660, 1160, ease(local / 0.6));
    sky(ctx, W, 0, 1150, '#38bdf8', '#e0f2fe');
    sunDisc(ctx, 860, 640, 56, t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, yw); ctx.clip();
    daySky(ctx, W, 1150, 1, t);
    whiteSun(ctx, 860, 640, 56, t);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, yw); ctx.lineTo(W, yw); ctx.stroke(); ctx.restore();
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    bushyTree(ctx, 170, 1150, 330, { seed: 2 });
    hq.toon(ctx, 540, 1130, 380, { ...HERO, t, seed: 1, armR: [2.4, -0.4], armL: [0.3, 0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [0, -1] });
    if (local > c1 + 0.2) hq.bubble(ctx, 360, 640, 420, 96, 470, 760, '¿Y LAS ESTRELLAS?', { size: 40 });
  },

  estrellas(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mediodía en la ciudad con estrellas: reloj en las 12.
      daySky(ctx, W, 1150, 1, t);
      for (let i = 0; i < 7; i++) tower(ctx, 40 + i * 150, 1150, 120, 5 + (i * 3) % 7, ['#94a3b8', '#cbd5e1', '#64748b'][i % 3], 30);
      ground(ctx, W, H, 1150, '#475569', '#1e293b');
      clock(ctx, 540, 720, 120);
      hq.tag(ctx, 540, 410, 'ESTRELLAS A MEDIODÍA', { size: 50, fill: '#fde68a' });
      // Destellos de estrellas que van apareciendo.
      for (let i = 0; i < 6; i++) { const u = clamp((local - i * 0.2) / 0.4), x = 160 + i * 150, y = 520 + (i % 2) * 70; if (u > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.scale(u, u); ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU, r = j % 2 ? 6 : 20; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); } }
    } else {
      // El Sol: disco blanco que deslumbra; el protagonista se tapa los ojos.
      daySky(ctx, W, 1150, 1, t);
      const k = ease((local - c1) / 0.8);
      whiteSun(ctx, 760, 620, lerp(60, 110, k), t);
      ground(ctx, W, H, 1150, '#86efac', '#15803d');
      hq.toon(ctx, 330, 1130, 360, { ...HERO, t, seed: 2, armL: [0.3, 0.2], armR: [2.2, 1.3], eyes: 'closed', mouth: 'o', brows: -1, look: [1, -1] });
      hq.tag(ctx, 540, 410, 'EL SOL: UN CÍRCULO BLANCO', { size: 46, fill: '#ffffff' });
    }
  },

  sombras(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Cielo negro: la sombra del árbol es negrísima y el protagonista casi desaparece en ella.
      daySky(ctx, W, 1050, 1, t);
      whiteSun(ctx, 880, 560, 50, t);
      ground(ctx, W, H, 1050, '#a3e635', '#3f6212');
      shadowBlob(ctx, 200, 1085, 260, 44, '#000000');
      bushyTree(ctx, 330, 1060, 380, { seed: 4 });
      shadowBlob(ctx, 600, 1075, 150, 26, '#000000');
      hq.toon(ctx, 700, 1060, 280, { ...HERO, t, seed: 3, eyes: 'open', mouth: 'o', brows: 1, look: [-1, 1] });
      hq.tag(ctx, 540, 410, 'SOMBRAS NEGRÍSIMAS', { size: 50, fill: '#e2e8f0' });
    } else {
      // Comparación: con cielo azul la sombra es gris (la luz del cielo la rellena).
      for (const [x0, blue] of [[0, true], [540, false]]) {
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, 540, H); ctx.clip();
        ctx.fillStyle = blue ? hq.vgrad(ctx, 0, 0, 1050, [[0, '#38bdf8'], [1, '#e0f2fe']]) : hq.vgrad(ctx, 0, 0, 1050, [[0, '#020617'], [1, '#0f172a']]);
        ctx.fillRect(x0, 0, 540, 1050);
        ctx.fillStyle = hq.vgrad(ctx, 0, 1050, H, [[0, '#a3e635'], [1, '#3f6212']]); ctx.fillRect(x0, 1050, 540, H - 1050);
        const cx = x0 + 270;
        shadowBlob(ctx, cx + 60, 1060, 150, 30, blue ? 'rgba(30,58,138,0.35)' : '#000000');
        hq.toon(ctx, cx, 1050, 240, { ...HERO, t, seed: blue ? 5 : 6, eyes: 'open', mouth: 'smile' });
        if (blue) for (let i = 0; i < 5; i++) { const a = -0.5 - i * 0.55; arrow(ctx, cx + 60 + Math.cos(a) * 260, 1000 + Math.sin(a) * 260, cx + 60 + Math.cos(a) * 90, 1040 + Math.sin(a) * 60, '#2563eb', 7); }
        kit.text(ctx, blue ? 'CIELO AZUL' : 'CIELO NEGRO', cx, 560, { size: 50, fill: blue ? '#1e3a8a' : '#ffffff' });
        kit.text(ctx, blue ? 'SOMBRA GRIS' : 'SOMBRA NEGRA', cx, 640, { size: 40, fill: blue ? '#1e40af' : '#cbd5e1' });
        ctx.restore();
      }
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, H); ctx.stroke();
      hq.tag(ctx, 540, 410, 'EL AZUL ILUMINA LA SOMBRA', { size: 44, fill: '#bfdbfe' });
    }
  },

  porque(ctx, o) {
    const { W, H, local, t } = o;
    // La luz del Sol (blanca) entra al aire; el azul rebota para todos lados y llega a los ojos desde todo el cielo.
    sky(ctx, W, 0, 1150, '#1d4ed8', '#93c5fd');
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    sunDisc(ctx, 150, 560, 70, t);
    const k = ease(local / 0.9);
    // Rayo blanco que llega hasta el «aire» (un puntito) en el centro.
    const px = 600, py = 760;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(220, 600); ctx.lineTo(lerp(220, px, k), lerp(600, py, k)); ctx.stroke(); ctx.restore();
    // Partícula de aire.
    ctx.beginPath(); ctx.arc(px, py, 22, 0, TAU); ctx.fillStyle = '#e0f2fe'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    kit.text(ctx, 'AIRE', px, py - 60, { size: 36, fill: '#ffffff' });
    const b = ease((local - 0.9) / 0.9);
    if (b > 0) {
      // Rojo y amarillo siguen casi derecho; el azul sale para todos lados.
      arrow(ctx, px + 20, py + 10, px + 20 + 260 * b, py + 110 * b, '#f97316', 9);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, r = 70 + 200 * b; arrow(ctx, px + Math.cos(a) * 34, py + Math.sin(a) * 34, px + Math.cos(a) * r, py + Math.sin(a) * r, '#60a5fa', 8); }
    }
    hq.toon(ctx, 300, 1130, 300, { ...HERO, t, seed: 7, eyes: 'open', mouth: 'smile', look: [1, -1], armR: [1.1, -0.4] });
    hq.tag(ctx, 540, 410, 'EL AIRE REBOTA EL AZUL', { size: 48, fill: '#bfdbfe' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // La Luna: suelo gris con cráteres, cielo negro, Sol blanco y la Tierra en el cielo.
      daySky(ctx, W, 1050, 1, t);
      whiteSun(ctx, 860, 560, 54, t);
      const ex = 260, ey = 640; ctx.beginPath(); ctx.arc(ex, ey, 70, 0, TAU); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(ex - 15, ey - 10, 26, 34, 0.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ex + 24, ey + 26, 22, 10, 0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 1050); ctx.quadraticCurveTo(540, 980, W, 1050); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 980, H, [[0, '#d4d4d8'], [1, '#52525b']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (const [x, y, r] of [[200, 1080, 60], [620, 1060, 40], [880, 1100, 70], [420, 1120, 30]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, TAU); ctx.fillStyle = '#a1a1aa'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
      // Módulo de aterrizaje.
      ctx.save(); ctx.translate(560, 1010); ctx.lineWidth = 6; ctx.strokeStyle = INK;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -40); ctx.lineTo(s * 90, 20); ctx.stroke(); }
      hq.roundRectPath(ctx, -60, -110, 120, 80, 8); ctx.fillStyle = '#fbbf24'; ctx.fill(); ctx.stroke();
      hq.roundRectPath(ctx, -40, -170, 80, 64, 10); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.stroke();
      ctx.restore();
      hq.tag(ctx, 540, 410, 'LA LUNA: CIELO NEGRO DE DÍA', { size: 44, fill: '#ffffff' });
    } else {
      // Marte al atardecer: cielo color caramelo y un halo azul alrededor del Sol.
      sky(ctx, W, 0, 1050, '#3b2416', '#c8865a');
      const k = ease((local - c1) / 1.0), sy = lerp(820, 930, k);
      hq.glow(ctx, 540, sy, 300, 'rgba(96,165,250,A)', 0.75);
      hq.glow(ctx, 540, sy, 140, 'rgba(191,219,254,A)', 0.8);
      ctx.beginPath(); ctx.arc(540, sy, 30, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#9a3412'], [1, '#431407']]);
      ctx.beginPath(); ctx.moveTo(0, 1000); ctx.lineTo(220, 960); ctx.lineTo(420, 1010); ctx.lineTo(760, 950); ctx.lineTo(W, 1000); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      for (const [x, y, r] of [[160, 1080, 28], [830, 1060, 36], [470, 1110, 20]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0, 0, TAU); ctx.fillStyle = '#7c2d12'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
      hq.tag(ctx, 540, 410, 'MARTE: ATARDECER AZUL', { size: 48, fill: '#93c5fd' });
    }
  },
};
