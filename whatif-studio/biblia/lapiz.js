// Biblia a Lápiz — piezas comunes de dibujo a mano (fondo negro, línea blanca, rojo solo para Jesús y para marcar).
// Se importa desde cada episodio: import * as L from '../../biblia/lapiz.js'.
// Todo se dibuja en coordenadas lógicas de 1080 de ancho (vertical) o 1920 (horizontal).

export const BG = '#0b0b0d', INK = '#f3f0e8', RED = '#e3393c', GOLD = '#f5c518';
export const MARK = '"Marker", "DejaVu Sans", sans-serif', HAND = '"Kalam", "DejaVu Sans", sans-serif';
const FDIR = new URL('./fuentes/', import.meta.url);
const PDIR = new URL('./dibujos/personaje/', import.meta.url);
export const IMG = {};

// Carga las dos fuentes y los dibujos del dueño (nombres de biblia/dibujos/personaje/, sin .png).
// extra: { clave: URL } para otras imágenes (stock ya pasado a dibujo).
// relleno: true → usa las siluetas con relleno negro (dibujos/personaje/relleno/, de biblia/rellenar.py) para que no
// se vea a través del personaje lo que haya detrás (mar, ciudad…). Si un dibujo no tiene versión rellena, usa la normal.
export async function cargar(names = [], extra = {}, { relleno = false } = {}) {
  for (const [fam, file, weight] of [['Marker', 'permanent-marker.woff2', '400'], ['Kalam', 'kalam-700.woff2', '700']]) {
    const f = new FontFace(fam, `url(${new URL(file, FDIR).href})`, { weight });
    await f.load(); document.fonts.add(f);
  }
  const load = (src) => new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = src; });
  const all = [...names.map((n) => [n, new URL(n + '.png', PDIR).href, relleno && new URL('relleno/' + n + '.png', PDIR).href]),
    ...Object.entries(extra).map(([k, u]) => [k, String(u)])];
  await Promise.all(all.map(async ([n, src, alt]) => {
    if (alt) { try { IMG[n] = await load(alt); return; } catch { /* sin versión rellena */ } }
    try { IMG[n] = await load(src); } catch { throw new Error('Falta el dibujo ' + n); }
  }));
}

// ---------- color de los contornos ----------
// TINTA.c = color con que ln() y hatch() dibujan cuando no se les da col. persona() la cambia por el color de cada
// personaje y la regresa al terminar; tinta(c) devuelve la anterior para restaurarla.
export const TINTA = { c: '#f3f0e8' };
export function tinta(c) { const prev = TINTA.c; TINTA.c = c || INK; return prev; }
// Silueta del dueño con las líneas blancas teñidas de un color (el relleno oscuro se queda oscuro). Se calcula una vez.
const TEN = new WeakMap();
export function tenida(im, col) {
  if (!im || !col) return im;
  let m = TEN.get(im); if (!m) TEN.set(im, (m = new Map()));
  if (m.has(col)) return m.get(col);
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
  m.set(col, c);
  return c;
}

// ---------- utilidades ----------
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x) => Math.pow(clamp(x), 2);
export const easeIO = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = (x) => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const hz = (a) => { const s = Math.sin(a * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const boil = (t) => Math.floor(t * 8);
export const lerp = (a, b, u) => a + (b - a) * u;

// Trazo tembloroso: parte cada tramo en pedazos de ~28 px y mueve cada punto un poco a los lados (cambia en cada
// «boil»). prog (0–1) dibuja solo la primera parte del trazo. sk (0–1): segunda pasada más fina y algo corrida,
// como cuando se repasa a lápiz (le da el aspecto «trabajado»).
export function ln(ctx, pts, t, seed, { w = 7, col = TINTA.c, prog = 1, close = false, j = 2.4, dash = null, fill = null, sk = 0, alpha = 1 } = {}) {
  if (prog <= 0 || pts.length < 2) return;
  const P = close ? [...pts, pts[0]] : pts, b = boil(t);
  const path = (sd, jj) => {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const [x0, y0] = P[i], [x1, y1] = P[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 28));
      const nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
      for (let k = 0; k < n; k++) {
        const u = k / n, o = (hz(sd * 7.3 + i * 3.1 + k * 0.71 + b * 17.9) - 0.5) * 2 * jj;
        out.push([x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o]);
      }
    }
    const [xl, yl] = P[P.length - 1], ol = (hz(sd * 7.3 + 99 + b * 17.9) - 0.5) * 2 * jj;
    out.push([xl + ol, yl - ol]);
    return out;
  };
  const draw = (out, lw, a, d) => {
    let tot = 0; const cum = [0];
    for (let i = 1; i < out.length; i++) { tot += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); cum.push(tot); }
    const lim = tot * clamp(prog);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (d) ctx.setLineDash(d);
    ctx.beginPath(); ctx.moveTo(out[0][0], out[0][1]);
    for (let i = 1; i < out.length; i++) {
      if (cum[i] <= lim) { ctx.lineTo(out[i][0], out[i][1]); continue; }
      const f = (lim - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      ctx.lineTo(out[i - 1][0] + (out[i][0] - out[i - 1][0]) * f, out[i - 1][1] + (out[i][1] - out[i - 1][1]) * f); break;
    }
    ctx.stroke(); ctx.restore();
  };
  const main = path(seed, j);
  if (fill && prog >= 1) { ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = fill; ctx.beginPath(); main.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill(); ctx.restore(); }
  draw(main, w, alpha, dash);
  if (sk > 0) draw(path(seed + 501, j * 1.8 + w * 0.25), Math.max(1.2, w * 0.42), alpha * sk, dash);
}
export const ring = (cx, cy, rx, ry = rx, a0 = 0, a1 = Math.PI * 2, n = 26) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
// Gira y mueve una lista de puntos.
export const xf = (pts, x, y, rot = 0, s = 1) => pts.map(([px, py]) => [x + (px * Math.cos(rot) - py * Math.sin(rot)) * s, y + (px * Math.sin(rot) + py * Math.cos(rot)) * s]);

// Grupo de trazos que se dibujan uno tras otro con un solo prog (0–1).
export function strokes(ctx, list, t, seed, prog = 1, base = {}) {
  const N = list.length;
  list.forEach((s, k) => {
    const [pts, o = {}] = Array.isArray(s[0]) && Array.isArray(s[0][0]) ? s : [s];
    ln(ctx, pts, t, seed + k * 13, { ...base, ...o, prog: clamp(prog * N - k) });
  });
}

// Rellena un polígono (por defecto con el negro del fondo: tapa lo que queda detrás).
export function fillPoly(ctx, pts, col = BG, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.restore();
}

