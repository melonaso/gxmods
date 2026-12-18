// Short 110: ¿y si una ola fuera más alta que un rascacielos? (bahía Lituya, Alaska, 9 jul 1958)
// Cuentas: un terremoto tiró ≈ 30 millones de m³ de roca a la bahía; el agua subió por la ladera de enfrente hasta
// 524 m (la marca más alta de una ola que se haya medido). Torre Latinoamericana ≈ 182 m: 524 ÷ 182 ≈ 2.9 torres.
// Howard Ulrich y su hijo de 7 años estaban anclados en su barco y la ola los subió y los pasó: sobrevivieron.
import * as hq from '../../engine2d/hq.js';
import * as kit from '../../engine2d/kit.js';
import { TAU, INK, clamp, ease, lerp, HERO, mixc, cloud } from '../../engine2d/props.js';
import { counter, water, bigWave } from '../../engine2d/sea.js';
import { skyGrad, ridge, splash } from '../../engine2d/fx.js';
import { boat } from '../../engine2d/boats.js';
import { torreLatino, cross, arrow, pm } from '../../engine2d/sea3.js';

export function draw(ctx, C, { t, scene: s, local }) {
  const cue = (i) => s.cueTimes[Math.min(i, s.cueTimes.length - 1)][0];
  ctx.fillStyle = '#0b1220'; ctx.fillRect(-60, -60, C.W + 120, C.H + 120);
  ctx.save(); const ov = SCENES[s.id](ctx, { ...C, t, local, s, cue }) || {}; ctx.restore();
  hq.finish(ctx, C.W, C.H, { paper: 0.04, vig: 0.3 });
  return ov;
}

// ---------- Piezas ----------
function stormSky(ctx, W, y1, t) {
  skyGrad(ctx, W, -80, y1, [[0, '#475569'], [0.6, '#94a3b8'], [1, '#e2e8f0']]);
  cloud(ctx, pm(200 + t * 20, 1400) - 160, 520, 130, '#cbd5e1'); cloud(ctx, pm(800 + t * 14, 1400) - 160, 640, 100, '#e2e8f0');
}

function pine(ctx, x, base, h, rot = 0) {
  ctx.save(); ctx.translate(x, base); ctx.rotate(rot);
  kit.tree(ctx, 0, 0, h, { pine: true, leaf: '#166534', lw: 4 });
  ctx.restore();
}

