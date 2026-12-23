// Biblia a Lápiz — armazón común de los Shorts verticales (1080 × 1920 lógicos): la cámara «en mano» aprobada en Goliat
// (cada corte entra deslizado, girado y acercado; golpecito en cada frase; acercamiento lento), rayas de velocidad a mano
// en los cortes, subtítulo abajo y acabado de papel. Cada episodio solo escribe sus escenas:
//   export const draw = hacerDraw(SCENES, FOCUS);
import * as hq from '../engine2d/hq.js';
import { BG, RED, clamp, hz, boil, ln, txt, caption } from './lapiz.js';

export const cues = (s) => s.cueTimes.map((x) => x[0]);
// Progreso 0–1 desde el segundo «a» durante «d» segundos.
export const desde = (local, a, d = 0.4) => clamp((local - a) / d);

function camara(ctx, W, H, s, local, t, focus) {
  const [fx, fy] = focus[s.id] || [W / 2, H * 0.4];
  const e = Math.pow(1 - clamp(local / 0.3), 3), dir = s.index % 2 ? 1 : -1;
  const ent = s.index ? 1 : 0.3;
  let k = (1 + 0.26 * ent * e) * (1 + 0.1 * clamp(local / (s.dur || 5))), kick = 0;
  for (let i = 1; i < s.cueTimes.length; i++) {
    const a = local - s.cueTimes[i][0];
    if (a >= 0 && a < 0.28) { const q = Math.pow(1 - a / 0.28, 2); k *= 1 + 0.08 * q; kick = Math.max(kick, q); }
  }
  const sx = 22 * Math.sin(t * 0.9) + 9 * Math.sin(t * 2.3 + 1) + kick * 14 * (hz(boil(t * 3)) - 0.5);
  const sy = 16 * Math.sin(t * 1.1 + 1) + kick * 14 * (hz(boil(t * 3) + 7) - 0.5);
  ctx.translate(fx + sx + dir * 150 * ent * e, fy + sy);
  ctx.rotate(dir * 0.07 * ent * e + 0.01 * Math.sin(t * 0.8) + kick * 0.012 * (hz(boil(t * 3) + 3) - 0.5));
  ctx.scale(k, k);
  ctx.translate(-fx, -fy);
}

export function hacerDraw(SCENES, FOCUS = {}) {
  return function draw(ctx, C, { t, scene: s, local }) {
    const { W, H } = C;
    ctx.fillStyle = BG; ctx.fillRect(-W, -H, 3 * W, 3 * H);
    ctx.save(); camara(ctx, W, H, s, local, t, FOCUS);
    SCENES[s.id]?.(ctx, { ...C, t, local, s, c: cues(s) });
    ctx.restore();
    if (s.index > 0 && local >= 0 && local < 0.22) {   // rayas de velocidad a mano en el corte
      const a = 1 - local / 0.22, dir = s.index % 2 ? 1 : -1;
      ctx.save(); ctx.globalAlpha = 0.8 * a;
      for (let i = 0; i < 14; i++) {
        const y = 80 + hz(s.index * 13 + i) * 1500, x0 = (hz(i * 7 + s.index) * 1400 - 200) + dir * 900 * (1 - a), L = 180 + hz(i + 3) * 320;
        ln(ctx, [[x0, y], [x0 + dir * L, y + (hz(i + 9) - 0.5) * 20]], t, 900 + i, { w: 5 + hz(i) * 5 });
      }
      ctx.restore();
    }
    caption(ctx, s, local, t);
    hq.finish(ctx, W, H, { paper: 0.035, vig: 0.4 });
    return { subtitle: null };
  };
}

// Pregunta del gancho arriba, en dos renglones «sellados» (el segundo, más grande), y la marca de serie debajo.
export function titulo(ctx, l1, l2, t, local, { serie = '', y = 165 } = {}) {
  txt(ctx, l1, 540, y, 86, t, 6, { outline: 0.25, maxW: 900, prog: local < 0 ? 1 : clamp(local / 0.25 + 0.6) });
  txt(ctx, l2, 540, y + 110, 100, t, 7, { outline: 0.25, maxW: 960, prog: local < 0 ? 1 : clamp(local / 0.25 + 0.4) });
  if (serie) txt(ctx, serie, 540, y + 205, 44, t, 8, { outline: 0.25, weight: 700, maxW: 700 });
}

// Medida a mano: línea roja con topes y la etiqueta en medio (o en lx, ly).
export function medida(ctx, a, b, label, t, seed, prog, { off = 0, size = 90, lx, ly, col = RED } = {}) {
  if (prog <= 0) return;
  ln(ctx, [a, b], t, seed, { col, w: 6, prog });
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 22, ny = dx / L * 22;
  ln(ctx, [[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]], t, seed + 1, { col, w: 6, prog: clamp(prog * 3) });
  if (prog > 0.9) ln(ctx, [[b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], t, seed + 2, { col, w: 6 });
  txt(ctx, label, lx ?? (a[0] + b[0]) / 2, ly ?? (a[1] + b[1]) / 2 + off, size, t, seed + 3, { prog: clamp((prog - 0.6) / 0.4), outline: 0.22 });
}

// Cita en la esquina de arriba (libro capítulo:versículo) con un recuadro a mano.
export function cita(ctx, ref, t, local, { x = 540, y = 205, size = 88 } = {}) {
  txt(ctx, ref, x, y, size, t, 13, { prog: local < 0 ? 1 : clamp(local / 0.4), outline: 0.2 });
}
