// Short 83 (El hielo · 4): ¿y si cayera granizo del tamaño de un balón?
// Datos: el récord de EE. UU. (Vivian, Dakota del Sur, 23 jul 2010) midió 20.3 cm de diámetro y pesó 0.88 kg (NOAA/NWS);
// un balón de futbol mide ~22 cm. El granizo de más de 10 cm cae a más de 150 km/h (velocidad terminal ~45 m/s × 3.6
// ≈ 160 km/h). 30 jun 2019: granizada en Guadalajara (Tlaquepaque) con acumulaciones de más de 1 m. El granizo crece en
// capas: sube y baja en la nube; donde hay gotas superenfriadas se forma hielo transparente y donde hace más frío, opaco.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, bushyTree } from '../../engine2d/props.js';
import { counter } from '../../engine2d/sea.js';
import { skyGrad, cloudBands, splash, lightWash } from '../../engine2d/fx.js';
import { casa, cathedral, ruler, cityRow } from '../../engine2d/maps.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); SCENES[s.id](ctx, { ...C, t, local, s, cue }); ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.32 });
  return {};
}
const HEROC = { ...HERO, shirt: '#16a34a' };

// Granizo: bola irregular con bultos, brillo y capas tenues por dentro.
function hail(ctx, x, y, r, { rot = 0, seed = 1, a = 1 } = {}) {
  const R = kit.rng(seed), n = 13, pts = [];
  for (let i = 0; i < n; i++) { const ang = (i / n) * TAU, rr = r * (0.86 + R() * 0.22); pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]); }
  const path = () => { ctx.beginPath(); const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const m0 = m(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
  path(); const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#e0f2fe'); g.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); path(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = Math.max(2, r * 0.05); for (const k of [0.42, 0.68]) { ctx.beginPath(); ctx.ellipse(r * 0.05, r * 0.05, r * k, r * k * 0.9, 0.3, 0, TAU); ctx.stroke(); } ctx.restore();
  path(); ctx.lineWidth = Math.max(3, r * 0.055); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.2, r * 0.1, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
// Granizo cayendo con estela.
function fallingHail(ctx, x, y, r, seed, vy = 1) {
  const g = ctx.createLinearGradient(x, y - r * 5 * vy, x, y); g.addColorStop(0, 'rgba(224,242,254,0)'); g.addColorStop(1, 'rgba(224,242,254,0.55)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - r * 0.7, y); ctx.lineTo(x - r * 0.2, y - r * 5 * vy); ctx.lineTo(x + r * 0.2, y - r * 5 * vy); ctx.lineTo(x + r * 0.7, y); ctx.closePath(); ctx.fill();
  hail(ctx, x, y, r, { seed, rot: seed });
}
// Coche de lado con abolladuras (dent 0..1) y parabrisas estrellado (crack 0..1).
function sedan(ctx, x, base, w, { color = '#ef4444', dent = 0, crack = 0, seed = 3, dir = 1 } = {}) {
  const h = w * 0.42, d = dent;
  ctx.save(); ctx.translate(x, base); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, w * 0.014); ctx.strokeStyle = INK;
  hq.groundShadow(ctx, 0, 0, w * 0.55, 0.3);
  // Cabina (con el techo hundido según dent).
  ctx.beginPath(); ctx.moveTo(-w * 0.3, -h * 0.58); ctx.lineTo(-w * 0.18, -h * 0.98); ctx.quadraticCurveTo(0, -h * (0.98 - 0.22 * d), w * 0.16, -h * 0.98); ctx.lineTo(w * 0.32, -h * 0.58); ctx.closePath();
  ctx.fillStyle = hq.shade(color, 0.05); ctx.fill(); ctx.stroke();
  // Ventanas.
  const win = (pts) => { ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); };
  const back = [[-w * 0.26, -h * 0.62], [-w * 0.16, -h * 0.9], [-w * 0.02, -h * (0.9 - 0.18 * d)], [-w * 0.02, -h * 0.62]];
  const front = [[w * 0.02, -h * 0.62], [w * 0.02, -h * (0.9 - 0.18 * d)], [w * 0.14, -h * 0.9], [w * 0.27, -h * 0.62]];
  for (const p of [back, front]) { win(p); ctx.fillStyle = hq.vgrad(ctx, 0, -h, -h * 0.6, [[0, '#e0f2fe'], [1, '#7dd3fc']]); ctx.fill(); ctx.lineWidth = Math.max(3, w * 0.01); ctx.stroke(); }
  if (crack > 0) {
    ctx.save(); win(front); ctx.clip(); ctx.strokeStyle = `rgba(255,255,255,${0.95 * crack})`; ctx.lineWidth = 3; const cx = w * 0.13, cy = -h * 0.75, R = kit.rng(seed);
    for (let i = 0; i < 9; i++) { const a = R() * TAU, L = w * 0.2 * crack; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * L * 0.5 + (R() - 0.5) * 8, cy + Math.sin(a) * L * 0.5); ctx.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); ctx.stroke(); }
    for (const rr of [0.04, 0.08]) { ctx.beginPath(); ctx.arc(cx, cy, w * rr * crack, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  // Carrocería.
  hq.roundRectPath(ctx, -w / 2, -h * 0.62, w, h * 0.44, h * 0.16); ctx.fillStyle = hq.vgrad(ctx, 0, -h * 0.62, -h * 0.18, [[0, hq.shade(color, 0.12)], [1, hq.shade(color, -0.2)]]); ctx.fill(); ctx.lineWidth = Math.max(4, w * 0.014); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.02, -h * 0.6); ctx.lineTo(-w * 0.02, -h * 0.22); ctx.stroke();
  ctx.fillStyle = '#fde68a'; hq.roundRectPath(ctx, w * 0.44, -h * 0.52, w * 0.05, h * 0.1, 4); ctx.fill();
  // Abolladuras: hoyos oscuros con borde claro sobre cofre, techo y cajuela.
  if (d > 0) { const R = kit.rng(seed + 5); for (let i = 0; i < Math.round(3 + d * 9); i++) { const dx = (R() - 0.5) * w * 0.9, dy = -h * (0.5 + R() * 0.08) + (Math.abs(dx) < w * 0.15 ? -h * 0.42 * (1 - 0.2 * d) : 0), rr = w * (0.02 + R() * 0.03) * Math.min(1, d * 1.6); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(dx, dy, rr * 1.4, rr * 0.7, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(dx, dy + rr * 0.15, rr * 1.4, rr * 0.7, 0, 0.1, Math.PI - 0.1); ctx.stroke(); } }
  // Llantas.
  ctx.lineWidth = Math.max(4, w * 0.014); ctx.strokeStyle = INK;
  for (const sx of [-0.3, 0.3]) { ctx.beginPath(); ctx.arc(sx * w, -h * 0.18, h * 0.19, 0, TAU); ctx.fillStyle = '#1f2937'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(sx * w, -h * 0.18, h * 0.08, 0, TAU); ctx.fillStyle = '#9ca3af'; ctx.fill(); }
  ctx.restore();
}
// Lata de refresco (sana o aplastada).
function can(ctx, x, base, h, crush = 0) {
  const w = h * 0.5, hh = h * (1 - 0.45 * crush);
  ctx.save(); ctx.translate(x, base); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); for (let i = 0; i <= 6; i++) { const u = i / 6; ctx.lineTo(-w / 2 + (i % 2 ? -crush * 14 : crush * 6), -hh * u); } ctx.lineTo(w / 2, -hh); for (let i = 6; i >= 0; i--) { const u = i / 6; ctx.lineTo(w / 2 + (i % 2 ? crush * 14 : -crush * 6), -hh * u); } ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, -hh, 0, [[0, '#ef4444'], [1, '#991b1b']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.ellipse(0, -hh, w / 2, w * 0.14, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-w * 0.3, -hh * 0.8, w * 0.1, hh * 0.6);
  ctx.restore();
}
function stormSky(ctx, W, y1, t, a = 1) {
  skyGrad(ctx, W, -60, y1, [[0, '#1e293b'], [0.5, '#3f5450'], [1, '#6b7f6e']]);
  cloudBands(ctx, W, t, 260, { a: 0.7 * a, seed: 2, color: '30,41,59' }); cloudBands(ctx, W, t * 1.3, 470, { a: 0.5 * a, seed: 5, color: '71,85,105' });
}
// Calle con casas de techo de lámina.
function street(ctx, W, base, t, { dent = 0, seed = 2 } = {}) {
  const cols = ['#fca5a5', '#fde68a', '#a7f3d0', '#c4b5fd', '#fdba74'];
  for (let i = 0; i < 5; i++) casa(ctx, -30 + i * 230, base, 200, 170 + (i % 2) * 30, { color: cols[i], roof: 'lamina', dent, seed: seed + i });
}
function tejas(ctx, x, base, w, h, holes = 0, seed = 1) {
  ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = INK;
  hq.roundRectPath(ctx, x, base - h, w, h, 4); ctx.fillStyle = hq.vgrad(ctx, 0, base - h, base, [[0, '#fef3c7'], [1, '#d6c7a1']]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7c2d12'; hq.roundRectPath(ctx, x + w * 0.4, base - h * 0.55, w * 0.2, h * 0.55, 4); ctx.fill(); ctx.stroke();
  const rx = x - 20, rw = w + 40, rh = h * 0.6;
  ctx.beginPath(); ctx.moveTo(rx, base - h); ctx.lineTo(x + w / 2, base - h - rh); ctx.lineTo(rx + rw, base - h); ctx.closePath(); ctx.fillStyle = '#c2410c'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; for (let yy = base - h - rh; yy < base - h; yy += 18) { ctx.beginPath(); for (let xx = rx; xx < rx + rw; xx += 22) ctx.arc(xx + 11, yy + 18, 11, Math.PI, TAU); ctx.stroke(); }
  const R = kit.rng(seed); for (let i = 0; i < Math.round(holes * 5); i++) { const u = 0.2 + R() * 0.6, hx = rx + rw * u, hy = base - h - rh * (1 - Math.abs(u - 0.5) * 2) * (0.3 + R() * 0.4); ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.moveTo(hx - 22, hy); ctx.lineTo(hx - 6, hy - 18); ctx.lineTo(hx + 20, hy - 6); ctx.lineTo(hx + 12, hy + 16); ctx.lineTo(hx - 14, hy + 14); ctx.closePath(); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
function shards(ctx, x, y, k, seed = 1) {
  if (k <= 0 || k >= 1) return; const R = kit.rng(seed);
  ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + R() * 0.8), v = 120 + R() * 220, px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 500 * k * k, s = 8 + R() * 10; ctx.save(); ctx.translate(px, py); ctx.rotate(k * 8 + i); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(0, -s * 0.7); ctx.lineTo(s, 0); ctx.lineTo(0, s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
function hailField(ctx, W, y0, y1, n, seed, grow = 1) {
  const R = kit.rng(seed), items = [];
  for (let i = 0; i < n; i++) items.push([R() * (W + 80) - 40, y0 + R() * (y1 - y0), 28 + R() * 30, R() * 6, i]);
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r, rot, i] of items) { if (i / n > grow) continue; ctx.fillStyle = 'rgba(15,23,42,0.25)'; ctx.beginPath(); ctx.ellipse(x + 4, y + r * 0.8, r * 1.05, r * 0.3, 0, 0, TAU); ctx.fill(); hail(ctx, x, y, r * (0.8 + 0.2 * (y - y0) / (y1 - y0 + 1)), { seed: seed + i, rot }); }
}
// Ciclo de impactos: devuelve [y del granizo, progreso de esquirlas] para un granizo que cae cada `per` s.
function drop(local, per, off, y0, y1) { const v = local + off, u = (v - Math.floor(v / per) * per) / per, fall = clamp(u / 0.45); return { y: lerp(y0, y1, fall), hit: u >= 0.45, k: clamp((u - 0.45) / 0.4), n: Math.abs(Math.floor(v / per)) }; }

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Calle bajo una tormenta verdosa; granizos como balones rebotan, abollan el coche y rompen la lámina.
    const c1 = cue(1), base = 1080, dentK = 0.25 + 0.75 * clamp(local / 3.2), imp = drop(local, 0.9, 0.73, -200, 960);
    ctx.save(); kit.shake(ctx, imp.hit ? 12 * (1 - imp.k) : 0, t); hq.camera(ctx, 1.04 + 0.04 * clamp(local / 3.5), 540, 1000);
    stormSky(ctx, W, base, t);
    hq.glow(ctx, 760, 300, 260, 'rgba(190,242,100,A)', 0.12);
    street(ctx, W, base - 40, t, { dent: dentK });
    ctx.fillStyle = hq.vgrad(ctx, 0, base - 40, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(-60, base - 40, W + 120, H);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = -40; x < W; x += 160) ctx.fillRect(x, 1500, 90, 14);
    // Granizos ya caídos en el suelo (se acumulan).
    hailField(ctx, W, 1100, 1900, 26, 11, 0.35 + 0.65 * clamp(local / 3.5));
    sedan(ctx, 650, 1050, 640, { color: '#2563eb', dent: dentK, crack: clamp(0.3 + (local - 0.6) / 0.8), seed: 4 });
    // Protagonista con un sartén sobre la cabeza.
    hq.toon(ctx, 260, 1890, 560, { ...HEROC, t, seed: 3, armL: [2.9, 0.6], armR: [2.9, 0.6], eyes: 'wide', mouth: 'o', brows: 1, look: [0.3, -1],
      hold: (c) => { c.save(); c.translate(0, -560 * 1.04); c.fillStyle = '#111827'; c.beginPath(); c.ellipse(0, 0, 120, 26, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#374151'; c.beginPath(); c.ellipse(0, -6, 96, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#78350f'; hq.roundRectPath(c, 110, -10, 120, 20, 10); c.fill(); c.stroke(); c.restore(); } });
    // Granizos cayendo.
    for (let i = 0; i < 4; i++) { const yEnd = [900, 1000, 940, 1060][i], d = drop(local, 0.9, i * 0.45 + 0.28, -260, yEnd), x = [560, 860, 180, 400][(i + d.n) % 4] + (d.n % 3) * 40; if (!d.hit) fallingHail(ctx, x, d.y, 88 + (i % 2) * 14, i + d.n * 7); else { shards(ctx, x, yEnd, d.k, i + d.n); if (d.k < 0.6) splash(ctx, x, yEnd + 30, d.k / 0.6, 160, { n: 12, seed: i + d.n, color: 'rgba(224,242,254,0.9)' }); } }
    ctx.restore();
    if (imp.hit) kit.flash(ctx, W, H, 0.12 * (1 - imp.k));
    if (local > c1 - 0.1) hq.bubble(ctx, 640, 560, 420, 96, 330, 1290, '¿Y MI TECHO?', { size: 52 });
  },

  golpe(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Báscula de cocina: un granizo del tamaño de un balón marca casi 1 kg. Al lado, un balón para comparar.
      const k = ease(clamp((local - 0.2) / 0.9)), land = clamp((local) / 0.35);
      skyGrad(ctx, W, -60, H, [[0, '#fef3c7'], [1, '#fde68a']]);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1080, H, [[0, '#a16207'], [1, '#713f12']]); ctx.fillRect(-60, 1080, W + 120, H);
      ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-60, 1080); ctx.lineTo(W + 60, 1080); ctx.stroke();
      // Báscula.
      ctx.save(); ctx.translate(380, 1080); ctx.scale(1.25, 1.25); ctx.translate(-440, -1070);
      hq.roundRectPath(ctx, 230, 820, 420, 250, 30); ctx.fillStyle = hq.vgrad(ctx, 0, 820, 1070, [[0, '#f8fafc'], [1, '#cbd5e1']]); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(440, 960, 92, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
      for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.8 + (i / 10) * Math.PI * 1.4; ctx.lineWidth = i % 5 ? 3 : 6; ctx.beginPath(); ctx.moveTo(440 + Math.cos(a) * 70, 960 + Math.sin(a) * 70); ctx.lineTo(440 + Math.cos(a) * 84, 960 + Math.sin(a) * 84); ctx.stroke(); }
      const na = Math.PI * 0.8 + 0.88 * k * Math.PI * 1.4 + 0.04 * Math.sin(t * 20) * (1 - k);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(440, 960); ctx.lineTo(440 + Math.cos(na) * 76, 960 + Math.sin(na) * 76); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(440, 960, 10, 0, TAU); ctx.fill();
      ctx.fillStyle = '#94a3b8'; hq.roundRectPath(ctx, 250, 800, 380, 28, 12); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      hail(ctx, 440, lerp(200, 690, land * land), 125, { seed: 9 });
      ctx.restore();
      // Balón de futbol.
      const bx = 870, by = 950; ctx.beginPath(); ctx.arc(bx, by, 130, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 130, 0, TAU); ctx.clip(); ctx.fillStyle = '#111827'; const pent = (cx, cy, r, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + (i / 5) * TAU; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }; pent(bx, by, 36, -Math.PI / 2); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * TAU + Math.PI / 5; pent(bx + Math.cos(a) * 105, by + Math.sin(a) * 105, 34, a); } ctx.restore();
      hq.tag(ctx, bx, 760, 'BALÓN', { size: 38, fill: '#ffffff' }); hq.tag(ctx, 380, 600, 'GRANIZO', { size: 38, fill: '#bae6fd' });
      counter(ctx, `${(0.9 * k).toFixed(1)} kg`, 'CADA GRANIZO');
    } else {
      // El granizo cae en picada con líneas de velocidad; velocímetro sube a más de 150 km/h.
      const k = ease(clamp((local - c1) / 1.4));
      skyGrad(ctx, W, -60, H, [[0, '#1e293b'], [1, '#475569']]);
      ctx.save(); ctx.translate(540, 540); ctx.rotate(Math.PI / 2); ctx.translate(-540, -540); kit.speedLines(ctx, 1920, -300, 1380, t, { n: 30, speed: 3200, color: 'rgba(224,242,254,0.5)' }); ctx.restore();
      hail(ctx, 540 + 6 * Math.sin(t * 30), 560, 170, { seed: 9, rot: t * 2 });
      // Velocímetro.
      const gx = 540, gy = 1640, gr = 190;
      ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI, TAU); ctx.lineTo(gx + gr, gy + 20); ctx.lineTo(gx - gr, gy + 20); ctx.closePath(); ctx.fillStyle = '#0f172a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineWidth = 22; ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.arc(gx, gy, gr - 30, Math.PI, TAU); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.arc(gx, gy, gr - 30, Math.PI, Math.PI + Math.PI * 0.85 * k); ctx.stroke();
      const na = Math.PI + Math.PI * 0.85 * k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(na) * (gr - 50), gy + Math.sin(na) * (gr - 50)); ctx.stroke(); ctx.lineCap = 'butt';
      kit.text(ctx, `${Math.round(160 * k)}`, gx, gy - 40, { size: 70 });
      kit.text(ctx, 'km/h', gx, gy + 60 - 50, { size: 30, fill: '#cbd5e1' });
      counter(ctx, '+150 km/h', 'MÁS RÁPIDO QUE UN COCHE EN CARRETERA');
    }
  },

  techo(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    stormSky(ctx, W, 1100, t, 0.8);
    if (local < c1) {
      // Lámina perforada, tejas rotas y parabrisas estrellado, con granizos cayendo.
      const k = clamp(local / 2.2);
      ctx.save(); hq.camera(ctx, 1.02 + 0.03 * k, 540, 900);
      ctx.fillStyle = hq.vgrad(ctx, 0, 1060, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(-60, 1060, W + 120, H);
      casa(ctx, 60, 1060, 400, 300, { color: '#a7f3d0', roof: 'lamina', dent: 0.4 + k, seed: 3 });
      tejas(ctx, 580, 1060, 400, 290, k, 5);
      hailField(ctx, W, 1340, 1900, 26, 41, 0.4 + 0.6 * k);
      sedan(ctx, 560, 1880, 760, { color: '#f97316', crack: clamp((local - 0.6) / 0.8), dent: k * 0.6, seed: 8, dir: -1 });
      for (let i = 0; i < 3; i++) { const yEnd = [700, 690, 1560][i], d = drop(local, 0.8, i * 0.3, -150, yEnd); const x = [260, 780, 640][i]; if (!d.hit) fallingHail(ctx, x, d.y, 60, i + d.n * 3); else shards(ctx, x, yEnd, d.k, i + 9); }
      ctx.restore();
      hq.tag(ctx, 260, 560, 'LÁMINA', { size: 42, fill: '#bae6fd' }); hq.tag(ctx, 780, 470, 'TEJAS', { size: 42, fill: '#fdba74' }); hq.tag(ctx, 540, 1400, 'PARABRISAS', { size: 42, fill: '#bae6fd' });
      counter(ctx, 'TECHOS ROTOS', 'LÁMINA, TEJAS Y PARABRISAS');
    } else {
      // Coches abollados como latas: lata sana → aplastada junto a un coche que se abolla.
      const k = ease(clamp((local - c1) / 1.2));
      ctx.fillStyle = hq.vgrad(ctx, 0, 1060, H, [[0, '#475569'], [1, '#1e293b']]); ctx.fillRect(-60, 1060, W + 120, H);
      hailField(ctx, W, 1330, 1900, 34, 52);
      sedan(ctx, 430, 1060, 620, { color: '#e11d48', dent: 0.3 + 0.7 * k, crack: k, seed: 2 });
      can(ctx, 900, 1060, 220, k);
      kit.text(ctx, '=', 790, 960, { size: 90 });
      for (let i = 0; i < 3; i++) { const d = drop(local, 0.7, i * 0.25, -150, 640); const x = 260 + i * 170; if (!d.hit) fallingHail(ctx, x, d.y, 44, i + d.n * 5); else shards(ctx, x, 640, d.k, i + 3); }
      counter(ctx, 'COMO LATAS', 'COCHES ABOLLADOS');
    }
  },

  record(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // El récord: 20 cm (2010, Dakota del Sur) junto a un balón y una regla.
      const k = ease(clamp(local / 1.2));
      skyGrad(ctx, W, -60, H, [[0, '#0f172a'], [1, '#1e3a8a']]);
      hq.glow(ctx, 540, 760, 420, 'rgba(147,197,253,A)', 0.3);
      ctx.fillStyle = '#1e293b'; hq.roundRectPath(ctx, 120, 990, 840, 50, 16); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      hail(ctx, 420, 990 - 205 * k, 200 * k + 0.01, { seed: 14 });
      ruler(ctx, 740, 990, 410 * k, 41, '20 cm', { w: 80, every: 5 });
      hq.tag(ctx, 540, 450, '2010 · DAKOTA DEL SUR, EE. UU.', { size: 40, fill: '#fde68a' });
      const bk = ease(clamp((local - 1.4) / 0.8)), bx = 540, by = 1640, br = 225;
      if (bk > 0) { ctx.save(); ctx.translate(bx, by + (1 - bk) * 400); ctx.rotate((1 - bk) * 3); ctx.beginPath(); ctx.arc(0, 0, br, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.clip(); ctx.fillStyle = '#111827'; const pent = (cx, cy, r, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + (i / 5) * TAU; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }; pent(0, 0, 62, -Math.PI / 2); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * TAU + Math.PI / 5; pent(Math.cos(a) * 190, Math.sin(a) * 190, 60, a); } ctx.restore(); hq.tag(ctx, bx, 1370 + (1 - bk) * 400, 'UN BALÓN: 22 cm', { size: 40, fill: '#ffffff' }); }
      counter(ctx, '20 cm', 'EL MÁS GRANDE MEDIDO EN EE. UU.');
    } else {
      // Guadalajara, 30 de junio de 2019: calles con más de un metro de granizo en pleno verano.
      const k = ease(clamp((local - c1) / 2.2)), lvl = 1120 - 260 * k;
      skyGrad(ctx, W, -60, 1150, [[0, '#7dd3fc'], [1, '#e0f2fe']]);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(880, 360, 70, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      hq.glow(ctx, 880, 360, 200, 'rgba(253,224,71,A)', 0.4);
      cityRow(ctx, -40, W + 40, 1000, { seed: 21, hMin: 120, hMax: 260, colors: ['#fdba74', '#fca5a5', '#fde68a', '#e7d3b0'], lit: 0 });
      cathedral(ctx, 300, 1010, 420, { pointy: true, color: '#e7d3b0' });
      ctx.fillStyle = '#64748b'; ctx.fillRect(-60, 1000, W + 120, H);
      // Coches que se van tapando.
      sedan(ctx, 280, 1180, 380, { color: '#2563eb', seed: 3 }); sedan(ctx, 800, 1200, 400, { color: '#16a34a', seed: 6, dir: -1 });
      // Nivel de granizo que sube (montón blanco de bolitas).
      ctx.beginPath(); ctx.moveTo(-60, H + 60); ctx.lineTo(-60, lvl); for (let x = -60; x <= W + 60; x += 24) ctx.lineTo(x, lvl + 10 * Math.sin(x * 0.05) + 6 * Math.sin(x * 0.13)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
      ctx.fillStyle = hq.vgrad(ctx, 0, lvl, H, [[0, '#ffffff'], [1, '#cbd5e1']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.clip(); const R = kit.rng(31); ctx.strokeStyle = 'rgba(148,163,184,0.6)'; ctx.lineWidth = 2; for (let i = 0; i < 160; i++) { ctx.beginPath(); ctx.arc(R() * W, lvl + R() * (H - lvl), 8 + R() * 6, 0, TAU); ctx.stroke(); } ctx.restore();
      ruler(ctx, 950, 1120, 260 * k, 26, '', { w: 70, every: 5 });
      hq.tag(ctx, 985, 1120 - 260 * k - 46, '+1 m', { size: 44, fill: '#fde047' });
      hq.tag(ctx, 540, 450, '30 JUN 2019 · VERANO', { size: 42, fill: '#fde68a' });
      counter(ctx, 'GUADALAJARA', 'CALLES CON MÁS DE 1 METRO DE GRANIZO');
    }
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Prueba en casa: cuchillo parte un granizo; adentro, capas como una cebolla (y la cebolla al lado).
      const cut = ease(clamp((local - 0.4) / 0.8)), sep = 60 * cut;
      skyGrad(ctx, W, -60, H, [[0, '#fef3c7'], [1, '#fcd34d']]);
      hq.roundRectPath(ctx, 90, 700, 900, 420, 40); ctx.fillStyle = hq.vgrad(ctx, 0, 700, 1120, [[0, '#d97706'], [1, '#92400e']]); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      const layers = (cx, cy, r, colA, colB, n) => { for (let i = n; i >= 1; i--) { ctx.beginPath(); ctx.ellipse(cx, cy, r * i / n, r * i / n * 0.96, 0, 0, TAU); ctx.fillStyle = i % 2 ? colA : colB; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(15,23,42,0.35)'; ctx.stroke(); } ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.96, 0, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); };
      if (cut < 0.05) hail(ctx, 360, 900, 150, { seed: 9 });
      else { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 360 - sep / 2, H); ctx.clip(); ctx.translate(-sep / 2, 0); hail(ctx, 360, 900, 150, { seed: 9 }); ctx.restore(); ctx.save(); ctx.translate(sep / 2, 0); ctx.beginPath(); ctx.rect(360, 0, W, H); ctx.clip(); layers(360, 900, 150, '#e0f2fe', '#ffffff', 7); ctx.restore(); }
      // Cuchillo.
      const ky = lerp(560, 900, cut); ctx.save(); ctx.translate(360, ky); ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(-10, -260); ctx.lineTo(14, -260); ctx.lineTo(14, 40); ctx.quadraticCurveTo(0, 90, -10, 40); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#111827'; hq.roundRectPath(ctx, -16, -400, 36, 150, 10); ctx.fill(); ctx.stroke(); ctx.restore();
      // Cebolla partida.
      const oa = clamp((local - 0.9) / 0.5); ctx.globalAlpha = oa; layers(800, 900, 120, '#f5f3ff', '#ddd6fe', 6); ctx.globalAlpha = 1;
      if (oa > 0.5) { kit.text(ctx, '=', 610, 920, { size: 90 }); kit.text(ctx, 'CEBOLLA', 800, 1060, { size: 36, fill: '#ffffff' }); }
      hq.tag(ctx, 540, 520, 'PRUÉBALO EN CASA', { size: 48, fill: '#fde047' });
      counter(ctx, 'TIENE CAPAS', 'COMO UNA CEBOLLA');
    } else {
      // Dentro de la nube: el granizo sube y baja; cada viaje le pone una capa (transparente abajo, blanca arriba).
      const u = local - c1, k = clamp(u / 2.2);
      skyGrad(ctx, W, -60, H, [[0, '#0f172a'], [1, '#334155']]);
      // Nube de tormenta (yunque).
      const puffs = [[540, 1010, 240], [300, 990, 180], [780, 990, 180], [380, 830, 200], [700, 830, 200], [540, 700, 230], [360, 610, 170], [720, 610, 170], [540, 520, 170]];
      const anvil = () => { ctx.beginPath(); ctx.moveTo(20, 480); ctx.quadraticCurveTo(300, 350, 540, 370); ctx.quadraticCurveTo(800, 350, 1060, 470); ctx.quadraticCurveTo(800, 540, 540, 530); ctx.quadraticCurveTo(280, 540, 20, 480); ctx.closePath(); };
      ctx.lineWidth = 14; ctx.strokeStyle = INK; anvil(); ctx.stroke(); for (const [x, y, r] of puffs) { ctx.beginPath(); ctx.arc(x + 6 * Math.sin(t + x), y, r, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = hq.vgrad(ctx, 0, 360, 1250, [[0, '#f8fafc'], [0.55, '#cbd5e1'], [1, '#64748b']]); anvil(); ctx.fill(); for (const [x, y, r] of puffs) { ctx.beginPath(); ctx.arc(x + 6 * Math.sin(t + x), y, r, 0, TAU); ctx.fill(); }
      // Lluvia y granizo saliendo por abajo de la nube.
      ctx.strokeStyle = 'rgba(148,163,184,0.6)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = 160 + ((i * 97) % 760), y = 1250 + ((t * 900 + i * 131) % 700); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); }
      for (let i = 0; i < 5; i++) { const y = 1300 + ((t * 500 + i * 160) % 640); hail(ctx, 220 + i * 160, y, 26, { seed: i + 60, rot: t * 3 + i }); }
      // Zonas: arriba muy frío (capa blanca), abajo gotas (capa transparente).
      hq.tag(ctx, 540, 480, 'ARRIBA: MUY FRÍO → CAPA BLANCA', { size: 34, fill: '#e0f2fe' });
      hq.tag(ctx, 540, 1060, 'ABAJO: GOTAS → CAPA TRANSPARENTE', { size: 34, fill: '#bae6fd' });
      // Corriente que sube (flecha) y trayectoria en bucle.
      ctx.strokeStyle = 'rgba(239,68,68,0.9)'; ctx.lineWidth = 10; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(540, 770, 230, 220, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const a = -Math.PI / 2 + u * 2.6, hx = 540 + Math.cos(a) * 230, hy = 770 + Math.sin(a) * 220, layersN = 1 + Math.floor(u * 2.6 / TAU * 2);
      for (let i = Math.min(6, layersN); i >= 1; i--) { ctx.beginPath(); ctx.arc(hx, hy, 16 + i * 10, 0, TAU); ctx.fillStyle = i % 2 ? '#e0f2fe' : '#ffffff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(15,23,42,0.4)'; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(hx, hy, 16 + Math.min(6, layersN) * 10, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      counter(ctx, `CAPA ${Math.min(6, layersN)}`, 'UNA POR CADA VIAJE EN LA NUBE');
      void k;
    }
  },
};
