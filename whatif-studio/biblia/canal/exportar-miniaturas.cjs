// Exporta las miniaturas de Jonás (biblia/canal/miniatura-jonas.html) a JPG 1920×1080 (YouTube pide menos de 2 MB).
// Uso: node biblia/canal/exportar-miniaturas.cjs [jonas|navidad|david]   (sin argumento: jonas)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error('error en la página:', e.message));
  const ep = process.argv[2] || 'jonas', MS = { jonas: ['pez', 'tormenta', 'enojo'], navidad: ['pesebre', 'regalo', 'cruz'], david: ['honda', 'altura', 'piedras'] }[ep];
  const base = 'file://' + process.cwd() + `/biblia/canal/miniatura-${ep}.html`;
  for (const m of MS) {
    await p.goto(base + '?m=' + m);
    await p.waitForFunction(() => document.title === 'listo', null, { timeout: 30000 });
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.92));
    const out = `biblia/canal/miniatura-${ep}-${m}.jpg`;
    require('fs').writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
    console.log(out);
  }
  await b.close();
})();
