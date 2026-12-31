// sideral · Constelaciones: unir estrellas para contar algo con ellas. Elegir, escribir y compartir es de la plantilla
// `doc-route`; aquí se traza la figura en el cielo, se vuela de parada en parada y, al editar, se agregan tocándolas.
import { smooth, quieto } from './kit.js';
import { mount } from '../doc-route/doc-route.js';

export function creaRutas(hoja, { mapa, cam, indice, universoYa, vuelaA, señala, despierta, dirige }) {
  const { datos, busca, universo } = mapa, señas = new Map(), todas = [...mapa.astros.filter(s => s.repo), ...mapa.mundos.filter(w => w.asteroide)]; let paradas = [], figura = '', t = 9, va = -1, editando = false;
  const util = mount({
    el: hoja.querySelector('[data-pieza="rutas"]'), store: 'sideral-constelaciones', word: { one: 'constelación', many: 'constelaciones', new: 'Trazar otra' }, hint: cam ? 'Toca una estrella para agregarla o quitarla. También puedes elegirla de la lista.' : '',
    stops: [...indice.repos].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(e => ({ id: e.nombre, name: e.nombre, url: `https://github.com/${datos.usuario}/${e.nombre}` })), presets: datos.constelaciones.map(c => ({ id: c.id, name: c.nombre, text: c.dice, stops: c.paradas })),
    onAddress: a => dirige(a), linkTo: a => `${location.origin}${location.pathname}#cuaderno/constelaciones/${a}`, onPoint: id => señala(id && busca(id)), onGo: id => cam && vuelaA(busca(id)),
    onShow(r, { editing, at }) { const antes = paradas; paradas = (r?.stops || []).map(([id]) => busca(id)); señas.clear(); paradas.forEach((n, i) => señas.set(n, i === at ? 1e3 : 500 - i)); if (!editing && (r?.name || '') + r?.stops.length !== figura) t = quieto.matches ? 9 : 0; else if (paradas.length > antes.length) t = Math.max(0, paradas.length - 2) * .35; figura = (r?.name || '') + r?.stops.length; va = at; if (cam && (editing && !editando || at < 0 && !editing) && cam.nivel !== universo) universoYa(); editando = editing; despierta(); },
  });
  const lamina = cam && {
    señas, get atenua() { return paradas.length || editando ? .5 : 0; }, get blancos() { return editando ? todas : paradas; },
    toca(n) { if (editando) return util.toggle(n.repo?.nombre); if (cam.nivel === universo && paradas.includes(n)) { hoja.querySelectorAll('.doc-route-stops > li > button')[paradas.indexOf(n)]?.click(); return true; } return false; },
    traza(g) { // un trazo tras otro, y un aro en cada estrella
      for (let i = 1; i < paradas.length; i++) { const a = smooth(0, .5, t - (i - 1) * .35); if (a > 0) g.tramo(paradas[i - 1].pos, a < 1 ? paradas[i - 1].pos.clone().lerp(paradas[i].pos, a) : paradas[i].pos, { alfa: cam.nivel !== universo ? .35 : i - 1 === va || i === va ? 1 : .75, ancho: 1.3, libre: 11 }); } if (cam.nivel !== universo) return;
      paradas.forEach((n, i) => { const p = g.en(n.pos), a = smooth(0, .3, t - (i - 1) * .35 - .2); if (p) g.aro(p, 7, { tinta: i === va ? '--accent' : '--text', alfa: i ? a : 1, ancho: 1.2 }); });
    },
  };
  return { lamina, entra(arg, otra) { if (otra) { t = quieto.matches ? 9 : 0; if (cam && cam.nivel !== universo) universoYa(); } util.open(arg); }, sale() { señala(null); }, paso(dt) { if (t >= 6) return false; t += dt; return true; }, markdown: util.markdown };
}
