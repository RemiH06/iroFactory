// node assets/data/gallery/tarjetas.mjs [tema … galeria travesia]   con `python serve.py` corriendo.
// Rehace assets/img/tarjetas/<tema>.jpg, la imagen que sale al compartir cada página. Sin argumentos, todas.
// Requiere, una vez: npm i --prefix _dev playwright-core. Volver a correrlo si cambia un proun o entra un tema.
import { mkdirSync, statSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
import { THEMES } from './themes.js';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '../../..'), sale = join(raiz, 'assets/img/tarjetas'), { chromium } = createRequire(join(raiz, '_dev/package.json'))('playwright-core'); mkdirSync(sale, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }), pide = process.argv.slice(2), todas = [...THEMES.map(t => t.id), 'galeria', 'travesia'];
for (const id of pide.length ? pide : todas) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); p.on('pageerror', e => console.log(id, 'ERROR', e.message)); await p.goto(`http://127.0.0.1:8037/assets/data/gallery/tarjetas.html#${id}`); await p.waitForSelector('body[data-lista]', { timeout: 30000 }); await p.waitForTimeout(150);
  const path = join(sale, id + '.jpg'); await p.screenshot({ path, type: 'jpeg', quality: 82 }); console.log(id, Math.round(statSync(path).size / 1024) + ' KB'); await p.close();
}
await b.close();