// Sombreado a lápiz: rayas paralelas recortadas al polígono, con largo y posición que tiemblan un poco.
// gap = separación, ang = inclinación (radianes), cross = segunda capa cruzada.
export function hatch(ctx, poly, t, seed, { gap = 13, ang = -0.85, w = 2.2, col = TINTA.c, a = 0.5, cross = false } = {}) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cxp = (x0 + x1) / 2, cyp = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, b = boil(t);
  ctx.save(); ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.globalAlpha *= a;
  for (const an of cross ? [ang, ang + 1.25] : [ang]) {
    const ca = Math.cos(an), sa = Math.sin(an);
    ctx.beginPath();
    for (let d = -R, i = 0; d <= R; d += gap, i++) {
      const o = (hz(seed + i * 1.7 + b * 3.1) - 0.5) * gap * 0.35, cut = hz(seed + i * 2.3) * R * 0.25;
      const px = cxp - sa * (d + o), py = cyp + ca * (d + o);
      ctx.moveTo(px - ca * (R - cut), py - sa * (R - cut)); ctx.lineTo(px + ca * (R - cut * 0.4), py + sa * (R - cut * 0.4));
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Revela lo que dibuja fn de izquierda a derecha (como si el lápiz pasara), con un borde suave.
export function revelar(ctx, x0, y0, w, h, prog, fn) {
  if (prog <= 0) return;
  if (prog >= 1) { fn(); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w * easeOut(prog), h); ctx.clip(); fn(); ctx.restore();
}

// Dibujo del dueño: alto h, con el pie (abajo al centro) en (cx, footY). pop = segundos desde que aparece.
// tapa = [cx, cy, rx, ry] en píxeles de la imagen: elipse de fondo detrás de la cabeza para que lo que queda atrás
// (hojas, líneas) no se asome por los huecos del pelo.
export function pic(ctx, name, cx, footY, h, t, seed, { pop = 9, rot = 0, alpha = 1, img, flip = false, tapa, tinte } = {}) {
  const im = tenida(img || IMG[name], tinte); if (!im) return;
  const w = h * im.width / im.height, b = boil(t), k = pop < 9 ? back(pop / 0.3) : 1;
  if (k <= 0.001) return;
  ctx.save(); ctx.globalAlpha = alpha * clamp(pop / 0.08);
  ctx.translate(cx + (hz(seed + b * 3.3) - 0.5) * 4, footY + (hz(seed + b * 5.1) - 0.5) * 3);
  ctx.rotate(rot + (hz(seed + b * 7.7) - 0.5) * 0.012 + 0.03 * Math.sin(t * 1.5 + seed));
  ctx.scale(k * (flip ? -1 : 1), k * (1 + 0.022 * Math.sin(t * 2.8 + seed * 1.7)));
  if (tapa) { const sc = h / im.height; ctx.fillStyle = BG; ctx.beginPath(); ctx.ellipse(-w / 2 + tapa[0] * sc, -h + tapa[1] * sc, tapa[2] * sc, tapa[3] * sc, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}

// Texto «a mano». *asteriscos* = énfasis (sigue blanco); ~tildes~ = rojo (Jesús). prog revela de izquierda a derecha.
export function txt(ctx, str, x, y, size, t, seed, { col = INK, prog = 1, maxW = 960, align = 'center', weight = 900, outline = 0 } = {}) {
  if (prog <= 0) return;
  const segs = str.split(/(~[^~]*~)/).filter(Boolean)
    .map((p) => (p[0] === '~' ? { s: p.slice(1, -1), red: true } : { s: p.replace(/\*/g, ''), red: false })).filter((g) => g.s);
  ctx.save(); ctx.font = weight >= 900 ? `400 ${size}px ${MARK}` : `700 ${size * 1.12}px ${HAND}`;
  const W0 = segs.reduce((a, g) => a + ctx.measureText(g.s).width, 0);
  const k = W0 > maxW ? maxW / W0 : 1, b = boil(t);
  const stamp = 1 + 0.22 * Math.pow(1 - clamp(prog / 0.6), 2);
  ctx.translate(x, y); ctx.rotate((hz(seed + b * 2.7) - 0.5) * 0.02); ctx.scale(k * stamp, k * stamp);
  const x0 = align === 'center' ? -W0 / 2 : align === 'right' ? -W0 : 0;
  ctx.beginPath(); ctx.rect(x0 - 20, -size, (W0 + 40) * clamp(prog), size * 2); ctx.clip();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  if (outline) {
    ctx.strokeStyle = BG; ctx.lineWidth = size * outline; ctx.lineJoin = 'round';
    let ox = x0; for (const g of segs) { ctx.strokeText(g.s, ox, size * 0.04); ox += ctx.measureText(g.s).width; }
  }
  let cx = x0;
  for (const g of segs) { ctx.fillStyle = g.red ? RED : col; ctx.fillText(g.s, cx, size * 0.04); cx += ctx.measureText(g.s).width; }
  ctx.restore();
}

// Subtítulo propio (blanco) en (x, y), líneas de ≤ maxW px.
export function caption(ctx, s, local, t, { x = 540, y = 1450, size = 68, maxW = 940 } = {}) {
  if (local < 0) return;
  let i = -1;
  for (let k = 0; k < s.cues.length; k++) if (local >= s.cueTimes[k][0]) i = k;
  if (i < 0) return;
  const age = local - s.cueTimes[i][0], text = s.cues[i];
  ctx.save(); ctx.font = `700 ${size * 1.12}px ${HAND}`;
  // líneas parejas: se reparte el ancho total entre las líneas necesarias (sin dejar una palabra sola abajo)
  const total = ctx.measureText(text.replace(/[*~]/g, '')).width, lim = Math.min(maxW, total / Math.ceil(total / maxW) * 1.1);
  const words = text.split(' '), lines = []; let cur = '';
  for (const wd of words) {
    const tryL = cur ? cur + ' ' + wd : wd;
    if (ctx.measureText(tryL.replace(/[*~]/g, '')).width > lim && cur) { lines.push(cur); cur = wd; } else cur = tryL;
  }
  lines.push(cur);
  for (let k = 0; k < lines.length - 1; k++) if ((lines[k].match(/~/g) || []).length % 2) { lines[k] += '~'; lines[k + 1] = '~' + lines[k + 1]; }
  ctx.restore();
  const k = 1 + 0.08 * Math.pow(clamp(1 - age / 0.14), 2);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  lines.forEach((l, n) => txt(ctx, l, 0, (n - (lines.length - 1) / 2) * size * 1.24, size, t, 500 + n, { weight: 700, outline: 0.28, maxW: maxW + 60 }));
  ctx.restore();
}

// ---------- piezas ----------

// Renglón de «palabras»: rayitas de largo variable con espacios, como texto visto de lejos. Una sola ruta por renglón.
function renglon(ctx, x0, x1, y, seed, t, { w = 3, frac = 1, col = INK, a = 0.92 } = {}) {
  const b = boil(t), dy = (hz(seed + b * 1.3) - 0.5) * 1.2, span = x1 - x0;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.globalAlpha *= a; ctx.beginPath();
  let x = x0, k = 0;
  const end = x0 + span * clamp(frac);
  while (x < end - 6) {
    const L = Math.min(end - x, span * (0.06 + hz(seed * 3.1 + k * 1.37) * 0.13)), wv = (hz(seed + k * 4.1) - 0.5) * 2.4;
    ctx.moveTo(x, y + dy); ctx.quadraticCurveTo(x + L / 2, y + dy + wv, x + L, y + dy - wv * 0.3);
    x += L + span * 0.035; k++;
  }
  ctx.stroke(); ctx.restore();
}

// Hoja de Biblia a detalle: encabezado (libro, capítulo, número de página), capitular grande, dos columnas de texto
// con números de versículo, línea central y notas al pie con las referencias (la nota «a» va en rojo).
// Devuelve { mark: [x, y] } (dónde va la letrita del renglón mark) y { nota: [x, y] } (la nota roja al pie).
export function hoja(ctx, x, y, w, h, t, seed, prog = 1, { libro = '', cap = 1, pag = 68, mark = 5, rows = 16, notas = ['Jn 19:36'], curl = true } = {}) {
  const out = { mark: null, nota: null };
  if (prog <= 0) return out;
  const fold = curl ? w * 0.09 : 0;
  const edge = [[x, y], [x + w, y], [x + w, y + h - fold], [x + w - fold, y + h], [x, y + h]];
  const pO = clamp(prog / 0.25);
  if (pO >= 1) fillPoly(ctx, edge);
  ln(ctx, edge, t, seed, { w: Math.max(4, w * 0.008), close: true, prog: pO, sk: 0.55 });
  // páginas de abajo (grosor del libro) asomando a la derecha y abajo
  if (pO >= 1) {
    for (let i = 1; i <= 2; i++) ln(ctx, [[x + w + i * 6, y + i * 7], [x + w + i * 6, y + h - fold + i * 4]], t, seed + 3 + i, { w: 2.2, alpha: 0.55 });
    ln(ctx, [[x + 8, y + h + 7], [x + w - fold, y + h + 7]], t, seed + 6, { w: 2.2, alpha: 0.55 });
  }
  if (curl && pO >= 1) {   // esquina doblada
    const fp = [[x + w, y + h - fold], [x + w - fold * 0.85, y + h - fold * 0.85], [x + w - fold, y + h]];
    fillPoly(ctx, fp, BG); ln(ctx, fp, t, seed + 7, { w: 3.5 }); hatch(ctx, fp, t, seed + 8, { gap: 7, a: 0.45, w: 1.6 });
  }
  const m = w * 0.07, hdr = w * 0.11, notesH = notas.length ? h * 0.13 : 0, gut = w * 0.06;
  const pH = clamp((prog - 0.18) / 0.2);
  if (pH > 0) {
    ctx.save(); ctx.globalAlpha *= pH; ctx.fillStyle = INK; ctx.textBaseline = 'middle';
    ctx.font = `700 ${w * 0.045}px ${HAND}`; ctx.textAlign = 'left'; ctx.fillText(`${libro} ${cap}`.trim(), x + m, y + hdr * 0.5);
    ctx.textAlign = 'right'; ctx.fillText(String(pag), x + w - m, y + hdr * 0.5); ctx.restore();
    ln(ctx, [[x + m, y + hdr * 0.85], [x + w - m, y + hdr * 0.85]], t, seed + 9, { w: 2.4, prog: pH });
  }
  const top = y + hdr * 1.25, bot = y + h - notesH - h * 0.03, rh = (bot - top) / rows, colW = (w - 2 * m - gut) / 2;
  if (pH >= 1) ln(ctx, [[x + w / 2, top - rh * 0.3], [x + w / 2, bot]], t, seed + 10, { w: 2, alpha: 0.7 });
  const total = rows * 2, pR = clamp((prog - 0.3) / 0.62) * total;
  for (let c = 0; c < 2; c++) for (let r = 0; r < rows; r++) {
    const idx = c * rows + r, f = clamp(pR - idx); if (f <= 0) continue;
    let x0 = x + m + c * (colW + gut); const x1 = x0 + colW, yy = top + (r + 0.6) * rh;
    if (c === 0 && r < 2) x0 += rh * 1.9;                                   // espacio para la capitular
    const parEnd = (r + c * 3) % 6 === 5, verse = (r + c * 2) % 4 === 1 && !(c === 0 && r < 2);
    if (verse) {   // número de versículo chiquito
      ctx.save(); ctx.fillStyle = INK; ctx.globalAlpha *= 0.95; ctx.font = `700 ${rh * 0.55}px ${HAND}`; ctx.textBaseline = 'middle';
      ctx.fillText(String(2 + Math.floor(idx / 4)), x0, yy - rh * 0.15); ctx.restore(); x0 += rh * 0.55;
    }
    const isMark = c === 0 && r === mark;
    renglon(ctx, x0, isMark ? lerp(x0, x1, 0.55) : x1, yy, seed * 31 + idx, t, { w: Math.max(2, rh * 0.16), frac: (parEnd ? 0.6 : 1) * f });
    if (isMark) {
      out.mark = [lerp(x0, x1, 0.55) + rh * 0.35, yy - rh * 0.25];
      if (f >= 1) renglon(ctx, lerp(x0, x1, 0.55) + rh * 0.8, x1, yy, seed * 31 + idx + 0.5, t, { w: Math.max(2, rh * 0.16) });
    }
  }
  if (pR > 1.5) {   // capitular
    ctx.save(); ctx.fillStyle = INK; ctx.font = `400 ${rh * 2.1}px ${MARK}`; ctx.textBaseline = 'top'; ctx.globalAlpha *= clamp(pR - 1.5);
    ctx.fillText(String(cap), x + m - rh * 0.05, top + rh * 0.05); ctx.restore();
  }
  if (notesH && prog > 0.9) {   // notas al pie
    const pn = clamp((prog - 0.9) / 0.1), ny = y + h - notesH;
    ln(ctx, [[x + m, ny], [x + m + w * 0.3, ny]], t, seed + 11, { w: 2.2, prog: pn });
    const nh = Math.min(rh * 0.95, (notesH - 10) / Math.max(2, Math.ceil(notas.length / 2) + 1));
    notas.forEach((n, i) => {
      const nx = x + m + (i % 2) * (colW + gut), yy = ny + nh * (0.9 + Math.floor(i / 2));
      ctx.save(); ctx.globalAlpha *= pn; ctx.font = `700 ${nh * 0.72}px ${HAND}`; ctx.textBaseline = 'middle';
      ctx.fillStyle = i === 0 ? RED : INK; ctx.fillText(String.fromCharCode(97 + i), nx, yy);
      ctx.fillStyle = INK; ctx.fillText(n, nx + nh * 0.6, yy);
      const tw = ctx.measureText(n).width; ctx.restore();
      renglon(ctx, nx + nh * 0.6 + tw + nh * 0.4, nx + colW, yy, seed * 7 + i, t, { w: Math.max(1.6, nh * 0.12), frac: pn * 0.8, a: 0.7 });
      if (i === 0) out.nota = [nx, yy];
    });
  }
  return out;
}

// Biblia abierta vista de frente: tapa, dos páginas con el borde de arriba curvo hacia el lomo, canto de hojas,
// renglones y un listón rojo. (cx, cy) = centro del lomo; w = ancho total.
export function biblia(ctx, cx, cy, w, t, seed, prog = 1, { liston = true, rows = 7 } = {}) {
  if (prog <= 0) return;
  const hw = w / 2, h = w * 0.36, lift = h * 0.12;
  const pg = (s) => {   // contorno de una página (s = -1 izquierda, 1 derecha)
    const pts = [[cx, cy - h / 2 + lift]];
    for (let i = 1; i <= 10; i++) { const u = i / 10; pts.push([cx + s * hw * u, cy - h / 2 + lift * (1 - u) ** 2 - Math.sin(u * Math.PI) * lift * 0.9]); }
    pts.push([cx + s * hw, cy + h / 2]);
    for (let i = 9; i >= 0; i--) { const u = i / 10; pts.push([cx + s * hw * u, cy + h / 2 + lift * 0.7 * (1 - u) ** 2 - Math.sin(u * Math.PI) * lift * 0.3]); }
    return pts;
  };
  const cover = [[cx - hw - 14, cy - h / 2 + 4], [cx - hw - 14, cy + h / 2 + 22], [cx, cy + h / 2 + lift * 0.7 + 26], [cx + hw + 14, cy + h / 2 + 22], [cx + hw + 14, cy - h / 2 + 4]];
  const pc = clamp(prog / 0.3);
  fillPoly(ctx, cover, BG, pc);
  ln(ctx, cover, t, seed, { w: 6, prog: pc, sk: 0.5 });
  if (pc >= 1) hatch(ctx, [...cover, [cx + hw, cy + h / 2], [cx, cy + h / 2 + lift * 0.7], [cx - hw, cy + h / 2]], t, seed + 1, { gap: 9, a: 0.4, w: 1.8 });
  for (const s of [-1, 1]) {
    const p = pg(s), pp = clamp((prog - 0.15) / 0.35);
    if (pp >= 1) fillPoly(ctx, p);
    ln(ctx, p, t, seed + 2 + s, { w: 5, close: true, prog: pp, sk: 0.5 });
    if (pp >= 1) for (let i = 1; i <= 3; i++)   // canto: hojas de abajo
      ln(ctx, [[cx + s * hw * 0.15, cy + h / 2 + i * 6], [cx + s * (hw + 2), cy + h / 2 + i * 5 - 2]], t, seed + 10 + i * s, { w: 1.8, alpha: 0.6 });
    const pr = clamp((prog - 0.45) / 0.5) * rows;
    for (let r = 0; r < rows; r++) {
      const f = clamp(pr - r); if (f <= 0) continue;
      const yy = cy - h / 2 + lift * 1.4 + (r + 0.8) * (h * 0.78 / rows), a = s < 0 ? cx - hw * 0.88 : cx + hw * 0.12, b = s < 0 ? cx - hw * 0.12 : cx + hw * 0.88;
      renglon(ctx, a, b, yy, seed * 13 + r + s * 50, t, { w: Math.max(1.6, w * 0.006), frac: f * (r % 4 === 3 ? 0.6 : 1) });
    }
  }
  ln(ctx, [[cx, cy - h / 2 + lift], [cx, cy + h / 2 + lift * 0.7]], t, seed + 20, { w: 4, prog: clamp((prog - 0.4) / 0.2) });
  if (liston && prog > 0.8) {   // listón rojo colgando del lomo, se mece
    const sw = Math.sin(t * 2.1 + seed) * 10, L = h * 0.75;
    const pts = Array.from({ length: 8 }, (_, i) => { const u = i / 7; return [cx + 6 + sw * u * u + Math.sin(u * 5 + t * 3) * 3, cy + h / 2 + lift * 0.7 + 10 + L * u]; });
    ln(ctx, pts, t, seed + 21, { w: 9, col: RED, prog: clamp((prog - 0.8) / 0.2) });
    const e = pts[7]; ln(ctx, [[e[0] - 8, e[1] + 14], e, [e[0] + 8, e[1] + 14]], t, seed + 22, { w: 6, col: RED });
  }
}

// Cordero a detalle, mirando a la derecha: lana de festones con rulitos adentro, cabeza con hocico, oreja caída, ojo
// con brillo, patas con pezuñas, colita, pasto y sombra rayada. (x, y) = centro del cuerpo; las patas llegan a y + 165·s.
export function cordero(ctx, x, y, s, t, seed, prog = 1, { mirar = 0 } = {}) {
  if (prog <= 0) return;
  const breath = 1 + 0.018 * Math.sin(t * 2.6 + seed);
  revelar(ctx, x - 230 * s, y - 160 * s, 500 * s, 360 * s, prog, () => {
    const G = y + 165 * s;
    // sombra y pasto
    hatch(ctx, ring(x + 10 * s, G + 2 * s, 170 * s, 16 * s, 0, Math.PI * 2, 20), t, seed + 1, { gap: 7 * s + 2, a: 0.5, w: 1.8, ang: -0.5 });
    ln(ctx, [[x - 220 * s, G], [x + 250 * s, G + 3 * s]], t, seed + 2, { w: 3, alpha: 0.8 });
    for (let i = 0; i < 9; i++) {
      const gx = x + (-200 + i * 52 + hz(seed + i) * 20) * s, gh = (12 + hz(seed + i * 3) * 14) * s;
      ln(ctx, [[gx - 6 * s, G - gh * 0.6], [gx, G], [gx + 3 * s, G - gh], [gx + 5 * s, G], [gx + 12 * s, G - gh * 0.7]], t, seed + 30 + i, { w: 2.4, j: 1 });
    }
    // patas de atrás (un poco más tenues), luego las de adelante
    const leg = (lx, a) => {
      const top = y + 50 * s, bot = G - 14 * s, lw = 9 * s;
      ln(ctx, [[lx - lw, top], [lx - lw * 0.8, (top + bot) / 2], [lx - lw * 0.7, bot]], t, seed + lx, { w: 4, alpha: a });
      ln(ctx, [[lx + lw, top], [lx + lw * 0.8, (top + bot) / 2 + 6 * s], [lx + lw * 0.7, bot]], t, seed + lx + 1, { w: 4, alpha: a });
      ln(ctx, [[lx - lw * 0.75, (top + bot) / 2 + 8 * s], [lx + lw * 0.75, (top + bot) / 2 + 10 * s]], t, seed + lx + 2, { w: 2.4, alpha: a * 0.7 });   // rodilla
      fillPoly(ctx, [[lx - lw * 0.8, bot], [lx + lw * 0.8, bot], [lx + lw * 1.05, G], [lx - lw * 1.05, G]], INK, a);   // pezuña
      ln(ctx, [[lx, bot + 2], [lx, G]], t, seed + lx + 3, { w: 2, col: BG, j: 0.5 });
    };
    leg(x - 50 * s, 0.6); leg(x + 100 * s, 0.6);
    // colita
    const tail = [];
    for (let i = 0; i < 4; i++) tail.push(...ring(x - 140 * s + Math.cos(i * 1.6) * 10 * s, y - 20 * s + Math.sin(i * 1.6) * 12 * s, 13 * s, 12 * s, i * 1.6, i * 1.6 + Math.PI * 1.3, 6));
    fillPoly(ctx, tail); ln(ctx, tail, t, seed + 40, { w: 4 });
    // cuerpo: festones de lana alrededor de una elipse
    const N = 18, body = [];
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
      const rx = 132 * s, ry = 80 * s * breath, bulge = (13 + hz(seed + i) * 7) * s;
      const p0 = [x + Math.cos(a0) * rx, y + Math.sin(a0) * ry], p1 = [x + Math.cos(a1) * rx, y + Math.sin(a1) * ry];
      const mx = x + Math.cos(am) * (rx + bulge), my = y + Math.sin(am) * (ry + bulge);
      for (let k = 0; k < 5; k++) { const u = k / 5; body.push([(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * mx + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * my + u * u * p1[1]]); }
    }
    fillPoly(ctx, body);
    hatch(ctx, ring(x - 10 * s, y + 40 * s, 120 * s, 45 * s, 0, Math.PI, 14).concat([[x - 130 * s, y + 40 * s]]), t, seed + 41, { gap: 8, a: 0.35, w: 1.6 });   // panza en sombra
    ln(ctx, body, t, seed + 42, { w: 5.5, close: true, sk: 0.5 });
    // rulitos de lana adentro
    for (let i = 0; i < 16; i++) {
      const a = hz(seed + i * 5.3) * Math.PI * 2, rr = Math.sqrt(hz(seed + i * 7.1)) * 0.78;
      const cx0 = x + Math.cos(a) * 118 * s * rr, cy0 = y + Math.sin(a) * 66 * s * rr - 6 * s, r0 = (8 + hz(seed + i) * 6) * s;
      const sp = Array.from({ length: 9 }, (_, k) => { const an = 0.6 + k * 0.62, q = r0 * (0.45 + k * 0.07); return [cx0 + Math.cos(an) * q, cy0 + Math.sin(an) * q]; });
      ln(ctx, sp, t, seed + 50 + i, { w: 2.6, j: 0.8, alpha: 0.85 });
    }
    // patas de adelante
    leg(x - 80 * s, 1); leg(x + 70 * s, 1);
    // cabeza (mirar: −1 a 1 gira un poco la cabeza)
    const hx = x + 158 * s, hy = y - 58 * s + Math.sin(t * 1.3 + seed) * 3 * s, hr = 0.45 + mirar * 0.15;
    const head = xf([[-38, -30], [-10, -42], [22, -32], [48, -8], [62, 14], [58, 30], [40, 38], [10, 34], [-22, 22], [-40, 0]], hx, hy, hr - 0.45, s);
    fillPoly(ctx, head); ln(ctx, head, t, seed + 60, { w: 5, close: true, sk: 0.5 });
    // copete de lana sobre la cabeza
    const tuft = [];
    for (let i = 0; i < 3; i++) tuft.push(...ring(hx + (-30 + i * 18) * s, hy - 38 * s + (i === 1 ? -6 : 0) * s, 12 * s, 11 * s, Math.PI * 0.9, Math.PI * 2.1, 6));
    ln(ctx, tuft, t, seed + 61, { w: 4 });
    // oreja caída hacia atrás
    const ear = xf([[0, 0], [-22, -6], [-50, 6], [-56, 18], [-38, 20], [-12, 12]], hx - 28 * s, hy - 14 * s, 0.25 + Math.sin(t * 2 + seed) * 0.06, s);
    fillPoly(ctx, ear); ln(ctx, ear, t, seed + 62, { w: 4, close: true });
    ln(ctx, xf([[-8, 6], [-40, 12]], hx - 28 * s, hy - 14 * s, 0.25, s), t, seed + 63, { w: 2, alpha: 0.7 });
    // ojo con brillo y párpado (parpadea)
    const blink = ((t + seed * 0.37) % 3.1) < 0.12;
    const ex = hx + 18 * s, ey = hy - 10 * s;
    if (blink) ln(ctx, [[ex - 8 * s, ey], [ex + 8 * s, ey + 1]], t, seed + 64, { w: 3.5 });
    else {
      ctx.save(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, ey, 7 * s, 8.5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = BG; ctx.beginPath(); ctx.arc(ex + 2.2 * s, ey - 2.6 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ln(ctx, ring(ex, ey - 2 * s, 12 * s, 11 * s, Math.PI * 1.1, Math.PI * 1.9, 6), t, seed + 65, { w: 2.4 });
    }
    // hocico: nariz en Y y boca
    const nx = hx + 54 * s, ny = hy + 14 * s;
    ln(ctx, [[nx - 8 * s, ny - 4 * s], [nx - 2 * s, ny + 2 * s], [nx + 2 * s, ny - 5 * s]], t, seed + 66, { w: 3 });
    ln(ctx, [[nx - 2 * s, ny + 2 * s], [nx - 4 * s, ny + 12 * s], [nx - 14 * s, ny + 16 * s]], t, seed + 67, { w: 2.6 });
    ctx.save(); ctx.fillStyle = INK; ctx.globalAlpha *= 0.25; ctx.beginPath(); ctx.ellipse(hx + 6 * s, hy + 14 * s, 9 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });
}

// Lupa a detalle: aro doble, vidrio oscuro con el contenido ampliado (fn dibuja en coordenadas sin ampliar),
// brillo en el vidrio, virola (anillo de metal) y mango de madera con vetas.
export function lupa(ctx, x, y, r, z, t, seed, fn, { ang = Math.PI / 4 } = {}) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = BG; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); fn(); ctx.restore();
  // brillo
  ctx.save(); ctx.globalAlpha = 0.5;
  ln(ctx, ring(x, y, r * 0.78, r * 0.78, Math.PI * 1.08, Math.PI * 1.42, 8), t, seed + 1, { w: 7, j: 1 });
  ln(ctx, ring(x, y, r * 0.78, r * 0.78, Math.PI * 1.5, Math.PI * 1.56, 3), t, seed + 2, { w: 7, j: 1 });
  ctx.restore();
  // mango
  const c = Math.cos(ang), s = Math.sin(ang), P = (d, o) => [x + c * d - s * o, y + s * d + c * o];
  const f0 = r + 10, f1 = r + 42, h1 = r * 2.25, hw = r * 0.15;
  const handle = [P(f1, -hw), P(h1, -hw * 1.1), P(h1 + hw, 0), P(h1, hw * 1.1), P(f1, hw)];
  fillPoly(ctx, handle); ln(ctx, handle, t, seed + 3, { w: 6, close: true, sk: 0.5 });
  for (let i = -1; i <= 1; i++) ln(ctx, [P(f1 + 16, i * hw * 0.45), P(lerp(f1, h1, 0.55), i * hw * 0.5 + 2), P(h1 - 12, i * hw * 0.4)], t, seed + 4 + i, { w: 2, alpha: 0.65 });
  ln(ctx, ring(...P(lerp(f1, h1, 0.7), hw * 0.2), hw * 0.35, hw * 0.22, 0, Math.PI * 2, 8), t, seed + 8, { w: 2, alpha: 0.6 });   // nudo
  const ferr = [P(f0, -hw * 0.85), P(f1, -hw * 1.05), P(f1, hw * 1.05), P(f0, hw * 0.85)];
  fillPoly(ctx, ferr); ln(ctx, ferr, t, seed + 9, { w: 5, close: true });
  hatch(ctx, ferr, t, seed + 10, { gap: 6, a: 0.6, w: 1.6, ang: ang + 1.57 });
  // aro doble
  fillPoly(ctx, ring(x, y, r + 12, r + 12, 0, Math.PI * 2, 36).concat(ring(x, y, r, r, Math.PI * 2, 0, 36)), BG);
  ln(ctx, ring(x, y, r + 12, r + 12, 0, Math.PI * 2, 36), t, seed + 11, { w: 6, sk: 0.5 });
  ln(ctx, ring(x, y, r, r, 0, Math.PI * 2, 36), t, seed + 12, { w: 4 });
  hatch(ctx, ring(x, y, r + 12, r + 12, Math.PI * 0.1, Math.PI * 0.9, 12).concat(ring(x, y, r, r, Math.PI * 0.9, Math.PI * 0.1, 12)), t, seed + 13, { gap: 5, a: 0.55, w: 1.5 });
}

// Cruz de madera: vigas con contorno, vetas, un nudo, clavos y un montículo rayado en la base. (x, y) = pie al centro.
export function cruz(ctx, x, y, h, t, seed, prog = 1, { col = RED, monte = true } = {}) {
  if (prog <= 0) return;
  const bw = h * 0.11, arm = h * 0.3, ay = y - h * 0.72;
  const shape = [[x - bw / 2, y], [x - bw / 2, ay + bw / 2], [x - arm, ay + bw / 2], [x - arm, ay - bw / 2], [x - bw / 2, ay - bw / 2], [x - bw / 2, y - h],
    [x + bw / 2, y - h], [x + bw / 2, ay - bw / 2], [x + arm, ay - bw / 2], [x + arm, ay + bw / 2], [x + bw / 2, ay + bw / 2], [x + bw / 2, y]];
  const p0 = clamp(prog / 0.6);
  if (monte) {
    const hill = ring(x, y + 4, h * 0.42, h * 0.1, Math.PI, Math.PI * 2, 16);
    ln(ctx, hill, t, seed, { w: 4, col: INK, prog: p0 });
    if (p0 >= 1) hatch(ctx, hill, t, seed + 1, { gap: 8, a: 0.4, w: 1.6 });
  }
  if (p0 >= 1) fillPoly(ctx, shape);
  ln(ctx, shape, t, seed + 2, { w: Math.max(4, h * 0.022), col, close: true, prog: p0, sk: 0.55 });
  const pv = clamp((prog - 0.6) / 0.4);
  if (pv <= 0) return;
  ctx.save(); ctx.globalAlpha *= pv;
  for (let i = -1; i <= 1; i += 2) ln(ctx, [[x + i * bw * 0.2, y - h * 0.04], [x + i * bw * 0.16, ay + bw], [x + i * bw * 0.22, y - h * 0.96]], t, seed + 3 + i, { w: 2, col, alpha: 0.75 });
  for (let i = -1; i <= 1; i += 2) ln(ctx, [[x - arm * 0.95, ay + i * bw * 0.18], [x + arm * 0.95, ay + i * bw * 0.16]], t, seed + 6 + i, { w: 2, col, alpha: 0.75 });
  ln(ctx, ring(x, y - h * 0.3, bw * 0.18, bw * 0.3, 0, Math.PI * 2, 10), t, seed + 9, { w: 2, col, alpha: 0.8 });
  for (const [cx0, cy0] of [[x - arm * 0.82, ay], [x + arm * 0.82, ay], [x, y - h * 0.18]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx0, cy0, Math.max(3, h * 0.012), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Carita de personaje bíblico (variedad por seed): barba rayada, turbante o manto en la cabeza, corona de rey,
// cejas, ojos, nariz y cuello de túnica. tipo: { barba, manto, corona, calvo } para forzar rasgos.
export function cara(ctx, x, y, r, t, seed, a = 1, tipo = {}) {
  if (a <= 0) return;
  const R = (k) => hz(seed * 1.91 + k * 7.13);
  const barba = tipo.barba ?? R(1) < 0.62, manto = tipo.manto ?? R(2) < 0.5, corona = tipo.corona ?? false, calvo = tipo.calvo ?? (!manto && R(3) < 0.2);
  const w = Math.max(2, r * 0.11);
  ctx.save(); ctx.globalAlpha *= a;
  // cuello de túnica
  ln(ctx, [[x - r * 1.25, y + r * 1.75], [x - r * 0.9, y + r * 1.05], [x - r * 0.3, y + r * 0.95], [x, y + r * 1.35], [x + r * 0.3, y + r * 0.95], [x + r * 0.9, y + r * 1.05], [x + r * 1.25, y + r * 1.75]], t, seed + 1, { w, j: 1 });
  if (manto) {   // manto que cae a los lados
    const drape = [[x - r * 1.12, y - r * 0.2], [x - r * 1.2, y + r * 0.8], [x - r * 1.4, y + r * 1.6], [x + r * 1.4, y + r * 1.6], [x + r * 1.2, y + r * 0.8], [x + r * 1.12, y - r * 0.2]];
    fillPoly(ctx, drape); ln(ctx, drape.slice(0, 3), t, seed + 2, { w, j: 1 }); ln(ctx, drape.slice(3), t, seed + 3, { w, j: 1 });
  }
  const headPts = ring(x, y, r * (0.92 + R(4) * 0.12), r, 0, Math.PI * 2, 16);
  fillPoly(ctx, headPts); ln(ctx, headPts, t, seed + 4, { w, j: 1, sk: 0.4 });
  if (barba) {
    // barba solo en la mitad de abajo: de mejilla a mejilla pasando por el bigote, y la punta en la barbilla
    const L = r * (1.2 + R(5) * 0.45), bp = [[x - r * 0.9, y + r * 0.12], [x - r * 0.55, y + r * 0.3], [x - r * 0.28, y + r * 0.42], [x, y + r * 0.36],
      [x + r * 0.28, y + r * 0.42], [x + r * 0.55, y + r * 0.3], [x + r * 0.9, y + r * 0.12], [x + r * 0.75, y + r * 0.8], [x + r * 0.3, y + L * 0.95], [x, y + L],
      [x - r * 0.3, y + L * 0.95], [x - r * 0.75, y + r * 0.8]];
    fillPoly(ctx, bp); ln(ctx, bp, t, seed + 5, { w: w * 0.9, j: 0.8, close: true });
    hatch(ctx, bp, t, seed + 6, { gap: Math.max(3, r * 0.2), ang: 1.4 + (R(6) - 0.5) * 0.5, a: 0.55, w: Math.max(1.1, w * 0.5) });
    fillPoly(ctx, ring(x, y + r * 0.6, r * 0.22, r * 0.1, 0, Math.PI * 2, 8));   // hueco de la boca
  }
  if (manto) {   // tela sobre la cabeza con banda en la frente
    const cap = ring(x, y - r * 0.05, r * 1.15, r * 1.15, Math.PI * 1.02, Math.PI * 1.98, 12);
    fillPoly(ctx, cap);
    ln(ctx, cap, t, seed + 7, { w, j: 1 });
    ln(ctx, [[x - r * 1.0, y - r * 0.32], [x, y - r * 0.42], [x + r * 1.0, y - r * 0.32]], t, seed + 8, { w: w * 1.4, j: 0.8 });
    ln(ctx, [[x - r * 1.0, y - r * 0.2], [x + r * 1.0, y - r * 0.2]], t, seed + 9, { w: w * 0.6, j: 0.8, alpha: 0.7 });
  } else if (!calvo) {   // pelo
    const hp = [];
    for (let i = 0; i < 5; i++) { const an = Math.PI * (1.1 + i * 0.2); hp.push([x + Math.cos(an) * r * 1.08, y + Math.sin(an) * r * 1.08 - (i % 2) * r * 0.12]); }
    ln(ctx, hp, t, seed + 10, { w: w * 1.3, j: 1 });
    hatch(ctx, ring(x, y, r, r, Math.PI * 1.05, Math.PI * 1.95, 10), t, seed + 11, { gap: Math.max(3, r * 0.2), a: 0.6, w: Math.max(1.2, w * 0.5) });
  }
  if (corona) {
    const cy0 = y - r * (manto ? 1.05 : 0.95), cw = r * 0.8;
    const cr = [[x - cw, cy0], [x - cw, cy0 - r * 0.45], [x - cw * 0.5, cy0 - r * 0.2], [x, cy0 - r * 0.6], [x + cw * 0.5, cy0 - r * 0.2], [x + cw, cy0 - r * 0.45], [x + cw, cy0]];
    fillPoly(ctx, cr, GOLD, 0.9); ln(ctx, cr, t, seed + 12, { w, j: 0.8, close: true, col: GOLD });
  }
  // cejas, ojos, nariz, boca
  const ey = y - r * 0.12, ex = r * 0.36, look = (R(7) - 0.5) * r * 0.1;
  const blink = ((t + R(8) * 4) % 3.7) < 0.12;
  for (const sg of [-1, 1]) {
    ln(ctx, [[x + sg * ex - r * 0.18, ey - r * 0.22 - (R(9) - 0.5) * r * 0.1 * sg], [x + sg * ex + r * 0.18, ey - r * 0.26]], t, seed + 13 + sg, { w: w * 0.9, j: 0.6 });
    if (blink) ln(ctx, [[x + sg * ex - r * 0.1, ey], [x + sg * ex + r * 0.1, ey]], t, seed + 15 + sg, { w: w * 0.8, j: 0.4 });
    else { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + sg * ex + look, ey, Math.max(1.6, r * 0.1), 0, Math.PI * 2); ctx.fill(); }
  }
  ln(ctx, [[x + r * 0.02, ey + r * 0.05], [x - r * 0.1, y + r * 0.28], [x + r * 0.08, y + r * 0.3]], t, seed + 17, { w: w * 0.8, j: 0.5 });
  if (!barba) ln(ctx, ring(x, y + r * 0.35, r * 0.25, r * 0.15 * (R(10) < 0.6 ? 1 : -0.5), Math.PI * 0.15, Math.PI * 0.85, 6), t, seed + 18, { w: w * 0.9, j: 0.5 });
  ctx.restore();
}

// Rollo de pergamino: hoja con renglones entre dos rodillos de madera. (x, y) = centro; w = ancho de la hoja.
export function rollo(ctx, x, y, w, h, t, seed, prog = 1, { lineas = true } = {}) {
  if (prog <= 0) return;
  const sheet = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 4], [x + w / 2, y + h / 2 + 2], [x - w / 2, y + h / 2]];
  const p0 = clamp(prog / 0.4);
  if (p0 >= 1) fillPoly(ctx, sheet);
  ln(ctx, sheet.slice(0, 2), t, seed, { w: 4, prog: p0 }); ln(ctx, sheet.slice(2), t, seed + 1, { w: 4, prog: p0 });
  for (const sg of [-1, 1]) {
    const rx = x + sg * w / 2, rr = h * 0.09;
    const cyl = [[rx - rr, y - h / 2 - rr], [rx + rr, y - h / 2 - rr], [rx + rr, y + h / 2 + rr], [rx - rr, y + h / 2 + rr]];
    fillPoly(ctx, cyl, BG, p0); ln(ctx, cyl, t, seed + 2 + sg, { w: 4.5, close: true, prog: p0, sk: 0.5 });
    if (p0 >= 1) {
      hatch(ctx, cyl, t, seed + 4 + sg, { gap: 6, a: 0.45, w: 1.5, ang: 1.45 });
      for (const ey of [-1, 1]) {   // perillas
        const ky = y + ey * (h / 2 + rr + h * 0.06);
        fillPoly(ctx, ring(rx, ky, rr * 0.75, h * 0.05, 0, Math.PI * 2, 10)); ln(ctx, ring(rx, ky, rr * 0.75, h * 0.05, 0, Math.PI * 2, 10), t, seed + 6 + ey, { w: 3.5 });
      }
    }
  }
  const rows = lineas ? Math.max(3, Math.round(h / 26)) : 0, pr = clamp((prog - 0.4) / 0.6) * rows;
  for (let r = 0; r < rows; r++) {
    const f = clamp(pr - r); if (f <= 0) continue;
    const yy = y - h / 2 + (r + 0.9) * (h / (rows + 0.6));
    renglon(ctx, x - w / 2 + w * 0.1, x + w / 2 - w * 0.1, yy, seed * 5 + r, t, { w: Math.max(1.8, h * 0.02), frac: f * (r % 3 === 2 ? 0.55 : 1) });
  }
}

// Flecha curva a mano (de a hacia b, arqueada hacia arriba con alto bend) con punta.
export function flecha(ctx, a, b, bend, t, seed, prog = 1, { col = RED, w = 7 } = {}) {
  if (prog <= 0) return;
  const pts = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * bend]; });
  ln(ctx, pts, t, seed, { col, w, prog: prog * 1.15, sk: 0.4 });
  if (prog > 0.85) {
    const [px, py] = pts[18], an = Math.atan2(b[1] - py, b[0] - px), L = w * 4.5;
    ln(ctx, [[b[0] - Math.cos(an - 0.5) * L, b[1] - Math.sin(an - 0.5) * L], b, [b[0] - Math.cos(an + 0.5) * L, b[1] - Math.sin(an + 0.5) * L]], t, seed + 1, { col, w });
  }
}

// ---------- frutas, árbol, serpiente, marco (Short 3 y siguientes) ----------

// Hoja de árbol con vena (forma de almendra). (x, y) = base; an = hacia dónde apunta.
export function hojita(ctx, x, y, L, an, t, seed, { col = INK, a = 1 } = {}) {
  const pts = xf([[0, 0], [L * 0.3, -L * 0.22], [L * 0.7, -L * 0.2], [L, 0], [L * 0.7, L * 0.2], [L * 0.3, L * 0.22]], x, y, an);
  fillPoly(ctx, pts, BG, a); ln(ctx, pts, t, seed, { w: Math.max(2, L * 0.07), close: true, col, alpha: a, j: 1 });
  ln(ctx, xf([[L * 0.05, 0], [L * 0.85, 0]], x, y, an), t, seed + 1, { w: Math.max(1.4, L * 0.04), col, alpha: a * 0.8, j: 0.6 });
}

// Manzana: contorno con hundido arriba, rabito, hoja, brillo y sombra rayada; mordida opcional.
export function manzana(ctx, x, y, r, t, seed, { prog = 1, mordida = false, col = INK, rot = 0 } = {}) {
  if (prog <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-x, -y);
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const a = -Math.PI / 2 + (i / 32) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let rr = r * (1 + 0.06 * Math.cos(2 * a + Math.PI)) - r * 0.22 * Math.pow(Math.max(0, -s), 8);   // hundido arriba
    if (s > 0.85) rr -= r * 0.06 * (s - 0.85) / 0.15;                                                    // hundido abajo
    pts.push([x + c * rr * 1.04, y + s * rr * 0.96]);
  }
  let body = pts;
  if (mordida) {   // mordida: festones hacia adentro del lado derecho
    body = pts.map(([px, py]) => {
      const dx = px - (x + r * 1.05), dy = py - (y - r * 0.05), d = Math.hypot(dx, dy), R0 = r * 0.42;
      if (d < R0) { const k = R0 / (d || 1); return [x + r * 1.05 + dx * k - r * 0.3 * (1 + 0.15 * Math.sin(Math.atan2(dy, dx) * 6)), py]; }
      return [px, py];
    });
  }
  const p0 = clamp(prog / 0.6);
  if (p0 >= 1) fillPoly(ctx, body);
  ln(ctx, body, t, seed, { w: Math.max(3, r * 0.07), col, prog: p0, sk: 0.55 });
  if (p0 >= 1) {
    hatch(ctx, ring(x + r * 0.35, y + r * 0.2, r * 0.6, r * 0.65, -0.4, Math.PI * 0.9, 12).concat([[x + r * 0.2, y + r * 0.1]]), t, seed + 1, { gap: Math.max(4, r * 0.11), a: 0.45, w: Math.max(1.3, r * 0.03), col });
    ln(ctx, ring(x - r * 0.35, y - r * 0.25, r * 0.35, r * 0.4, Math.PI * 1.05, Math.PI * 1.45, 6), t, seed + 2, { w: Math.max(2.5, r * 0.07), col, alpha: 0.8, j: 0.8 });   // brillo
    if (mordida) for (let i = 0; i < 3; i++) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + r * 0.55, y - r * 0.2 + i * r * 0.18, r * 0.035, r * 0.06, 0.3, 0, Math.PI * 2); ctx.fill(); }   // semillas
  }
  const pS = clamp((prog - 0.6) / 0.4);
  ln(ctx, [[x, y - r * 0.72], [x + r * 0.05, y - r * 1.05], [x + r * 0.15, y - r * 1.25]], t, seed + 3, { w: Math.max(3, r * 0.08), col, prog: pS });
  if (pS >= 1) hojita(ctx, x + r * 0.1, y - r * 1.05, r * 0.75, -0.5 + Math.sin(t * 2 + seed) * 0.08, t, seed + 4, { col });
  ctx.restore();
}

