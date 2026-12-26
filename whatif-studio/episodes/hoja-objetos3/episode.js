// Hoja de objetos de cine3.js, para revisarlos: bash tools/qa/pv.sh hoja-objetos3 0.5,3.5,6.5 out/qa/x.jpg
import * as C3 from '../../engine2d/cine3.js';
export function draw(ctx, C, { local: t }) {
  C3.espacio(ctx, t);
  if (t < 3) { C3.globo(ctx, 540, 520, 440, { lon0: -160, lat0: 20, hi: { 'United States of America': '#f2c14e' }, t }); C3.monarca(ctx, 300, 1300, 460, 1); C3.monarca(ctx, 800, 1200, 200, 0.5, 0.3); C3.monarca(ctx, 700, 1450, 60); C3.monarca(ctx, 850, 1450, 30); C3.perro(ctx, 300, 1860, 300, t); C3.perro(ctx, 640, 1860, 260, t, { triste: 1, dir: -1, c: '#5b4636' }); }
  else if (t < 6) { ctx.fillStyle = '#0d6d92'; ctx.fillRect(0, 0, 1080, 1920); C3.medusa(ctx, 420, 500, 280, t); C3.medusa(ctx, 860, 1150, 110, t, { seed: 3 }); C3.medusa(ctx, 200, 1500, 50, t, { seed: 5 }); C3.casita(ctx, 700, 1850, 420, { nieve: 0.6, luz: 1 }); }
  else { ctx.fillStyle = '#e8a87a'; ctx.fillRect(0, 0, 1080, 1920); C3.hongo(ctx, t, 540, 1300, 900, 1, { b: 0.5 }); C3.rayo(ctx, 500, 500, 560, 1200, { a: 0.8 }); C3.lancha(ctx, 540, 1650, 800, {}); C3.flota(ctx, t, 540, 1730, 800); }
}
