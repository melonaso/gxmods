// Short 75: ¿y si el mar bajara 120 metros?  (SERIE EL MAR · 2)
// Hace ~20,000 años (último máximo glacial) el mar estaba ~120–130 m más abajo: Asia y América unidas por tierra
// (Beringia), Gran Bretaña unida a Europa (Doggerland), Sumatra, Java y Borneo unidas a Asia (Sundaland), y el banco
// de Campeche al descubierto: la costa de Yucatán más de 100 km al norte de Progreso. Por Beringia (a pie o por la
// costa) llegaron a América los primeros humanos.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, mixc, sky, fish, HERO } from '../../engine2d/props.js';
import { drawGlobe, project, geoBlob } from '../../engine2d/earth.js';
import { base, sky2, haze, water, stars, geoPath } from '../../engine2d/sea.js';

export function setup() {}

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  base(ctx, C.W, C.H);
  ctx.save();
  hq.camera(ctx, 1 + 0.05 * Math.min(1, Math.max(0, local) / s.dur), 540, 780);
  SCENES[s.id](ctx, { ...C, t, local, s, cue });
  ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.05, vig: 0.32 });
  return {};
}

const SAND = '#e9d29a', LANDC = '#65a30d', SEA = '#0284c7';

/** Fondo marino visto de lado: playa a la izquierda que baja hacia la derecha. */
function seabedPath(ctx, W, H) {
  ctx.beginPath(); ctx.moveTo(-40, 1000); ctx.lineTo(260, 1000); ctx.quadraticCurveTo(420, 1030, 560, 1150); ctx.quadraticCurveTo(760, 1300, W + 40, 1380); ctx.lineTo(W + 40, H + 40); ctx.lineTo(-40, H + 40); ctx.closePath();
}

function starfish(ctx, x, y, r, c = '#f97316') {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
}

function wreck(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.18); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-160, -40); ctx.lineTo(170, -40); ctx.lineTo(120, 30); ctx.lineTo(-130, 30); ctx.closePath(); ctx.fillStyle = '#78350f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4; for (let i = -120; i < 140; i += 40) { ctx.beginPath(); ctx.moveTo(i, -38); ctx.lineTo(i - 10, 28); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-20, -40); ctx.lineTo(-30, -200); ctx.stroke(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-28, -190); ctx.lineTo(40, -140); ctx.lineTo(-24, -110); ctx.closePath(); ctx.fillStyle = 'rgba(241,245,249,0.75)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

/** Mapa visto desde arriba: tierra (con borde) sobre mar. pts en píxeles. */
function landShape(ctx, pts, fill = LANDC) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
}
function mapSea(ctx, W, H, y0, y1) { ctx.fillStyle = hq.vgrad(ctx, 0, y0, y1, [[0, '#38bdf8'], [1, '#0369a1']]); ctx.fillRect(0, y0, W, y1 - y0); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; for (let y = y0 + 40; y < y1; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + y)); ctx.stroke(); } }

/** Caminante pequeño visto de lado (para los mapas). */
function walker(ctx, x, y, t, s = 1, extra = null) {
  hq.toon(ctx, x, y, 150 * s, { ...HERO, t: t * 2, seed: 5, armL: [0.6 * Math.sin(t * 8), 0.3], armR: [-0.6 * Math.sin(t * 8), 0.3], legs: 0.08 + 0.06 * Math.sin(t * 8), eyes: 'happy', mouth: 'smile', hold: extra });
}

