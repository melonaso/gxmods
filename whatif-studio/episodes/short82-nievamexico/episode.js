// Short 82 (El hielo · 3): ¿y si nevara en todo México?
// Datos: el mar Caribe frente a Cancún está a ~26–28 °C en invierno; con aire bajo cero el mar «humea» (niebla de vapor:
// el agua tibia se evapora y el aire frío la condensa). Mango, café y aguacate se dañan con heladas. La mayoría de las
// viviendas de México no tienen calefacción. 11 ene 1967: nevó en la Ciudad de México, ~8 cm en Chapultepec y el
// Zócalo (Conagua). 13 dic 1997: nevó en la zona metropolitana de Guadalajara (hasta ~3.5 cm en Zapopan).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, palm, bushyTree } from '../../engine2d/props.js';
import { water, counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, snowfall, reflection, lightWash } from '../../engine2d/fx.js';
import { tower, cityRow, angel, cathedral, casa, ruler } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);

function snowGround(ctx, W, H, y, { tint = '#e2e8f0' } = {}) {
  ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.lineTo(-60, y); for (let x = -60; x <= W + 60; x += 30) ctx.lineTo(x, y + 10 * Math.sin(x * 0.02) + 6 * Math.sin(x * 0.07)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y, H, [[0, '#ffffff'], [0.5, '#f1f5f9'], [1, tint]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(11,15,26,0.6)'; ctx.stroke();
  ctx.fillStyle = 'rgba(148,163,184,0.25)'; const R = kit.rng(4); for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse(R() * W, y + 60 + R() * (H - y), 60 + R() * 90, 8 + R() * 8, 0, 0, TAU); ctx.fill(); }
}
function snowyPalm(ctx, x, y, s, snow) {
  palm(ctx, x, y, s, {});
  if (snow <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = `rgba(255,255,255,${snow})`;
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; for (let j = 1; j <= 3; j++) { const u = j / 3.6; ctx.beginPath(); ctx.ellipse(50 + Math.cos(a) * 120 * u, -170 + Math.sin(a) * 120 * u - 14 + (u * u) * 30, 16 - j * 2, 9, a + Math.PI / 2, 0, TAU); ctx.fill(); } }
  ctx.beginPath(); ctx.ellipse(50, -176, 26, 12, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function snowman(ctx, x, y, s, t, { shades = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  for (const [cy, r] of [[-60, 62], [-160, 46], [-238, 34]]) { ctx.beginPath(); ctx.arc(0, cy, r, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, cy - r, cy + r, [[0, '#ffffff'], [1, '#cbd5e1']]); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(4, -236); ctx.lineTo(46, -228); ctx.lineTo(4, -222); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (shades) { ctx.fillStyle = '#0f172a'; hq.roundRectPath(ctx, -28, -258, 24, 16, 6); ctx.fill(); hq.roundRectPath(ctx, 4, -258, 24, 16, 6); ctx.fill(); ctx.fillRect(-6, -254, 12, 4); }
  else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-12, -248, 5, 0, TAU); ctx.arc(12, -248, 5, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-40, -170); ctx.lineTo(-96, -200 + 8 * Math.sin(t * 3)); ctx.moveTo(40, -170); ctx.lineTo(94, -206); ctx.stroke();
  ctx.fillStyle = '#ef4444'; hq.roundRectPath(ctx, -40, -206, 80, 16, 8); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}
// Vapor que sube del mar tibio (columnas que se retuercen).
function seaSmoke(ctx, W, wy, t, a = 1) {
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const x0 = (i * 61.7) % (W + 80) - 40, u = fr(t * 0.16 + i * 0.137), y = wy - u * 420, r = 60 + u * 110;
    const g = ctx.createRadialGradient(x0 + 30 * Math.sin(t + i), y, 0, x0 + 30 * Math.sin(t + i), y, r);
    g.addColorStop(0, `rgba(248,250,252,${Math.min(0.85, 0.6 * a * Math.sin(u * Math.PI))})`); g.addColorStop(1, 'rgba(248,250,252,0)');
    ctx.fillStyle = g; ctx.fillRect(x0 - r - 40, y - r, 2 * r + 80, 2 * r);
  }
  ctx.restore();
}
function flag(ctx, x, y, h, t) {
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke(); ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 4; ctx.stroke();
  const fw = h * 0.42, fh = fw * 0.57, fy = y - h + 6;
  ctx.save(); ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(x + u * fw, fy + 10 * u * Math.sin(t * 3 + u * 6)); } for (let i = 12; i >= 0; i--) { const u = i / 12; ctx.lineTo(x + u * fw, fy + fh + 10 * u * Math.sin(t * 3 + u * 6)); } ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#16a34a'; ctx.fillRect(x, fy - 20, fw / 3, fh + 40); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + fw / 3, fy - 20, fw / 3, fh + 40); ctx.fillStyle = '#dc2626'; ctx.fillRect(x + (2 * fw) / 3, fy - 20, fw / 3 + 2, fh + 40);
  ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(x + fw / 2, fy + fh / 2 + 5 * Math.sin(t * 3 + 3), fh * 0.14, 0, TAU); ctx.fill();
  ctx.restore();
}
function kid(ctx, x, y, h, t, seed, shirt, throwing) {
  const p = Math.sin(t * 5 + seed);
  hq.toon(ctx, x, y, h, { shirt, pants: '#1e3a8a', skin: ['#e8b48a', '#c68642', '#8d5524'][seed % 3], hair: '#1f2937', kid: true, t, seed, armL: throwing ? [2.6 + 0.4 * p, 0.2] : [0.6, 0.4], armR: [0.9 + 0.5 * p, 0.6], eyes: 'happy', mouth: 'laugh', look: [seed % 2 ? 1 : -1, 0] });
}
function snowball(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: Cancún ya está blanco: palmeras con nieve, mar turquesa echando vapor, nieve cayendo fuerte.
    const c1 = cue(1), wy = 980, cam = 1.03 + 0.05 * clamp(local / 3);
    ctx.save(); hq.camera(ctx, cam, 540, 1000);
    skyGrad(ctx, W, 0, wy, [[0, '#64748b'], [0.6, '#94a3b8'], [1, '#cbd5e1']]);
    cloudBands(ctx, W, t, 420, { a: 0.6, seed: 3, color: '226,232,240' });
    // Zona hotelera al fondo, con nieve en las azoteas.
    const city = (c) => { for (const [x, w, h, col] of [[30, 110, 260, '#e2e8f0'], [150, 90, 330, '#fde68a'], [250, 130, 230, '#a5f3fc'], [700, 120, 300, '#fecaca'], [830, 100, 380, '#e2e8f0'], [940, 120, 250, '#fde68a']]) { tower(c, x, wy - 40, w, h, { color: col, seed: x, lit: 0.15, win: '#7dd3fc' }); c.fillStyle = '#ffffff'; hq.roundRectPath(c, x - 6, wy - 40 - h - 12, w + 12, 18, 9); c.fill(); } };
    city(ctx);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-60, wy - 46, W + 120, 50);
    ctx.fillStyle = hq.vgrad(ctx, 0, wy, 1200, [[0, '#2dd4bf'], [1, '#0e7490']]); ctx.fillRect(-60, wy, W + 120, 260);
    reflection(ctx, W, 1240, wy, city, { a: 0.18, t });
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const y = wy + 40 + i * 50 + 6 * Math.sin(t * 2 + i); ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, y + 5 * Math.sin(x * 0.03 + t * 2 + i)); ctx.stroke(); }
    seaSmoke(ctx, W, wy + 120, t, 1);
    // Arena nevada en primer plano.
    snowGround(ctx, W, H, 1200);
    snowyPalm(ctx, 120, 1260, 2.0, 0.95); snowyPalm(ctx, 900, 1250, 1.7, 0.95);
    snowman(ctx, 820, 1830, 1.4, t, { shades: true });
    // Protagonista en traje de baño, temblando con los brazos cruzados.
    const shiver = 4 * Math.sin(t * 40);
    hq.toon(ctx, 380 + shiver, 1880, 560, { ...HEROC, shirt: '#38bdf8', t, seed: 2, armL: [1.9, 1.6], armR: [1.9, 1.6], eyes: 'wide', mouth: 'o', brows: 1, look: [0.4, -0.6] });
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 4; i++) { const u = fr(t * 1.4 + i / 4); ctx.beginPath(); ctx.arc(420 + u * 60, 1330 - u * 50, 10 + u * 22, 0, TAU); ctx.globalAlpha = 0.7 * (1 - u); ctx.fill(); } ctx.globalAlpha = 1;
    snowfall(ctx, W, H, t, { n: 140, wind: 60 });
    ctx.restore();
    if (local > c1 - 0.1) hq.bubble(ctx, 560, 640, 400, 96, 420, 1300, '¿EN LA PLAYA?', { size: 50 });
  },

  playa(ctx, o) {
    const { W, H, local, cue, t } = o;
    // El mar «humea»: aire bajo cero sobre agua tibia. Termómetros de aire y de mar.
    const c1 = cue(1), wy = 900, smoke = clamp(0.4 + (local - c1 + 0.5) / 1.2), cam = 1 + 0.05 * (local / o.s.dur);
    ctx.save(); hq.camera(ctx, cam, 540, 900);
    skyGrad(ctx, W, 0, wy, [[0, '#334155'], [1, '#94a3b8']]);
    for (const [x, w, h, col] of [[-20, 120, 200, '#cbd5e1'], [110, 90, 260, '#fde68a'], [860, 110, 240, '#a5f3fc'], [980, 120, 300, '#fecaca']]) { tower(ctx, x, wy, w, h, { color: col, seed: x, lit: 0.2, win: '#7dd3fc' }); ctx.fillStyle = '#ffffff'; hq.roundRectPath(ctx, x - 6, wy - h - 12, w + 12, 18, 9); ctx.fill(); }
    ctx.fillStyle = hq.vgrad(ctx, 0, wy, H, [[0, '#14b8a6'], [0.5, '#0f766e'], [1, '#134e4a']]); ctx.fillRect(-60, wy, W + 120, H);
    for (let i = 0; i < 9; i++) { const y = wy + 30 + i * 60; ctx.strokeStyle = `rgba(204,251,241,${0.6 - i * 0.05})`; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, y + 6 * Math.sin(x * 0.025 + t * 2 + i)); ctx.stroke(); }
    seaSmoke(ctx, W, wy + 200, t, smoke * 1.4); seaSmoke(ctx, W, wy + 480, t + 3, smoke * 1.2);
    snowGround(ctx, W, H, 1480);
    snowyPalm(ctx, 140, 1560, 1.6, 0.95);
    hq.toon(ctx, 760 + 4 * Math.sin(t * 40), 1900, 540, { ...HEROC, shirt: '#38bdf8', t, seed: 4, armL: [1.9, 1.6], armR: [1.9, 1.6], eyes: 'wide', mouth: 'o', look: [-0.6, -0.6] });
    snowfall(ctx, W, H, t, { n: 90, wind: 40 });
    ctx.restore();
    // Termómetros.
    const th = (x, y, v, label, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y); hq.roundRectPath(ctx, x - 26, y - 220, 52, 240, 26); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); const lv = clamp((v + 10) / 40); ctx.fillStyle = col; ctx.fillRect(x - 12, y - 10 - 190 * lv, 24, 190 * lv); ctx.beginPath(); ctx.arc(x, y + 10, 34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); hq.tag(ctx, x, y + 110, label, { size: 44, fill: col === '#ef4444' ? '#fca5a5' : '#bfdbfe' }); };
    th(250, 780, -2, 'AIRE −2 °C', '#60a5fa');
    th(830, 780, 26, 'MAR 26 °C', '#ef4444');
    counter(ctx, local < c1 ? 'NIEVE EN CANCÚN' : 'EL MAR HUMEA', local < c1 ? 'PALMERAS BLANCAS' : 'MÁS CALIENTE QUE EL AIRE');
  },

  campo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Huerta: la escarcha avanza sobre mangos, aguacates y café; la fruta se oscurece.
      const fr = ease(local / 2.2);
      skyGrad(ctx, W, 0, 1100, [[0, '#1e293b'], [1, '#94a3b8']]);
      hq.glow(ctx, 860, 420, 120, 'rgba(241,245,249,A)', 0.8); ctx.beginPath(); ctx.arc(860, 420, 46, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill();
      snowGround(ctx, W, H, 1060);
      const trees = [[200, 1110, 560, '#16a34a', '#f59e0b', 'MANGO'], [560, 1090, 600, '#15803d', '#365314', 'AGUACATE'], [900, 1120, 470, '#22c55e', '#dc2626', 'CAFÉ']];
      trees.forEach(([x, y, h, leaf, fruit, name], i) => {
        bushyTree(ctx, x, y, h, { leaf, seed: i + 3 });
        const R = kit.rng(i + 9); for (let j = 0; j < 7; j++) { const fx = x + (R() - 0.5) * h * 0.45, fy = y - h * (0.55 + R() * 0.25); ctx.beginPath(); ctx.ellipse(fx, fy, i === 2 ? 14 : 24, i === 2 ? 14 : 30, 0, 0, TAU); ctx.fillStyle = lerpC(fruit, '#292524', fr * 0.8); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
        // Escarcha: manchas blancas que crecen.
        ctx.fillStyle = `rgba(255,255,255,${0.85 * fr})`; const R2 = kit.rng(i + 30); for (let j = 0; j < 24; j++) { const fx = x + (R2() - 0.5) * h * 0.55, fy = y - h * (0.5 + R2() * 0.4); ctx.beginPath(); ctx.arc(fx, fy, (6 + R2() * 14) * fr, 0, TAU); ctx.fill(); }
        hq.tag(ctx, x, y - h - 40, name, { size: 34, fill: '#fef3c7' });
      });
      snowfall(ctx, W, H, t, { n: 60, wind: 20 });
      counter(ctx, 'HELADA', 'EN UNA SOLA NOCHE', { color: '#bae6fd' });
    } else {
      // Casa sin calefacción: el protagonista con cobija, su aliento se ve; termómetro bajando.
      const k = ease((local - c1) / 1.4);
      skyGrad(ctx, W, 0, H, [[0, '#334155'], [1, '#1e293b']]);
      // Cuarto: pared azul fría, piso de madera, ventana con nieve, calefactor tachado.
      ctx.fillStyle = hq.vgrad(ctx, 0, 0, 1120, [[0, '#94a3b8'], [1, '#cbd5e1']]); ctx.fillRect(-60, -60, W + 120, 1180);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1120, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, 1120, W + 120, H);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let y = 1170; y < H; y += 70) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(W + 60, y); ctx.stroke(); }
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1120); ctx.lineTo(W + 60, 1120); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(660, 420, 300, 320); ctx.save(); ctx.beginPath(); ctx.rect(660, 420, 300, 320); ctx.clip(); ctx.fillStyle = '#e2e8f0'; ctx.fillRect(660, 680, 300, 60); snowfall(ctx, 1080, 800, t, { n: 50, wind: 30, y0: 420, y1: 740 }); ctx.restore();
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(660, 420, 300, 320); ctx.beginPath(); ctx.moveTo(810, 420); ctx.lineTo(810, 740); ctx.moveTo(660, 580); ctx.lineTo(960, 580); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (const [cx, cy] of [[690, 450], [930, 450], [690, 710], [930, 710]]) { ctx.beginPath(); ctx.arc(cx, cy, 28, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.translate(190, 560); hq.roundRectPath(ctx, -80, -70, 160, 140, 16); ctx.fillStyle = '#e5e7eb'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-50, i * 30); ctx.lineTo(50, i * 30); ctx.stroke(); } ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-100, -90); ctx.lineTo(100, 90); ctx.stroke(); ctx.restore();
      kit.text(ctx, 'NO HAY', 190, 690, { size: 38, fill: '#fca5a5' });
      // Protagonista envuelto en cobija, temblando, con taza humeante: arriba de los subtítulos.
      const sh = 3 * Math.sin(t * 38);
      ctx.save(); ctx.translate(470 + sh, 1120); ctx.scale(0.92, 0.92); ctx.translate(-540, -1880);
      hq.toon(ctx, 540, 1880, 520, { ...HEROC, t, seed: 5, armL: [1.9, 1.6], armR: [1.9, 1.6], eyes: 'wide', mouth: 'o', look: [0.6, -0.2] });
      ctx.beginPath(); ctx.moveTo(400, 1880); ctx.quadraticCurveTo(380, 1560, 470, 1470); ctx.quadraticCurveTo(540, 1430, 610, 1470); ctx.quadraticCurveTo(700, 1560, 680, 1880); ctx.closePath(); ctx.fillStyle = '#a855f7'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 8; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(420 + i * 10, 1600 + i * 70); ctx.lineTo(660 - i * 10, 1600 + i * 70); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 5; i++) { const u = fr(t * 1.2 + i / 5); ctx.globalAlpha = 0.85 * (1 - u); ctx.beginPath(); ctx.arc(600 + u * 120, 1440 - u * 70, 12 + u * 30, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
      ctx.restore();
      hq.tag(ctx, 810, 830, 'SIN CALEFACCIÓN', { size: 42, fill: '#fca5a5' });
      counter(ctx, `${Math.round(lerp(8, -2, k))} °C`, 'ADENTRO DE LA CASA', { color: '#bae6fd' });
    }
  },

  ciudad(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Zócalo nevado con la catedral y la bandera; el Ángel al fondo. Niños jugando con nieve.
    const c1 = cue(1), play = local > c1 ? 1 : 0.3, cam = 1.02 + 0.05 * (local / o.s.dur);
    ctx.save(); hq.camera(ctx, cam, 540, 1000);
    skyGrad(ctx, W, 0, 1100, [[0, '#475569'], [1, '#e2e8f0']]);
    cloudBands(ctx, W, t, 380, { a: 0.5, seed: 6, color: '241,245,249' });
    cityRow(ctx, -40, W + 40, 1010, { seed: 13, hMin: 120, hMax: 300, colors: ['#94a3b8', '#cbd5e1', '#a8a29e'], lit: 0.4 });
    angel(ctx, 860, 1010, 620, { steps: 9, t, snow: 1 });
    cathedral(ctx, 330, 1060, 560, { snow: 1 });
    flag(ctx, 640, 1100, 520, t);
    snowGround(ctx, W, H, 1080);
    // Niños: guerra de bolas de nieve abajo de los subtítulos.
    kid(ctx, 170, 1860, 300, t, 1, '#ef4444', true); kid(ctx, 430, 1880, 280, t, 2, '#f59e0b', false); kid(ctx, 920, 1870, 300, t, 3, '#8b5cf6', true);
    snowman(ctx, 680, 1880, 1.1, t);
    if (play > 0.5) { for (let i = 0; i < 3; i++) { const u = fr((local - c1) * 1.2 + i / 3), x = lerp(200, 880, u), y = 1440 - Math.sin(u * Math.PI) * 220; snowball(ctx, i % 2 ? W - x : x, y, 18); } }
    snowfall(ctx, W, H, t, { n: 110, wind: 30 });
    ctx.restore();
    kit.text(ctx, 'ZÓCALO', 330, 1000, { size: 40, fill: '#0f172a', stroke: '#ffffff' });
    kit.text(ctx, 'ÁNGEL', 860, 1000, { size: 40, fill: '#0f172a', stroke: '#ffffff' });
    counter(ctx, local < c1 ? 'CDMX BLANCA' : '1.ª VEZ', local < c1 ? 'TODA LA CIUDAD' : 'MILLONES DE NIÑOS VERÍAN NIEVE');
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    // Foto vieja (sepia) del Zócalo nevado en 1967 con regla de 8 cm; luego Guadalajara de noche, 1997.
    const photo = (draw, label, sepia) => {
      ctx.save(); ctx.translate(540, 690); ctx.rotate(-0.03 + 0.01 * Math.sin(t)); ctx.translate(-540, -760);
      ctx.fillStyle = '#fafaf9'; ctx.fillRect(110, 430, 860, 720); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(110, 430, 860, 720);
      ctx.save(); ctx.beginPath(); ctx.rect(140, 460, 800, 600); ctx.clip(); draw(); if (sepia) { ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#a16207'; ctx.fillRect(140, 460, 800, 600); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(120,80,30,0.12)'; ctx.fillRect(140, 460, 800, 600); } ctx.restore();
      kit.text(ctx, label, 540, 1105, { size: 40, fill: '#0f172a', stroke: null });
      ctx.restore();
    };
    skyGrad(ctx, W, 0, H, [[0, '#1c1917'], [1, '#0c0a09']]);
    if (local < c1) {
      const k = ease(local / 1.2);
      photo(() => {
        skyGrad(ctx, W, 460, 1060, [[0, '#a8a29e'], [1, '#e7e5e4']]);
        cathedral(ctx, 540, 900, 620, { snow: 1 });
        snowGround(ctx, W, 1100, 900);
        for (let i = 0; i < 6; i++) hq.toon(ctx, 200 + i * 130, 1040, 120, { shirt: '#57534e', pants: '#292524', t, seed: i, armL: [0.6, 0.3], armR: [2.4, 0.3], eyes: 'happy', mouth: 'smile' });
        snowfall(ctx, W, 1060, t, { n: 70, wind: 20, y0: 460, y1: 1060 });
      }, '11 DE ENERO DE 1967', true);
      // Regla clavada en la nieve: 8 cm (después de la foto, en color).
      ruler(ctx, 900, 1100, 300 * k, 37.5, '', { w: 70 });
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(860, 1100 - 300 * k, 150, 300 * k * 0.0001 + 6);
      hq.tag(ctx, 935, 1100 - 300 * k - 50, '8 cm', { size: 46, fill: '#fde047' });
      counter(ctx, 'YA PASÓ', 'NEVÓ EN LA CIUDAD DE MÉXICO');
    } else {
      photo(() => {
        skyGrad(ctx, W, 460, 1060, [[0, '#0f172a'], [1, '#334155']]);
        cathedral(ctx, 540, 920, 560, { pointy: true, snow: 1, color: '#e7d3b0' });
        hq.glow(ctx, 540, 760, 260, 'rgba(253,230,138,A)', 0.3);
        snowGround(ctx, W, 1100, 920);
        snowfall(ctx, W, 1060, t, { n: 90, wind: 20, y0: 460, y1: 1060 });
      }, '13 DE DICIEMBRE DE 1997', false);
      counter(ctx, 'GUADALAJARA', 'TAMBIÉN NEVÓ');
    }
  },
};

function lerpC(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, k)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