// Higo: forma de gota, rabito, costillas suaves, sombra.
export function higo(ctx, x, y, r, t, seed, { prog = 1, col = INK } = {}) {
  if (prog <= 0) return;
  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const a = -Math.PI / 2 + (i / 30) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    const rr = r * (s < 0 ? 0.55 + 0.45 * (1 + s) : 1), yy = s < 0 ? y + s * r * 1.25 : y + s * r * 0.9;
    pts.push([x + c * rr, yy]);
  }
  const p0 = clamp(prog / 0.7);
  if (p0 >= 1) fillPoly(ctx, pts);
  ln(ctx, pts, t, seed, { w: Math.max(3, r * 0.07), col, prog: p0, sk: 0.5 });
  if (p0 >= 1) {
    for (const k of [-0.5, 0, 0.5]) ln(ctx, [[x + k * r * 0.4, y - r * 1.0], [x + k * r * 0.85, y], [x + k * r * 0.6, y + r * 0.8]], t, seed + 2 + k * 4, { w: Math.max(1.5, r * 0.035), col, alpha: 0.6, j: 0.8 });
    hatch(ctx, ring(x + r * 0.3, y + r * 0.2, r * 0.6, r * 0.7, -0.6, Math.PI * 0.8, 10).concat([[x + r * 0.1, y]]), t, seed + 5, { gap: Math.max(4, r * 0.12), a: 0.4, w: 1.4, col });
  }
  ln(ctx, [[x, y - r * 1.25], [x + r * 0.1, y - r * 1.55]], t, seed + 6, { w: Math.max(3, r * 0.09), col, prog: clamp((prog - 0.7) / 0.3) });
}

