// node assets/data/balam/hornear.mjs [figura …]   con `python serve.py` corriendo.
// Requiere, una vez: npm i --prefix _dev playwright-core. Rehace assets/img/balam/murales/*.webp y assets/data/balam/murales.json. Sin argumentos, todo.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module'; import { tmpdir } from 'node:os';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '../../..'), { chromium } = createRequire(join(raiz, '_dev/package.json'))('playwright-core'), abierto = tmpdir() + '/balam-nav.txt';
const TALLA = { publico: 2.5, conejo: 7, mascaras: 4 }, b = existsSync(abierto) ? await chromium.connect(readFileSync(abierto, 'utf8')) : await chromium.launch({ channel: 'chrome' }), p = await b.newPage(); await p.goto('http://127.0.0.1:8037/assets/data/balam/hornear.html'); const arch = join(raiz, 'assets/data/balam/murales.json'), J = existsSync(arch) ? JSON.parse(readFileSync(arch, 'utf8')) : {};
const todos = await p.evaluate(async () => { window.H = await import('/assets/data/balam/horno.js'); return [...Object.keys(window.H.TODOS), 'publico', 'mascaras']; }), pide = process.argv.slice(2);
for (const n of pide.length ? pide : todos) { const t = Date.now(), { datos, url } = await p.evaluate(([n, k]) => window.H.hornea(n, k), [n, TALLA[n] || (n.startsWith('m-') ? 6 : 8)]), d = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(join(raiz, `assets/img/balam/murales/${n}.webp`), d); J[n] = datos; console.log(n, `${datos.w || ''}×${datos.h || ''}`, Math.round(d.length / 1024) + ' KB', Date.now() - t + ' ms'); }
writeFileSync(arch, JSON.stringify(J)); await p.close(); process.exit(0);
