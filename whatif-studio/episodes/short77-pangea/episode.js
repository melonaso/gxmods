// Short 77: ¿y si los continentes se volvieran a juntar?  (SERIE EL MAR · 4)
// Pangea existió hace ~320–195 millones de años (se partió hace ~200 M); estaba rodeada de un solo océano gigante y su
// centro era muy seco (la humedad del mar no llegaba tan adentro). El próximo supercontinente se formaría en unos
// 200–250 millones de años (Pangea Próxima, Amasia, Novopangea…, según el modelo).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, sunDisc, cloud, cracks, HERO } from '../../engine2d/props.js';
import { project } from '../../engine2d/earth.js';
import { base, sky2, stars, globeShifted, geoPath } from '../../engine2d/sea.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  base(ctx, C.W, C.H, '#020617', '#1e1b4b');
  ctx.save();
  hq.camera(ctx, 1 + 0.05 * Math.min(1, Math.max(0, local) / s.dur), 540, 780);
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.05, vig: 0.32 });
  return {};
}

// Desplazamiento [lon, lat] de cada polígono de LAND para formar Pangea (aproximado) y un supercontinente futuro.
const PANGEA = { 0: [38, -8], 1: [30, -8], 2: [30, 8], 5: [8, -2], 6: [10, -2], 7: [20, -8], 8: [38, -6], 9: [-4, 0], 10: [-10, 0], 11: [-10, 0], 16: [-55, -15], 17: [-55, -15], 18: [0, 12] };
const FUTURO = { 0: [42, -4], 1: [34, -6], 2: [36, 6], 3: [0, 8], 8: [42, -2], 9: [-2, 8], 15: [-8, 10], 16: [-12, 24], 17: [-20, 22], 18: [0, 22] };
const sh = (map, k) => (idx) => { const d = map[idx] || [0, 0]; return [d[0] * k, d[1] * k]; };
const tone = (idx) => ['#4fbf5a', '#f1f5f9', '#65a30d', '#84cc16', '#4d7c0f', '#4d7c0f', '#4d7c0f', '#f1f5f9', '#4fbf5a', '#84cc16', '#4d7c0f', '#4d7c0f', '#4d7c0f', '#4d7c0f', '#4d7c0f', '#4d7c0f', '#a3e635', '#a3e635', '#f1f5f9'][idx];

/** Punto [lon, lat] del mapa de hoy → posición en pantalla dentro del globo, ya movido con su continente. */
function pt(idx, lon, lat, lon0, lat0, R, cx, cy, map = PANGEA) {
  const d = map[idx] || [0, 0], [x, y, v] = project(lon + d[0], lat + d[1], lon0, lat0, R);
  return [cx + x, cy + y, v];
}