// Racimo de uvas: bolitas en triángulo (4-3-2-1), rabo y hoja.
export function uvas(ctx, x, y, r, t, seed, { prog = 1, col = INK } = {}) {
  if (prog <= 0) return;
  const rows = [4, 3, 3, 2, 1], g = r * 0.27;
  let n = 0; const tot = rows.reduce((a, b) => a + b, 0);
  ln(ctx, [[x, y - r * 0.55], [x + r * 0.05, y - r * 0.95], [x + r * 0.2, y - r * 1.1]], t, seed, { w: Math.max(3, r * 0.06), col, prog: clamp(prog * 3) });
  if (prog > 0.3) hojita(ctx, x + r * 0.08, y - r * 0.85, r * 0.7, -2.6, t, seed + 1, { col });
  rows.forEach((k, ri) => {
    for (let i = 0; i < k; i++) {
      n++; if (clamp(prog * 1.2 - 0.2) * tot < n) return;
      const bx = x + (i - (k - 1) / 2) * g * 1.85 + (ri % 2) * g * 0.15, by = y - r * 0.45 + ri * g * 1.6;
      const c = ring(bx, by, g, g, 0, Math.PI * 2, 12);
      fillPoly(ctx, c); ln(ctx, c, t, seed + 10 + n, { w: Math.max(2, r * 0.04), col, j: 0.8 });
      ln(ctx, ring(bx, by, g * 0.55, g * 0.55, Math.PI * 1.1, Math.PI * 1.5, 4), t, seed + 50 + n, { w: Math.max(1.5, r * 0.03), col, alpha: 0.7, j: 0.4 });
    }
  });
}

