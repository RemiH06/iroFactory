// sideral · la superficie: al aterrizar, la documentación es HTML normal y el cielo del sistema queda arriba. Los README
// ya vienen limpios de `assets/data/sideral/leeme/`; donde no hay, se dice por qué y se enseña qué hay adentro.
import { el, trae, trozos, smooth, plural, fecha } from './kit.js';

const FUERA = { ajeno: 'Su README no es de esta cuenta: lo escribió quien imparte el curso. Por eso no se incluye aquí.', plantilla: 'Su README todavía es la plantilla con la que se creó el proyecto, así que no se incluye.', aparte: 'Su README no se incluye en esta página.' };
export function creaSuelo(caja, { mapa, cam, carpeta, lienzo }) {
  const doc = caja.appendChild(el('div', { className: 'doc' })), textos = new Map(), listos = new Set(), { datos } = mapa; let en = null, op = -1, firme = false;
  const pide = m => { const u = m.dato.doc; if (!textos.has(u)) textos.set(u, trae(carpeta + u, 'text').then(h => (listos.add(u), h)).catch(() => (textos.delete(u), null))); return textos.get(u); };
  const viste = (raiz = doc) => { const noche = !document.body.classList.contains('light'); raiz.querySelectorAll('source').forEach(s => { s.dataset.de ||= /dark/.test(s.media) ? 'noche' : /light/.test(s.media) ? 'dia' : 'todo'; s.media = s.dataset.de === 'todo' || (s.dataset.de === 'noche') === noche ? 'all' : 'not all'; }); }; // las imágenes con dos versiones siguen el modo de la página, no el del sistema
  function sinLeeme(m) {
    const { dato, repo } = m, c = [dato.archivos && plural(dato.archivos, 'archivo', 'archivos'), dato.subs && plural(dato.subs, 'carpeta', 'carpetas')].filter(Boolean).join(' y '), faltan = dato.archivos + dato.subs - (dato.lista?.length || 0), soloCarpetas = dato.lista?.length && dato.lista.every(x => x.endsWith('/'));
    return [el('h1', {}, ...trozos(dato.ruta || repo.nombre)), ...(dato.ruta ? [] : [el('p', { textContent: repo.dice })]), el('p', { textContent: `${dato.doc ? 'No se pudo cargar su README.' : FUERA[dato.motivo] || 'No tiene README.'} ${c ? `Adentro hay ${c}${dato.lista?.length ? soloCarpetas ? '. Sus carpetas son:' : ':' : '.'}` : ''}` }),
      ...(dato.lista?.length ? [el('ul', {}, ...dato.lista.map(x => el('li', { textContent: soloCarpetas ? x.slice(0, -1) : x })), ...(!soloCarpetas && faltan > 0 ? [el('li', { textContent: `y ${plural(faltan, 'archivo más', 'archivos más')}` })] : []))] : [])];
  }
  async function prepara(m) {
    if (en === m) return; en = m; caja.scrollTop = 0; const { dato, repo } = m, url = `https://github.com/${datos.usuario}/${repo.nombre}${dato.ruta ? `/tree/${repo.rama}/${encodeURIComponent(dato.ruta)}` : ''}`, espera = dato.doc && !listos.has(dato.doc); if (espera) { doc.lang = 'es-MX'; doc.replaceChildren(el('h1', {}, ...trozos(dato.ruta || repo.nombre)), el('p', { textContent: 'Su README viene en camino…' })); } // nunca queda a la vista el del lugar anterior
    const h = dato.doc && await pide(m); if (en !== m) return;
    const t = el('template'); if (h) t.innerHTML = h; else t.content.append(...sinLeeme(m)); viste(t.content);
    t.content.append(el('p', { className: 'origen' }, ...(h ? ['Este README es el de ', el('a', { href: url, textContent: `${repo.nombre}${dato.ruta ? '/' + dato.ruta : ''}` }), ` en GitHub, como estaba el ${fecha(datos.bajado)}.`] : [el('a', { href: url, textContent: dato.ruta ? 'Ver la carpeta en GitHub' : 'Ver el repositorio en GitHub' })])));
    doc.lang = h && dato.lang || 'es-MX'; doc.replaceChildren(t.content); caja.setAttribute('aria-label', `Documentación de ${m.nombre === 'README' || m.nombre === 'raíz' ? repo.nombre : m.nombre}`);
  }
  addEventListener('keydown', () => caja.classList.add('tecla'), { once: true, capture: true }); // al abrir un enlace directo el foco ya está en el texto: la marca espera a la primera tecla
  caja.addEventListener('click', e => { // los índices de un README bajan dentro de él; la dirección de la página es la del lugar
    const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); let id = a.getAttribute('href').slice(1); try { id = decodeURIComponent(id); } catch { /* se usa tal cual */ } const d = [...doc.querySelectorAll('[id]')].find(x => x.id === id); if (d) { d.tabIndex = -1; d.scrollIntoView(); d.focus({ preventScroll: true }); }
  });
  return {
    pide, prepara, viste: () => viste(), get en() { return en; }, get firme() { return firme; }, olvida() { op = -1; },
    pinta() {
      const o = en && en === cam.cerca.mundo ? smooth(.7, .99, cam.L) : 0; if (o === op) return; op = o; caja.style.visibility = o > 0 ? 'visible' : 'hidden'; caja.style.opacity = o; caja.style.transform = `translate3d(0,${((1 - o) * cam.H * .22).toFixed(2)}px,0)`;
      const f = o > .98; if (f === firme) return; firme = f; caja.classList.toggle('firme', f); document.body.classList.toggle('leyendo', f); if (f) caja.focus({ preventScroll: true }); else if (caja.contains(document.activeElement)) lienzo.focus({ preventScroll: true });
    },
  };
}