/** Ladera: de (x0, y0) abajo a la cima (x1, y1). Devuelve una función que da la altura del suelo en x. */
function slope(ctx, W, H, x0, y0, x1, y1, { snow = true } = {}) {
  const f = (x) => (x <= x0 ? y0 : (x >= x1 ? y1 : lerp(y0, y1, (x - x0) / (x1 - x0)) + 30 * Math.sin((x - x0) * 0.02)));
  ctx.beginPath(); ctx.moveTo(x0 - 40, H + 60); for (let x = x0 - 40; x <= W + 60; x += 20) ctx.lineTo(x, f(x)); ctx.lineTo(W + 60, H + 60); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, y1, y0, [[0, '#78716c'], [1, '#44403c']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  if (snow) { ctx.save(); ctx.clip(); ctx.fillStyle = '#f8fafc'; ctx.fillRect(x1 - 200, y1 - 40, W, 90); ctx.restore(); }
  return f;
}

// ---------- Gancho ----------
function hookView(ctx, o, u) {
  const { W, H, s } = o;
  const c1 = s.cueTimes[1][0], k = ease(clamp((u - c1) / 0.8));
  stormSky(ctx, W, 1760, u);
  ridge(ctx, W, H, 1700, 160, { seed: 5, top: '#64748b', bottom: '#334155', lw: 4 });
  ctx.fillStyle = hq.vgrad(ctx, 0, 1720, H, [[0, '#57534e'], [1, '#292524']]); ctx.fillRect(-60, 1720, W + 120, H);
  // La torre (182 m) junto a la ola de 524 m: misma escala.
  const base = 1760, hh = 430;
  torreLatino(ctx, 820, base, hh);
  if (k > 0) { ctx.globalAlpha = k; hq.tag(ctx, 820, base - hh * 0.45, 'TORRE LATINO', { size: 30 }); ctx.globalAlpha = 1; }
  hq.toon(ctx, 980, 1890, 220, { ...HERO, t: u, seed: 2, armL: [2.6, 0.3], armR: [2.8, 0.2], eyes: 'wide', mouth: 'o', brows: 1, look: [-1, -1] });
  bigWave(ctx, 420 + 40 * Math.sin(u * 0.8), base, 1250, u);
  ctx.fillStyle = 'rgba(15,23,42,0.18)'; ctx.fillRect(-60, base, W + 120, H);
}

const SCENES = {
  hook(ctx, o) { hookView(ctx, o, o.local); },

  arboles(ctx, o) {
    const { W, H, local, t, s } = o;
    stormSky(ctx, W, 1400, t);
    const f = slope(ctx, W, H, 120, 1800, 900, 480);
    const p = ease(clamp((local - 0.2) / Math.max(1, s.dur - 0.8))), lvl = lerp(1850, 520, p);
    // Árboles: los que quedan abajo del agua se caen.
    for (let i = 0; i < 16; i++) { const x = 200 + i * 48, y = f(x); if (y < 560) continue; const gone = y > lvl; pine(ctx, x, y + 6, 90, gone ? 1.2 + 0.2 * Math.sin(i) : 0); }
    // El agua sube por la ladera (con espuma en el borde).
    ctx.save(); ctx.beginPath(); ctx.moveTo(-60, lvl); for (let x = -60; x <= W + 60; x += 20) { const yy = Math.max(lvl + 10 * Math.sin(x * 0.03 + t * 5), Math.min(lvl, f(x))); ctx.lineTo(x, x > 120 && f(x) < lvl ? f(x) : yy); } ctx.lineTo(W + 60, H + 60); ctx.lineTo(-60, H + 60); ctx.closePath();
    ctx.fillStyle = 'rgba(14,116,144,0.85)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#f0f9ff'; ctx.stroke(); ctx.restore();
    // Troncos flotando.
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(120 + i * 110 + 20 * Math.sin(t + i), lvl + 60 + 40 * (i % 3)); ctx.rotate(0.4 * Math.sin(t + i * 2)); ctx.fillStyle = '#78350f'; ctx.fillRect(-60, -10, 120, 20); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-60, -10, 120, 20); ctx.restore(); }
    counter(ctx, 'LA PUNTA', 'ARRANCA ÁRBOLES HASTA', { color: '#7dd3fc' });
  },

  montana(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    stormSky(ctx, W, 1500, t);
    if (local < c1) {
      // Viento tachado.
      ctx.fillStyle = hq.vgrad(ctx, 0, 1300, H, [[0, '#0e7490'], [1, '#083344']]); ctx.fillRect(-60, 1300, W + 120, H);
      water(ctx, W, H, 1300, t, { amp: 1.4 });
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 16;
      for (let i = 0; i < 4; i++) { const y = 560 + i * 120, x0 = pm(t * 500 + i * 200, 900) - 200; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 380, y); ctx.arc(x0 + 380, y - 40, 40, Math.PI / 2, -Math.PI * 0.6, true); ctx.stroke(); }
      ctx.restore();
      cross(ctx, 540, 760, 230, ease(clamp(local / 0.4)));
      counter(ctx, 'NO ES VIENTO', 'ESTA OLA', { color: '#fca5a5' });
    } else {
      const k = clamp((local - c1) / 1.2), e = ease(k);
      ctx.fillStyle = '#083344'; ctx.fillRect(-60, 1350, W + 120, H);
      // Acantilado a la izquierda; el pedazo de montaña se desliza al agua.
      ctx.beginPath(); ctx.moveTo(-60, 500); ctx.lineTo(260, 540); ctx.lineTo(420, 1350); ctx.lineTo(-60, 1350); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 500, 1350, [[0, '#78716c'], [1, '#44403c']]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      ctx.save(); ctx.translate(lerp(180, 520, e), lerp(620, 1330, e * e)); ctx.rotate(0.8 * e);
      ctx.beginPath(); ctx.moveTo(-150, -120); ctx.lineTo(120, -160); ctx.lineTo(180, 60); ctx.lineTo(-40, 160); ctx.lineTo(-170, 40); ctx.closePath(); ctx.fillStyle = '#57534e'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
      ctx.restore();
      water(ctx, W, H, 1350, t, { amp: 1 + 2 * k });
      splash(ctx, 560, 1340, clamp((local - c1 - 0.7) / 1.4), 520, { n: 40 });
      if (k < 1) for (let i = 0; i < 10; i++) { ctx.fillStyle = '#78716c'; ctx.beginPath(); ctx.arc(lerp(200, 480, e) + i * 18, lerp(640, 1300, e) - i * 30, 10, 0, TAU); ctx.fill(); }
      counter(ctx, 'UN DERRUMBE', 'LA CAUSÓ', { color: '#fdba74' });
    }
  },

  barco(ctx, o) {
    const { W, H, local, t, s } = o;
    stormSky(ctx, W, 1500, t);
    ridge(ctx, W, H, 1500, 200, { seed: 8, top: '#64748b', bottom: '#334155', lw: 4 });
    const p = ease(clamp(local / Math.max(1, s.dur - 0.6))), lvl = lerp(1560, 760, p);
    // El agua sube como un bloque: el barco va encima, como en un elevador.
    ctx.fillStyle = hq.vgrad(ctx, 0, lvl, H, [[0, '#0e7490'], [1, '#082f49']]); ctx.fillRect(-60, lvl, W + 120, H);
    water(ctx, W, H, lvl, t, { amp: 1.2 });
    boat(ctx, 520, lvl + 30, 440, { tilt: 0.05 * Math.sin(t * 3), hull: '#16a34a' });
    hq.toon(ctx, 470, lvl - 60, 230, { ...HERO, t, seed: 4, armL: [2.4, 0.4], armR: [2.6, 0.3], eyes: 'wide', mouth: 'o', brows: 1, look: [0, -1] });
    arrow(ctx, 900, lvl + 300, 900, lvl + 40, { color: '#fde047' });
    counter(ctx, 'ELEVADOR', 'SUBIRÍA COMO EN UN', { color: '#fde047' });
  },

  yapaso(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1);
    if (local < c1) {
      // Bahía de Lituya: fiordo con glaciar y montañas nevadas.
      skyGrad(ctx, W, -80, 1300, [[0, '#7dd3fc'], [1, '#f0f9ff']]);
      ridge(ctx, W, H, 1250, 650, { seed: 14, top: '#e2e8f0', bottom: '#64748b', snow: '#ffffff', lw: 5 });
      ctx.beginPath(); ctx.moveTo(380, 1250); ctx.lineTo(480, 760); ctx.lineTo(620, 760); ctx.lineTo(720, 1250); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, 760, 1250, [[0, '#e0f2fe'], [1, '#7dd3fc']]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#0e7490'; ctx.fillRect(-60, 1250, W + 120, H);
      water(ctx, W, H, 1250, t, { amp: 0.6, calm: 0.5 });
      boat(ctx, 300, 1450, 260, { hull: '#16a34a' });
      hq.tag(ctx, 550, 700, 'ALASKA', { size: 40 });
      counter(ctx, '1958', 'Y YA PASÓ, EN', { color: '#fde047' });
    } else {
      // 524 m contra torres de 182 m apiladas (≈ 2.9).
      skyGrad(ctx, W, -80, H, [[0, '#1e293b'], [1, '#475569']]);
      const base = 1840, px = 2.6, p = ease(clamp((local - c1) / 1.4)), m = Math.round(524 * p);
      for (let i = 0; i < 3; i++) torreLatino(ctx, 340, base - i * 182 * px, 182 * px, { a: 0.95 });
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-60, base - 524 * px - 10 - 182 * px * 0.1, 0, 0);
      // Columna de agua que sube junto a las torres.
      const hw = 524 * px * p;
      ctx.fillStyle = hq.vgrad(ctx, 0, base - hw, base, [[0, '#7dd3fc'], [1, '#0c4a6e']]); ctx.fillRect(560, base - hw, 260, hw); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(560, base - hw, 260, hw);
      ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(570 + i * 48, base - hw + 6 * Math.sin(t * 6 + i), 22, 0, TAU); ctx.fill(); }
      ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(200, base - 524 * px); ctx.lineTo(900, base - 524 * px); ctx.stroke(); ctx.setLineDash([]);
      hq.tag(ctx, 340, base - 524 * px - 50, '≈ 3 TORRES', { size: 32, fill: '#fde047' });
      ctx.fillStyle = '#292524'; ctx.fillRect(-60, base, W + 120, H);
      counter(ctx, `${m} M`, 'UNA OLA DE', { color: '#7dd3fc' });
    }
  },

  vivos(ctx, o) {
    const { W, H, local, cue, t } = o;
    const c1 = cue(1), calm = ease(clamp((local - c1) / 0.6));
    skyGrad(ctx, W, -80, 1400, [[0, mixc('#334155', '#fb923c', calm)], [1, mixc('#94a3b8', '#fde68a', calm)]]);
    ridge(ctx, W, H, 1300, 300, { seed: 17, top: '#94a3b8', bottom: '#475569', snow: '#f8fafc', lw: 4 });
    const lvl = lerp(900 + 60 * Math.sin(t * 1.5), 1340, calm);
    ctx.fillStyle = hq.vgrad(ctx, 0, lvl, H, [[0, '#0e7490'], [1, '#082f49']]); ctx.fillRect(-60, lvl, W + 120, H);
    water(ctx, W, H, lvl, t, { amp: lerp(2.5, 0.6, calm) });
    const tilt = lerp(0.25 * Math.sin(t * 2.4), 0.03 * Math.sin(t), calm);
    boat(ctx, 520, lvl + 30, 460, { tilt, hull: '#16a34a' });
    ctx.save(); ctx.translate(520, lvl + 30); ctx.rotate(tilt); ctx.translate(-520, -(lvl + 30));
    const mood = calm > 0.5;
    hq.toon(ctx, 450, lvl - 70, 250, { skin: '#e8b48a', hair: '#57534e', hairStyle: 'short', shirt: '#dc2626', pants: '#1e3a8a', t, seed: 1, armL: mood ? [2.7, 0.2] : [1.4, 0.8], armR: [0.9, 0.9], eyes: mood ? 'happy' : 'wide', mouth: mood ? 'laugh' : 'o', brows: mood ? 0 : 1 });
    hq.toon(ctx, 580, lvl - 70, 170, { skin: '#e8b48a', hair: '#a16207', hairStyle: 'tuft', shirt: '#2563eb', pants: '#1e293b', t, seed: 5, kid: true, armL: [0.9, 0.9], armR: mood ? [2.8, 0.2] : [1.4, 0.8], eyes: mood ? 'happy' : 'wide', mouth: mood ? 'laugh' : 'o' });
    ctx.restore();
    if (!mood) { hq.tag(ctx, 450, lvl - 420, 'PAPÁ', { size: 30 }); hq.tag(ctx, 640, lvl - 330, 'HIJO, 7 AÑOS', { size: 30 }); }
    counter(ctx, mood ? 'SOBREVIVIERON' : 'EN SU BARCO', mood ? 'Y LOS DOS' : 'UN PAPÁ Y SU HIJO', { color: mood ? '#86efac' : '#fde047' });
  },
};