// Espiga de trigo: tallo, granos alternados y barbas.
export function trigo(ctx, x, y, h, t, seed, { prog = 1, col = INK, rot = 0 } = {}) {
  if (prog <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 1.7 + seed) * 0.04);
  ln(ctx, [[0, 0], [h * 0.02, -h * 0.5], [0, -h]], t, seed, { w: Math.max(2.5, h * 0.018), col, prog: clamp(prog * 2) });
  const n = 7;
  for (let i = 0; i < n; i++) {
    if (clamp(prog * 1.3 - 0.3) * n < i + 1) break;
    for (const s of [-1, 1]) {
      const gy = -h * 0.45 - i * h * 0.075 - (s > 0 ? h * 0.035 : 0), gw = h * 0.045, gl = h * 0.085;
      const gr = xf(ring(0, 0, gw, gl, 0, Math.PI * 2, 10), s * gw * 0.9, gy, s * 0.35);
      fillPoly(ctx, gr); ln(ctx, gr, t, seed + i * 2 + s, { w: Math.max(1.6, h * 0.012), col, j: 0.6 });
      ln(ctx, xf([[0, -gl], [0, -gl - h * 0.12]], s * gw * 0.9, gy, s * 0.45), t, seed + 30 + i * 2 + s, { w: 1.4, col, alpha: 0.8, j: 0.6 });
    }
  }
  ctx.restore();
}

