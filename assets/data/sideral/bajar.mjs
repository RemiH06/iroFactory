// Baja lo público de github.com/RemiH06, lo junta con lo curado y escribe `universo.json` y `leeme/`.
// Uso: node assets/data/sideral/bajar.mjs   (después, `python assets/data/sideral/hornear.py` si cambió algún repo)
// Necesita `gh` con sesión, solo por el límite de peticiones: el token vive en memoria y solo va a api.github.com. La
// lista de repositorios se pide SIN credenciales, así que uno privado no puede colarse, y de los commits solo se
// guardan cuentas por mes, nunca autores. La lista de nombres que no se publican está en `_dev/`, fuera de git:
// sin ella el script no corre.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { USUARIO, PORTAFOLIO, AREAS, CINTURONES, REPOS, SIN_LEEME, VERBOS, RELACIONES, EFECTOS, EFECTO_DE, INSIGNIAS, CONSTELACIONES, BITACORA, NORMA, NORMA_DETALLE } from './curado.js';
import { FAMILIAS, ALIAS } from './elementos.js';
import { limpia } from './limpiar.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), privado = JSON.parse(fs.readFileSync(path.join(aqui, '../../../_dev/sideral/privado.json'), 'utf8'));
const NOMBRES = new RegExp(privado.nombres, 'i'), ARCHIVOS = new RegExp(privado.archivos, 'i'), fallas = [];
const token = (await promisify(execFile)('gh', ['auth', 'token'])).stdout.trim();
const insiste = async f => { for (let i = 1; ; i++) try { return await f(); } catch (e) { if (i === 4) throw e; await new Promise(s => setTimeout(s, 400 * i)); } };
const api = (ruta, { accept = 'application/vnd.github+json', body } = {}) => insiste(async () => {
  const r = await fetch('https://api.github.com/' + ruta, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { accept, authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(r.status + ' ' + ruta); return r.text();
});
const consulta = async q => { const r = JSON.parse(await api('graphql', { body: { query: `{${q}}` } })); if (r.errors) throw new Error(JSON.stringify(r.errors).slice(0, 300)); return r.data; };
const crudo = (repo, rama, archivo) => insiste(async () => { const r = await fetch(`https://raw.githubusercontent.com/${USUARIO}/${repo}/${rama}/${archivo.split('/').map(encodeURIComponent).join('/')}`, { signal: AbortSignal.timeout(20000) }); return r.ok ? r.text() : null; });
const aLaVez = async (xs, n, f) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < xs.length) { const x = xs[i++]; await f(x); } })); };
const porTandas = (xs, n) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ── 1. La lista, sin credenciales ──
const lista = await insiste(async () => (await fetch(`https://api.github.com/users/${USUARIO}/repos?per_page=100&type=owner`)).json());
if (!Array.isArray(lista)) throw new Error('GitHub no dio la lista: ' + JSON.stringify(lista).slice(0, 200));
const publicos = lista.filter(r => !r.private), hay = new Set(publicos.map(r => r.name)), hoy = new Date(), hace90 = new Date(hoy - 90 * 864e5).toISOString();
for (const r of publicos) if (!REPOS[r.name]) fallas.push(`Falta curar ${r.name}: agrégalo a REPOS en curado.js.`);
for (const n of Object.keys(REPOS)) if (!hay.has(n)) fallas.push(`${n} está curado pero ya no es público (o cambió de nombre).`);
const ficha = {}; for (const p of await (await fetch(PORTAFOLIO)).json()) { const n = p.github?.split('/').pop()?.toLowerCase(); if (n) ficha[n] = p; }

