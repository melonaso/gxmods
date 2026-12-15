// Short 105: ¿y si tuviéramos dos soles? Pregunta en la voz desde el segundo 0.
// Cuentas: con dos soles iguales llega el doble de luz. Para recibir la misma luz que hoy, la distancia crece √2 ≈ 1.41
// (la luz baja con el cuadrado de la distancia). El año: T ∝ a^1.5 / √M → (1.41)^1.5 / √2 = 2^0.25 ≈ 1.19 → 365 × 1.19 ≈ 434
// días. Cerca de la mitad de las estrellas como el Sol tienen compañera; se conocen más de una docena de planetas
// circumbinarios (Kepler-16b, el primero, en 2011).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, cloud as cloudPx, mixc } from '../../engine2d/props.js';
// cloud() de props recibe el tamaño en píxeles; aquí se usa en «escala» (1 ≈ 220 px).
const cloud = (ctx, x, y, s, fill, a) => cloudPx(ctx, x, y, s * 220, fill, a);
import { counter } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

const SUN_A = ['#fef9c3', '#facc15', 'rgba(250,204,21,A)'], SUN_B = ['#ffedd5', '#fb923c', 'rgba(251,146,60,A)'];
function star(ctx, x, y, r, [c0, c1, gl], { glow = 1, t = 0 } = {}) {
  if (glow > 0) hq.glow(ctx, x, y, r * 2.8, gl, 0.55 * glow);
  ctx.beginPath(); ctx.arc(x, y, r * (1 + 0.015 * Math.sin(t * 5 + x)), 0, TAU);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = Math.max(4, r * 0.05); ctx.strokeStyle = INK; ctx.stroke();
}

// Sombra alargada en el piso, opuesta a la posición del sol.
function shadow(ctx, fx, fy, sx, sy, len, a) {
  const dx = fx - sx, d = Math.max(1, Math.abs(dx)), ang = Math.atan2(0.18, Math.sign(dx) || 1);
  ctx.save(); ctx.translate(fx, fy); ctx.globalAlpha = a; ctx.fillStyle = '#1c1917';
  const L = len * (0.6 + 0.6 * clamp(d / 600)) * Math.sign(dx || 1);
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(L + 70 * Math.sign(L), 130); ctx.lineTo(L - 50 * Math.sign(L), 130); ctx.closePath(); ctx.fill(); ctx.restore();
  return ang;
}

function land(ctx, W, H, y0, dusk = 0) {
  ridge(ctx, W, H, y0 + 20, 200, { seed: 6, top: mixc('#c2410c', '#431407', dusk), bottom: mixc('#9a3412', '#1c1917', dusk), lw: 4 });
  ctx.fillStyle = hq.vgrad(ctx, 0, y0, H, [[0, mixc('#d97706', '#78350f', dusk)], [1, mixc('#92400e', '#292524', dusk)]]); ctx.fillRect(-60, y0, W + 120, H);
}