// Hoja de higuera (tres lóbulos, como en los cuadros). (x, y) = rabito.
export function hojaHiguera(ctx, x, y, L, an, t, seed, { col = INK } = {}) {
  const P = [[0, 0], [-0.25, -0.2], [-0.62, -0.25], [-0.5, -0.42], [-0.3, -0.48], [-0.38, -0.72], [-0.12, -0.7], [0, -1], [0.12, -0.7], [0.38, -0.72], [0.3, -0.48], [0.5, -0.42], [0.62, -0.25], [0.25, -0.2]];
  const pts = xf(P.map(([a, b]) => [a * L, b * L]), x, y, an);
  fillPoly(ctx, pts); ln(ctx, pts, t, seed, { w: Math.max(2, L * 0.04), close: true, col, j: 1.2, sk: 0.4 });
  for (const v of [[-0.5, -0.38], [0, -0.85], [0.5, -0.38]]) ln(ctx, xf([[0, -0.12 * L], [v[0] * L, v[1] * L]], x, y, an), t, seed + v[0] * 9 + 2, { w: Math.max(1.4, L * 0.025), col, alpha: 0.75, j: 0.6 });
}

// Árbol: tronco con corteza, ramas, copa de festones con sombra abajo. fruta(ctx, x, y, i) dibuja cada fruta
// (si se da). (x, y) = pie del tronco; h = alto total. Devuelve los puntos donde cuelgan frutas.
export function arbol(ctx, x, y, h, t, seed, prog = 1, { fruta = null, nFrutas = 7, frutaProg = 1 } = {}) {
  const spots = [];
  for (let i = 0; i < nFrutas; i++) {
    const a = Math.PI * (1.08 + 0.84 * (i + 0.5) / nFrutas), rr = 0.55 + hz(seed + i * 3.3) * 0.35;
    spots.push([x + Math.cos(a) * h * 0.42 * rr, y - h * 0.68 + Math.sin(a) * h * 0.24 * rr + h * 0.12]);
  }
  if (prog <= 0) return spots;
  const tw = h * 0.07, sway = Math.sin(t * 0.9 + seed) * h * 0.006;
  const trunk = [[x - tw * 1.6, y], [x - tw * 0.9, y - h * 0.08], [x - tw * 0.7, y - h * 0.42], [x - tw * 1.8, y - h * 0.56], [x - tw * 0.4, y - h * 0.5], [x + sway, y - h * 0.62],
    [x + tw * 0.5, y - h * 0.5], [x + tw * 1.9, y - h * 0.58], [x + tw * 0.8, y - h * 0.42], [x + tw * 0.9, y - h * 0.08], [x + tw * 1.7, y]];
  const p0 = clamp(prog / 0.35);
  if (p0 >= 1) fillPoly(ctx, trunk);
  ln(ctx, trunk, t, seed, { w: Math.max(4, h * 0.009), prog: p0, sk: 0.5 });
  if (p0 >= 1) {
    for (let i = 0; i < 5; i++) {   // corteza
      const bx = x + (i - 2) * tw * 0.32, y0 = y - h * (0.03 + hz(seed + i) * 0.05), y1 = y - h * (0.3 + hz(seed + i * 2) * 0.15);
      ln(ctx, [[bx, y0], [bx + tw * 0.08, (y0 + y1) / 2], [bx - tw * 0.05, y1]], t, seed + 10 + i, { w: 2, alpha: 0.7, j: 1 });
    }
    hatch(ctx, trunk.slice(6).concat([[x, y], [x, y - h * 0.55]]), t, seed + 16, { gap: 7, a: 0.4, w: 1.6, ang: 1.2 });
    ln(ctx, [[x - h * 0.3, y + 2], [x + h * 0.32, y + 4]], t, seed + 17, { w: 3, alpha: 0.8 });   // suelo
    for (let i = 0; i < 4; i++) ln(ctx, [[x - tw * 1.6 - i * 8, y], [x - tw * 2.2 - i * 14, y + 6]], t, seed + 18 + i, { w: 2.2, alpha: 0.6 });   // raíces
  }
  const pc = clamp((prog - 0.3) / 0.5);
  if (pc > 0) {   // copa: festones alrededor de una elipse
    const cxp = x + sway * 2, cyp = y - h * 0.68, rx = h * 0.46, ry = h * 0.3, N = 22, crown = [];
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2, bulge = h * (0.035 + hz(seed + i) * 0.03);
      const p0b = [cxp + Math.cos(a0) * rx, cyp + Math.sin(a0) * ry], p1b = [cxp + Math.cos(a1) * rx, cyp + Math.sin(a1) * ry];
      const m = [cxp + Math.cos(am) * (rx + bulge), cyp + Math.sin(am) * (ry + bulge)];
      for (let k = 0; k < 5; k++) { const u = k / 5; crown.push([(1 - u) ** 2 * p0b[0] + 2 * u * (1 - u) * m[0] + u * u * p1b[0], (1 - u) ** 2 * p0b[1] + 2 * u * (1 - u) * m[1] + u * u * p1b[1]]); }
    }
    if (pc >= 1) fillPoly(ctx, crown);
    ln(ctx, crown, t, seed + 20, { w: Math.max(4, h * 0.009), close: true, prog: pc, sk: 0.5 });
    if (pc >= 1) {
      hatch(ctx, ring(cxp, cyp + ry * 0.15, rx * 0.95, ry * 0.85, 0.15, Math.PI - 0.15, 16), t, seed + 21, { gap: 9, a: 0.35, w: 1.6 });
      for (let i = 0; i < 14; i++) {   // festoncitos adentro (follaje)
        const a = hz(seed + i * 4.7) * Math.PI * 2, q = Math.sqrt(hz(seed + i * 6.1)) * 0.75;
        const fx = cxp + Math.cos(a) * rx * q, fy = cyp + Math.sin(a) * ry * q, fr = h * 0.03;
        ln(ctx, ring(fx, fy, fr, fr * 0.8, Math.PI * 1.0, Math.PI * 2.0, 6), t, seed + 30 + i, { w: 2.2, alpha: 0.75, j: 0.7 });
      }
    }
  }
  if (fruta && prog >= 0.8) spots.forEach(([fx, fy], i) => { const fp = clamp(frutaProg * nFrutas - i); if (fp > 0) fruta(ctx, fx, fy + Math.sin(t * 2 + i) * 2, i, fp); });
  return spots;
}

