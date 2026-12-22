// Short 117 «¿Y si hubiera auroras boreales en México?» — nivel cine. Bucle: la cámara sale por la ventana y llega al cielo del gancho.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { drawGlobe } from '../../engine2d/earth.js';
import { mundo, sol, mapa, alfiler, prota, GENTE, put, proj, lit, estrellas, celular, entrar, TAU, INK, clamp, ease, lerp } from '../../engine2d/cine2.js';
import { saguaro, calendario } from '../../engine2d/objetos.js';

const ROSA = { warm: '255,150,225', cool: '18,10,70' };
const CACTUS = [[-7, 26, 6, 3], [6.5, 21, 5.6, 5], [-3.4, 15, 5, 8], [11, 34, 7, 2], [3.2, 40, 7, 6], [-13, 42, 8, 4], [3.0, 9.4, 4.3, 7], [-4.6, 8.2, 3.6, 1]];
/** Desierto de noche con auroras; fz = fuerza. */
function desierto(ctx, T, cam, fz, { cactus = true } = {}) {
  mundo(ctx, T + 30, cam, { pal: 'noche', cl: 0, aur: fz, a0: '#ff56ac', a1: '#7340ff', gr: 1, mt: 0.13, mtS: 2, hz: 0.004, sun: [-0.4, 0.05] }); estrellas(ctx, T, { n: 130, y1: cam.hor - 60, a: 0.85 });
  hq.glow(ctx, 540, cam.hor - 60, 760, 'rgba(255,110,200,A)', 0.16 * fz);
  if (cactus) for (const [X, Z, h, s] of [...CACTUS].sort((a, b) => b[1] - a[1])) { const p = proj(cam, X, 0, Z); hq.groundShadow(ctx, p.x, p.y, p.k * 1.1, 0.5); put(ctx, cam, X, 0, Z, h * 0.8, h * 1.05, (g, x, y, k) => saguaro(g, x, y, h * k, s), { ...ROSA, side: X > 0 ? -1 : 1, shade: 0.6, rim: 3, rimA: 0.75 * clamp(fz), hazeC: '#3a2a6a', hk: 0.008 }); }
}
function gancho(ctx, T) {
  const wow = ease((T - 0.25) / 0.4), alza = ease((T - 2.05) / 0.5), cam = { x: 0.35 * T, y: 1.7, z: 0.75 * T, f: 900, hor: 1430 + 8 * Math.sin(T * 0.8), roll: 0.008 * Math.sin(T * 0.7) }; desierto(ctx, T, cam, 1.02 + 0.10 * Math.sin(T * 1.9) + 0.16 * alza);
  const s = Math.sin(T * 6);
  prota(ctx, 330, 1800, 720, T, { armL: [lerp(0.5, 2.5, alza) + 0.05 * s * alza, lerp(1.0, 0.25, alza)], armR: [lerp(1.5, 2.55, wow) - 0.04 * s, 0.2], handL: 'spread', handR: alza > 0.5 ? 'spread' : 'open', eyes: 'wide', mouth: alza > 0.5 ? 'laugh' : 'o', brows: 1.2, turn: 0.45, look: [0.5, -0.9], tilt: 0.07, nod: -0.4, lean: 0.01 * s, wind: 0.2 }, { ...ROSA, side: 1, shade: 0.55, rim: 5, rimA: 0.9 });
}
function solEsc(ctx, t) {
  const e = ease((t - 0.7) / 0.5) * 0.12 + clamp((t - 0.95) / 2.4) * 0.72, sh = 7 * clamp((t - 0.9) * 2), k = 1 + 0.05 * t; ctx.save(); ctx.translate(540 + sh * Math.sin(t * 47), 1000 + sh * Math.cos(t * 41)); ctx.scale(k, k); ctx.translate(-540, -1000); sol(ctx, t + 3, { c: [420, 1660], r: 760, erup: e }); ctx.restore();
  // La Tierra, chiquita, en el camino.
  const x = 905, y = 560; drawGlobe(ctx, x, y, 34, { lon0: -95 + t * 8, lat0: 20, outline: 3 }); kit.text(ctx, 'Nosotros', x - 20, y + 84, { size: 46 }); ctx.beginPath(); ctx.arc(x, y, 54 + 6 * Math.sin(t * 7), 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.setLineDash([14, 11]); ctx.stroke(); ctx.setLineDash([]);
}
function neon(ctx, path, color, on, w = 14) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(); ctx.lineWidth = w * 1.5; ctx.strokeStyle = '#191426'; ctx.stroke(); if (on > 0) { ctx.globalCompositeOperation = 'lighter'; for (const [k, a] of [[7, 0.06], [4.4, 0.10], [2.6, 0.18]]) { path(); ctx.lineWidth = w * k; ctx.strokeStyle = color.replace('A', a * on); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; } path(); ctx.lineWidth = w; ctx.strokeStyle = on > 0 ? color.replace('A', 0.35 + 0.65 * on) : '#4a4358'; ctx.stroke(); if (on > 0) { path(); ctx.lineWidth = w * 0.38; ctx.strokeStyle = `rgba(255,245,255,${on})`; ctx.stroke(); } ctx.restore(); }
function llega(ctx, t) {
  if (t < 1.88) { // la nube de partículas viaja por el espacio
    const u = t / 1.88; ctx.fillStyle = '#04050f'; ctx.fillRect(-80, -80, 1240, 2080); estrellas(ctx, t, { n: 220, y1: 2300, a: 0.9 }); hq.glow(ctx, -120, 420, 900, 'rgba(255,150,40,A)', 0.55); const gx = 740, gy = 1250, R = 250 + 26 * u, fr = lerp(120, 1010, ease(u));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 1100; i++) { const r = kit.rng(i + 3), b = r(), a = (r() - 0.5) * 1.25, d = fr * (0.25 + 0.8 * Math.pow(b, 0.5)) + 30 * Math.sin(t * 5 + i), x = -80 + Math.cos(a + 0.62) * d * 1.15, y = 420 + Math.sin(a + 0.62) * d * 1.15, dx = x - gx, dy = y - gy, q = Math.hypot(dx, dy), m = R * 1.45, X = q < m ? gx + (dx / q) * m : x, Y = q < m ? gy + (dy / q) * m : y; ctx.fillStyle = `rgba(255,${110 + 110 * b},${50 + 60 * r()},${0.35 + 0.5 * b})`; ctx.beginPath(); ctx.arc(X, Y, 2.4 + 6.5 * r() * b, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(gx + 40 + i * 26, gy, R * (1.35 + i * 0.28), R * (1.5 + i * 0.34), 0.2, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(110,170,255,${0.30 - i * 0.055 + 0.08 * Math.sin(t * 6 + i)})`; ctx.stroke(); } ctx.restore();
    drawGlobe(ctx, gx, gy, R, { lon0: -110 + t * 12, lat0: 22, night: 0.5 }); const d = u < 0.5 ? 1 : 2, p = 1 + 0.3 * Math.exp(-((u % 0.5) * 1.88) * 9); ctx.save(); ctx.translate(330, 1610); ctx.scale(p, p); hq.tag(ctx, 0, 0, `DÍA ${d}`, { size: 108, fill: kit.YELLOW, border: kit.YELLOW }); ctx.restore(); return;
  }
  const u = t - 1.88, fl = u < 0.5 ? (Math.sin(u * 70) > -0.1 ? 1 : 0.12) * ease(u / 0.12) : 1, cam = { x: 0.3 * u, y: 1.7, z: 0.5 * u, f: 900, hor: 1520 }; desierto(ctx, t + 5, cam, 0.12 + 1.0 * fl, { cactus: false });
  // Letrero de neón sobre poste.
  ctx.save(); const k = 1 + 0.04 * u; ctx.translate(540, 1100); ctx.scale(k, k); ctx.translate(-540, -1100); for (const x of [300, 780]) { hq.roundRectPath(ctx, x - 17, 1290, 34, 520, 8); ctx.fillStyle = '#241d38'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); } hq.roundRectPath(ctx, 130, 640, 820, 690, 60); ctx.fillStyle = 'rgba(15,10,34,0.90)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  neon(ctx, () => hq.roundRectPath(ctx, 165, 675, 750, 620, 42), 'rgba(255,70,180,A)', fl, 13); neon(ctx, () => { ctx.beginPath(); ctx.moveTo(540, 1080); ctx.lineTo(540, 760); ctx.moveTo(540, 965); ctx.bezierCurveTo(420, 965, 425, 940, 425, 855); ctx.moveTo(540, 915); ctx.bezierCurveTo(650, 915, 652, 890, 652, 805); }, 'rgba(90,255,170,A)', fl, 26); neon(ctx, () => { ctx.beginPath(); for (let x = 235; x <= 845; x += 10) { const y = 1100 + 0 * x; x === 235 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } }, 'rgba(255,190,80,A)', fl, 11);
  ctx.save(); if (fl > 0.5) { ctx.shadowColor = '#b55cff'; ctx.shadowBlur = 50; } kit.text(ctx, 'EL CIELO', 540, 1195, { size: 124, fill: fl > 0.5 ? '#f0d9ff' : '#4a4358', stroke: fl > 0.5 ? '#9333ea' : '#191426', lw: 10, maxW: 660 }); ctx.restore(); ctx.restore();
}
function celu(ctx, t) {
  const cam = { x: 0.2 * t, y: 1.7, z: 0.4 * t, f: 900, hor: 1430 }; desierto(ctx, t + 12, cam, 0.17); const foto = Math.exp(-Math.max(0, t - 0.62) * 7) * (t > 0.62 ? 1 : 0);
  prota(ctx, 905, 1960, 1000, t, { armL: [1.25, 0.95], armR: [0.3, 0.3], handL: 'fist', eyes: t > 0.8 ? 'wide' : 'open', mouth: t > 0.8 ? 'laugh' : 'smile', brows: 0.8, turn: -0.45, look: [-0.8, 0.1], tilt: -0.04 }, { ...ROSA, side: -1, shade: 0.5 });
  const k = 1 + 0.045 * t, R0 = [150, 520, 560, 996]; ctx.save(); ctx.translate(430, 1010); ctx.rotate(-0.035 + 0.008 * Math.sin(t * 2)); ctx.scale(k, k); ctx.translate(-430, -1010); hq.glow(ctx, 430, 1010, 800, 'rgba(255,90,200,A)', 0.30); ctx.save(); hq.roundRectPath(ctx, ...R0, 66); ctx.clip(); ctx.translate(R0[0], R0[1]); ctx.scale(R0[2] / 1080, R0[3] / 1920); desierto(ctx, t + 12, cam, 1.45); ctx.fillStyle = `rgba(255,255,255,${foto})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); celular(ctx, ...R0);
  ctx.beginPath(); ctx.arc(430, 1420, 52, 0, TAU); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.beginPath(); ctx.arc(430, 1420, 39 - 9 * foto, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); for (let i = 0; i < 4; i++) { hq.roundRectPath(ctx, 716, 980 + i * 88, 72, 68, 33); ctx.fillStyle = '#d9a5a0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); } ctx.restore();
}
function mayo(ctx, t) {
  const b = ease((t - 2.3) / 1.5), z = ease(t / 4.3), P = mapa(ctx, t, { zona: 'golfo', lon: lerp(-101.5, -104.2, z), lat: lerp(23.2, 24.4, z), k: lerp(44, 58, z), cy: 1090, noche: 1, hi: { Mexico: '#3d3f86' } });
  // Auroras que bajan desde el norte.
  const y0 = P(0, 33)[1], y1 = lerp(P(0, 31)[1], P(0, 19.6)[1], t < 2.3 ? 0.25 * ease(t / 1.5) : 0.25 + 0.75 * b); ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let c = 0; c < 4; c++) { const yb = lerp(y0, y1, (c + 1) / 4); for (let x = -20; x < 1100; x += 9) { const w = 34 * Math.sin(x * 0.008 + t * 1.3 + c * 2) + 16 * Math.sin(x * 0.021 - t * 1.7 + c), l = 190 + 110 * Math.sin(x * 0.05 + c * 3 + t * 2) * Math.sin(x * 0.013 + t), g = ctx.createLinearGradient(0, yb + w - l, 0, yb + w); g.addColorStop(0, 'rgba(110,60,255,0)'); g.addColorStop(0.55, 'rgba(150,70,255,0.22)'); g.addColorStop(1, 'rgba(255,90,180,0.62)'); ctx.fillStyle = g; ctx.fillRect(x, yb + w - l, 9.6, l); } } ctx.restore();
  if (t < 2.45) { const a = ease(t / 0.3) * (1 - ease((t - 2.2) / 0.25)); ctx.save(); ctx.globalAlpha = a; calendario(ctx, 290, 1510 + 60 * (1 - a), 330, 'MAYO', '10', { año: '2024' }); ctx.restore(); }
  alfiler(ctx, ...P(-106.08, 28.63), 92, t, { k: clamp((t - 2.45) / 0.4), label: 'Chihuahua', color: '#ec4899', size: 60 }); alfiler(ctx, ...P(-103.35, 20.67), 92, t, { k: clamp((t - 3.25) / 0.4), label: 'Jalisco', color: '#ec4899', size: 60 });
}
function ventana(ctx, t, dur) {
  const lh = t - dur - 0.12, abre = ease((t - 0.35) / 1.0), u = ease((t - 2.05) / (dur - 2.05 - 0.45)), R0 = [240, 440, 600, 1067];
  entrar(ctx, R0, u, (g) => {
    g.fillStyle = hq.vgrad(g, -300, -300, 2300, [[0, '#2b2a55'], [1, '#1b1838']]); g.fillRect(-900, -900, 2900, 3700); g.fillStyle = 'rgba(255,255,255,0.045)'; for (let i = -8; i < 22; i += 2) g.fillRect(i * 80, -900, 80, 2560); g.fillStyle = '#3a2a35'; g.fillRect(-900, 1660, 2900, 1000); g.fillStyle = '#14122b'; g.fillRect(-900, 1640, 2900, 24);
    hq.glow(g, 540, 960, 1000, 'rgba(255,100,200,A)', 0.30 * abre); hq.roundRectPath(g, R0[0] - 46, R0[1] - 46, R0[2] + 92, R0[3] + 92, 22); g.fillStyle = '#c9b48f'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  }, (g) => gancho(g, lh), (g) => {
    g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(540, R0[1]); g.lineTo(540, R0[1] + R0[3]); g.moveTo(R0[0], 900); g.lineTo(R0[0] + R0[2], 900); g.stroke(); g.strokeStyle = '#c9b48f'; g.lineWidth = 22; g.stroke();
    // Cortinas que se abren.
    for (const s of [-1, 1]) { const w = lerp(372, 116, abre), x0 = s < 0 ? 170 : 910; g.beginPath(); g.moveTo(x0, 380); g.lineTo(x0 - s * w, 380); for (let i = 0; i <= 12; i++) { const v = i / 12; g.lineTo(x0 - s * (w * (1 - 0.25 * abre * Math.sin(v * 3.1)) + 10 * Math.sin(v * 9 + t * 3)), 380 + v * 1220); } g.lineTo(x0, 1600); g.closePath(); g.fillStyle = '#4f46e5'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.save(); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? 'rgba(20,16,70,0.35)' : 'rgba(180,170,255,0.18)'; g.fillRect(x0 - s * (w * (i + 1)) / 6 - 14, 370, w / 9, 1250); } g.restore(); } hq.roundRectPath(g, 120, 350, 840, 40, 20); g.fillStyle = '#e0b45c'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    prota(g, 860, 1915, 940, t, { ...GENTE.ana, armL: [lerp(2.3, 0.9, abre), lerp(0.2, 1.6, abre)], armR: [0.25, 0.3], eyes: abre > 0.5 ? 'wide' : 'bored', mouth: abre > 0.5 ? 'o' : 'flat', brows: abre, turn: -0.5, look: [-0.8, -0.5], tilt: -0.05, seed: 4 }, { ...ROSA, side: -1, shade: 0.5, rimA: 0.8 * abre });
  }, 10);
  const a = ease((t - (dur - 0.52)) / 0.34); return a > 0 ? { hookTitle: { k: 1.07, a }, subtitle: null } : undefined;
}
export function draw(ctx, C, { t, scene, local }) {
  let r; const s = scene.id;
  if (s === 'hook') { gancho(ctx, local); r = { subtitle: null }; } else if (s === 'sol') solEsc(ctx, local); else if (s === 'llega') llega(ctx, local); else if (s === 'celular') celu(ctx, local); else if (s === 'mayo') mayo(ctx, local); else r = ventana(ctx, local, scene.dur);
  hq.finish(ctx, C.W, C.H, { paper: 0.03, vig: 0.26 }); return r;
}
