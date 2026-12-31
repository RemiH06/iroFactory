// sideral · la superficie: al aterrizar, la documentación es HTML normal y el cielo del sistema queda arriba. Los README
// ya vienen limpios de `assets/data/sideral/leeme/`; donde no hay, se dice por qué y se enseña qué hay adentro.
import { el, trae, trozos, smooth, plural, fecha } from './kit.js';

const FUERA = { plantilla: 'Su README todavía es la plantilla con la que se creó el proyecto, así que no se incluye.', aparte: 'Su README no se incluye en esta página.' };
export function creaTextos({ datos, carpeta }) { // de un lugar a su documentación; lo usan el suelo y el catálogo
  const textos = new Map(), listos = new Set();
  const pide = m => { const u = m.dato.doc; if (!textos.has(u)) textos.set(u, trae(carpeta + u, 'text').then(h => (listos.add(u), h)).catch(() => (textos.delete(u), null))); return textos.get(u); };
  const viste = raiz => { const noche = !document.body.classList.contains('light'); raiz.querySelectorAll('source').forEach(s => { s.dataset.de ||= /dark/.test(s.media) ? 'noche' : /light/.test(s.media) ? 'dia' : 'todo'; s.media = s.dataset.de === 'todo' || (s.dataset.de === 'noche') === noche ? 'all' : 'not all'; }); }; // las imágenes con dos versiones siguen el modo de la página, no el del sistema
  function sinLeeme(m) {
    const { dato, repo } = m, c = [dato.archivos && plural(dato.archivos, 'archivo', 'archivos'), dato.subs && plural(dato.subs, 'carpeta', 'carpetas')].filter(Boolean).join(' y '), faltan = dato.archivos + dato.subs - (dato.lista?.length || 0), soloCarpetas = dato.lista?.length && dato.lista.every(x => x.endsWith('/'));
    return [el('h1', {}, ...trozos(dato.ruta || repo.nombre)), ...(dato.ruta ? [] : [el('p', { textContent: repo.dice })]), el('p', { textContent: `${dato.doc ? 'No se pudo cargar su README.' : FUERA[dato.motivo] || 'No tiene README.'} ${c ? `Adentro hay ${c}${dato.lista?.length ? soloCarpetas ? '. Sus carpetas son:' : ':' : '.'}` : ''}` }),
      ...(dato.lista?.length ? [el('ul', {}, ...dato.lista.map(x => el('li', { textContent: soloCarpetas ? x.slice(0, -1) : x })), ...(!soloCarpetas && faltan > 0 ? [el('li', { textContent: `y ${plural(faltan, 'archivo más', 'archivos más')}` })] : []))] : [])];
  }
  async function contenido(m) {
    const { dato, repo } = m, url = `https://github.com/${datos.usuario}/${repo.nombre}${dato.ruta ? `/tree/${repo.rama}/${encodeURIComponent(dato.ruta)}` : ''}`, h = dato.doc && await pide(m), t = el('template'); if (h) t.innerHTML = h; else t.content.append(...sinLeeme(m)); viste(t.content);
    t.content.append(el('p', { className: 'origen' }, ...(h ? ['Este README es el de ', el('a', { href: url, textContent: `${repo.nombre}${dato.ruta ? '/' + dato.ruta : ''}` }), ` en GitHub, como estaba el ${fecha(datos.bajado)}.${!dato.ruta && repo.autor ? ` Lo escribió ${repo.autor}.` : ''}`] : [el('a', { href: url, textContent: dato.ruta ? 'Ver la carpeta en GitHub' : 'Ver el repositorio en GitHub' })]))); return t.content;
  }
  function interno(e, doc) { // los índices de un README bajan dentro de él; la dirección de la página es la del lugar
    const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); let id = a.getAttribute('href').slice(1); try { id = decodeURIComponent(id); } catch { /* se usa tal cual */ } const d = [...doc.querySelectorAll('[id]')].find(x => x.id === id); if (d) { d.tabIndex = -1; d.scrollIntoView(); d.focus({ preventScroll: true }); }
  }
  return { pide, viste, contenido, interno, listo: m => !m.dato.doc || listos.has(m.dato.doc) };
}

