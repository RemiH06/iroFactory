// sideral · buscar en el ecosistema: por nombre, por área o por herramienta. Lo usan el salto y el catálogo.
import { plural } from './kit.js';
import { clase } from './fisica.js';

const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), palabras = s => llano(s).split(/[^a-z0-9#+.]+/).filter(Boolean);
export function creaIndice(mapa) {
  const { universo, astros, mundos, datos } = mapa, area = id => universo.hijos.find(a => a.id === id), por = Object.entries(datos.relaciones.reduce((o, [a, , b]) => { o[a] = (o[a] || 0) + 1; o[b] = (o[b] || 0) + 1; return o; }, {})), lazos = Object.fromEntries(por);
  const lugar = r => astros.find(s => s.repo === r) || mundos.find(w => w.asteroide && w.repo === r);
  const repos = datos.repos.map(r => ({ n: lugar(r), r, nombre: r.nombre, area: area(r.area), clase: clase(r), lazos: lazos[r.nombre] || 0 }));
  const entradas = [...repos.map(e => ({ ...e, pie: `${e.area.nombre}${e.n.asteroide ? ' · asteroide' : ''}`, dice: e.r.dice, hecho: e.r.hecho })), ...universo.hijos.map(a => ({ n: a, nombre: a.nombre, area: a, pie: `Área · ${plural(a.repos.length, 'repositorio', 'repositorios')}`, dice: a.dice })),
    ...astros.filter(s => s.cinturon).map(s => ({ n: s, nombre: s.nombre, area: s.padre, pie: `${s.padre.nombre} · cinturón de ${plural(s.hijos.length, 'entrega', 'entregas')}`, dice: s.cinturon.dice })), ...mundos.filter(w => w.dato.doc && w.dato.ruta).map(w => ({ n: w, nombre: `${w.repo.nombre}/${w.dato.ruta}`, area: w.padre.padre, pie: 'Carpeta con README', dice: '', carpeta: true }))];
  for (const e of entradas) { e.L = llano(e.nombre); e.P = palabras(e.nombre.replace(/([a-z])([A-Z])/g, '$1 $2')); e.H = (e.hecho || []).map(llano); e.D = palabras(e.dice); e.A = llano(e.area.nombre); }
  function puntos(e, t) { // cuánto se parece una entrada a una palabra buscada; 0 si no aparece
    if (e.L === t) return 100; if (e.L.startsWith(t)) return 80; if (e.P.some(p => p.startsWith(t))) return 64; if (e.L.includes(t)) return 50; if (e.H.some(h => h === t)) return 44; if (t.length > 1 && e.H.some(h => h.startsWith(t))) return 36; if (e.r && e.A.startsWith(t)) return 26; if (t.length > 2 && e.D.some(p => p.startsWith(t))) return 16;
    if (t.length < 3) return 0; let i = 0; for (const c of e.L) if (c === t[i]) i++; return i === t.length ? 6 : 0; // las letras en orden, aunque falten algunas
  }
  return {
    repos, llano,
    busca(q, soloRepos) { const ts = palabras(q); if (!ts.length) return []; return entradas.filter(e => !soloRepos || e.r).map(e => { let s = 0; for (const t of ts) { const p = puntos(e, t); if (!p) return null; s += p; } return { e, s: s / ts.length + (e.r ? Math.min(6, e.lazos * .4) + (e.r.commits90 ? 2 : 0) : e.carpeta ? -14 : 4) }; }).filter(Boolean).sort((a, b) => b.s - a.s || a.e.nombre.localeCompare(b.e.nombre)).map(x => x.e); },
    porQue(e, q) { const ts = palabras(q); return (e.hecho || []).filter(h => ts.some(t => t.length > 1 && llano(h).startsWith(t))); }, // las herramientas que coinciden, para decir por qué salió
  };
}
