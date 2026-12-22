// Hoja del protagonista v2: poses y expresiones (para revisarlo; no es un video).
import * as hq from '../../engine2d/hq.js';
import { hero } from '../../engine2d/hero.js';
export function draw(ctx, C, { t }) {
  const { W, H } = C; ctx.fillStyle = hq.vgrad(ctx, 0, 0, H, [[0, '#dff3f7'], [1, '#a9d6dc']]); ctx.fillRect(0, 0, W, H);
  const P = [
    [{ handL: 'open' }, 'NORMAL'], [{ mouth: 'laugh', eyes: 'happy', armR: [2.6, 0.25], handR: 'spread', armL: [0.3, 0.4] }, 'FELIZ'], [{ turn: 0.8, look: [0.6, -0.2], mouth: 'o', brows: 1, armR: [0.3, 2.3], armL: [0.2, 0.2] }, 'MIRA AL LADO'],
    [{ run: t * 17 + 1.2, mouth: 'scream', eyes: 'wide', worry: 1, brows: 1.4, sweat: 1, armL: [0.55, 1.75], armR: [0.95, 1.6], handL: 'fist', handR: 'fist', wind: -0.6 }, 'CORRE'], [{ mouth: 'scream', eyes: 'wide', worry: 1, brows: 1.6, sweat: 1, armL: [2.45, 0.35], armR: [2.45, 0.35], handL: 'spread', handR: 'spread' }, 'SUSTO'], [{ eyes: 'bored', mouth: 'flat', turn: -0.5, armL: [0.55, -1.5], armR: [0.55, -1.5], handL: 'fist', handR: 'fist' }, 'ABURRIDO']];
  P.forEach(([o, n], i) => { const x = 195 + (i % 3) * 345, y = 860 + Math.floor(i / 3) * 900; hero(ctx, x, y, 660, { t, seed: i, ...o }); hq.tag(ctx, x, y + 52, n, { size: 30 }); });
  return { subtitle: null };
}