// Serpiente que se arrastra: cuerpo de cinta que ondula (de cola a cabeza, hacia la derecha), escamas en «v»,
// ojo, lengua bífida. (x, y) = cabeza; L = largo. Devuelve el punto de la cabeza.
export function serpiente(ctx, x, y, L, t, seed, prog = 1, { amp = 34, w = 30, col = INK, lengua = true, dir = 1 } = {}) {
  if (prog <= 0) return [x, y];
  const N = 40, mid = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;   // 0 = cola, 1 = cabeza
    mid.push([x - dir * L * (1 - u), y + Math.sin(u * Math.PI * 2.4 - t * 4 + seed) * amp * (0.35 + 0.65 * Math.sin(u * Math.PI * 0.95))]);
  }
  const side = (s) => mid.map(([px, py], i) => {
    const a = mid[Math.min(N, i + 1)], b = mid[Math.max(0, i - 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
    const ww = w * (0.15 + 0.85 * Math.sin(Math.min(1, (i / N) * 1.15) * Math.PI / 2)) / 2;
    return [px - dy / d * ww * s, py + dx / d * ww * s];
  });
  const up = side(1), dn = side(-1), body = [...up, ...dn.reverse()];
  const p0 = clamp(prog / 0.7);
  ctx.save(); ctx.beginPath(); ctx.rect(dir > 0 ? x - L - w : x + L + w - (L + 2 * w) * p0 * 1.3, y - amp * 3, dir > 0 ? (L + 2 * w) * p0 * 1.3 : (L + 2 * w) * 2, amp * 6); ctx.clip();
  fillPoly(ctx, body);
  hatch(ctx, body, t, seed + 1, { gap: Math.max(5, w * 0.28), a: 0.35, w: 1.4, ang: 0.9 });
  for (let i = 3; i < N - 2; i += 2) {   // escamas en «v» sobre el lomo
    const [px, py] = mid[i], a = mid[i + 1], dx = a[0] - px, dy = a[1] - py, d = Math.hypot(dx, dy) || 1, s = w * 0.18 * (0.4 + 0.6 * i / N);
    ln(ctx, [[px - dx / d * s - dy / d * s, py - dy / d * s + dx / d * s], [px, py], [px - dx / d * s + dy / d * s, py - dy / d * s - dx / d * s]], t, seed + 10 + i, { w: 1.8, col, alpha: 0.85, j: 0.4 });
  }
  ln(ctx, body, t, seed + 2, { w: Math.max(3, w * 0.13), col, close: true, sk: 0.5 });
  ctx.restore();
  if (prog < 0.7) return mid[N];
  // cabeza
  const [hx, hy] = mid[N], an = Math.atan2(mid[N][1] - mid[N - 2][1], mid[N][0] - mid[N - 2][0]);
  const head = xf([[-w * 0.4, -w * 0.55], [w * 0.35, -w * 0.6], [w * 0.95, -w * 0.25], [w * 1.05, w * 0.1], [w * 0.6, w * 0.45], [-w * 0.4, w * 0.5]], hx, hy, an);
  fillPoly(ctx, head); ln(ctx, head, t, seed + 3, { w: Math.max(3, w * 0.13), col, close: true, sk: 0.5 });
  const [ex, ey] = xf([[w * 0.45, -w * 0.22]], hx, hy, an)[0];
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(ex, ey, w * 0.1, w * 0.14, an, 0, Math.PI * 2); ctx.fill();
  ln(ctx, xf([[w * 0.25, -w * 0.38], [w * 0.62, -w * 0.32]], hx, hy, an), t, seed + 4, { w: 2.4, col });   // ceja: mirada mala
  if (lengua && Math.sin(t * 5 + seed) > 0) {
    const tl = w * (0.6 + 0.3 * Math.sin(t * 20));
    ln(ctx, xf([[w * 1.02, w * 0.08], [w * 1.02 + tl, w * 0.08], [w * 1.02 + tl + w * 0.25, -w * 0.08]], hx, hy, an), t, seed + 5, { w: 2.6, col, j: 0.4 });
    ln(ctx, xf([[w * 1.02 + tl, w * 0.08], [w * 1.02 + tl + w * 0.25, w * 0.24]], hx, hy, an), t, seed + 6, { w: 2.6, col, j: 0.4 });
  }
  return [hx, hy];
}

// Marco de cuadro: doble moldura con rayado, esquinas con adorno y placa con texto abajo. fn dibuja el contenido
// recortado al hueco del marco.
export function marco(ctx, x, y, w, h, t, seed, fn, { placa = '', prog = 1 } = {}) {
  if (prog <= 0) return;
  const b = Math.min(w, h) * 0.07;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = BG; ctx.fillRect(x, y, w, h);
  if (fn) { ctx.globalAlpha *= clamp((prog - 0.4) / 0.4); fn(); }
  ctx.restore();
  const outer = [[x - b, y - b], [x + w + b, y - b], [x + w + b, y + h + b], [x - b, y + h + b]], inner = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const p0 = clamp(prog / 0.4);
  if (p0 >= 1) {
    ctx.save(); ctx.fillStyle = BG; ctx.beginPath(); outer.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
    inner.slice().reverse().forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill('evenodd'); ctx.restore();
    for (const [a, c] of [[outer[0], outer[1]], [outer[1], outer[2]], [outer[2], outer[3]], [outer[3], outer[0]]]) {
      const mid = [[a[0], a[1]], [c[0], c[1]], [lerp(c[0], x + w / 2, b / (w / 2 + b)), lerp(c[1], y + h / 2, b / (h / 2 + b))], [lerp(a[0], x + w / 2, b / (w / 2 + b)), lerp(a[1], y + h / 2, b / (h / 2 + b))]];
      hatch(ctx, mid, t, seed + a[0] + a[1], { gap: 6, a: 0.35, w: 1.4, ang: a[1] === c[1] ? 0.2 : 1.37 });
    }
  }
  ln(ctx, outer, t, seed, { w: 6, close: true, prog: p0, sk: 0.5 });
  ln(ctx, inner, t, seed + 1, { w: 4, close: true, prog: p0 });
  ln(ctx, [[x - b * 0.5, y - b * 0.5], [x + w + b * 0.5, y - b * 0.5], [x + w + b * 0.5, y + h + b * 0.5], [x - b * 0.5, y + h + b * 0.5]], t, seed + 2, { w: 2, close: true, prog: p0, alpha: 0.6 });
  if (p0 >= 1) for (const [cx0, cy0] of outer) { const c = ring(cx0, cy0, b * 0.55, b * 0.55, 0, Math.PI * 2, 10); fillPoly(ctx, c); ln(ctx, c, t, seed + cx0, { w: 3 }); }
  if (placa && p0 >= 1) {
    const pw = Math.min(w * 0.6, placa.length * 22 + 40), py = y + h + b * 2.3;
    const pl = [[x + w / 2 - pw / 2, py - 26], [x + w / 2 + pw / 2, py - 26], [x + w / 2 + pw / 2, py + 26], [x + w / 2 - pw / 2, py + 26]];
    fillPoly(ctx, pl); ln(ctx, pl, t, seed + 5, { w: 3.5, close: true });
    txt(ctx, placa, x + w / 2, py, 34, t, seed + 6, { weight: 700, maxW: pw - 20 });
  }
}

// ---------- mar, barco, pez, ciudad, sol, planta (Jonás y siguientes) ----------

// Altura de la ola en x (para poner cosas a flote).
export const olaY = (x, y, t, amp, len = 260, seed = 0) => y + Math.sin(x / len * Math.PI * 2 - t * 1.6 + seed) * amp + Math.sin(x / (len * 0.43) - t * 2.3 + seed * 2) * amp * 0.35;
// Mar: superficie ondulada con crestas, relleno negro abajo, renglones de olas más chicas y rayado.
export function olas(ctx, x0, x1, y, t, seed, { amp = 18, len = 260, rows = 4, bottom = 1200, prog = 1 } = {}) {
  if (prog <= 0) return;
  const top = [];
  for (let x = x0; x <= x1; x += 18) top.push([x, olaY(x, y, t, amp, len, seed)]);
  fillPoly(ctx, [...top, [x1, bottom], [x0, bottom]]);
  ln(ctx, top, t, seed, { w: 5, prog, sk: 0.5 });
  if (prog < 1) return;
  for (let i = 0; i < top.length; i += 7) {   // crestas rizadas donde la ola está alta
    const [cx0, cy0] = top[i]; if (cy0 > y - amp * 0.4) continue;
    ln(ctx, ring(cx0 + 14, cy0 + 2, 14, 10, Math.PI, Math.PI * 2.2, 8), t, seed + i, { w: 3, j: 0.8 });
  }
  for (let r = 1; r <= rows; r++) {
    const yy = y + r * (amp * 1.6 + 22), a = 0.75 - r * 0.12;
    for (let x = x0 + ((r * 97) % 140); x < x1; x += 220 + hz(seed + r * 3 + x) * 120) {
      const L = 70 + hz(seed + x) * 60, pts = [];
      for (let k = 0; k <= 6; k++) pts.push([x + k * L / 6, olaY(x + k * L / 6, yy, t * 0.8, amp * 0.4, len * 0.6, seed + r)]);
      ln(ctx, pts, t, seed + r * 50 + x, { w: 2.6, alpha: a, j: 1 });
    }
  }
  hatch(ctx, [...top.map(([px, py]) => [px, py + amp * 2.2 + rows * 30]), [x1, bottom], [x0, bottom]], t, seed + 3, { gap: 12, a: 0.22, w: 1.5, ang: -0.2 });
}

// Barco antiguo: casco curvo con tablones, mástil, vela con franjas (inflada por el viento), cuerdas y banderín.
// (x, y) = centro en la línea de flotación; s = escala (largo ≈ 520·s). tilt = inclinación (radianes).
export function barco(ctx, x, y, s, t, seed, { tilt = 0, vela = 1, prog = 1, remos = true } = {}) {
  if (prog <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  const hull = [[-270, -70], [-235, -60], [-160, -48], [0, -45], [160, -48], [230, -66], [285, -110], [255, -40], [200, 25], [80, 48], [-90, 48], [-200, 22], [-250, -20]];
  const p0 = clamp(prog / 0.5);
  if (p0 >= 1) fillPoly(ctx, hull);
  ln(ctx, hull, 0 + t, seed, { w: 7, close: true, prog: p0, sk: 0.5 });
  if (p0 >= 1) {
    for (let i = 1; i <= 3; i++) ln(ctx, [[-245 + i * 10, -45 + i * 22], [-120, -32 + i * 22], [120, -32 + i * 22], [250 - i * 18, -52 + i * 20]], t, seed + i, { w: 2.4, alpha: 0.7 });
    hatch(ctx, hull.slice(7).concat([[-250, -20]]), t, seed + 5, { gap: 8, a: 0.35, w: 1.6 });
    for (let i = 0; i < 6; i++) ctx.fillStyle = INK, ctx.beginPath(), ctx.arc(-170 + i * 62, -18, 6, 0, Math.PI * 2), ctx.fill();   // agujeros de remos
    if (remos) for (let i = 0; i < 6; i++) { const a = Math.sin(t * 3 + i * 0.4) * 0.25; ln(ctx, [[-170 + i * 62, -18], [-200 + i * 62 + Math.sin(a) * 40, 70 + Math.cos(a) * 10]], t, seed + 20 + i, { w: 4 }); }
  }
  const pm = clamp((prog - 0.4) / 0.6);
  if (pm > 0) {
    ln(ctx, [[0, -45], [0, -400]], t, seed + 6, { w: 9, prog: pm, sk: 0.4 });
    ln(ctx, [[-150, -360], [150, -360]], t, seed + 7, { w: 6, prog: pm });   // verga
    if (pm >= 1) {
      const bulge = 40 * vela + Math.sin(t * 3 + seed) * 6 * vela;
      const sail = [[-145, -355], [145, -355], [140 + bulge * 0.3, -230], [130, -110], [0, -110 + bulge * 0.4], [-130, -110], [-140 + bulge * 0.3, -230]];
      fillPoly(ctx, sail); ln(ctx, sail, t, seed + 8, { w: 5, close: true, sk: 0.5 });
      for (let i = -2; i <= 2; i++) ln(ctx, [[i * 55, -353], [i * 55 + bulge * 0.35, -230], [i * 52, -112 + bulge * 0.3 * (1 - Math.abs(i) / 3)]], t, seed + 10 + i, { w: 3, alpha: 0.75 });   // franjas
      hatch(ctx, [[-145, -355], [-50, -355], [-45, -110], [-130, -110]], t, seed + 16, { gap: 9, a: 0.3, w: 1.5 });
      for (const [a, b] of [[[0, -400], [280, -105]], [[0, -400], [-265, -68]], [[-150, -360], [-230, -60]], [[150, -360], [220, -62]]]) ln(ctx, [a, b], t, seed + a[0] + b[0], { w: 1.8, alpha: 0.7 });
      const fw = Math.sin(t * 6 + seed) * 8;
      ln(ctx, [[0, -400], [55, -410 + fw], [30, -390 + fw * 0.5], [0, -385]], t, seed + 17, { w: 3.5, close: true });
    }
  }
  ctx.restore();
}

// Gran pez (no ballena): cuerpo con aleta de cola en horquilla, escamas en filas, aletas, agalla, ojo y boca que se
// abre (boca 0–1). (x, y) = centro; L = largo; dir = 1 mira a la derecha. Devuelve la posición de la boca.
export function pez(ctx, x, y, L, t, seed, { boca = 0.2, dir = 1, prog = 1, rot = 0 } = {}) {
  if (prog <= 0) return [x + dir * L * 0.5, y];
  const H = L * 0.36, sw = Math.sin(t * 3 + seed) * 0.08, m = boca * 0.5;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir, 1);
  const tail = [[-L * 0.42, 0], [-L * 0.62, -H * 0.65 + sw * L * 0.4], [-L * 0.55, 0], [-L * 0.62, H * 0.65 + sw * L * 0.4]];
  fillPoly(ctx, tail); ln(ctx, tail, t, seed, { w: 6, close: true, prog: clamp(prog * 2) });
  const up = [], dn = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20, xx = -L * 0.45 + u * L * 0.95, hh = H * Math.pow(Math.sin(Math.PI * (0.08 + 0.9 * u)), 0.8);
    up.push([xx, -hh * (u > 0.88 ? 1 - (u - 0.88) * 2.5 * (1 + m * 6) : 1)]); dn.push([xx, hh * (u > 0.88 ? 1 - (u - 0.88) * 2.5 * (1 + m * 6) : 1) * 0.92]);
  }
  const mouthX = L * 0.5, mouth = [[mouthX, -H * 0.05 - m * H], [L * 0.38, 0], [mouthX, H * 0.05 + m * H]];
  const body = [...up, mouth[0], mouth[1], mouth[2], ...dn.reverse()];
  const p0 = clamp(prog / 0.6);
  if (p0 >= 1) fillPoly(ctx, body);
  ln(ctx, body, t, seed + 1, { w: 7, close: true, prog: p0, sk: 0.55 });
  if (p0 >= 1) {
    // escamas: filas de arquitos
    ctx.save(); ctx.beginPath(); body.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.globalAlpha = 0.55; ctx.beginPath();
    const sc = L * 0.045;
    for (let r = -6; r <= 6; r++) for (let c = 0; c < 18; c++) {
      const sx = -L * 0.35 + c * sc * 1.6 + (r % 2) * sc * 0.8, sy = r * sc * 0.95;
      if (sx > L * 0.22) continue;
      ctx.moveTo(sx + sc * 0.8, sy); ctx.arc(sx, sy, sc * 0.8, 0, Math.PI * 0.85);
    }
    ctx.stroke(); ctx.restore();
    hatch(ctx, dn.map(([px, py]) => [px, py]).concat([[L * 0.38, 0], [-L * 0.45, 0]]), t, seed + 2, { gap: 9, a: 0.3, w: 1.6, ang: 0.3 });
    // agalla, ojo, aletas
    ln(ctx, ring(L * 0.2, 0, H * 0.25, H * 0.7, -Math.PI * 0.45, Math.PI * 0.45, 10), t, seed + 3, { w: 4 });
    const eye = [L * 0.33, -H * 0.38];
    fillPoly(ctx, ring(eye[0], eye[1], H * 0.14, H * 0.14, 0, Math.PI * 2, 14)); ln(ctx, ring(eye[0], eye[1], H * 0.14, H * 0.14, 0, Math.PI * 2, 14), t, seed + 4, { w: 4 });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(eye[0] + H * 0.03, eye[1], H * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BG; ctx.beginPath(); ctx.arc(eye[0] + H * 0.05, eye[1] - H * 0.03, H * 0.025, 0, Math.PI * 2); ctx.fill();
    const dorsal = [[-L * 0.15, -H * 0.95], [-L * 0.02, -H * 1.45 + sw * 40], [L * 0.12, -H * 0.98]];
    fillPoly(ctx, dorsal); ln(ctx, dorsal, t, seed + 5, { w: 5 });
    for (let i = 1; i < 4; i++) ln(ctx, [[-L * 0.13 + i * L * 0.06, -H * 0.97], [-L * 0.06 + i * L * 0.03, -H * 1.3]], t, seed + 5 + i, { w: 2, alpha: 0.7 });
    const pect = [[L * 0.12, H * 0.2], [-L * 0.02, H * 0.55 + sw * 60], [L * 0.05, H * 0.25]];
    fillPoly(ctx, pect); ln(ctx, pect, t, seed + 9, { w: 4, close: true });
    if (m > 0.05) {   // adentro de la boca: oscuro con dientitos
      fillPoly(ctx, mouth, BG);
      ctx.fillStyle = INK; for (let i = 0; i < 4; i++) { const tx = L * 0.42 + i * L * 0.02; ctx.beginPath(); ctx.moveTo(tx, -m * H * 0.9 * (tx - L * 0.38) / (L * 0.12)); ctx.lineTo(tx + L * 0.008, -m * H * 0.5 * (tx - L * 0.38) / (L * 0.12) + 10); ctx.lineTo(tx + L * 0.016, -m * H * 0.9 * (tx - L * 0.38) / (L * 0.12)); ctx.fill(); }
    }
  }
  ctx.restore();
  return [x + dir * (L * 0.44) * Math.cos(rot), y + L * 0.44 * Math.sin(rot) * dir];
}

// Sol: círculo con rayitos que giran y sombreado. Rojo no: es INK (o el color que se dé).
export function sol(ctx, x, y, r, t, seed, { col = INK, prog = 1 } = {}) {
  if (prog <= 0) return;
  const c = ring(x, y, r, r, 0, Math.PI * 2, 24);
  fillPoly(ctx, c); ln(ctx, c, t, seed, { w: Math.max(4, r * 0.07), col, prog: clamp(prog * 1.5), sk: 0.5 });
  if (prog < 0.6) return;
  hatch(ctx, ring(x + r * 0.2, y + r * 0.2, r * 0.75, r * 0.75, -0.3, Math.PI * 1.1, 12), t, seed + 1, { gap: Math.max(5, r * 0.12), a: 0.4, w: 1.6, col });
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + t * 0.3, l0 = r * 1.25, l1 = r * (i % 2 ? 1.6 : 1.85);
    ln(ctx, [[x + Math.cos(a) * l0, y + Math.sin(a) * l0], [x + Math.cos(a) * l1, y + Math.sin(a) * l1]], t, seed + 2 + i, { w: Math.max(3, r * 0.06), col });
  }
}