function sauropod(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  const G = '#78716c', GL = '#a8a29e';
  for (const [lx, ph] of [[-70, 0], [-40, 1], [50, 2], [80, 3]]) { hq.roundRectPath(ctx, lx - 16, -100 + 4 * Math.sin(t * 3 + ph), 34, 100, 12); ctx.fillStyle = G; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-100, -130); ctx.quadraticCurveTo(-230, -120, -300, -60 + 8 * Math.sin(t * 2)); ctx.quadraticCurveTo(-220, -100, -100, -90); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -140, 120, 65, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -205, -75, [[0, GL], [1, G]]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(90, -170); ctx.quadraticCurveTo(170, -260, 190, -380); ctx.lineTo(220, -375); ctx.quadraticCurveTo(200, -250, 120, -130); ctx.closePath(); ctx.fillStyle = G; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(220, -390, 40, 22, 0.2, 0, TAU); ctx.fillStyle = GL; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(230, -396, 5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: los continentes ya se están deslizando hacia el centro; a los 0.6 s chocan (con sacudida).
    const c1 = cue(1), k = ease((local + 0.6) / 1.3), hit = local - 0.6;
    stars(ctx, W, H, t);
    ctx.save();
    if (hit > 0 && hit < 0.4) kit.shake(ctx, 14 * (1 - hit / 0.4), t);
    globeShifted(ctx, 600, 790, 330, { lon0: -12, lat0: 4, shift: sh(PANGEA, k), landColor: tone });
    ctx.restore();
    if (hit > 0 && hit < 0.3) kit.flash(ctx, W, H, 0.5 * (1 - hit / 0.3));
    hq.toon(ctx, 170, 1130, 330, { ...HERO, t, seed: 1, armL: [0.3, 0.2], armR: [1.8, -0.3], eyes: 'wide', mouth: 'o', brows: 1, look: [1, -0.3] });
    if (local > c1 + 0.2) hq.bubble(ctx, 330, 560, 380, 96, 220, 700, '¿A PIE A ÁFRICA?', { size: 40 });
  },

  caminar(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Caminos: de México a África y de Brasil a Australia, todo por tierra.
    const c1 = cue(1), lon0 = 8, lat0 = -6, R = 360, cx = 540, cy = 790;
    stars(ctx, W, H, t);
    globeShifted(ctx, cx, cy, R, { lon0, lat0, shift: sh(PANGEA, 1), landColor: tone });
    ctx.save(); ctx.translate(cx, cy);
    const mx = [-100 + 38, 20 - 8], af = [8, 14], br = [-45 + 30, -10 + 8], au = [135 - 55, -25 - 15];
    const k1 = clamp(local / Math.max(1, c1)), k2 = clamp((local - c1) / 1.4);
    if (k1 > 0.05) geoPath(ctx, [mx, [mx[0] + (af[0] - mx[0]) * 0.5, 16], af].slice(0, k1 > 0.6 ? 3 : 2).map((p, i, a) => (i === a.length - 1 && k1 < 1 ? [lerp(a[i - 1][0], p[0], k1), lerp(a[i - 1][1], p[1], k1)] : p)), lon0, lat0, R, { color: '#fde047', lw: 10, dash: [18, 12] });
    if (k2 > 0.05) geoPath(ctx, [br, [25, -25], [lerp(25, au[0], k2), lerp(-25, au[1], k2)]], lon0, lat0, R, { color: '#fb923c', lw: 10, dash: [18, 12] });
    ctx.restore();
    const lab = (lonlat, text, dy = -40, col = '#ffffff') => { const [x, y, v] = project(lonlat[0], lonlat[1], lon0, lat0, R); if (v) kit.text(ctx, text, cx + x, cy + y + dy, { size: 36, fill: col }); };
    lab(mx, 'MÉXICO'); lab(af, 'ÁFRICA'); if (local > c1) { lab(br, 'BRASIL', 40); lab(au, 'AUSTRALIA', 40); }
    hq.tag(ctx, 540, 410, 'TODO A PIE', { size: 56, fill: '#fde68a' });
  },

  desierto(ctx, o) {
    const { W, H, local, cue, t } = o;
    // El centro del supercontinente: desierto; la nube que viene del mar se deshace antes de llegar.
    const c1 = cue(1), k = clamp(local / 3);
    sky(ctx, W, 0, 1040, '#fbbf24', '#fef3c7');
    sunDisc(ctx, 860, 660, 70, t);
    const cx = lerp(-80, 520, k), cs = lerp(130, 20, k);
    cloud(ctx, cx, 560, cs, '#94a3b8', 1 - k * 0.6);
    if (k < 0.7) { ctx.save(); ctx.strokeStyle = 'rgba(30,64,175,0.6)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const x = cx - cs * 0.6 + i * cs * 0.18, y = 620 + ((t * 600 + i * 47) % 140); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26); ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = hq.vgrad(ctx, 0, 1040, H, [[0, '#e9b872'], [1, '#9a5b20']]); ctx.fillRect(0, 1040, W, H - 1040);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 1040); ctx.lineTo(W, 1040); ctx.stroke();
    ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.moveTo(-40, 1040); ctx.quadraticCurveTo(200, 930, 420, 1040); ctx.fill(); ctx.beginPath(); ctx.moveTo(600, 1040); ctx.quadraticCurveTo(820, 950, W + 40, 1040); ctx.fill();
    cracks(ctx, 40, 1060, 1040, 1700, 4, 1, 16);
    hq.toon(ctx, 560, 1080, 340, { ...HERO, t, seed: 2, armR: [2.4, 1.2], armL: [0.3, 0.2], eyes: 'closed', mouth: 'o', brows: -1, blush: 0.9 });
    ctx.fillStyle = '#38bdf8'; for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i / 3) % 1; ctx.beginPath(); ctx.arc(640 + i * 16, 780 + u * 110, 8, 0, TAU); ctx.fill(); }
    kit.text(ctx, 'A MILES DE KM DEL MAR', 500, 510, { size: 46, fill: '#7c2d12', stroke: '#fef3c7' });
    hq.tag(ctx, 540, 410, local < c1 ? 'DESIERTO GIGANTE' : 'LA LLUVIA NO LLEGA', { size: 52, fill: '#fde68a' });
  },

  oceano(ctx, o) {
    const { W, H, local, t, s } = o;
    // El otro lado del planeta: un solo océano enorme, sin nada de tierra a la vista.
    stars(ctx, W, H, t);
    const lon0 = lerp(-12, -190, ease(local / (s.dur * 0.7)));
    globeShifted(ctx, 540, 790, 360, { lon0, lat0: 4, shift: sh(PANGEA, 1), landColor: tone });
    const p = local / s.dur; ctx.save(); ctx.translate(lerp(380, 700, p), 760 + 10 * Math.sin(t * 2));
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(28, 16); ctx.lineTo(-28, 16); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -54); ctx.lineTo(30, -10); ctx.closePath(); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.stroke(); ctx.restore();
    hq.tag(ctx, 540, 410, 'UN SOLO OCÉANO', { size: 56, fill: '#7dd3fc' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hace 200 millones de años: un dinosaurio de cuello largo camina por el supercontinente.
      sky2(ctx, W, 1040, '#f59e0b', '#fde68a', t, { sun: [860, 560], clouds: 1 });
      ctx.fillStyle = '#a3a35c'; ctx.beginPath(); ctx.moveTo(-40, 1040); ctx.lineTo(150, 900); ctx.lineTo(320, 980); ctx.lineTo(560, 860); ctx.lineTo(760, 960); ctx.lineTo(W + 40, 900); ctx.lineTo(W + 40, 1040); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = hq.vgrad(ctx, 0, 1040, H, [[0, '#84cc16'], [1, '#3f6212']]); ctx.fillRect(0, 1040, W, H - 1040); ctx.beginPath(); ctx.moveTo(0, 1040); ctx.lineTo(W, 1040); ctx.stroke();
      sauropod(ctx, lerp(380, 520, local / Math.max(1, c1)), 1100, 1.0, t);
      hq.tag(ctx, 540, 410, 'HACE 200 MILLONES DE AÑOS', { size: 46, fill: '#fed7aa' });
    } else {
      // Dentro de 250 millones de años: otro supercontinente (uno de los modelos).
      const k = ease((local - c1) / 1.4);
      stars(ctx, W, H, t);
      globeShifted(ctx, 540, 790, 350, { lon0: -10 + 10 * k, lat0: 8, shift: sh(FUTURO, k), landColor: tone });
      hq.tag(ctx, 540, 410, 'DENTRO DE 250 MILLONES DE AÑOS', { size: 40, fill: '#bbf7d0' });
    }
  },
};