// ── 2. Carpetas y commits ──
const arbol = {}, meses = {};
await aLaVez(porTandas(publicos, 12), 3, async t => {
  const d = await consulta(t.map((r, i) => `r${i}: repository(owner:"${USUARIO}", name:"${r.name}"){name isPrivate object(expression:"HEAD:"){... on Tree{entries{name type object{... on Tree{entries{name type}}}}}}}`).join('\n'));
  for (const r of Object.values(d)) if (!r.isPrivate) arbol[r.name] = r.object?.entries || [];
});
await aLaVez(publicos, 6, async r => { // solo la fecha de cada commit
  const m = meses[r.name] = { total: 0, recientes: 0, por: {}, primero: null };
  for (let sigue = '', mas = true; mas;) {
    const h = (await consulta(`r: repository(owner:"${USUARIO}", name:"${r.name}"){defaultBranchRef{target{... on Commit{history(first:100${sigue}){totalCount pageInfo{hasNextPage endCursor} nodes{committedDate}}}}}}`)).r.defaultBranchRef?.target.history; if (!h) break;
    m.total = h.totalCount; for (const { committedDate: f } of h.nodes) { m.por[f.slice(0, 7)] = (m.por[f.slice(0, 7)] || 0) + 1; if (f >= hace90) m.recientes++; if (!m.primero || f < m.primero) m.primero = f; }
    mas = h.pageInfo.hasNextPage; sigue = `, after:"${h.pageInfo.endCursor}"`;
  }
});

// ── 3. Cada carpeta de primer nivel es un mundo, y lo que más tiene adentro dice de qué es ──
const EXT = { datos: /\.(csv|tsv|json|parquet|xlsx?|sql|cql|rdata|pkl|npy|db|sqlite|xml|txt)$/i, papel: /\.(md|qmd|pdf|docx?|pptx?|html?|css|svg|png|jpe?g|webp|gif|ttf|otf|woff2?)$/i };
const esLeeme = n => /^readme(\.(md|markdown|txt|rst))?$/i.test(n), porBajar = [];
function mundo(r, ruta, hijos) {
  const sub = hijos.filter(h => h.type === 'tree' && !h.name.startsWith('.')), arch = hijos.filter(h => h.type === 'blob'), n = { datos: 0, papel: 0, codigo: 0 };
  for (const a of arch) n[EXT.datos.test(a.name) ? 'datos' : EXT.papel.test(a.name) ? 'papel' : 'codigo']++;
  const leeme = arch.find(a => esLeeme(a.name)), que = !ruta && leeme ? 'agua' : n.datos > Math.max(n.papel, n.codigo) ? 'gas' : n.papel > n.codigo ? 'hielo' : 'roca', m = { ruta, que, subs: sub.length, archivos: arch.length };
  const motivo = ruta ? SIN_LEEME[`${r.name}/${ruta}`] : REPOS[r.name]?.sinLeeme;
  if (leeme && motivo) m.motivo = motivo; else if (leeme) { m.doc = `${slug(r.name)}${ruta ? '--' + slug(ruta) : ''}.html`; porBajar.push({ r, ruta, archivo: (ruta ? ruta + '/' : '') + leeme.name, m }); }
  // Lo que se enseña cuando no hay README. De los cursos solo van las carpetas: sus archivos traen nombres de otras personas.
  if (!m.doc) m.lista = [...sub.map(h => h.name + '/'), ...(REPOS[r.name]?.area === 'academico' ? [] : arch.map(h => h.name).filter(h => !h.startsWith('.') && !esLeeme(h)))].filter(h => !ARCHIVOS.test(h) && !NOMBRES.test(h)).slice(0, 40);
  return m;
}
const repos = publicos.filter(r => REPOS[r.name]).map(r => {
  const c = REPOS[r.name], p = ficha[r.name.toLowerCase()], m = meses[r.name], e = arbol[r.name] || [], hecho = c.hecho || [...new Set([...(p?.lenguajes || []), ...(p?.herramientas || [])])].map(x => ALIAS[x] || x);
  if (!p && !c.area) fallas.push(`${r.name} no está en el portafolio y no tiene área.`); if (!p && !c.hecho) fallas.push(`${r.name} no está en el portafolio y no dice de qué está hecho.`);
  return {
    nombre: r.name, area: p?.categoria || c.area, dice: c.dice, dentro: c.dentro, autor: c.autor, estado: r.archived ? 'Archived' : p?.status, fork: r.fork || undefined, rama: r.default_branch, sitio: r.homepage ? r.homepage.replace(/^(?!https?:)/, 'https://') : undefined,
    descrito: !!r.description?.trim() || undefined, licencia: r.license ? r.license.spdx_id === 'NOASSERTION' ? 'propia' : r.license.spdx_id : undefined,
    kb: r.size, primero: [r.created_at.slice(0, 10), m.primero?.slice(0, 10) || '9'].sort()[0], ultimo: r.pushed_at.slice(0, 10), commits: m.total, commits90: m.recientes, meses: Object.fromEntries(Object.entries(m.por).sort()), hecho,
    mundos: [mundo(r, '', e), ...e.filter(x => x.type === 'tree' && !x.name.startsWith('.') && !NOMBRES.test(x.name)).map(d => mundo(r, d.name, d.object?.entries || []))],
  };
});

