// Short 71: ¿y si el sonido fuera lento como una bicicleta?  (SERIE EL AIRE · 5)
// Cuenta: una bici va a ~20 km/h ≈ 5.6 m/s (hoy el sonido va a ~343 m/s, unas 60 veces más rápido).
// Amigo a ~6 m → 6 ÷ 5.6 ≈ 1 s de retraso. Un coche a 60 km/h (16.7 m/s) va 3 veces más rápido que ese sonido: te
// pasa antes que su ruido. Rayo a 10 km → 10,000 ÷ 5.6 ≈ 1,800 s = 30 min. Hoy: 1 km ÷ 343 m/s ≈ 2.9 s («un kilómetro
// cada tres segundos»): segundos entre rayo y trueno ÷ 3 = kilómetros.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, ground, sunDisc, cloud, bushyTree, tower, HERO } from '../../engine2d/props.js';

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

const FRIEND = { shirt: '#f97316', pants: '#334155', skin: '#c68642', hair: '#1c1917', hairStyle: 'long', iris: '#3f2a1a' };

/** Ondas de sonido «)))» con frente en (x, y), mirando a la derecha (dir 1) o izquierda (-1). */
function waves(ctx, x, y, dir, a = 1, color = '#ffffff') {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = 70 - i * 20, cx = x - dir * (i * 34 + r);
    for (const [w, c] of [[14, INK], [7, color]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, y, r, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke(); }
  }
  ctx.restore();
}

function bike(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const wx of [-70, 70]) {
    ctx.beginPath(); ctx.arc(wx, 0, 46, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); ctx.translate(wx, 0); ctx.rotate(t * 8); ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke(); } ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-10, 0); ctx.lineTo(40, -60); ctx.lineTo(-30, -60); ctx.closePath(); ctx.moveTo(-10, 0); ctx.lineTo(-38, -74); ctx.moveTo(40, -60); ctx.lineTo(70, 0); ctx.moveTo(40, -60); ctx.lineTo(48, -88);
  ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#2563eb'; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-52, -76); ctx.lineTo(-22, -76); ctx.moveTo(36, -88); ctx.lineTo(62, -92); ctx.stroke();
  ctx.restore();
}

function car(ctx, x, y, s, color = '#ef4444') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  hq.roundRectPath(ctx, -150, -90, 300, 70, 22); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(-55, -150); ctx.lineTo(60, -150); ctx.lineTo(100, -90); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
  for (const [a, b] of [[-75, -10], [0, 80]]) { ctx.beginPath(); ctx.moveTo(a, -96); ctx.lineTo(a + 22, -140); ctx.lineTo(b - 6, -140); ctx.lineTo(b + 14, -96); ctx.closePath(); ctx.fillStyle = '#bae6fd'; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
  for (const wx of [-90, 90]) { ctx.beginPath(); ctx.arc(wx, -20, 34, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(wx, -20, 12, 0, TAU); ctx.fillStyle = '#9ca3af'; ctx.fill(); }
  ctx.restore();
}

function bolt(ctx, x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, 120); ctx.lineTo(0, 120); ctx.lineTo(-30, 260); ctx.lineTo(60, 90); ctx.lineTo(18, 90); ctx.lineTo(50, 0); ctx.closePath();
  ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
}

function clockFace(ctx, x, y, r, frac) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.85, -Math.PI / 2, -Math.PI / 2 + TAU * frac); ctx.closePath(); ctx.fillStyle = 'rgba(250,204,21,0.6)'; ctx.fill();
  const a = -Math.PI / 2 + TAU * frac; ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fillStyle = INK; ctx.fill();
}