// Gancho: dos soles, dos sombras; al final, los dos se ponen uno tras otro.
function hookView(ctx, o, u) {
  const { W, H } = o;
  const c2 = o.s.cueTimes[2][0], HZ = 1120;
  const k1 = u < c2 ? 0 : ease(clamp((u - c2) / 1.1)), k2 = u < c2 ? 0 : ease(clamp((u - c2 - 0.9) / 1.1));
  const A = [lerp(330, 300, k1), lerp(700, HZ + 90, k1)], B = [lerp(760, 790, k2), lerp(560, HZ + 80, k2)], dusk = 0.3 * k1 + 0.5 * k2;
  skyGrad(ctx, W, -80, HZ, [[0, mixc('#38bdf8', '#1e1b4b', dusk)], [0.7, mixc('#fde68a', '#f97316', Math.min(1, dusk * 1.5))], [1, mixc('#fdba74', '#be123c', dusk)]]);
  star(ctx, ...B, 85, SUN_B, { t: u }); star(ctx, ...A, 120, SUN_A, { t: u });
  land(ctx, W, H, HZ, dusk);
  const fx = 540, fy = 1700;
  shadow(ctx, fx, fy, A[0], A[1], 440, 0.62 * (1 - k1)); shadow(ctx, fx, fy, B[0], B[1], 440, 0.62 * (1 - k2));
  hq.toon(ctx, fx, fy, 320, { ...HERO, t: u, seed: 2, armL: [2.7, 0.3], armR: [0.6, 1.0], eyes: 'wide', mouth: 'o', look: [-0.3, -1], brows: 1 });
  if (u > 0.2 && u < c2) { hq.tag(ctx, 200, 1790, 'SOMBRA 2', { size: 32 }); hq.tag(ctx, 880, 1790, 'SOMBRA 1', { size: 32 }); }
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  calor(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      const k = clamp(local / c1);
      skyGrad(ctx, W, -80, 1100, [[0, '#fde047'], [1, '#fff7ed']]);
      star(ctx, 380, 560, 120, SUN_A, { t, glow: 1.6 }); star(ctx, 720, 480, 100, SUN_B, { t, glow: 1.6 });
      land(ctx, W, H, 1100, 0);
      // Aire que tiembla de calor.
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let y = 1500; y > 1150; y -= 10) ctx.lineTo(120 + i * 170 + 14 * Math.sin(y * 0.05 + t * 6 + i), y); ctx.stroke(); }
      // Termómetro que sube.
      const tx = 900, ty0 = 1760, th = 520; ctx.lineWidth = 7; ctx.strokeStyle = INK; hq.roundRectPath(ctx, tx - 30, ty0 - th, 60, th, 30); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(tx - 18, ty0 - 20 - (th - 60) * (0.3 + 0.7 * k), 36, (th - 60) * (0.3 + 0.7 * k) + 20); ctx.beginPath(); ctx.arc(tx, ty0 + 20, 50, 0, TAU); ctx.fill(); ctx.stroke();
      hq.toon(ctx, 400, 1860, 400, { ...HERO, t, seed: 3, armL: [1.9, 1.2], armR: [0.4, 0.6], eyes: 'bored', mouth: 'flat', look: [0, -1], brows: 1 });
      ctx.fillStyle = '#7dd3fc'; for (const [x, y] of [[330, 1460], [470, 1470]]) { const yy = y + ((t * 200) % 80); ctx.beginPath(); ctx.ellipse(x, yy, 8, 14, 0, 0, TAU); ctx.fill(); }
      counter(ctx, '×2', 'EL DOBLE DE LUZ', { color: '#fde047' });
    } else {
      // El mar hierve: burbujas, vapor y peces que saltan.
      skyGrad(ctx, W, -80, 900, [[0, '#fb923c'], [1, '#fde68a']]);
      star(ctx, 320, 460, 110, SUN_A, { t, glow: 1.6 }); star(ctx, 760, 400, 90, SUN_B, { t, glow: 1.6 });
      ctx.fillStyle = hq.vgrad(ctx, 0, 900, H, [[0, '#0ea5e9'], [1, '#075985']]); ctx.fillRect(-60, 900, W + 120, H);
      const R = kit.rng(3);
      for (let i = 0; i < 70; i++) { const x = R() * W, sp = 0.6 + R(), p = (t * sp + R()) % 1, y = lerp(1900, 900, p), r = 6 + R() * 18 * p; ctx.beginPath(); ctx.arc(x + 8 * Math.sin(t * 5 + i), y, r, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const p = (t * 0.4 + (i * 0.61) % 1) % 1; ctx.save(); ctx.globalAlpha = 0.7 * (1 - p); cloud(ctx, 80 + i * 130, 930 - p * 260, 0.22 + 0.3 * p, '#f8fafc', 1); ctx.restore(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, 900 + 14 * Math.sin(x * 0.05 + t * 9)); ctx.stroke();
      counter(ctx, '¡HIERVEN!', 'LOS MARES', { color: '#f97316' });
    }
  },

  lejos(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
    const R0 = kit.rng(4); ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.3 + 0.5 * R0(); ctx.beginPath(); ctx.arc(R0() * W, R0() * H, 1.5 + R0() * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    const cx = 540, cy = 860;
    if (local < c1) {
      // Los dos soles giran juntos en el centro; la órbita de la Tierra se abre.
      const k = ease(clamp(local / (c1 - 0.4))), r = lerp(260, 370, k), a = t * 2.2;
      ctx.setLineDash([12, 14]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(148,163,184,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      star(ctx, cx + 50 * Math.cos(a), cy + 50 * Math.sin(a), 46, SUN_A, { t }); star(ctx, cx - 50 * Math.cos(a), cy - 50 * Math.sin(a), 40, SUN_B, { t });
      const ea = -0.6 + t * 0.4; drawGlobe(ctx, cx + r * Math.cos(ea), cy + r * Math.sin(ea), 42, { lon0: t * 40, lat0: 10, outline: 4 });
      if (k > 0.5) hq.tag(ctx, cx, cy + r + 70, '≈ 1.4 VECES MÁS LEJOS', { size: 34, fill: '#7dd3fc' });
      counter(ctx, 'MÁS LEJOS', 'LA TIERRA TENDRÍA QUE ESTAR', { color: '#7dd3fc' });
    } else {
      // Calendario que pasa del 365 al 430.
      const k = ease(clamp((local - c1) / 1.8)), n = Math.round(lerp(365, 430, k));
      ctx.save(); ctx.translate(cx, 820); ctx.lineWidth = 8; ctx.strokeStyle = INK;
      hq.roundRectPath(ctx, -280, -260, 560, 560, 36); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; hq.roundRectPath(ctx, -280, -260, 560, 140, 36); ctx.fill(); ctx.stroke();
      for (const x of [-150, 150]) { ctx.fillStyle = '#475569'; ctx.fillRect(x - 12, -300, 24, 80); ctx.strokeRect(x - 12, -300, 24, 80); }
      kit.text(ctx, 'DÍA', 0, -190, { size: 70, fill: '#ffffff' });
      kit.text(ctx, `${n}`, 0, 80, { size: 230, fill: n > 365 ? '#ef4444' : '#0f172a', stroke: null });
      ctx.restore();
      // Hojas que vuelan.
      for (let i = 0; i < 6; i++) { const p = (t * 1.6 + i / 6) % 1; ctx.save(); ctx.translate(cx + 300 * p * (i % 2 ? 1 : -1), 640 - 300 * p); ctx.rotate(p * 3); ctx.globalAlpha = 1 - p; ctx.fillStyle = '#f8fafc'; ctx.fillRect(-60, -60, 120, 120); ctx.restore(); }
      counter(ctx, `${n} DÍAS`, 'DURARÍA EL AÑO', { color: '#fde047' });
    }
  },

  eclipse(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), HZ = 1180;
    const k = ease(clamp(local / (c1 + 0.2))), dark = 0.45 * clamp(1 - Math.abs(k - 1) * 3);
    skyGrad(ctx, W, -80, HZ, [[0, mixc('#38bdf8', '#1e3a5f', dark * 1.6)], [1, mixc('#e0f2fe', '#64748b', dark * 1.6)]]);
    star(ctx, 600, 640, 140, SUN_B, { t, glow: 1 - dark });
    star(ctx, lerp(200, 600, k), 640, 140, SUN_A, { t, glow: 1 });
    land(ctx, W, H, HZ, 0);
    ctx.fillStyle = `rgba(15,23,42,${dark})`; ctx.fillRect(-60, HZ, W + 120, H);
    hq.toon(ctx, 540, 1860, 420, { ...HERO, t, seed: 6, armL: [2.4, 0.6], armR: [0.4, 0.8], eyes: 'wide', mouth: 'o', look: [0.1, -1], brows: 1 });
    if (local < c1) counter(ctx, '¡ECLIPSE!', 'UN SOL PASA FRENTE AL OTRO', { color: '#fde047' });
    else counter(ctx, 'MEDIA LUZ', 'EL DÍA SE PONDRÍA A', { color: '#e2e8f0' });
  },

  pareja(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#1e1b4b']]);
    // 20 estrellas como el Sol: casi la mitad con pareja que gira alrededor.
    const pairs = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1];
    pairs.forEach((p, i) => {
      const c = i % 4, r = Math.floor(i / 4), x = 165 + c * 250 + (r % 2) * 60 - 30, y = 440 + r * 300 + (r > 2 ? 160 : 0);
      if (y > 1080 && y < 1380) return;
      const show = local >= c1 && p, a = t * 2 + i;
      star(ctx, x - (show ? 26 * Math.cos(a) : 0), y - (show ? 26 * Math.sin(a) : 0), 36, SUN_A, { t, glow: 0.5 });
      if (show) { const g = ease(clamp((local - c1 - i * 0.04) / 0.3)); ctx.save(); ctx.globalAlpha = g; star(ctx, x + 40 * Math.cos(a), y + 40 * Math.sin(a), 26, SUN_B, { t, glow: 0.5 }); ctx.restore(); }
    });
    if (local < c1) counter(ctx, 'NO SERÍA RARO', 'MUCHAS ESTRELLAS SON PAREJAS', { color: '#fde047' });
    else counter(ctx, '≈ 50 %', 'DE LAS ESTRELLAS COMO EL SOL TIENE PAREJA', { color: '#fde047' });
  },

  existe(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
    const R0 = kit.rng(8); ctx.fillStyle = '#fff'; for (let i = 0; i < 100; i++) { ctx.globalAlpha = 0.3 + 0.5 * R0(); ctx.beginPath(); ctx.arc(R0() * W, R0() * H, 1.5 + R0() * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    if (local < c1) {
      // El telescopio encuentra, uno por uno, planetas con dos soles.
      const n = Math.min(13, Math.floor(clamp((local - 0.3) / (c1 - 0.6)) * 13));
      for (let i = 0; i < n; i++) {
        const c = i % 4, r = Math.floor(i / 4), x = 180 + c * 240, y = 470 + r * 190 + (r > 1 ? 150 : 0), a = t * 2 + i;
        if (r > 3) continue;
        ctx.save(); ctx.globalAlpha = clamp((local - 0.3 - i * (c1 - 0.6) / 13) / 0.2);
        ctx.setLineDash([6, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(148,163,184,0.7)'; ctx.beginPath(); ctx.ellipse(x, y, 80, 34, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        star(ctx, x - 16 * Math.cos(a), y, 18, SUN_A, { t, glow: 0.4 }); star(ctx, x + 16 * Math.cos(a), y, 14, SUN_B, { t, glow: 0.4 });
        ctx.beginPath(); ctx.arc(x + 80 * Math.cos(a * 0.6), y + 34 * Math.sin(a * 0.6), 11, 0, TAU); ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
        ctx.restore();
      }
      // Telescopio espacial abajo.
      ctx.save(); ctx.translate(540, 1720); ctx.rotate(-0.5); ctx.lineWidth = 7; ctx.strokeStyle = INK;
      hq.roundRectPath(ctx, -90, -60, 300, 120, 20); ctx.fillStyle = '#cbd5e1'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-260, -40, 150, 80); ctx.strokeRect(-260, -40, 150, 80); ctx.fillRect(210, -40, 150, 80); ctx.strokeRect(210, -40, 150, 80);
      ctx.restore();
      counter(ctx, n > 12 ? 'MÁS DE 12' : `${n}`, 'PLANETAS ENCONTRADOS', { color: '#fde047' });
    } else {
      // Uno de cerca: un planeta que da la vuelta a los dos soles.
      const a = t * 1.5, cx = 540, cy = 800;
      ctx.setLineDash([12, 14]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(148,163,184,0.7)'; ctx.beginPath(); ctx.ellipse(cx, cy, 400, 180, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const behind = Math.sin(a * 0.5) < 0, px = cx + 400 * Math.cos(a * 0.5), py = cy + 180 * Math.sin(a * 0.5);
      const planet = () => drawGlobe(ctx, px, py, 60, { lon0: t * 30, lat0: 10, ocean: '#0e7490', land: '#a16207', outline: 4 });
      if (behind) planet();
      star(ctx, cx - 90 * Math.cos(a), cy - 30 * Math.sin(a), 90, SUN_A, { t }); star(ctx, cx + 90 * Math.cos(a), cy + 30 * Math.sin(a), 70, SUN_B, { t });
      if (!behind) planet();
      counter(ctx, 'YA EXISTEN', 'GIRAN ALREDEDOR DE DOS SOLES', { color: '#fde047' });
    }
  },
};
