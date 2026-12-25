// Hornea la pintura de empress: la misma de cobalto.js y paisaje.js, corriendo una
// vez en Chrome. Pintarla en cada visita tardaba de 4 a 9 s; horneada, la página
// solo carga imágenes. Hay que correrlo si cambia cobalto, flora, fenix, paisaje, monte,
// pincel, perfil o la luz del estudio (hornear.html).
//
// Requiere: python serve.py en la raíz (puerto 8037) y, una vez,
//   npm i --prefix _dev playwright-core
// Con Python y Pillow los dibujos se recomprimen (también sin pérdida) y pesan 40 % menos.
// Uso, desde la raíz: node assets/data/empress/hornear.mjs [pieza ...]
// Sale assets/img/empress/: jarron, fenix, biombo, recortes y cenefa-<franja>
// en .webp, y estudio.bin (el mapa de reflejos).
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const APRIETA = `import sys
from PIL import Image
f = sys.argv[1]; Image.open(f).convert('RGB').save(f, 'WEBP', lossless=True, quality=60, method=4)`;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const { chromium } = createRequire(join(root, '_dev/package.json'))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage();
await page.goto('http://127.0.0.1:8037/assets/data/empress/hornear.html');
await page.waitForFunction(() => document.body.dataset.ready);
const todas = (await page.evaluate(() => document.body.dataset.ready)).split(','), pide = process.argv.slice(2);
for (const pieza of pide.length ? pide : todas) {
  for (const [nombre, dato] of Object.entries(await page.evaluate(p => window.hornear(p), pieza))) {
    const b = Buffer.from(dato.split(',')[1], 'base64'), f = join(root, 'assets/img/empress', nombre); writeFileSync(f, b);
    if (pieza.endsWith('.webp') && spawnSync('python', ['-c', APRIETA, f]).status !== 0) console.warn('sin Pillow: queda la compresión de Chrome');
    console.log(nombre, (statSync(f).size / 1024).toFixed(0), 'KB');
  }
}
await browser.close();
