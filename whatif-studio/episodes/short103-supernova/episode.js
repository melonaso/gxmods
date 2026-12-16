// Short 103: ¿y si viéramos explotar una estrella? Pregunta en la voz desde el segundo 0.
// Cuentas: Betelgeuse está a ≈ 550–700 años luz (un año luz ≈ 9.5 billones de km); una explosión así solo dañaría la
// vida a menos de ≈ 50 años luz: 550 ÷ 50 = 11 veces más lejos. Brillaría como la media luna (magnitud ≈ −10 a −12).
// En 1054 los astrónomos chinos anotaron una «estrella invitada» visible de día durante 23 días y ≈ 2 años de noche
// (hoy, la nebulosa del Cangrejo).
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc } from '../../engine2d/props.js';
import { counter, skyline, moon } from '../../engine2d/sea.js';
import { skyGrad, ridge } from '../../engine2d/fx.js';
import { drawGlobe } from '../../engine2d/earth.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function stars(ctx, W, H, seed, { n = 110, a = 1, ymax = H, t = 0 } = {}) {
  if (a <= 0) return;
  const R = kit.rng(seed); ctx.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const x = R() * W, y = R() * ymax, r = 1.5 + R() * 2.2, b = 0.3 + 0.5 * R();
    ctx.globalAlpha = a * b * (0.8 + 0.2 * Math.sin(t * 3 + i)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Orión en grados (x a la derecha, y hacia abajo), aprox. desde ascensión recta y declinación.
const ORI = { bet: [-5.0, -7.4], bel: [2.5, -6.35], mei: [0, -9.9], min: [0.75, 0.3], aln: [-0.25, 1.2], alk: [-1.5, 1.94], sai: [-3.25, 9.67], rig: [5.1, 8.2] };
const ORI_L = [['bet', 'mei'], ['mei', 'bel'], ['bet', 'alk'], ['bel', 'min'], ['alk', 'aln'], ['aln', 'min'], ['alk', 'sai'], ['min', 'rig']];
const oriP = (cx, cy, S, k) => [cx + ORI[k][0] * S, cy + ORI[k][1] * S];

function starPt(ctx, x, y, r, col, glowCol, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  hq.glow(ctx, x, y, r * 4.5, glowCol, 0.5);
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.globalAlpha = a * 0.7;
  ctx.beginPath(); ctx.moveTo(x - r * 2.4, y); ctx.lineTo(x + r * 2.4, y); ctx.moveTo(x, y - r * 2.4); ctx.lineTo(x, y + r * 2.4); ctx.stroke();
  ctx.restore();
}

// bet: 'star' (roja normal), 'none' (no se dibuja: la pinta otra pieza) o 'gone' (círculo vacío).
function orion(ctx, cx, cy, S, { a = 1, lines = 0.45, bet = 'star', betK = 1, t = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = `rgba(148,163,184,${lines})`; ctx.lineWidth = 3;
  for (const [p, q] of ORI_L) {
    if (bet === 'gone' && (p === 'bet' || q === 'bet')) ctx.setLineDash([8, 12]); else ctx.setLineDash([]);
    const A = oriP(cx, cy, S, p), B = oriP(cx, cy, S, q); ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...B); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const k of Object.keys(ORI)) {
    if (k === 'bet') continue;
    const [x, y] = oriP(cx, cy, S, k), big = k === 'rig' ? 1.25 : (k === 'mei' ? 0.7 : 1);
    starPt(ctx, x, y, 8 * big * (S / 34), k === 'rig' ? '#e0f2fe' : '#ffffff', 'rgba(191,219,254,A)', 1);
  }
  const [bx, by] = oriP(cx, cy, S, 'bet');
  if (bet === 'star') starPt(ctx, bx, by, 10 * (S / 34) * (0.9 + 0.1 * Math.sin(t * 3)), '#fb923c', 'rgba(239,68,68,A)', betK);
  if (bet === 'gone') { ctx.setLineDash([10, 10]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(226,232,240,0.8)'; ctx.beginPath(); ctx.arc(bx, by, 34 * (S / 34), 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}

// Explosión: halo azulado, rayos en cruz y anillo que se expande.
function supernova(ctx, x, y, R, t, { a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  hq.glow(ctx, x, y, R * 3.4, 'rgba(147,197,253,A)', 0.45);
  hq.glow(ctx, x, y, R * 1.6, 'rgba(255,255,255,A)', 0.95);
  const fl = 1 + 0.06 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 8; i++) {
    const ang = i * TAU / 8 + 0.02 * Math.sin(t), L = R * (i % 2 ? 1.5 : 3.0) * fl, w = R * (i % 2 ? 0.08 : 0.12);
    const c = Math.cos(ang), s = Math.sin(ang);
    ctx.beginPath(); ctx.moveTo(x + c * L, y + s * L); ctx.lineTo(x - s * w, y + c * w); ctx.lineTo(x - c * L, y - s * L); ctx.lineTo(x + s * w, y - c * w); ctx.closePath(); ctx.fill();
  }
  for (let j = 0; j < 2; j++) {
    const p = ((t * 0.55 + j * 0.5) % 1 + 1) % 1;
    ctx.strokeStyle = `rgba(224,242,254,${0.55 * (1 - p)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, R * (0.6 + 2.6 * p), 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, R * 0.42 * fl, 0, TAU); ctx.fill();
  ctx.restore();
}

// Suelo de noche: cerros, ciudad y calle. lit = luz fría de la estrella encima.
function nightLand(ctx, W, H, { day = 0, lit = 0, base = 1580, city = true } = {}) {
  ridge(ctx, W, H, base - 170, 150, { seed: 3, top: mixc('#1e293b', '#4d7c0f', day), bottom: mixc('#0f172a', '#365314', day), lw: 4 });
  if (city) skyline(ctx, -30, base, 12, 7, 0.9);
  ctx.fillStyle = hq.vgrad(ctx, 0, base, H, [[0, mixc('#1e293b', '#57534e', day)], [1, mixc('#0f172a', '#44403c', day)]]); ctx.fillRect(-60, base, W + 120, H - base + 60);
  if (lit > 0) { ctx.fillStyle = `rgba(191,219,254,${0.14 * lit})`; ctx.fillRect(-60, base - 330, W + 120, H); }
}

function halfMoon(ctx, x, y, r) {
  moon(ctx, x, y, r, { glowK: 0.8 });
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(15,23,42,0.86)'; ctx.fillRect(x - r - 4, y - r - 4, r + 4, 2 * r + 8); ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.lineWidth = Math.max(5, r * 0.03); ctx.strokeStyle = INK; ctx.stroke();
}

// Torre de observación china (techo curvo de dos pisos).
function tower(ctx, x, base, s = 1) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = INK;
  const roof = (y, w) => {
    ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(-w * 0.55, y - 20, -w * 0.35, y - 90); ctx.lineTo(w * 0.35, y - 90); ctx.quadraticCurveTo(w * 0.55, y - 20, w, y);
    ctx.quadraticCurveTo(w * 0.8, y + 6, w * 0.7, y + 14); ctx.lineTo(-w * 0.7, y + 14); ctx.quadraticCurveTo(-w * 0.8, y + 6, -w, y); ctx.closePath();
    ctx.fillStyle = '#166534'; ctx.fill(); ctx.stroke();
  };
  // Base de piedra
  ctx.fillStyle = '#a8a29e'; ctx.fillRect(-230, -90, 460, 90); ctx.strokeRect(-230, -90, 460, 90);
  // Piso 1
  ctx.fillStyle = '#b91c1c'; for (const px of [-160, -60, 40, 140]) { ctx.fillRect(px, -300, 22, 210); ctx.strokeRect(px, -300, 22, 210); }
  ctx.fillStyle = '#fde68a'; ctx.fillRect(-138, -290, 76, 120); ctx.fillRect(62, -290, 76, 120);
  roof(-300, 250);
  // Piso 2
  ctx.fillStyle = '#b91c1c'; for (const px of [-100, 78]) { ctx.fillRect(px, -500, 22, 180); ctx.strokeRect(px, -500, 22, 180); }
  ctx.fillStyle = '#fde68a'; ctx.fillRect(-60, -490, 120, 110);
  roof(-500, 180);
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -600, 14, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H } = o;
  const c1 = o.s.cueTimes[1][0];
  const day = u < c1 ? 0 : ease(clamp((u - c1) / 1.0));
  const flash = 0.85 + 0.15 * Math.sin(u * 7);
  skyGrad(ctx, W, -80, 1420, [[0, mixc('#0b1430', '#38bdf8', day)], [0.6, mixc('#1e3a8a', '#7dd3fc', day)], [1, mixc('#312e81', '#e0f2fe', day)]]);
  stars(ctx, W, H, 5, { n: 120, a: 1 - day, ymax: 1400, t: u });
  const cx = 560, cy = 820, S = 30, [bx, by] = oriP(cx, cy, S, 'bet');
  orion(ctx, cx, cy, S, { a: 1 - day, bet: 'none', t: u });
  if (day > 0) kit.sun(ctx, 870, 560, 80, { t: u });
  supernova(ctx, bx, by, lerp(72, 60, day) * flash, u);
  nightLand(ctx, W, H, { day, lit: (1 - day) * flash });
  hq.toon(ctx, 690, 1840, 340, { ...HERO, t: u, seed: 2, armL: [2.55, 0.15], armR: [0.5, 1.0], eyes: 'wide', mouth: 'o', look: [-0.6, -1], brows: 1 });
  if (day > 0.4) hq.tag(ctx, bx, by + 150, 'DE DÍA', { size: 40, fill: '#fde047' });
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  noche(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, 1500, [[0, '#0b1430'], [1, '#1e3a8a']]);
    stars(ctx, W, H, 6, { n: 90, ymax: 1300, t });
    if (local < c1) {
      // Media luna junto a la estrella: brillan casi igual.
      const k = ease(clamp(local / 0.8));
      halfMoon(ctx, 290, 640, 120);
      supernova(ctx, 790, 640, 60 * k, t);
      kit.text(ctx, '≈', 540, 660, { size: 120, fill: '#ffffff' });
      nightLand(ctx, W, H, { lit: 1, base: 1560 });
      hq.tag(ctx, 290, 830, 'MEDIA LUNA', { size: 34 }); hq.tag(ctx, 790, 830, 'LA ESTRELLA', { size: 34 });
      counter(ctx, 'MEDIA LUNA', 'DE NOCHE BRILLARÍA COMO', { color: '#e0f2fe' });
    } else {
      // Tu sombra en el piso: la luz viene de un solo punto, así que la sombra sale bien marcada.
      supernova(ctx, 230, 560, 62, t);
      const base = 1480;
      ctx.fillStyle = hq.vgrad(ctx, 0, base, H, [[0, '#94a3b8'], [1, '#64748b']]); ctx.fillRect(-60, base, W + 120, H);
      ridge(ctx, W, H, base, 120, { seed: 8, top: '#334155', bottom: '#1e293b', lw: 4 });
      ctx.fillStyle = hq.vgrad(ctx, 0, base, H, [[0, '#cbd5e1'], [1, '#94a3b8']]); ctx.fillRect(-60, base, W + 120, H);
      const fx = 400, fy = 1730, hh = 350, k = ease(clamp((local - c1) / 0.6));
      // Silueta proyectada en el piso (luz de un solo punto: sombra marcada).
      ctx.save(); ctx.translate(fx, fy); ctx.transform(1, 0, -1.25 * k, -0.4 * k, 0, 0); ctx.globalAlpha = 0.92; ctx.fillStyle = '#0f172a';
      const q = hh; ctx.fillRect(-0.09 * q, -0.47 * q, 0.18 * q, 0.47 * q); hq.roundRectPath(ctx, -0.13 * q, -0.8 * q, 0.26 * q, 0.38 * q, 0.05 * q); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -0.9 * q, 0.12 * q, 0, TAU); ctx.fill(); ctx.fillRect(-0.18 * q, -0.76 * q, 0.06 * q, 0.32 * q);
      ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 0.065 * q; ctx.beginPath(); ctx.moveTo(0.11 * q, -0.74 * q); ctx.lineTo(0.3 * q, -1.0 * q); ctx.stroke();
      ctx.restore();
      hq.toon(ctx, fx, fy, hh, { ...HERO, t, seed: 4, armL: [0.3, 0.2], armR: [2.4, 0.2], eyes: 'wide', mouth: 'o', look: [0.6, 0.8], brows: 1 });
      if (k > 0.6) hq.tag(ctx, 880, 1650, 'TU SOMBRA', { size: 36 });
      counter(ctx, 'TU SOMBRA', 'Y DE NOCHE SE VERÍA', { color: '#e0f2fe' });
    }
  },

  lejos(ctx, o) {
    const { W, H, local, cue, t, s } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, H, [[0, '#020617'], [1, '#0f172a']]);
    stars(ctx, W, H, 7, { n: 120, t });
    const sx = 540, sy = 480, ex = 540, ey = 1640, er = 120;
    // Zona de peligro: 50 años luz de 550 (≈ 1/11 de la distancia).
    const dz = (ey - sy) / 11;
    ctx.fillStyle = 'rgba(239,68,68,0.22)'; ctx.beginPath(); ctx.arc(sx, sy, dz, 0, TAU); ctx.fill();
    ctx.setLineDash([10, 10]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(248,113,113,0.9)'; ctx.stroke(); ctx.setLineDash([]);
    supernova(ctx, sx, sy, 44, t);
    ctx.setLineDash([14, 16]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(148,163,184,0.6)'; ctx.beginPath(); ctx.moveTo(sx, sy + dz + 20); ctx.lineTo(ex, ey - er - 20); ctx.stroke(); ctx.setLineDash([]);
    drawGlobe(ctx, ex, ey, er, { lon0: 80 + t * 8, lat0: 15, outline: 5 });
    if (local < c1) {
      hq.tag(ctx, sx + 250, sy, 'ZONA DE PELIGRO', { size: 32, fill: '#fca5a5' });
      hq.tag(ctx, 540, 900, '11 VECES MÁS LEJOS', { size: 36, fill: '#7dd3fc' });
      counter(ctx, 'A SALVO', 'NO NOS HARÍA NADA', { color: '#86efac' });
    } else {
      // La luz viaja: el contador de años sube mientras el destello baja hacia la Tierra.
      const p = clamp((local - c1) / Math.max(1, s.dur - c1 - 0.4)), y = lerp(sy + 60, ey - er - 10, ease(p)), n = Math.round(550 * ease(p));
      hq.glow(ctx, sx, y, 70, 'rgba(224,242,254,A)', 0.9); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, y, 16, 0, TAU); ctx.fill();
      if (y < 1080 || y > 1380) hq.tag(ctx, sx + 200, y, `AÑO ${n}`, { size: 34, fill: '#fde047' });
      counter(ctx, `≈ ${n} AÑOS`, 'TARDA SU LUZ EN LLEGAR', { color: '#fde047' });
    }
  },

  apaga(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, 1560, [[0, '#020617'], [1, '#1e1b4b']]);
    stars(ctx, W, H, 9, { n: 100, ymax: 1500, t });
    const cx = 560, cy = 720, S = 34, [bx, by] = oriP(cx, cy, S, 'bet');
    if (local < c1) {
      const k = ease(clamp(local / (c1 + 0.6))), m = 1 + Math.floor(23 * k);
      orion(ctx, cx, cy, S, { bet: 'none', t });
      ctx.save(); ctx.globalAlpha = 1 - k * 0.6;
      supernova(ctx, bx, by, lerp(66, 22, k), t);
      ctx.restore();
      if (k > 0.5) hq.glow(ctx, bx, by, 60, 'rgba(239,68,68,A)', 0.5 * k);
      hq.tag(ctx, 540, 1060, `MES ${m}`, { size: 38, fill: '#fde047' });
      counter(ctx, 'SE APAGA', 'POCO A POCO', { color: '#fdba74' });
    } else {
      const k = ease(clamp((local - c1) / 0.6));
      orion(ctx, cx, cy, S, { bet: 'gone', t });
      // Resto de gas que solo se ve con telescopio.
      ctx.save(); ctx.globalAlpha = 0.35 * k;
      hq.glow(ctx, bx, by, 80, 'rgba(244,114,182,A)', 0.6); hq.glow(ctx, bx + 18, by - 10, 50, 'rgba(96,165,250,A)', 0.6);
      ctx.restore();
      kit.text(ctx, '?', bx, by + 12, { size: 64, fill: '#e2e8f0' });
      counter(ctx, 'UNA MENOS', 'PARA SIEMPRE', { color: '#e2e8f0' });
    }
    ridge(ctx, W, H, 1560, 110, { seed: 11, top: '#1e293b', bottom: '#0f172a', lw: 4 });
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-60, 1560, W + 120, H);
    hq.toon(ctx, 540, 1870, 380, { ...HERO, t, seed: 5, armL: [0.25, 0.2], armR: [0.25, 0.2], eyes: local < c1 ? 'open' : 'bored', mouth: 'flat', look: [0, -1], brows: 1 });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    const day = local < c1 ? 0 : ease(clamp((local - c1) / 0.8));
    skyGrad(ctx, W, -80, 1500, [[0, mixc('#0b1430', '#38bdf8', day)], [1, mixc('#312e81', '#e0f2fe', day)]]);
    stars(ctx, W, H, 12, { n: 90, a: 1 - day, ymax: 1300, t });
    if (day > 0) kit.sun(ctx, 860, 640, 80, { t });
    supernova(ctx, 300, 600, 54, t);
    // Cerros y torre de observación.
    ridge(ctx, W, H, 1600, 140, { seed: 13, top: mixc('#1e293b', '#4d7c0f', day), bottom: mixc('#0f172a', '#365314', day), lw: 4 });
    ctx.fillStyle = mixc('#1c1917', '#78716c', day); ctx.fillRect(-60, 1600, W + 120, H);
    tower(ctx, 820, 1760, 0.62); hq.tag(ctx, 820, 1830, 'CHINA', { size: 30 });
    // Astrónomo con su rollo de papel.
    const scroll = (c, hs) => { const [x, y] = hs.L; c.save(); c.translate(x, y); c.rotate(-0.25); c.fillStyle = '#fef3c7'; c.fillRect(-70, -6, 70, 90); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-70, -6, 70, 90);
      c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-56 + i * 20, 8); c.lineTo(-56 + i * 20, 70); c.stroke(); } c.restore(); };
    hq.toon(ctx, 330, 1860, 360, { skin: '#e8b48a', hair: '#111827', hairStyle: 'short', shirt: '#b91c1c', pants: '#7f1d1d', t, seed: 8, armL: [0.9, 1.2], armR: [2.7, 0.1], eyes: 'wide', mouth: 'o', look: [-0.2, -1], brows: 1, hold: scroll });
    if (local < c1) {
      hq.tag(ctx, 300, 790, 'ESTRELLA INVITADA', { size: 32, fill: '#fde047' });
      counter(ctx, 'AÑO 1054', 'Y YA PASÓ', { color: '#fde047' });
    } else {
      const n = Math.round(lerp(1, 23, ease(clamp((local - c1 - 0.2) / 1.8))));
      hq.tag(ctx, 300, 790, 'DE DÍA', { size: 36, fill: '#fde047' });
      counter(ctx, `${n} DÍAS`, 'SE VIO DE DÍA DURANTE', { color: '#fde047' });
    }
  },

  betel(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    skyGrad(ctx, W, -80, 1500, [[0, '#0b1430'], [1, '#1e3a8a']]);
    stars(ctx, W, H, 5, { n: 120, ymax: 1400, t });
    if (local < c1) {
      const cx = 560, cy = 760, S = 40, [bx, by] = oriP(cx, cy, S, 'bet');
      orion(ctx, cx, cy, S, { t, lines: 0.55 });
      const p = (t * 0.8) % 1; ctx.strokeStyle = `rgba(251,146,60,${0.8 * (1 - p)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(bx, by, 40 + 50 * p, 0, TAU); ctx.stroke();
      hq.tag(ctx, bx + 10, by - 100, 'ROJA', { size: 34, fill: '#fdba74' });
      nightLand(ctx, W, H, { base: 1600 });
      counter(ctx, 'BETELGEUSE', 'ALGÚN DÍA LE TOCARÁ A', { color: '#fb923c' });
    } else {
      // Búscala: arriba (a la izquierda) de las tres estrellas en fila.
      const cx = 600, cy = 760, S = 34, k = ease(clamp((local - c1) / 0.8));
      orion(ctx, cx, cy, S, { t, lines: 0.5 });
      const [bx, by] = oriP(cx, cy, S, 'bet'), A = oriP(cx, cy, S, 'alk'), B = oriP(cx, cy, S, 'min');
      ctx.save(); ctx.globalAlpha = k;
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; hq.roundRectPath(ctx, A[0] - 40, B[1] - 40, B[0] - A[0] + 80, A[1] - B[1] + 80, 40); ctx.stroke();
      hq.tag(ctx, B[0] + 200, (A[1] + B[1]) / 2 + 10, 'TRES MARÍAS', { size: 34, fill: '#fde047' });
      ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(A[0] - 20, A[1] - 60); ctx.lineTo(bx + 18, by + 40); ctx.stroke();
      ctx.fillStyle = '#fdba74'; ctx.beginPath(); ctx.moveTo(bx + 6, by + 24); ctx.lineTo(bx + 36, by + 50); ctx.lineTo(bx + 4, by + 62); ctx.closePath(); ctx.fill();
      hq.tag(ctx, bx - 30, by - 90, 'ESTA', { size: 36, fill: '#fdba74' });
      ctx.restore();
      nightLand(ctx, W, H, { base: 1600 });
      hq.toon(ctx, 330, 1860, 360, { ...HERO, t, seed: 3, armL: [0.4, 0.6], armR: [2.6, 0.1], eyes: 'happy', mouth: 'smile', look: [0.5, -1], brows: 0 });
      counter(ctx, 'BÚSCALA', 'ESTA NOCHE', { color: '#fde047' });
    }
  },
};
