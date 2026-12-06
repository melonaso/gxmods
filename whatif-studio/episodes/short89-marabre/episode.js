// Short 89 (El mar · 7): ¿y si el mar se abriera en dos?
// Cuentas: Cabo Catoche (Yucatán) → Cabo San Antonio (Cuba): Δlon 2.1° × 111 km × cos 21.7° ≈ 217 km; Δlat 0.27° ≈ 30 km
// → ≈ 219 km («más de doscientos»). A 5 km/h: 219 / 5 ≈ 44 h («unas cuarenta horas»). El canal de Yucatán llega a
// ≈ 2,779 m de hondo (paredes de casi 3 km). Si el agua cae desde 2,779 m: v = √(2 · 9.81 · 2,779) ≈ 233 m/s ≈ 840 km/h
// (más de 700 km/h; un avión comercial va a ~900 km/h). Corea: el camino del mar entre las islas Jindo y Modo, ~2.8 km de
// largo y ~40 m de ancho, aparece con las mareas más bajas unas pocas veces al año.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, fish, mixc, cloud } from '../../engine2d/props.js';
import { counter, bigWave } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, splash, walkPose } from '../../engine2d/fx.js';
import { MEXICO, CUBA, CITY, proj, landShape, mapSea, pin, ruler } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };
const fr = (x) => x - Math.floor(x);
const FISHC = ['#f97316', '#facc15', '#38bdf8', '#f472b6', '#a3e635', '#fb7185'];

function star(ctx, x, y, r, fill) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.55); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
}