function mammoth(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
  const B = '#7c4a2d', BL = '#9a6240';
  for (const [lx, ph] of [[-70, 0], [-30, 1], [40, 2], [80, 3]]) { hq.roundRectPath(ctx, lx - 16, -90 + 4 * Math.sin(t * 4 + ph), 34, 92, 12); ctx.fillStyle = B; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, -130, 115, 75, 0, 0, TAU); ctx.fillStyle = hq.vgrad(ctx, 0, -205, -55, [[0, BL], [1, B]]); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(110, -170, 52, 0, TAU); ctx.fillStyle = BL; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(140, -150); ctx.quadraticCurveTo(175, -90, 150, -40); ctx.quadraticCurveTo(140, -30, 135, -45); ctx.quadraticCurveTo(155, -95, 122, -140); ctx.closePath(); ctx.fillStyle = B; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(125, -140); ctx.quadraticCurveTo(200, -120, 205, -175); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#fefce8'; ctx.stroke();
  ctx.beginPath(); ctx.arc(118, -182, 7, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}

const SCENES = {
  hook(ctx, o) {
    const { W, H, local, cue, t } = o;
    // Cuadro 1: el mar ya se está retirando; aparece el fondo con un barco hundido, estrellas de mar y peces brincando.
    const c1 = cue(1), lv = 900 + 150 * Math.max(-0.3, local);
    sky2(ctx, W, 1000, '#38bdf8', '#e0f2fe', t, { sun: [880, 560] });
    seabedPath(ctx, W, H); ctx.fillStyle = hq.vgrad(ctx, 0, 1000, 1500, [[0, SAND], [1, '#a16207']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    for (const [x, y, c] of [[470, 1080, '#f97316'], [640, 1215, '#ec4899'], [820, 1310, '#f97316']]) starfish(ctx, x, y, 26, c);
    for (const [x, y] of [[380, 1040], [560, 1160], [900, 1330]]) { ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.ellipse(x, y, 40, 22, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
    wreck(ctx, 760, 1230, 0.9);
    // Peces que quedan brincando en lo seco.
    for (let i = 0; i < 3; i++) { const x = 420 + i * 150, by = 1060 + i * 70; if (by < lv) continue; const hop = Math.abs(Math.sin(t * 5 + i * 2)) * 50; fish(ctx, x, by - 20 - hop, 0.6, ['#38bdf8', '#facc15', '#fb7185'][i], { t, seed: i, dir: i % 2 ? -1 : 1 }); }
    water(ctx, W, H, lv, t);
    hq.toon(ctx, 170, 1000, 330, { ...HERO, t, seed: 1, armL: [0.3, 0.2], armR: [1.7, -0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [1, 0.3] });
    if (local > c1 + 0.2) hq.bubble(ctx, 380, 620, 380, 96, 230, 740, '¿HASTA DÓNDE?', { size: 44 });
  },

  asia(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Mapa: Asia (izquierda) y Alaska (derecha); al bajar el mar sale el puente de tierra y el protagonista cruza.
      mapSea(ctx, W, H, 0, H);
      const k = ease(local / 0.9);
      landShape(ctx, [[-40, 480], [300, 470], [360, 560], [330, 700], [380, 820], [300, 960], [-40, 1000]]);
      landShape(ctx, [[W + 40, 470], [780, 480], [720, 600], [760, 720], [700, 860], [790, 1000], [W + 40, 1020]]);
      if (k > 0) { ctx.save(); ctx.globalAlpha = k; landShape(ctx, [[330, 610], [420, 580], [540, 620], [640, 590], [730, 630], [710, 740], [740, 860], [620, 910], [500, 880], [380, 920], [340, 800], [360, 700]], SAND); ctx.restore(); }
      kit.text(ctx, 'ASIA', 150, 560, { size: 56, fill: '#ffffff' });
      kit.text(ctx, 'AMÉRICA', 920, 560, { size: 52, fill: '#ffffff' });
      const wx = lerp(200, 880, clamp((local - 0.5) / Math.max(1.2, c1 - 0.6)));
      walker(ctx, wx, 820, t, 1);
      hq.tag(ctx, 540, 410, 'DE ASIA A AMÉRICA A PIE', { size: 46, fill: '#fde68a' });
    } else {
      // Inglaterra y Francia unidas: el protagonista cruza con una baguette.
      const l = local - c1, k = ease(l / 0.7);
      mapSea(ctx, W, H, 0, H);
      landShape(ctx, [[120, 470], [400, 450], [470, 560], [430, 700], [500, 820], [380, 860], [180, 830], [220, 700], [140, 600]]);
      landShape(ctx, [[-40, 930], [380, 950], [560, 900], [800, 960], [W + 40, 920], [W + 40, H + 40], [-40, H + 40]]);
      landShape(ctx, [[W + 40, 560], [760, 600], [640, 700], [720, 800], [W + 40, 820]]);
      if (k > 0) { ctx.save(); ctx.globalAlpha = k; landShape(ctx, [[430, 650], [540, 610], [690, 640], [740, 760], [770, 900], [620, 930], [470, 920], [450, 800]], SAND); ctx.restore(); }
      kit.text(ctx, 'INGLATERRA', 300, 640, { size: 42, fill: '#ffffff' });
      kit.text(ctx, 'FRANCIA', 760, 1020, { size: 48, fill: '#ffffff' });
      const wx = lerp(380, 700, clamp((l - 0.3) / 1.4)), wy = lerp(760, 900, clamp((l - 0.3) / 1.4));
      walker(ctx, wx, wy, t, 1, (c, h) => { const [hx, hy] = h.R; c.save(); c.translate(hx - wx, hy - wy); c.rotate(-0.7); hq.roundRectPath(c, -8, -70, 18, 90, 9); c.fillStyle = '#d97706'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); });
      hq.tag(ctx, 540, 410, 'SIN MOJARTE', { size: 52, fill: '#fde68a' });
    }
  },

  yucatan(ctx, o) {
    const { W, H, local, t } = o;
    // Yucatán desde arriba: la costa avanza hacia el norte (banco de arena) y Progreso queda tierra adentro.
    const k = ease((local - 0.2) / 1.4);
    mapSea(ctx, W, H, 0, H);
    const north = lerp(820, 560, k);
    if (k > 0) landShape(ctx, [[60, 1100], [130, north + 60], [380, north], [700, north + 10], [900, north + 90], [960, 1000], [W + 40, 1060], [W + 40, H + 40], [60, H + 40]], SAND);
    landShape(ctx, [[120, 1180], [200, 900], [420, 820], [700, 830], [880, 900], [920, 1040], [W + 40, 1120], [W + 40, H + 40], [120, H + 40]]);
    // Progreso y la regla de distancia.
    ctx.beginPath(); ctx.arc(480, 840, 14, 0, TAU); ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    kit.text(ctx, 'PROGRESO', 480, 900, { size: 40, fill: '#ffffff' });
    kit.text(ctx, 'GOLFO DE MÉXICO', 540, 500, { size: 40, fill: '#e0f2fe' });
    if (k > 0.4) {
      const a = ease((k - 0.4) / 0.6);
      ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(480, 820); ctx.lineTo(480, lerp(820, north + 6, a)); ctx.stroke(); ctx.restore();
      kit.text(ctx, '+100 KM', 640, lerp(820, north + 120, a), { size: 54, fill: '#fde047' });
    }
    hq.tag(ctx, 540, 410, 'YUCATÁN CRECE', { size: 52, fill: '#bbf7d0' });
  },

  islas(ctx, o) {
    const { W, H, local, t } = o;
    // Dos globos: Indonesia pegada a Asia y Gran Bretaña pegada a Europa (la arena = fondo que queda seco).
    stars(ctx, W, H, t);
    const k = ease((local - 0.2) / 1.2);
    const globe = (cx, lon0, lat0, blobs, label) => {
      drawGlobe(ctx, cx, 760, 235, { lon0, lat0, northCap: false, extra: (c, R) => { for (const [lo, la, rl, rp] of blobs) geoBlob(c, lo, la, rl * k, rp * k, lon0, lat0, R, 'rgba(233,210,154,0.95)', 0.1); } });
      kit.text(ctx, label, cx, 1040, { size: 40, fill: '#ffffff' });
    };
    globe(280, 108, 2, [[105, 2, 11, 7], [112, -3, 8, 4], [100, 8, 6, 5]], 'INDONESIA');
    globe(800, 0, 40, [[3, 54, 8, 4], [0, 50.5, 4, 2]], 'GRAN BRETAÑA');
    hq.tag(ctx, 540, 410, 'YA NO SERÍAN ISLAS', { size: 50, fill: '#fde68a' });
  },

  final(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Hace 20,000 años: puente de tierra helado, un mamut y el protagonista con abrigo de piel.
      sky2(ctx, W, 980, '#93c5fd', '#f1f5f9', t, { sun: [860, 560], clouds: 1 });
      ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(-40, 980); ctx.lineTo(160, 760); ctx.lineTo(300, 900); ctx.lineTo(460, 700); ctx.lineTo(640, 920); ctx.lineTo(820, 780); ctx.lineTo(W + 40, 960); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#ffffff'; for (const [x, y] of [[160, 760], [460, 700], [820, 780]]) { ctx.beginPath(); ctx.moveTo(x - 50, y + 60); ctx.lineTo(x, y); ctx.lineTo(x + 50, y + 60); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = hq.vgrad(ctx, 0, 960, H, [[0, '#f1f5f9'], [1, '#94a3b8']]); ctx.fillRect(0, 960, W, H - 960); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 960); ctx.lineTo(W, 960); ctx.stroke();
      mammoth(ctx, 760, 1080, 1.1, t);
      hq.toon(ctx, 300, 1100, 320, { ...HERO, shirt: '#92400e', t, seed: 2, armL: [0.4, 0.3], armR: [1.4, -0.3], eyes: 'happy', mouth: 'smile' });
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 40; i++) { const R = kit.rng(i); const x = (R() * W + t * 30) % W, y = (R() * 1100 + t * (60 + R() * 40)) % 1100; ctx.beginPath(); ctx.arc(x, y, 3 + R() * 3, 0, TAU); ctx.fill(); }
      hq.tag(ctx, 540, 410, 'HACE 20,000 AÑOS', { size: 52, fill: '#e0f2fe' });
    } else {
      // El camino de Asia a América por el puente de tierra (globo sobre el estrecho de Bering).
      stars(ctx, W, H, t);
      const lon0 = -150, lat0 = 45, k = ease((local - c1) / 1.4);
      drawGlobe(ctx, 540, 780, 320, { lon0, lat0, extra: (c, R) => {
        geoBlob(c, -169, 64, 12 * Math.min(1, k * 3), 5 * Math.min(1, k * 3), lon0, lat0, R, 'rgba(233,210,154,0.95)', 0.1);
        const path = [[150, 62], [175, 65], [192, 65], [210, 62], [225, 58], [235, 50], [242, 40], [252, 30], [260, 20]];
        const n = Math.max(2, Math.round(path.length * k)); if (k > 0.05) geoPath(c, path.slice(0, n), lon0, lat0, R, { color: '#fde047', lw: 10, dash: [18, 12] });
      } });
      hq.tag(ctx, 540, 410, 'ASÍ LLEGARON A AMÉRICA', { size: 48, fill: '#fde68a' });
    }
  },
};
