// Hornea los trece iris en assets/img/extract/: iris.webp (tinta, fibra y tono, para la escena) e iris-botones.webp (ya con color).
// Correrlo si cambia iris-pintor.js, iris-tipos.js o el color de una raza. Con el servidor en 8037, desde la raíz:
//   node assets/data/extract/hornear-iris.mjs [muestra.png id,id… tamaño]   (con muestra, no escribe las láminas)
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { dirname, join, resolve } from 'node:path';
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), { chromium } = createRequire(join(raiz, '_dev/package.json'))('playwright-core'), [, , sal, ids, n = '360'] = process.argv;
const b = await chromium.launch({ channel: 'chrome' }); try {
  const p = await b.newPage({ viewport: { width: 1480, height: 1120 } }); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('http://127.0.0.1:8037/assets/data/extract/hornear-iris.html'); await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 20000 });
  const todas = (await p.evaluate(() => document.body.dataset.ready)).split(','), L = sal ? (ids === 'todas' ? todas : ids.split(',')) : todas, t0 = Date.now(); for (const id of L) await p.evaluate(i => window.uno(i), id); console.log(L.length, 'iris en', Date.now() - t0, 'ms');
  if (sal) { await p.evaluate(([L, n]) => window.muestra(L, n), [L, +n]); await p.screenshot({ path: sal }); }
  else { mkdirSync(join(raiz, 'assets/img/extract'), { recursive: true }); for (const [k, d] of Object.entries(await p.evaluate(() => window.junta()))) { const x = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(join(raiz, 'assets/img/extract', k), x); console.log(k, Math.round(x.length / 1024), 'KB'); } }
} finally { await b.close(); }
