// Motor 2D para Shorts (vertical 1080×1920) y videos largos 2D ("landscape": true → 1920×1080). Misma interfaz que el motor 3D (window.studio),
// así sirven igual tools/render.mjs, tools/qa.mjs y tools/build.sh.
// Cada episodio 2D exporta setup(C) y draw(ctx, C, { t, scene, local, p }) → capa de texto.
import { drawOverlay } from '../engine/overlay.js';
import { splitCues, readTime, ease, lerp } from '../engine/text.js';
import * as kit from './kit.js';

export async function createStudio2D({ episode, W = 1080, H = 1920 }) {
  const base = `../episodes/${episode}/`;
  const script = await (await fetch(base + 'script.json')).json();
  const ep = await import(base + 'episode.js');

  // Con voz grabada ("voice" en el guion), tools/voice.py deja build/timing.json con lo que dura la
  // voz de cada escena y cuándo empieza cada subtítulo: la escena dura lo que dura su voz.
  // Sin voz, la línea de tiempo sale del tiempo de lectura (igual que en 3D).
  // (Mientras no llegue el audio, se usa el tiempo de lectura para poder revisar el video.)
  const tres = script.voice ? await fetch(base + 'build/timing.json') : null;
  const timing = tres && tres.ok ? await tres.json() : null;
  const gap = timing ? (script.voice.gap ?? 0.22) : (script.gap ?? 0.35);
  let acc = 0;
  const scenes = script.scenes.map((s, i) => {
    // "caps": frases ya cortadas a mano (Shorts de ritmo rápido); si no, se cortan por oraciones.
    const cues = s.caps ?? splitCues(s.text || '', script.cueChars ?? 80);
    let audio, cueTimes, minDur = s.min ?? 0;
    if (timing) {
      audio = timing[i].dur; cueTimes = timing[i].cues; minDur = s.min ?? script.voice.min ?? 0;
    } else {
      // "holds": segundos extra por frase (las que traen mucho texto), en el mismo orden que "caps".
      const reading = cues.map((c, k) => readTime(c.replace(/[*~]/g, ''), script.cps ?? 14, script.cueMin ?? 2.2) + (s.holds?.[k] ?? 0));
      audio = reading.reduce((a, b) => a + b, 0);
      const total = audio || 1;
      let c0 = 0;
      cueTimes = reading.map((r) => { const st = c0; c0 += (r / total) * audio; return [st, c0]; });
    }
    const dur = Math.max(minDur, audio + gap + (s.hold ?? 0));
    const sc = { ...s, index: i, start: acc, audio, dur, cues, cueTimes };
    acc += dur;
    return sc;
  });
  // "loop": segundos finales que vuelven a dibujar el primer cuadro del gancho (con su título): al repetirse el Short,
  // el último cuadro empata con el primero y casi no se nota el reinicio (más repeticiones = más retención).
  const loopL = script.loop ? (typeof script.loop === 'number' ? script.loop : 0.45) : 0;
  // "loopBars": N alarga la última escena para que el Short dure un múltiplo exacto de N compases de la música:
  // así, al repetirse, la canción también da la vuelta en el mismo punto del ritmo (sin salto).
  if (script.loopBars && script.music?.bpm) {
    const unit = script.loopBars * 4 * 60 / script.music.bpm, total = acc + loopL;
    const pad = Math.ceil(total / unit - 1e-6) * unit - total, last = scenes[scenes.length - 1];
    last.dur += pad; acc += pad;
  }
  const duration = acc + (loopL || (script.tail ?? 1.5));

  // Efectos de sonido: "whoosh" en cada corte de escena (script.sfx; si es texto, ese tipo, p. ej. "papel") y golpes que pide
  // cada escena en "fx": [{ type, cue, at }] (cue = índice de la frase; at = segundos extra).
  // Sonidos de ambiente (olas, lluvia, ciudad…): "dur" en segundos, o "fin" = hasta que acaba la escena (con
  // "scenes": n, hasta que acaban n escenas seguidas). "gain" sube o baja ese efecto (1 = normal).
  const sfx = [], cut = typeof script.sfx === 'string' ? script.sfx : 'whoosh';
  for (const s of scenes) {
    if (script.sfx && s.index > 0) sfx.push({ t: s.start, type: cut });
    for (const f of s.fx || []) {
      const t = s.start + (f.cue != null ? s.cueTimes[f.cue][0] : 0) + (f.at ?? 0), ev = { t, type: f.type };
      if (f.dur === 'fin') {
        const last = scenes[Math.min(scenes.length - 1, s.index + (f.scenes ?? 1) - 1)];
        ev.dur = last.start + last.dur - t;
      } else if (f.dur != null) ev.dur = f.dur;
      if (f.gain != null) ev.gain = f.gain;
      sfx.push(ev);
    }
  }
  // "seamLoop": la última escena ya termina en la imagen del gancho; la unión va sin whoosh ni destello.
  if (loopL && !script.seamLoop) sfx.push({ t: acc, type: cut });
  sfx.sort((a, b) => a.t - b.t);

  const out = document.getElementById('out');
  // "scale" en el guion: lienzo más grande (p. ej. 1.3333 → 1440×2560) con las mismas coordenadas lógicas
  // (1080×1920). YouTube procesa con mejor calidad los videos subidos por encima de 1080p.
  const S = script.scale ?? 1;
  out.width = Math.round(W * S); out.height = Math.round(H * S);
  const ctx = out.getContext('2d');
  const C = { W, H, script, scenes, kit, ease, lerp };
  await (ep.setup?.(C));

  const sceneAt = (t) => scenes.find((s) => t < s.start + s.dur) || scenes[scenes.length - 1];
  function subtitleAt(s, local) {
    for (let i = 0; i < s.cues.length; i++) {
      const [a, b0] = s.cueTimes[i];
      const b = i === s.cues.length - 1 ? s.dur : b0;
      if (local >= a && local < b) {
        if (script.captions === 'pop') return { text: s.cues[i], style: 'pop', age: local - a, alpha: Math.max(0, Math.min(1, (b - local) / 0.08)), y: script.captionY };
        return { text: s.cues[i], alpha: Math.max(0, Math.min(1, (local - a) / 0.18, (b - local) / 0.18)) };
      }
    }
    return null;
  }

  // Frase activa de una escena y cuánto lleva en pantalla (para el golpe de cámara en cada frase).
  function cueAge(s, local) {
    for (let i = s.cueTimes.length - 1; i >= 1; i--) if (local >= s.cueTimes[i][0]) return local - s.cueTimes[i][0];
    return Infinity;
  }

  function renderFrame(t0, { bare = false } = {}) {
    // Tramo de bucle: se dibuja el gancho con tiempo negativo, que llega a 0 justo en el último cuadro.
    const inLoop = loopL > 0 && t0 >= duration - loopL;
    const s = inLoop ? scenes[0] : sceneAt(t0);
    const local = inLoop ? t0 - duration : t0 - s.start;
    const t = inLoop ? local : t0;
    const p = Math.min(1, Math.max(0, local / s.dur));
    const cutAge = inLoop ? (script.seamLoop ? Infinity : t0 - (duration - loopL)) : s.index > 0 ? local : Infinity;  // tiempo desde el último corte
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.save();
    // "punch": al empezar cada escena la imagen entra un poco ampliada y se asienta (corte con golpe).
    if (script.punch && s.index > 0) {
      const k = 1 + script.punch * Math.pow(Math.max(0, 1 - local / 0.22), 2);
      ctx.translate(W / 2, H * 0.42); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.42);
    }
    // "whip": la escena nueva entra deslizándose de lado (latigazo de cámara), alternando la dirección.
    if (script.whip && cutAge < 0.24) {
      const u = cutAge / 0.24, dir = (s.index + (inLoop ? 1 : 0)) % 2 ? 1 : -1;
      ctx.translate(dir * script.whip * Math.pow(1 - u, 3), 0);
    }
    // "cuePunch": golpecito de cámara cada vez que entra una frase nueva dentro de la misma escena.
    if (script.cuePunch && !inLoop) {
      const a = cueAge(s, local);
      if (a < 0.2) { const k = 1 + script.cuePunch * Math.pow(1 - a / 0.2, 2); ctx.translate(W / 2, H * 0.45); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.45); }
    }
    // "hookZoom": el primer fotograma ya se está moviendo (acercamiento que se asienta en ~0.6 s).
    if (script.hookZoom && s.index === 0) {
      const k = 1 + script.hookZoom * Math.pow(Math.max(0, 1 - local / 0.6), 2);
      ctx.translate(W / 2, H * 0.42); ctx.scale(k, k); ctx.translate(-W / 2, -H * 0.42);
    }
    const ov = ep.draw(ctx, C, { t, scene: s, local, p }) || {};
    ctx.restore();
    if (script.grade) grade(script.grade);
    // Destello y líneas de velocidad en cada corte (con "whip").
    if (script.whip && cutAge < 0.16) {
      const a = 1 - cutAge / 0.16;
      kit.flash(ctx, W, H, 0.28 * a);
      ctx.save(); ctx.globalAlpha = a; kit.speedLines(ctx, W, 0, H, t0, { n: 22, speed: 5200, color: 'rgba(255,255,255,0.7)', lw: 7, seed: 9 + s.index }); ctx.restore();
    }
    if (bare) return;
    // "hookTitle": la pregunta en grande, arriba, desde el fotograma 1 y durante toda la primera escena
    // (el primer segundo decide si la gente se queda o desliza).
    // Con loop cerrado, la última escena puede pedir el mismo título ({ hookTitle: { k, a } } desde draw) para que la
    // pregunta ya esté en pantalla, idéntica, antes de la unión.
    const htv = s.index === 0 ? { k: 1 + 0.07 * Math.pow(Math.max(0, 1 - Math.max(0, local) / 0.18), 2), a: 1 } : ov.hookTitle;
    if (script.hookTitle && htv && (htv.a ?? 1) > 0) {
      const lines = [].concat(script.hookTitle), k = htv.k ?? 1.07;
      ctx.save(); ctx.globalAlpha = Math.min(1, htv.a ?? 1); ctx.translate(W / 2, 250); ctx.scale(k, k);
      lines.forEach((ln, i) => kit.text(ctx, ln, 0, (i - (lines.length - 1) / 2) * 112, { size: 100, fill: i === lines.length - 1 ? kit.YELLOW : '#ffffff', maxW: W * 0.86 }));
      ctx.restore();
    }
    // "series": marca de serie bajo la pregunta del gancho (p. ej. "SERIE EL AGUA · 4"), para que se reconozca la serie
    // desde el primer segundo. Deja libre la franja y ≈ 375–445 en la escena del gancho.
    if (script.series && s.index === 0) {
      const fs = 38, k = 1 + 0.07 * Math.pow(Math.max(0, 1 - Math.max(0, local) / 0.18), 2);
      ctx.save(); ctx.translate(W / 2, 410); ctx.scale(k, k);
      ctx.font = `900 ${fs}px ${kit.FONT}`;
      const w = ctx.measureText(script.series).width + fs * 1.3, h = fs * 1.6;
      kit.roundRect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = 'rgba(15,23,42,0.92)'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = kit.YELLOW; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(script.series, 0, fs * 0.05);
      ctx.restore();
    }
    drawOverlay(ctx, W, H, {
      subtitle: inLoop ? null : subtitleAt(s, local),
      // "fadeOut": 0 deja el final sin fundido a negro (para Shorts en bucle: el último cuadro empata con el primero).
      fade: Math.max(t0 < (script.fadeIn ?? 0.5) ? 1 - t0 / (script.fadeIn ?? 0.5) : 0, (script.fadeOut ?? 1) > 0 && t0 > duration - (script.fadeOut ?? 1) ? (t0 - (duration - (script.fadeOut ?? 1))) / (script.fadeOut ?? 1) : 0),
      ...ov,
    });
  }

  // "grade": acabado de color de todo el cuadro. { sat, con } (saturación y contraste) y "bloom": resplandor suave de
  // las partes claras (se calcula en una copia chica y desenfocada, así es barato).
  let small;
  function grade(g) {
    const o = g === true ? {} : g, sat = o.sat ?? 1.12, con = o.con ?? 1.05, bloom = o.bloom ?? 0.22;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (bloom > 0) {
      if (!small) { small = document.createElement('canvas'); small.width = Math.round(out.width / 6); small.height = Math.round(out.height / 6); }
      const sc = small.getContext('2d');
      sc.filter = 'blur(6px) brightness(1.15)'; sc.clearRect(0, 0, small.width, small.height); sc.drawImage(out, 0, 0, small.width, small.height); sc.filter = 'none';
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = bloom; ctx.drawImage(small, 0, 0, out.width, out.height);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    if (sat !== 1 || con !== 1) { ctx.filter = `saturate(${sat}) contrast(${con})`; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
    ctx.restore();
  }

  return {
    renderFrame, duration, scenes, sfx, fps: script.fps ?? 30, overlaps: () => [],
    // "prepare(t, escena)" opcional en el episodio: carga lo que necesita ese cuadro antes de dibujarlo (p. ej. el
    // fotograma de un clip de video real, ya extraído a imágenes con ffmpeg).
    frame: async (t, q = 0.92) => {
      if (ep.prepare) { const s = sceneAt(t); await ep.prepare(t, { scene: s, local: t - s.start }); }
      renderFrame(t); return out.toDataURL('image/jpeg', q);
    },
  };
}
