// sideral · la Norma: qué debe tener todo repositorio y cuántos cumplen, con la plantilla `doc-norm`. La lista de lo que
// le falta a cada uno se ve según `NORMA_DETALLE`, en `assets/data/sideral/curado.js`.
import { mount } from '../doc-norm/doc-norm.js';

const TIENE = { dice: r => !!r.descrito, leeme: r => !!r.mundos[0].doc, licencia: r => !!r.licencia };
export function creaNorma(hoja, { mapa, cam, vuelaA, universoYa, señala, despierta, dirige }) {
  const { datos, busca, universo } = mapa, { reglas, detalle } = datos.norma, detail = detalle === 'siempre' || detalle === 'local' && /^(localhost|127\.|\[::1\])/.test(location.hostname), señas = new Map(); let faltan = [];
  const util = mount({
    el: hoja.querySelector('[data-pieza="norma"]'), detail, words: { one: 'repositorio', many: 'repositorios' }, groups: datos.areas.map(a => ({ id: a.id, name: a.nombre })), rules: reglas.map(r => ({ id: r.id, name: r.nombre, asks: r.pide, skip: r.menos })),
    items: datos.repos.filter(r => !r.fork).sort((a, b) => a.nombre.localeCompare(b.nombre)).map(r => ({ id: r.nombre, name: r.nombre, group: r.area, url: `https://github.com/${datos.usuario}/${r.nombre}`, has: Object.fromEntries(reglas.map(x => [x.id, TIENE[x.id](r)])) })),
    onPoint: id => señala(id && busca(id)), onGo: id => cam && vuelaA(busca(id)), onPick(regla, ids) { dirige(regla || ''); faltan = regla ? ids.map(busca) : []; señas.clear(); faltan.forEach((n, i) => señas.set(n, 100 - i)); if (cam && faltan.length && cam.nivel !== universo) universoYa(); despierta(); },
  });
  hoja.querySelector('[data-pieza="aviso"]').hidden = !(detail && detalle === 'local');
  const lamina = cam && { señas, get atenua() { return faltan.length ? .5 : 0; }, traza(g) { if (cam.nivel === universo) for (const n of faltan) { const p = g.en(n.pos); if (p) g.aro(p, 7, { ancho: 1.2 }); } } };
  return { lamina, entra(arg) { util.pick(arg || null); }, sale() { señala(null); }, markdown: util.markdown };
}