// ── 4. Los README: limpios, sin insignias y revisados contra la lista privada ──
const carpeta = path.join(aqui, 'leeme'), insignias = new Set(); fs.rmSync(carpeta, { recursive: true, force: true }); fs.mkdirSync(carpeta, { recursive: true });
await aLaVez(porBajar, 5, async ({ r, ruta, archivo, m }) => {
  let h = await api(`repos/${USUARIO}/${r.name}/contents/${archivo.split('/').map(encodeURIComponent).join('/')}`, { accept: 'application/vnd.github.html' });
  if (h.includes(`${USUARIO}/ReadMyWidgets/main/badges/`) && r.name !== 'ReadMyWidgets') insignias.add(r.name);
  for (const [a, b] of Object.entries(privado.cambia)) h = h.replaceAll(new RegExp(a, 'gi'), b);
  for (const x of privado.borra[r.name] || []) h = h.replace(new RegExp(x, 'g'), '');
  h = limpia(h, { usuario: USUARIO, repo: r.name, rama: r.default_branch, dir: ruta });
  if (NOMBRES.test(h)) { fallas.push(`El README de ${r.name}/${ruta} trae un nombre de la lista privada: no se incluye.`); delete m.doc; m.motivo = 'aparte'; return; }
  const t = h.replace(/<pre[\s\S]*?<\/pre>|<[^>]+>/g, ' ').toLowerCase(), veces = re => (t.match(re) || []).length; if (veces(/\b(the|and|with|is|for)\b/g) > veces(/\b(el|la|los|con|que|para)\b/g)) m.lang = 'en'; // para que un lector de pantalla lo pronuncie bien
  fs.writeFileSync(path.join(carpeta, m.doc), h);
});

// ── 5. Toda relación se comprueba en el archivo que dice probarla ──
await aLaVez(RELACIONES, 8, async ([a, , b, , prueba, seña]) => {
  for (const n of [a, b]) if (!hay.has(n)) return fallas.push(`Relación con un repositorio que no es público: ${n}.`);
  const r = publicos.find(x => x.name === a), t = prueba === 'descripción' ? r.description : await crudo(a, r.default_branch, prueba);
  if (!t) return fallas.push(`${a} → ${b}: no existe ${prueba}.`); if (!new RegExp(seña || b, 'i').test(t)) fallas.push(`${a} → ${b}: ${prueba} no nombra a ${seña || b}.`);
});

// Cada dependencia dice qué pasa si falta la otra, y lo curado a mano solo nombra repositorios que existen.
const efectoDe = ([a, tipo, b]) => EFECTOS[`${a} > ${b}`] || EFECTO_DE[tipo], pares = new Set(RELACIONES.map(([a, , b]) => `${a} > ${b}`));
for (const r of RELACIONES) { const e = efectoDe(r); if (!e) fallas.push(`${r[0]} → ${r[2]}: falta su efecto en EFECTOS.`); else if (!['detiene', 'pierde', 'nada'].includes(e[0]) || !e[1]) fallas.push(`${r[0]} → ${r[2]}: efecto «${e[0]}» no reconocido.`); }
for (const k of Object.keys(EFECTOS)) if (!pares.has(k)) fallas.push(`EFECTOS habla de «${k}», que no es una relación.`);
for (const c of CONSTELACIONES) for (const [n, frase] of c.paradas) if (!hay.has(n) || !frase) fallas.push(`La constelación «${c.nombre}» pasa por ${n}, que no es público o no tiene frase.`);
const conCommits = new Set(repos.flatMap(r => Object.keys(r.meses))); for (const m of Object.keys(BITACORA)) if (!conCommits.has(m)) fallas.push(`La bitácora tiene una nota en ${m}, un mes sin commits.`);
const cinturones = CINTURONES.map(c => ({ ...c })), destinos = new Set([...hay, ...cinturones.map(c => c.id)]);
for (const r of repos) { if (r.dentro && !destinos.has(r.dentro)) fallas.push(`${r.nombre} está dentro de ${r.dentro}, que no existe.`); if (!AREAS.some(a => a.id === r.area)) fallas.push(`${r.nombre}: el área ${r.area} no existe.`); }

