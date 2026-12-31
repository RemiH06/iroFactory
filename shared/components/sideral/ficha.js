// sideral · la ficha del lugar donde se está: qué es, cómo se lee lo que se ve, de qué está hecho y con qué otros
// repositorios se relaciona. Las relaciones son botones que vuelan al otro extremo.
import { el, trozos, plural } from './kit.js';
import { texto, ESTADOS } from './fisica.js';
import { pintaEspectro } from './espectro.js';

export function creaFicha(caja, { mapa, sigue, resalta, alCambiar }) {
  caja.innerHTML = '<h1></h1><p class="dice"></p><p class="lee"></p><figure hidden><canvas width="720" height="104"></canvas><figcaption></figcaption></figure><details class="lazos" hidden><summary></summary><dl></dl></details>';
  const [h1, dice, lee, figura, lazos] = caja.children, [lienzo, pie] = figura.children, [cuantas, lista] = lazos.children; let de = null, espera = 0, sello = null;
  const luz = n => { // de qué estrella viene la luz y qué herramientas la absorben
    const hecho = n.cinturon ? [...new Set(n.hijos.flatMap(a => a.repo.hecho))] : n.repo?.hecho; if (!hecho?.length || !(n.tipo === 'sistema' || n.asteroide)) return null;
    return { hecho, elementos: mapa.datos.elementos, T: (n.asteroide ? n.padre : n).calor, dia: document.body.classList.contains('light') };
  };
  function llena(n) {
    const t = texto(n, mapa.cuando), r = n.tipo === 'sistema' || n.asteroide ? n.repo : null, estado = r && mapa.cuando === null && ESTADOS[r.estado], l = luz(n), grupos = new Map(), rs = mapa.lazos(n);
    h1.replaceChildren(...trozos(n.nombre)); dice.textContent = t.dice; lee.hidden = !t.lee; lee.textContent = `${estado ? estado + '. ' : ''}${r?.fork ? 'Es una copia (fork) de un repositorio ajeno. ' : ''}${t.lee}`;
    figura.hidden = !l; if (l) { pintaEspectro(lienzo, pie, l); lienzo.setAttribute('role', 'img'); lienzo.setAttribute('aria-label', 'Espectro con las líneas de sus herramientas, que se nombran abajo.'); }
    for (const z of rs) { const v = mapa.datos.verbos[z.tipo][z.sale ? 0 : 1]; if (!grupos.has(v)) grupos.set(v, []); grupos.get(v).push(z); }
    lazos.hidden = !rs.length; lazos.open = innerWidth > 760; cuantas.textContent = plural(rs.length, 'relación', 'relaciones'); lista.replaceChildren(...[...grupos].flatMap(([v, zs]) => [el('dt', { textContent: v }), el('dd', {}, ...zs.map(z => el('button', { type: 'button', textContent: z.otro.nombre, title: z.nota, onclick: () => sigue(n, z.otro), onpointerenter: () => resalta(z.otro), onpointerleave: () => resalta(null) })))]));
  }
  lazos.addEventListener('toggle', () => alCambiar()); // en un teléfono se abren con un toque
  return {
    pinta(n) { const s = mapa.cuando == null ? null : Math.floor(mapa.cuando * 4); if (de === n) { if (s !== sello) { sello = s; if (!caja.classList.contains('fuera')) llena(n); } return; } sello = s; const primera = !de; de = n; caja.classList.add('fuera'); clearTimeout(espera); espera = setTimeout(() => { llena(n); caja.classList.remove('fuera'); alCambiar(); }, primera ? 0 : 260); },
    viste() { const l = de && luz(de); if (l && !figura.hidden) pintaEspectro(lienzo, pie, l); },
  };
}