function nightSky(ctx, W, y1, flash) {
  sky(ctx, W, 0, y1, mixc('#0f172a', '#e0e7ff', flash), mixc('#334155', '#f8fafc', flash));
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el «¡HOLA!» de la amiga viaja montado en una bicicleta, despacito, hacia el protagonista que no oye nada.
    const c1 = cue(1);
    sky(ctx, W, 0, 1150, '#7dd3fc', '#f0f9ff');
    sunDisc(ctx, 880, 540, 46, t);
    ground(ctx, W, H, 1150, '#86efac', '#15803d');
    const wx = 440 + 120 * local, bob = 8 * Math.abs(Math.sin(t * 6));
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.5 - i * 0.14; kit.text(ctx, '¡HOLA!', wx - 60 - i * 70, 930 - bob, { size: 72, fill: '#fde68a' }); ctx.restore(); }
    bike(ctx, wx, 1085, 1.0, t);
    ctx.save(); ctx.translate(wx, 930 - bob); ctx.rotate(-0.06 + 0.05 * Math.sin(t * 6)); kit.text(ctx, '¡HOLA!', 0, 0, { size: 84, fill: '#f97316' }); ctx.restore();
    hq.toon(ctx, 130, 1130, 330, { ...FRIEND, t, seed: 2, armR: [1.2, -0.7], armL: [0.3, 0.2], eyes: 'open', mouth: Math.sin(t * 16) > 0 ? 'o' : 'smile', look: [1, 0] });
    hq.toon(ctx, 920, 1130, 330, { ...HERO, t, seed: 1, armL: [2.6, 0.9], armR: [0.3, 0.2], eyes: 'open', mouth: 'flat', brows: 1, look: [-1, 0] });
    if (local > c1 + 0.2) hq.bubble(ctx, 820, 660, 260, 96, 900, 790, '¿QUÉ?', { size: 48 });
  },

  platica(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Cara a cara: ella mueve la boca, y la voz llega un segundo después.
    sky(ctx, W, 0, 1150, '#fde68a', '#fef3c7');
    ground(ctx, W, H, 1150, '#d6d3d1', '#78716c');
    bushyTree(ctx, 540, 1150, 300, { seed: 4 });
    const talking = local < c1, arrive = ease((local - c1) / 0.9);
    hq.toon(ctx, 260, 1130, 380, { ...FRIEND, t, seed: 3, armR: [0.9, -0.4], armL: [0.3, 0.2], eyes: 'open', mouth: talking ? (Math.sin(t * 18) > 0 ? 'o' : 'smile') : 'smile', look: [1, 0] });
    hq.toon(ctx, 820, 1130, 380, { ...HERO, t, seed: 4, armL: [0.3, 0.2], armR: [0.3, 0.2], eyes: 'open', mouth: arrive > 0.9 ? 'smile' : 'flat', brows: talking ? 1 : 0, look: [-1, 0] });
    if (talking) {
      const bx = lerp(380, 560, clamp(local / c1));
      ctx.save(); ctx.globalAlpha = 0.9; kit.text(ctx, '¡HOLA!', bx, 700, { size: 60, fill: '#f97316' }); ctx.restore();
      hq.tag(ctx, 540, 410, 'MUEVE LA BOCA…', { size: 52, fill: '#ffffff' });
    } else {
      kit.text(ctx, '¡HOLA!', lerp(560, 760, arrive), 700, { size: 60 + 14 * arrive, fill: '#f97316' });
      hq.tag(ctx, 540, 410, '…Y LA VOZ LLEGA DESPUÉS', { size: 48, fill: '#fde68a' });
      hq.tag(ctx, 540, 510, '+1 SEGUNDO', { size: 40, fill: '#ffffff' });
    }
  },

  coches(ctx, o) {
    const { W, H, local, t } = o;
    // El coche pasa volando y su «BRUUM» viene atrás, más lento.
    sky(ctx, W, 0, 900, '#93c5fd', '#e0f2fe');
    for (let i = 0; i < 6; i++) tower(ctx, 20 + i * 180, 900, 140, 5 + (i * 3) % 6, ['#cbd5e1', '#94a3b8'][i % 2], 30);
    ground(ctx, W, H, 900, '#a3a3a3', '#525252');
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 920, W, 180); ctx.fillStyle = '#ffffff'; for (let x = 0; x < W; x += 140) ctx.fillRect(x + 20, 1004, 80, 12);
    const cx = lerp(-200, 1400, clamp(local / 2.4)), sx = lerp(-200, 620, clamp(local / 3.6));
    hq.toon(ctx, 820, 900, 300, { ...HERO, t, seed: 5, armL: [0.4, 0.2], armR: [0.4, 0.2], eyes: 'open', mouth: local > 1.4 ? 'o' : 'flat', brows: local > 1.4 ? 1 : 0, look: [cx > 820 ? 1 : -1, 0.4] });
    car(ctx, cx, 1080, 1.0, '#ef4444');
    for (let i = 0; i < 4; i++) { const sp = cx - 230 - i * 50; if (sp > -100 && sp < cx - 160) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sp, 960 + i * 25); ctx.lineTo(sp + 60, 960 + i * 25); ctx.stroke(); } }
    waves(ctx, sx, 990, 1, 1, '#fde047');
    kit.text(ctx, 'BRUUM', sx - 90, 880, { size: 54, fill: '#fde047' });
    hq.tag(ctx, 540, 410, 'EL COCHE LLEGA ANTES', { size: 50, fill: '#ffffff' });
    hq.tag(ctx, 540, 510, 'QUE SU RUIDO', { size: 50, fill: '#fde68a' });
  },

  trueno(ctx, o) {
    const { W, H, local, s, t } = o;
    // Rayo lejano; el reloj corre media hora... y entonces llega el ¡BUM!
    const flash = local < 0.5 ? clamp(1 - local / 0.5) * (0.6 + 0.4 * Math.sin(local * 60)) : 0;
    nightSky(ctx, W, 1100, flash * 0.6);
    ctx.beginPath(); ctx.moveTo(0, 1100); for (let x = 0; x <= W; x += 90) ctx.lineTo(x, 1040 + 40 * Math.sin(x * 0.01 + 1)); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 1000, H, [[0, '#1e293b'], [1, '#020617']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    cloud(ctx, 860, 540, 130, '#475569');
    bolt(ctx, 860, 600, 1.2, local < 0.9 ? 1 : 0.15);
    const dur = Math.max(2.2, s.dur - 0.8), u = clamp((local - 0.6) / (dur - 0.6));
    clockFace(ctx, 360, 720, 150, u * 0.5);
    kit.text(ctx, `${Math.round(u * 30)} MIN`, 360, 940, { size: 56, fill: '#fde68a' });
    if (u >= 1) { const k = ease((local - dur) / 0.3); ctx.save(); ctx.translate(780, 900); ctx.scale(0.6 + 0.5 * k, 0.6 + 0.5 * k); kit.text(ctx, '¡BUM!', 0, 0, { size: 110, fill: '#fde047' }); ctx.restore(); }
    hq.tag(ctx, 540, 410, 'EL TRUENO: MEDIA HORA DESPUÉS', { size: 42, fill: '#ffffff' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hoy: el sonido cruza un kilómetro en unos tres segundos.
      sky(ctx, W, 0, 1000, '#7dd3fc', '#f0f9ff');
      ground(ctx, W, H, 1000, '#86efac', '#15803d');
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 1010, W, 60);
      const u = clamp(local / Math.max(1.5, c1 - 0.3));
      for (const [x, lab] of [[110, '0'], [970, '1 KM']]) { ctx.fillStyle = '#ffffff'; hq.roundRectPath(ctx, x - 60, 860, 120, 70, 10); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, 930); ctx.lineTo(x, 1010); ctx.stroke(); kit.text(ctx, lab, x, 897, { size: 38, fill: INK, stroke: null }); }
      waves(ctx, lerp(160, 940, u), 960, 1, 1, '#fde047');
      clockFace(ctx, 540, 630, 120, u * 0.25);
      kit.text(ctx, `${(u * 3).toFixed(0)} SEG`, 540, 820, { size: 56, fill: '#1e3a8a' });
      hq.tag(ctx, 540, 410, '1 KM ≈ 3 SEGUNDOS', { size: 52, fill: '#fde68a' });
    } else {
      // Prueba en casa: rayo, contar, dividir entre tres.
      const l = local - c1;
      const flash = l < 0.4 ? 1 - l / 0.4 : 0;
      nightSky(ctx, W, 1050, flash * 0.6);
      ground(ctx, W, H, 1050, '#1e293b', '#020617');
      bolt(ctx, 840, 520, 1.0, l < 0.8 ? 1 : 0.2);
      // Ventana con el protagonista contando con los dedos.
      hq.toon(ctx, 300, 1040, 340, { ...HERO, t, seed: 6, armR: [2.2, 0.6], armL: [0.3, 0.2], eyes: 'open', mouth: Math.sin(t * 10) > 0 ? 'o' : 'smile', look: [1, -1] });
      const n = Math.min(9, Math.floor(l / 0.55) + 1);
      if (l < 9 * 0.55) kit.text(ctx, String(n), 640, 800, { size: 160, fill: '#ffffff' });
      else { kit.text(ctx, '9 ÷ 3 = 3 KM', 640, 800, { size: 80, fill: '#fde047' }); }
      hq.tag(ctx, 540, 410, 'CUENTA Y DIVIDE ENTRE 3', { size: 48, fill: '#fde68a' });
    }
  },
};