// ── 6. Elementos: a cada uno, un lugar fijo en el espectro donde no se encime con los que lo acompañan ──
const simbolo = {}, familia = {}; for (const [f, [, xs]] of Object.entries(FAMILIAS)) for (const [n, s] of Object.entries(xs)) { simbolo[n] = s; familia[n] = f; }
const usados = [...new Set(repos.flatMap(r => r.hecho))], grupos = [...repos.map(r => r.hecho), ...cinturones.map(c => [...new Set(repos.filter(r => r.dentro === c.id).flatMap(r => r.hecho))])], juntos = Object.fromEntries(usados.map(x => [x, new Set(grupos.filter(g => g.includes(x)).flat().filter(y => y !== x))])), LUGARES = 15, lugar = {}, cuantos = Array(LUGARES).fill(0);
for (const x of usados) if (!simbolo[x]) fallas.push(`${x} no tiene símbolo en elementos.js.`);
for (let quedan = new Set(usados); quedan.size;) { // coloreo: primero el que tiene menos lugares libres
  const libres = x => { const o = new Set([...juntos[x]].map(y => lugar[y])); return [...Array(LUGARES).keys()].filter(i => !o.has(i)); };
  const x = [...quedan].sort((a, b) => libres(a).length - libres(b).length || juntos[b].size - juntos[a].size || a.localeCompare(b))[0], l = libres(x).sort((a, b) => cuantos[a] - cuantos[b] || Math.abs(a - 7) - Math.abs(b - 7));
  if (!l.length) fallas.push(`${x} no cabe en el espectro sin encimarse.`); lugar[x] = l[0] ?? 0; cuantos[lugar[x]]++; quedan.delete(x);
}
const vez = Array(LUGARES).fill(0), elementos = Object.fromEntries(usados.sort((a, b) => a.localeCompare(b)).map(x => [x, { s: simbolo[x], f: familia[x], x: +((lugar[x] + .5 + (vez[lugar[x]]++ % 5 - 2) * .06) / LUGARES).toFixed(4) }]));

fs.writeFileSync(path.join(aqui, 'universo.json'), JSON.stringify({ usuario: USUARIO, bajado: hoy.toISOString().slice(0, 10), areas: AREAS.filter(a => repos.some(r => r.area === a.id)), cinturones, repos, verbos: VERBOS, relaciones: RELACIONES.map(r => [...r.slice(0, 5), ...(efectoDe(r) || ['nada', ''])]), insignias: { ...INSIGNIAS, en: [...insignias].sort() }, constelaciones: CONSTELACIONES, bitacora: BITACORA, norma: { reglas: NORMA, detalle: NORMA_DETALLE }, familias: Object.fromEntries(Object.entries(FAMILIAS).map(([f, [t]]) => [f, t])), elementos }));
console.log(`${repos.length} repositorios · ${repos.reduce((s, r) => s + r.mundos.length, 0)} mundos · ${fs.readdirSync(carpeta).length} README (${(fs.readdirSync(carpeta).reduce((s, f) => s + fs.statSync(path.join(carpeta, f)).size, 0) / 1024).toFixed(0)} KB) · ${RELACIONES.length} relaciones · ${usados.length} elementos · ${repos.reduce((s, r) => s + r.commits, 0)} commits`);
for (const a of AREAS) console.log(a.nombre.padEnd(14), repos.filter(r => r.area === a.id).map(r => r.nombre + (r.dentro ? '*' : '')).join(' '));
if (fallas.length) { console.error('\nPor resolver:\n · ' + fallas.join('\n · ')); process.exitCode = 1; }