// Ciudad antigua amurallada (Nínive): muralla con almenas, torres, puerta en arco, casas de techo plano y un zigurat
// atrás. (x, y) = centro del pie de la muralla; w = ancho.
export function ciudad(ctx, x, y, w, t, seed, prog = 1, { zigurat = true } = {}) {
  if (prog <= 0) return;
  const h = w * 0.16, x0 = x - w / 2, x1 = x + w / 2, R = (k) => hz(seed + k * 3.7);
  revelar(ctx, x0 - 40, y - w * 0.6, w + 80, w * 0.6 + 20, prog, () => {
    if (zigurat) {   // zigurat escalonado atrás
      for (let i = 0; i < 4; i++) {
        const zw = w * (0.32 - i * 0.065), zy = y - h - i * h * 0.55, z = [[x - zw / 2, zy], [x - zw / 2 + 10, zy - h * 0.55], [x + zw / 2 - 10, zy - h * 0.55], [x + zw / 2, zy]];
        fillPoly(ctx, z); ln(ctx, z, t, seed + i, { w: 4, sk: 0.4 }); hatch(ctx, [[x + zw / 4, zy], [x + zw / 2, zy], [x + zw / 2 - 10, zy - h * 0.55], [x + zw / 4, zy - h * 0.55]], t, seed + 10 + i, { gap: 7, a: 0.4, w: 1.5 });
      }
      ln(ctx, [[x - 12, y - h - h * 0.4], [x - 12, y - h * 3.3]], t, seed + 20, { w: 2.5, alpha: 0.7 }); ln(ctx, [[x + 12, y - h - h * 0.4], [x + 12, y - h * 3.3]], t, seed + 21, { w: 2.5, alpha: 0.7 });
    }
    for (let i = 0; i < 9; i++) {   // casas detrás de la muralla
      const hx = x0 + w * (0.06 + i * 0.105) + (R(i) - 0.5) * 20, hw = w * (0.07 + R(i + 9) * 0.03), hh = h * (0.5 + R(i + 20) * 0.7);
      if (zigurat && Math.abs(hx - x) < w * 0.15) continue;
      const hs = [[hx, y - h + 4], [hx, y - h - hh], [hx + hw, y - h - hh], [hx + hw, y - h + 4]];
      fillPoly(ctx, hs); ln(ctx, hs, t, seed + 30 + i, { w: 3.5 });
      ctx.fillStyle = INK; ctx.fillRect(hx + hw * 0.3, y - h - hh * 0.7, hw * 0.16, hh * 0.22); ctx.fillRect(hx + hw * 0.6, y - h - hh * 0.7, hw * 0.16, hh * 0.22);
    }
    const wall = [[x0, y], [x0, y - h]];
    for (let k = 0, n = Math.round(w / 34); k < n; k++) { const a = x0 + k * w / n, b = a + w / n; wall.push([a, y - h], [a, y - h - 16], [(a + b) / 2, y - h - 16], [(a + b) / 2, y - h]); }
    wall.push([x1, y - h], [x1, y]);
    fillPoly(ctx, wall); ln(ctx, wall, t, seed + 40, { w: 4.5, sk: 0.5 });
    for (let r = 1; r < 4; r++) ln(ctx, [[x0 + 6, y - r * h / 4], [x1 - 6, y - r * h / 4]], t, seed + 41 + r, { w: 1.6, alpha: 0.45 });   // hileras de ladrillo
    for (const tx of [x0, x - w * 0.22, x + w * 0.22, x1]) {   // torres
      const tw = w * 0.05, th = h * 1.6, tp = [[tx - tw, y], [tx - tw, y - th], [tx - tw - 6, y - th], [tx - tw - 6, y - th - 18], [tx + tw + 6, y - th - 18], [tx + tw + 6, y - th], [tx + tw, y - th], [tx + tw, y]];
      fillPoly(ctx, tp); ln(ctx, tp, t, seed + tx, { w: 4.5, sk: 0.4 }); hatch(ctx, [[tx, y], [tx + tw, y], [tx + tw, y - th], [tx, y - th]], t, seed + tx + 1, { gap: 7, a: 0.4, w: 1.5 });
      ctx.fillStyle = INK; ctx.fillRect(tx - 4, y - th * 0.75, 8, 18);
    }
    const gate = [[x - h * 0.4, y], ...ring(x, y - h * 0.55, h * 0.4, h * 0.4, Math.PI, Math.PI * 2, 10), [x + h * 0.4, y]];
    fillPoly(ctx, gate, BG); ln(ctx, gate, t, seed + 50, { w: 4.5 }); hatch(ctx, gate, t, seed + 51, { gap: 6, a: 0.6, cross: true, w: 1.5 });
    ln(ctx, [[x0 - 40, y + 2], [x1 + 40, y + 4]], t, seed + 52, { w: 3, alpha: 0.8 });
  });
}

// Enredadera que crece y da sombra (la calabacera de Jonás): tallo que sube y se arquea, hojas grandes redondas.
// crecer 0–1; seca 0–1 (las hojas se caen y se encogen). (x, y) = pie.
export function planta(ctx, x, y, h, t, seed, { crecer = 1, seca = 0 } = {}) {
  if (crecer <= 0) return;
  const stem = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; stem.push([x + Math.sin(u * Math.PI * 0.9) * h * 0.7 * u + Math.sin(u * 9 + seed) * 8, y - Math.sin(u * Math.PI * 0.62) * h]); }
  const droop = seca * 0.5;
  ln(ctx, stem.map(([px, py], i) => [px, py + droop * i * i * 1.2]), t, seed, { w: 7 - seca * 2, prog: crecer, sk: 0.4 });
  const nl = Math.floor(12 * crecer);
  for (let i = 1; i <= nl; i++) {
    const k = Math.min(14, Math.round(i * 14 / 12)), [px, py0] = stem[k], py = py0 + droop * k * k * 1.2, side = i % 2 ? 1 : -1;
    const L = h * (0.16 + hz(seed + i) * 0.06) * (1 - seca * 0.45), an = -Math.PI / 2 + side * 0.9 + seca * side * 1.6 + Math.sin(t * 1.5 + i) * 0.05;
    // hoja ancha en forma de corazón (como de calabaza), con muchos puntos para que no salga en polígono
    const leaf = xf(Array.from({ length: 24 }, (_, q) => { const a = (q / 24) * Math.PI * 2, r0 = 0.5 + 0.12 * Math.cos(3 * a) - 0.18 * Math.pow(Math.max(0, Math.cos(a + Math.PI)), 6);
      return [L * (0.5 + Math.cos(a) * r0), L * Math.sin(a) * r0 * 0.95]; }), px, py, an);
    ctx.save(); ctx.globalAlpha *= 1 - seca * 0.35;
    fillPoly(ctx, leaf); ln(ctx, leaf, t, seed + 10 + i, { w: 3, close: true, j: 1.2 });
    ln(ctx, xf([[0, 0], [L * 0.9, 0]], px, py, an), t, seed + 30 + i, { w: 1.8, alpha: 0.7, j: 0.5 });
    if (seca > 0.3) hatch(ctx, leaf, t, seed + 50 + i, { gap: 5, a: 0.5 * seca, w: 1.3 });
    ctx.restore();
  }
}

// Gusano de segmentos que se retuerce.
export function gusano(ctx, x, y, s, t, seed) {
  for (let i = 7; i >= 0; i--) {
    const sx = x - i * 16 * s, sy = y + Math.sin(t * 8 - i * 0.9) * 7 * s - Math.max(0, Math.sin(t * 4 - i * 0.6)) * 10 * s;
    const c = ring(sx, sy, 11 * s, 10 * s, 0, Math.PI * 2, 10); fillPoly(ctx, c); ln(ctx, c, t, seed + i, { w: 3, j: 0.6 });
    if (i === 0) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sx + 4 * s, sy - 3 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill(); }
  }
}
