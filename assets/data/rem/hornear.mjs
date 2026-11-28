// Hornea los vitrales de rem: cada obra completa y su recorte para las ventanas
// de la nave, con el mismo shared/components/rem/vitral.js corriendo en Chrome.
// Pintar los once en la página tardaría segundos; horneados, la escena solo carga imágenes.
//
// Requiere: python serve.py en la raíz (puerto 8037) y, una vez,
//   npm i --prefix _dev playwright-core
// Uso, desde la raíz: node assets/data/rem/hornear.mjs [obra ...]
// Sale assets/img/rem/vitral/<obra>.webp (1600 × 900) y <obra>-<ventana>.webp
// (solo la forma de la ventana que le toca, según obras.js), y en capas/ las
// etapas del taller (<obra>-1 color, -2 plomo o junta, -3 grisalla o bisel; 960 × 540).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const { chromium } = createRequire(join(root, '_dev/package.json'))('playwright-core');
const out = join(root, 'assets/img/rem/vitral');

// Proporción (ancho / alto) de las ventanas bajas de la nave: las de las naves
// laterales (4 × 7.35) y las del ábside (3.4 × 5.3).
const VENTANAS = { nave: 4.02 / 7.35, abside: 3.41 / 5.28 };

const { OBRAS } = await import('./obras.js');
const pick = process.argv.slice(2);
mkdirSync(join(out, 'capas'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:8037/assets/data/rem/hornear.html');
await page.waitForFunction(() => document.body.dataset.ready);
const save = (file, url) => writeFileSync(join(out, file), Buffer.from(url.split(',')[1], 'base64'));
for (const { id, ventana } of OBRAS.filter(o => !pick.length || pick.includes(o.id))) {
  const t0 = Date.now();
  const r = await page.evaluate(([id, v]) => window.hornear(id, v), [id, { [ventana]: VENTANAS[ventana] }]);
  save(`${id}.webp`, r.full);
  for (const [name, c] of Object.entries(r.crops)) save(`${id}-${name}.webp`, c.url);
  r.capas.forEach((url, i) => save(`capas/${id}-${i + 1}.webp`, url));
  console.log(`✓ ${id} (${Date.now() - t0} ms) · centro del recorte ${Object.values(r.crops).map(c => c.fx).join(' / ')}`);
}
await browser.close();