// El mar abierto visto desde el fondo: un pasillo de arena hacia el horizonte entre dos paredes de agua.
// open 0..1 separa las paredes; fall 0..1 hace caer el agua desde arriba (cuando se cierra).
function canyon(ctx, W, H, t, { open = 1, vx = 540, vy = 700, fishN = 8, seed = 1, fall = 0 } = {}) {
  const yb = H + 80, sb = 540 * open, kt = 0.42 * open;
  skyGrad(ctx, W, -80, vy + 10, [[0, '#0284c7'], [0.7, '#7dd3fc'], [1, '#f0f9ff']]);
  hq.glow(ctx, vx, vy, 240, 'rgba(255,255,255,0.9)', 0.6);
  // Fondo del mar, ya seco.
  ctx.save(); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + sb, yb); ctx.lineTo(vx - sb, yb); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, vy, H, [[0, '#fef3c7'], [0.4, '#e9c46a'], [1, '#b7793a']]); ctx.fill(); ctx.clip();
  for (let i = 1; i < 16; i++) { const d = (i / 16) ** 2, y = vy + (yb - vy) * d; ctx.strokeStyle = 'rgba(146,64,14,0.28)'; ctx.lineWidth = 1 + 6 * d; ctx.beginPath(); for (let x = vx - sb * d - 20; x <= vx + sb * d + 20; x += 16) ctx.lineTo(x, y + 10 * d * Math.sin((x * 0.05) / (0.2 + d) + i)); ctx.stroke(); }
  const R = kit.rng(seed);
  for (let i = 0; i < 14; i++) {
    const d = 0.12 + R() * 0.88, y = vy + (yb - vy) * d, x = vx + (R() - 0.5) * 1.5 * sb * d;
    if (i % 3 === 0) { ctx.fillStyle = 'rgba(56,189,248,0.6)'; ctx.beginPath(); ctx.ellipse(x, y, 90 * d, 20 * d, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1 + 3 * d; ctx.stroke(); }
    else if (i % 3 === 1) star(ctx, x, y, 8 + 26 * d, '#fb923c');
    else { ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.ellipse(x, y, 6 + 16 * d, 4 + 10 * d, 0, Math.PI, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const d = 0.08 + i * 0.1, y = vy + (yb - vy) * d; for (const sd of [-1, 1]) { const x = vx + sd * sb * d * 0.96; ctx.strokeStyle = i % 2 ? '#15803d' : '#16a34a'; ctx.lineWidth = 2 + 9 * d; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(x + j * 14 * d, y); ctx.quadraticCurveTo(x + j * 30 * d + 20 * d * Math.sin(t * 2 + i + j), y - 60 * d, x + j * 20 * d - sd * 20 * d, y - 120 * d); ctx.stroke(); } } }
  ctx.restore();
  // Paredes de agua.
  for (const sd of [-1, 1]) {
    const xb = vx + sd * sb, xt = vx + sd * kt * (vy + 80), xo = sd < 0 ? -80 : W + 80;
    const path = () => { ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(xt, -80); ctx.lineTo(xo, -80); ctx.lineTo(xo, yb); ctx.lineTo(xb, yb); ctx.closePath(); };
    ctx.save(); path(); ctx.fillStyle = hq.vgrad(ctx, 0, -80, H, [[0, '#38bdf8'], [0.5, '#0369a1'], [1, '#0c4a6e']]); ctx.fill(); ctx.clip();
    const gx = ctx.createLinearGradient(vx, 0, xo, 0); gx.addColorStop(0, 'rgba(186,230,253,0.55)'); gx.addColorStop(0.5, 'rgba(14,116,144,0)'); gx.addColorStop(1, 'rgba(8,47,73,0.5)'); ctx.fillStyle = gx; ctx.fillRect(-80, -80, W + 160, H + 160);
    // Rayos de luz que salen del punto de fuga.
    ctx.strokeStyle = 'rgba(224,242,254,0.14)'; ctx.lineWidth = 26;
    for (let i = 0; i < 7; i++) { const ty = lerp(-80, yb, fr(i * 0.37 + t * 0.03)); ctx.beginPath(); for (let j = 0; j <= 10; j++) { const f = j / 10; ctx.lineTo(lerp(vx, xo, f), lerp(vy, ty, f) + 20 * f * Math.sin(t * 2 + i + f * 6)); } ctx.stroke(); }
    // Peces dentro del agua: vienen hacia la cámara.
    for (let i = 0; i < fishN; i++) {
      const r2 = kit.rng(seed * 31 + i * 7 + (sd > 0 ? 100 : 0)), lane = r2(), sp = 0.05 + 0.05 * r2(), ph = r2();
      const d = fr(t * sp + ph), f = 0.12 + 0.88 * d * d, ty = lerp(40, yb - 260, lane);
      const x = lerp(vx, xo, f), y = lerp(vy, ty, f), ang = Math.atan2(ty - vy, xo - vx);
      ctx.save(); ctx.globalAlpha = clamp(d * 5) * 0.92; ctx.translate(x, y); ctx.rotate(sd < 0 ? ang - Math.PI : ang);
      fish(ctx, 0, 0, 0.12 + 1.4 * f, FISHC[i % FISHC.length], { t, seed: i, dir: sd < 0 ? 1 : -1 }); ctx.restore();
    }
    path(); ctx.fillStyle = 'rgba(14,165,233,0.16)'; ctx.fill();
    // Chorritos de agua que resbalan por la cara de la pared.
    ctx.strokeStyle = 'rgba(240,249,255,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const g = 0.15 + i * 0.12, X = vx + g * (xt - vx), yT = vy + g * (-80 - vy), g2 = (g * (xt - vx)) / (xb - vx || 1), yF = vy + g2 * (yb - vy), u = fr(t * 0.8 + i * 0.29);
      ctx.lineWidth = 2 + 8 * g; const y0 = lerp(yT, yF, u); ctx.beginPath(); ctx.moveTo(X, y0); ctx.lineTo(X, Math.min(yF, y0 + 160 * g)); ctx.stroke();
    }
    ctx.restore();
    // Bordes: espuma abajo y arriba.
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(240,249,255,0.85)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(xb, yb); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(xt, -80); ctx.lineTo(vx, vy); ctx.lineTo(xb, yb); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let i = 0; i < 18; i++) { const f = (i + 0.5) / 18, x = lerp(vx, xt, f), y = lerp(vy, -80, f), r = (5 + 34 * f) * (0.8 + 0.3 * Math.sin(t * 4 + i)); ctx.beginPath(); ctx.arc(x + sd * r * 0.3, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // El agua que cae desde arriba al cerrarse.
  if (fall > 0) {
    const xtL = vx - kt * (vy + 80), xtR = vx + kt * (vy + 80), yf = lerp(-80, vy + 20, fall), m = (vy - yf) / (vy + 80);
    ctx.save(); ctx.beginPath(); ctx.moveTo(xtL, -80); ctx.lineTo(xtR, -80); ctx.lineTo(vx + (xtR - vx) * m, yf); ctx.lineTo(vx + (xtL - vx) * m, yf); ctx.closePath();
    ctx.fillStyle = hq.vgrad(ctx, 0, -80, yf + 1, [[0, '#0369a1'], [0.7, '#7dd3fc'], [1, '#f0f9ff']]); ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 8; for (let i = 0; i < 14; i++) { const x = lerp(xtL, xtR, (i + 0.5) / 14), y = fr(t * 2.5 + i * 0.37) * (yf + 80) - 80; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 120); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; const w = (xtR - xtL) * m;
    for (let i = 0; i < 12; i++) { const x = vx - w / 2 + (w * (i + 0.5)) / 12, r = 14 + w * 0.06 * (0.8 + 0.4 * Math.sin(t * 6 + i)); ctx.beginPath(); ctx.arc(x, yf, r, 0, TAU); ctx.fill(); }
  }
}

// Avión de pasajeros de lado (mira a la derecha).
function plane(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + 6 * Math.sin(t * 3)); ctx.scale(s, s); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-200, -40); ctx.lineTo(-250, -130); ctx.lineTo(-200, -130); ctx.lineTo(-130, -40); ctx.closePath(); ctx.fillStyle = '#2563eb'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -240, -44, 470, 78, 39); ctx.fillStyle = hq.vgrad(ctx, 0, -44, 34, [[0, '#ffffff'], [1, '#cbd5e1']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2563eb'; ctx.fillRect(-230, 2, 450, 10);
  ctx.fillStyle = '#1e293b'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(-150 + i * 30, -16, 7, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(190, -24); ctx.lineTo(214, -24); ctx.lineTo(222, -6); ctx.lineTo(190, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(60, 10); ctx.lineTo(-60, 110); ctx.lineTo(-110, 110); ctx.closePath(); ctx.fillStyle = '#94a3b8'; ctx.fill(); ctx.stroke();
  hq.roundRectPath(ctx, -50, 40, 80, 30, 14); ctx.fillStyle = '#64748b'; ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Secadora de pelo (boquilla hacia +x, mango hacia +y); el aire sale por la boquilla.
function hairDryer(c, t) {
  c.save(); c.lineWidth = 5; c.strokeStyle = INK;
  hq.roundRectPath(c, -20, -34, 150, 60, 28); c.fillStyle = '#ec4899'; c.fill(); c.stroke();
  hq.roundRectPath(c, -6, 20, 36, 80, 12); c.fillStyle = '#db2777'; c.fill(); c.stroke();
  c.fillStyle = '#1f2937'; c.beginPath(); c.ellipse(130, -4, 12, 30, 0, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(226,232,240,0.9)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const u = fr(t * 2 + i / 4); c.globalAlpha = 1 - u; c.beginPath(); for (let j = 0; j <= 8; j++) c.lineTo(150 + u * 200 + j * 12, -20 + i * 12 + 8 * Math.sin(j + t * 10)); c.stroke(); } c.globalAlpha = 1;
  c.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // El mar se está abriendo frente a la cámara: el fondo aparece entre dos paredes de agua.
    const c1 = cue(1), open = 0.22 + 0.78 * ease(clamp((local + 0.2) / 1.6));
    ctx.save(); hq.camera(ctx, 1.1 - 0.06 * clamp(local / 3), 540, 900);
    canyon(ctx, W, H, t, { open, seed: 2 });
    for (let i = 0; i < 4; i++) { const k = clamp((local + 0.2 - i * 0.25) / 1.3), sd = i % 2 ? 1 : -1; splash(ctx, 540 + sd * (120 + 160 * i) * open, 760 + 260 * i, k, 260 + 60 * i, { seed: 3 + i }); }
    ctx.restore();
    // El protagonista, en la entrada del camino.
    hq.toon(ctx, 540, 1890, 500, { ...HEROC, t, seed: 3, armL: [1.3, 0.5], armR: [1.3, 0.5], eyes: 'wide', mouth: 'o', look: [0, -0.9] });
    if (local > c1 - 0.1) hq.bubble(ctx, 800, 1500, 400, 96, 620, 1470, '¿CAMINANDO?', { size: 44 });
  },

  camino(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mapa: de Cabo Catoche (Yucatán) a Cabo San Antonio (Cuba), el mar abierto como una franja de arena.
      mapSea(ctx, W, H, t);
      const P = proj(540, 860, 210, -86.2, 21.3), A = P(...CITY.catoche), B = P(...CITY.sanantonio);
      const k = ease(clamp(local / 1.2)), wk = ease(clamp((local - 0.5) / 2.6));
      ctx.save(); hq.camera(ctx, 1.08 - 0.06 * ease(clamp(local / 3)), 560, 800);
      kit.text(ctx, 'GOLFO DE MÉXICO', 330, 520, { size: 40, fill: 'rgba(186,230,253,0.55)', stroke: 'rgba(0,0,0,0)' }); kit.text(ctx, 'MAR CARIBE', 780, 1660, { size: 44, fill: 'rgba(186,230,253,0.55)', stroke: 'rgba(0,0,0,0)' });
      landShape(ctx, MEXICO, P); landShape(ctx, CUBA, P, { fill: ['#fde68a', '#ca8a04'] });
      const E = [lerp(A[0], B[0], k), lerp(A[1], B[1], k)];
      const seg = (lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(E[0], E[1]); ctx.stroke(); };
      seg(96, 'rgba(8,47,73,0.65)'); seg(74, '#f0f9ff'); seg(56, '#fde68a');
      const Wk = [lerp(A[0], B[0], wk), lerp(A[1], B[1], wk)];
      ctx.save(); ctx.setLineDash([4, 20]); ctx.strokeStyle = '#92400e'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Wk[0], Wk[1]); ctx.stroke(); ctx.restore();
      pin(ctx, ...P(-87.95, 20.3), 'YUCATÁN', { t, color: '#16a34a' });
      pin(ctx, ...P(-84.35, 22.15), 'CUBA', { t, color: '#2563eb' });
      const wp = walkPose(t);
      hq.toon(ctx, Wk[0], Wk[1] + 14 - wp.bob * 0.4, 130, { ...HEROC, t, seed: 2, legs: wp.legs, armL: wp.armL, armR: wp.armR, eyes: 'open', mouth: 'smile' });
      ctx.restore();
      counter(ctx, wk >= 0.999 ? '+200 km' : `${Math.round(200 * wk)} km`, 'A PIE, DE YUCATÁN A CUBA');
    } else {
      // Caminando por el fondo: pasan el día y la noche (40 horas).
      const u = local - c1, hk = ease(clamp(u / 1.3)), night = 0.5 - 0.5 * Math.cos(hk * TAU * 1.5);
      skyGrad(ctx, W, -60, 440, [[0, mixc('#0284c7', '#020617', night)], [1, mixc('#bae6fd', '#1e1b4b', night)]]);
      const a = Math.PI * fr(hk * 1.5 * 2) , isSun = Math.floor(hk * 3) % 2 === 0;
      const bx = 540 - 440 * Math.cos(a), by = 420 - 200 * Math.sin(a);
      if (isSun) { hq.glow(ctx, bx, by, 120, 'rgba(253,224,71,0.8)', 0.7); ctx.beginPath(); ctx.arc(bx, by, 46, 0, TAU); ctx.fillStyle = '#fde047'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(bx, by, 40, 0, TAU); ctx.fillStyle = '#f1f5f9'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
      // Pared de agua de fondo (de frente).
      ctx.save(); ctx.beginPath(); ctx.rect(-60, 400, W + 120, 1380); ctx.fillStyle = hq.vgrad(ctx, 0, 400, 1780, [[0, '#38bdf8'], [0.5, '#0369a1'], [1, '#0c4a6e']]); ctx.fill(); ctx.clip();
      ctx.strokeStyle = 'rgba(224,242,254,0.14)'; ctx.lineWidth = 30; for (let i = 0; i < 6; i++) { const x = fr(i * 0.21 - t * 0.04) * (W + 400) - 200; ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x - 260, 1780); ctx.stroke(); }
      for (let i = 0; i < 9; i++) { const r = kit.rng(40 + i), y = 520 + r() * 1100, sp = 0.08 + r() * 0.06, x = fr(r() - t * sp) * (W + 300) - 150; fish(ctx, x, y, 0.6 + r() * 0.7, FISHC[i % FISHC.length], { t, seed: i, dir: 1 }); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; for (let i = 0; i < 26; i++) { const x = (i / 25) * (W + 120) - 60, r = 18 + 8 * Math.sin(t * 4 + i); ctx.beginPath(); ctx.arc(x, 404, r, 0, TAU); ctx.fill(); }
      // Arena que se mueve (él camina).
      ctx.fillStyle = hq.vgrad(ctx, 0, 1780, H, [[0, '#fde68a'], [1, '#c08a4a']]); ctx.fillRect(-60, 1780, W + 120, H);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1780); ctx.lineTo(W + 60, 1780); ctx.stroke();
      for (let i = 0; i < 8; i++) { const x = fr(i / 8 - t * 0.35) * (W + 200) - 100; star(ctx, x, 1840 + (i % 3) * 25, 22, i % 2 ? '#fb923c' : '#f472b6'); }
      ctx.fillStyle = `rgba(15,23,42,${0.5 * night})`; ctx.fillRect(-60, -60, W + 120, H + 120);
      const wp = walkPose(t, 1.2);
      hq.toon(ctx, 540, 1800 - wp.bob, 440, { ...HEROC, t, seed: 5, legs: wp.legs, armL: wp.armL, armR: wp.armR, eyes: night > 0.6 ? 'bored' : 'open', mouth: 'flat' });
      counter(ctx, `${Math.round(40 * hk)} HORAS`, 'CAMINANDO');
    }
  },

  paredes(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Corte de frente: el protagonista diminuto entre dos paredes de casi 3 km; la cámara se aleja.
      const zk = ease(clamp((local - 0.3) / 2.4)), z = lerp(3.2, 1, zk), G = 1700, TOP = 330, xl = 470, xr = 610;
      ctx.save(); hq.camera(ctx, z, 540, G);
      skyGrad(ctx, W, -200, G, [[0, '#0c4a6e'], [0.45, '#38bdf8'], [1, '#e0f2fe']]);
      for (const [x0, x1] of [[-300, xl], [xr, W + 300]]) {
        ctx.save(); ctx.beginPath(); ctx.rect(x0, TOP, x1 - x0, G - TOP); ctx.fillStyle = hq.vgrad(ctx, 0, TOP, G, [[0, '#38bdf8'], [0.35, '#0284c7'], [1, '#082f49']]); ctx.fill(); ctx.clip();
        ctx.strokeStyle = 'rgba(224,242,254,0.12)'; ctx.lineWidth = 24; for (let i = 0; i < 5; i++) { const x = lerp(x0, x1, fr(i * 0.23 + t * 0.02)); ctx.beginPath(); ctx.moveTo(x, TOP); ctx.lineTo(x - 120, TOP + 700); ctx.stroke(); }
        for (let i = 0; i < 8; i++) { const r = kit.rng(i * 13 + x0), y = TOP + 80 + r() * (G - TOP - 160), sp = 0.04 + r() * 0.05, x = lerp(x0 - 100, x1 + 100, fr(r() + t * sp)); fish(ctx, x, y, 0.4 + r() * 0.5, FISHC[i % FISHC.length], { t, seed: i, dir: -1 }); }
        ctx.restore();
        ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(x0, TOP, x1 - x0, G - TOP);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 16; i++) { const x = lerp(x0, x1, i / 15); ctx.beginPath(); ctx.arc(x, TOP, 10 + 4 * Math.sin(t * 4 + i), 0, TAU); ctx.fill(); }
        const xe = x0 < 0 ? x1 : x0; ctx.strokeStyle = 'rgba(240,249,255,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(xe, TOP); ctx.lineTo(xe, G); ctx.stroke();
      }
      cloud(ctx, 540 + 60 * Math.sin(t * 0.3), 980, 1.1, '#ffffff', 0.9); cloud(ctx, 400 - 40 * Math.sin(t * 0.25), 720, 0.8, '#ffffff', 0.8);
      ctx.fillStyle = hq.vgrad(ctx, 0, G, G + 400, [[0, '#fde68a'], [1, '#b7793a']]); ctx.fillRect(-300, G, W + 600, 600);
      ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-300, G); ctx.lineTo(W + 300, G); ctx.stroke();
      const wp = walkPose(t);
      hq.toon(ctx, 540, G - wp.bob * 0.2, 100, { ...HEROC, t, seed: 4, legs: wp.legs, armL: wp.armL, armR: wp.armR, eyes: 'wide', mouth: 'o', look: [0, -1] });
      ctx.globalAlpha = clamp((zk - 0.5) * 3); ruler(ctx, 940, G, G - TOP, 137, '', { w: 60 }); ctx.globalAlpha = 1;
      ctx.restore();
      counter(ctx, zk > 0.6 ? 'CASI 3 km' : 'PAREDES', zk > 0.6 ? 'DE ALTO' : 'DE AGUA A LOS LADOS');
    } else {
      // De cerca: los peces nadan a un palmo; él toca la pared.
      const u = local - c1, F = 470, G = 1760;
      skyGrad(ctx, W, -60, G, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
      ctx.fillStyle = 'rgba(2,132,199,0.25)'; ctx.fillRect(F + 380, -60, W, G + 60);
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, F + 60, G + 60); ctx.fillStyle = hq.vgrad(ctx, 0, -60, G, [[0, '#38bdf8'], [0.6, '#0369a1'], [1, '#0c4a6e']]); ctx.fill(); ctx.clip();
      ctx.strokeStyle = 'rgba(224,242,254,0.16)'; ctx.lineWidth = 30; for (let i = 0; i < 5; i++) { const x = fr(i * 0.27 + t * 0.03) * 700 - 100; ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x - 200, G); ctx.stroke(); }
      fish(ctx, 170 + 40 * Math.sin(t * 0.4), 640, 2.1, '#64748b', { t, seed: 9, dir: -1 });
      for (let i = 0; i < 7; i++) { const r = kit.rng(60 + i), y = 420 + r() * 1100, x = 60 + r() * 360 + 30 * Math.sin(t * 0.8 + i); fish(ctx, x, y, 0.7 + r() * 0.6, FISHC[i % FISHC.length], { t, seed: i, dir: i % 2 ? 1 : -1 }); }
      fish(ctx, F - 70 + 10 * Math.sin(t * 2), 1430, 1.0, '#facc15', { t, seed: 2, dir: -1 });
      ctx.restore();
      ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(240,249,255,0.9)'; ctx.beginPath(); ctx.moveTo(F, -60); ctx.lineTo(F, G); ctx.stroke();
      // Ondas donde toca la mano.
      for (let i = 0; i < 3; i++) { const k = fr(u * 0.9 + i / 3); ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(F, 1440, 20 + 70 * k, 30 + 100 * k, 0, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = hq.vgrad(ctx, 0, G, H, [[0, '#fde68a'], [1, '#c08a4a']]); ctx.fillRect(-60, G, W + 120, H);
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, G); ctx.lineTo(W + 60, G); ctx.stroke();
      hq.toon(ctx, 760, 1890, 500, { ...HEROC, t, seed: 6, armL: [1.55, 0.05], armR: [0.3, 0.3], eyes: 'wide', mouth: 'smile', look: [-1, -0.2] });
      counter(ctx, 'A TU LADO', 'PECES NADANDO');
    }
  },

  cierre(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Las paredes se cierran: el agua cae desde casi 3 km y él corre.
      const k = ease(clamp(local / 3.4)), open = lerp(1, 0.32, k);
      ctx.save(); kit.shake(ctx, 12 * k, t); hq.camera(ctx, 1 + 0.08 * k, 540, 900);
      canyon(ctx, W, H, t, { open, fall: clamp(local / 3.0), seed: 5 });
      ctx.restore();
      kit.speedLines(ctx, W, 300, 1100, t, { n: 16, color: 'rgba(255,255,255,0.4)' });
      const wp = walkPose(t, 2.3);
      hq.toon(ctx, 540, 1890 - wp.bob, 520, { ...HEROC, t, seed: 3, legs: wp.legs * 1.4, armL: [2.4 + 0.3 * Math.sin(t * 16), 0.6], armR: [2.4 - 0.3 * Math.sin(t * 16), 0.6], eyes: 'wide', mouth: 'o', look: [0, -0.6] });
      const v = clamp(local / 2.6);
      counter(ctx, v >= 1 ? '+700 km/h' : `${Math.round(700 * v)} km/h`, 'EL AGUA AL CAER', { color: '#fca5a5' });
    } else {
      // Carrera: el agua casi tan rápida como un avión.
      const u = local - c1;
      skyGrad(ctx, W, -60, H, [[0, '#0284c7'], [1, '#bae6fd']]);
      for (let i = 0; i < 5; i++) { const x = fr(i * 0.31 - t * 0.9) * (W + 600) - 300; cloud(ctx, x, 380 + i * 170, 0.7 + (i % 3) * 0.25, '#ffffff', 0.85); }
      kit.speedLines(ctx, W, 300, 1900, t, { n: 22, color: 'rgba(255,255,255,0.55)' });
      plane(ctx, 600 + 20 * Math.sin(u * 3), 640, 1.1, t);
      hq.tag(ctx, 560, 470, 'AVIÓN', { size: 44, fill: '#bfdbfe' });
      bigWave(ctx, 780 + 10 * Math.sin(u * 4), 2000, 560, t, { dir: 1 });
      hq.toon(ctx, 560, 1480, 260, { ...HEROC, t, seed: 8, armL: [1.4, 0.4], armR: [1.4, 0.4], eyes: 'wide', mouth: 'o', look: [1, 0] });
      ctx.fillStyle = '#f97316'; hq.roundRectPath(ctx, 440, 1474, 240, 26, 13); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      hq.tag(ctx, 840, 1620, 'AGUA', { size: 44, fill: '#bae6fd' });
      counter(ctx, 'COMO UN AVIÓN', 'CASI');
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Corea: la marea baja y aparece un camino de arena entre dos islas; la gente lo cruza a pie.
      const k = ease(clamp((local - 0.2) / 2.2));
      skyGrad(ctx, W, -60, 640, [[0, '#38bdf8'], [1, '#e0f2fe']]);
      cloudBands(ctx, W, t, 360, { a: 0.5, seed: 6 });
      // Isla lejana.
      ctx.beginPath(); ctx.moveTo(620, 660); ctx.quadraticCurveTo(760, 470, 900, 520); ctx.quadraticCurveTo(1040, 480, 1140, 600); ctx.lineTo(1140, 660); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 470, 660, [[0, '#4ade80'], [1, '#166534']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = hq.vgrad(ctx, 0, 640, H, [[0, '#38bdf8'], [1, '#075985']]); ctx.fillRect(-60, 640, W + 120, H);
      ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 640); ctx.lineTo(W + 60, 640); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4; for (let i = 0; i < 12; i++) { const y = 680 + i * i * 9; ctx.beginPath(); for (let x = -40; x <= W + 40; x += 30) ctx.lineTo(x, y + (3 + i) * Math.sin(x * 0.02 + t * 1.5 + i)); ctx.stroke(); }
      // Camino de arena (curva de cerca a lejos).
      const Bz = (u) => { const a = [260, 1900], b = [760, 1500], c = [360, 900], d = [800, 650], m = 1 - u; return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]]; };
      const wAt = (u) => lerp(300, 34, Math.sqrt(u)) * (0.4 + 0.6 * k);
      const L = [], Rr = []; for (let i = 0; i <= 40; i++) { const u = i / 40, p = Bz(u), q = Bz(Math.min(1, u + 0.01)), p0 = Bz(Math.max(0, u - 0.01)), dx = q[0] - p0[0], dy = q[1] - p0[1], n = Math.hypot(dx, dy) || 1, w = wAt(u) / 2; L.push([p[0] - (dy / n) * w, p[1] + (dx / n) * w]); Rr.push([p[0] + (dy / n) * w, p[1] - (dx / n) * w]); }
      const road = () => { ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]); ctx.closePath(); };
      road(); ctx.fillStyle = hq.vgrad(ctx, 0, 650, H, [[0, '#fde68a'], [1, '#d4a35a']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
      road(); ctx.fillStyle = `rgba(56,189,248,${0.85 * (1 - k)})`; ctx.fill();
      // Isla cercana.
      ctx.beginPath(); ctx.moveTo(-60, 1500); ctx.quadraticCurveTo(80, 1380, 200, 1460); ctx.quadraticCurveTo(300, 1560, 420, 1900); ctx.lineTo(420, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 1380, H, [[0, '#4ade80'], [1, '#166534']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      // Gente que cruza (cuando ya se secó).
      if (k > 0.55) {
        const a = clamp((k - 0.55) * 4);
        for (let i = 0; i < 8; i++) { const u = fr(i / 8 + t * 0.03) * 0.92 + 0.06, p = Bz(u), s = lerp(170, 34, Math.sqrt(u)), wp = walkPose(t + i, 0.8); ctx.globalAlpha = a; hq.toon(ctx, p[0] + (i % 2 ? 1 : -1) * wAt(u) * 0.18, p[1], s, { shirt: ['#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9', '#f97316', '#14b8a6', '#eab308'][i], pants: '#1e293b', t, seed: i, legs: wp.legs, armL: wp.armL, armR: [2.4, 0.5], eyes: 'happy', mouth: 'smile' }); }
        ctx.globalAlpha = 1;
      }
      hq.toon(ctx, 520, 1890, 420, { ...HEROC, t, seed: 3, armL: [0.4, 0.3], armR: [2.5 + 0.25 * Math.sin(t * 6), 0.4], eyes: 'happy', mouth: 'smile', look: [0.3, -0.5] });
      hq.tag(ctx, 840, 760, 'COREA', { size: 46, fill: '#fde68a' });
      counter(ctx, local < 3.6 ? 'EN COREA' : 'CASI 3 km', local < 3.6 ? 'EL MAR SE ABRE DE VERDAD' : 'DE CAMINO EN EL MAR');
    } else {
      // Pruébalo: una secadora sopla sobre un plato con poca agua y el fondo se asoma.
      const u = local - c1, op = ease(clamp((u - 0.5) / 1.2)), cx = 540, cy = 960;
      skyGrad(ctx, W, -60, 900, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.strokeStyle = 'rgba(180,83,9,0.15)'; ctx.lineWidth = 3; for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 900); ctx.stroke(); } for (let y = 0; y < 900; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.fillStyle = hq.vgrad(ctx, 0, 900, H, [[0, '#b45309'], [1, '#78350f']]); ctx.fillRect(-60, 900, W + 120, H);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 900); ctx.lineTo(W + 60, 900); ctx.stroke();
      // Plato.
      hq.groundShadow(ctx, cx, cy + 40, 360, 0.3);
      ctx.beginPath(); ctx.ellipse(cx, cy, 340, 110, 0, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy + 6, 260, 78, 0, 0, TAU); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      // Agua, con un hueco que se abre en medio.
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy + 6, 250, 72, 0, 0, TAU); ctx.fillStyle = 'rgba(56,189,248,0.75)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const r = fr(t * 0.8 + i / 4); ctx.beginPath(); ctx.ellipse(cx, cy + 6, 60 + 180 * r, 18 + 52 * r, 0, 0, TAU); ctx.stroke(); }
      const hw = 150 * op + 6 * Math.sin(t * 9) * op, hh = 44 * op;
      if (op > 0.01) { ctx.beginPath(); ctx.ellipse(cx, cy + 6, hw, hh, 0, 0, TAU); ctx.fillStyle = '#e2e8f0'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.restore();
      // Secadora con mano, apuntando hacia abajo.
      ctx.save(); ctx.translate(cx + 10 * Math.sin(t * 3), 470); ctx.rotate(Math.PI / 2); ctx.scale(1.7, 1.7); hairDryer(ctx, t);
      ctx.fillStyle = HERO.skin; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.ellipse(12, 70, 34, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
      hq.tag(ctx, 540, 360, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      if (op > 0.5) hq.tag(ctx, 830, 800, 'SE ASOMA EL FONDO', { size: 38, fill: '#bae6fd' });
      hq.toon(ctx, 220, 1890, 480, { ...HEROC, t, seed: 6, armL: [0.4, 0.3], armR: [2.3, 0.6], eyes: 'happy', mouth: 'smile', look: [1, -0.6] });
      counter(ctx, 'ÁBRELO TÚ', 'EN UN PLATO');
    }
  },
};