export function creaSuelo(caja, { cam, textos, lienzo }) {
  const indice = caja.appendChild(el('nav', { className: 'indice', hidden: true, ariaLabel: 'Contenido de este README' })), doc = caja.appendChild(el('div', { className: 'doc' })); let titulos = [], en = null, falto = false, op = -1, firme = false;
  async function prepara(m) {
    if (en === m && !falto) return; en = m; falto = false; /* si no bajó, al volver se pide otra vez */ caja.scrollTop = 0; const { dato, repo } = m; if (!textos.listo(m)) { doc.lang = 'es-MX'; doc.replaceChildren(el('h1', {}, ...trozos(dato.ruta || repo.nombre)), el('p', { textContent: 'Su README viene en camino…' })); indexa(); } // nunca queda a la vista el del lugar anterior
    const c = await textos.contenido(m); if (en !== m) return; falto = !textos.listo(m); doc.lang = dato.doc && dato.lang || 'es-MX'; doc.replaceChildren(c); indexa(); caja.setAttribute('aria-label', `Documentación de ${m.nombre === 'README' || m.nombre === 'raíz' ? repo.nombre : m.nombre}`);
  }
  function indexa() { // un README largo lleva índice: al lado si cabe, y si no, arriba y plegado
    let hs = [...doc.querySelectorAll('h1[id], h2[id], h3[id]')].filter(h => h !== doc.querySelector('h1') && h.textContent.trim()); if (hs.length > 40) { const n = [...new Set(hs.map(h => h.tagName))].sort().slice(0, 2); hs = hs.filter(h => n.includes(h.tagName)); } if (hs.length > 40) hs = hs.filter(h => h.tagName === hs.map(x => x.tagName).sort()[0]);
    titulos = hs.length >= 6 ? hs : []; indice.hidden = !titulos.length; caja.classList.toggle('con-indice', !!titulos.length); indice.classList.remove('abre'); indice.replaceChildren(); if (!titulos.length) return; const base = Math.min(...hs.map(h => +h.tagName[1])), boton = el('button', { type: 'button', textContent: 'Contenido', onclick: () => boton.setAttribute('aria-expanded', indice.classList.toggle('abre')) }); boton.setAttribute('aria-expanded', false);
    indice.append(boton, el('ol', { lang: doc.lang }, ...hs.map(h => { const li = el('li', {}, el('a', { href: '#' + encodeURIComponent(h.id), textContent: h.textContent.trim(), onclick: () => { indice.classList.remove('abre'); boton.setAttribute('aria-expanded', false); } })); li.style.setProperty('--n', +h.tagName[1] - base); return li; }))); sigue();
  }
  let espera = 0; const sigue = () => { espera = 0; if (!titulos.length) return; const y = caja.getBoundingClientRect().top + 110; let k = -1; for (const [i, h] of titulos.entries()) { if (h.getBoundingClientRect().top > y) break; k = i; } indice.querySelectorAll('a').forEach((a, i) => { if (i !== k) return a.removeAttribute('aria-current'); if (a.hasAttribute('aria-current')) return; a.setAttribute('aria-current', 'true'); const l = a.closest('ol'), t = a.offsetTop - l.offsetTop; if (t < l.scrollTop || t > l.scrollTop + l.clientHeight - 40) l.scrollTop = t - l.clientHeight / 2; }); };
  caja.addEventListener('scroll', () => { espera ||= requestAnimationFrame(sigue); }, { passive: true });
  addEventListener('keydown', () => caja.classList.add('tecla'), { once: true, capture: true }); // al abrir un enlace directo el foco ya está en el texto: la marca espera a la primera tecla
  caja.addEventListener('click', e => textos.interno(e, doc));
  return {
    prepara, viste: () => textos.viste(doc), get en() { return en; }, get firme() { return firme; }, olvida() { op = -1; },
    pinta() {
      const o = en && en === cam.cerca.mundo ? smooth(.7, .99, cam.L) : 0; if (o === op) return; op = o; caja.style.visibility = o > 0 ? 'visible' : 'hidden'; caja.style.opacity = o; caja.style.transform = `translate3d(0,${((1 - o) * cam.H * .22).toFixed(2)}px,0)`;
      const f = o > .98; if (f === firme) return; firme = f; caja.classList.toggle('firme', f); document.body.classList.toggle('leyendo', f); if (f) caja.focus({ preventScroll: true }); else if (caja.contains(document.activeElement)) lienzo.focus({ preventScroll: true });
    },
  };
}
