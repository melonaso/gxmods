const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage();
  const base = 'file://' + process.cwd() + '/biblia/canal/canal.html';
  for (const [q, out] of [['m=perfil', 'perfil.png'], ['m=banner', 'banner.png']]) {
    await p.goto(base + '?' + q); await p.waitForFunction(() => document.title === 'listo');
    const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
    require('fs').writeFileSync('biblia/canal/' + out, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
