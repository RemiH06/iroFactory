// sideral · Eclipse: se apaga un repositorio y la sombra corre por los hilos hasta los que dependían de él. La lista, la
// cuenta y el plan de retiro son de la plantilla `doc-impact`; aquí se ve en el cielo.
import { smooth, clamp, lerp, quieto } from './kit.js';
import { mount } from '../doc-impact/doc-impact.js';

const EFECTO = { detiene: 'stops', pierde: 'loses', nada: 'none' };
export function creaEclipse(hoja, { mapa, cam, hilos, indice, universoYa, señala, despierta, dirige }) {
  const { datos, busca } = mapa, url = r => `https://github.com/${datos.usuario}/${r}`, { insignias } = datos, señas = new Map(), luces = new Map(); let hebras = [], apagada = null, t = 9, leves = [];
  const links = datos.relaciones.map(([from, tipo, to, , , efecto, note]) => ({ from, to, effect: EFECTO[efecto], note, host: tipo === 'hospeda' }));
  const util = mount({
    el: hoja.querySelector('[data-pieza="impacto"]'), words: { one: 'repositorio', many: 'repositorios' }, links, nodes: [...indice.repos].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(e => ({ id: e.nombre, name: e.nombre, url: url(e.nombre) })), onPoint: id => señala(id && busca(id)),
    also: id => id === insignias.de ? `Además, ${insignias.en.length} README enseñan insignias que salen de ${id} y se verían rotas: ${insignias.en.join(', ')}.` : '',
    onPick(id, r) {
      dirige(id || ''); señas.clear(); luces.clear(); hebras = []; apagada = id && busca(id); leves = id === insignias.de ? insignias.en : []; t = quieto.matches ? 9 : 0;
      if (id) { señas.set(apagada, 1e3); luces.set(apagada, [0, 0]); for (const h of [...r.stops, ...r.loses]) { const n = busca(h.id); señas.set(n, h.effect === 'stops' ? 500 : 300); luces.set(n, [h.effect === 'stops' ? .05 : .5, h.level]); for (const l of h.why) hebras.push({ de: busca(l.to), a: n, nivel: h.level, efecto: h.effect }); } }
      if (cam && id && cam.nivel !== mapa.universo) universoYa(); despierta();
    },
  });
  const llega = nivel => nivel ? smooth(nivel * .75 - .05, nivel * .75 + .6, t) : smooth(0, .5, t);
  const lamina = cam && {
    señas, get atenua() { return apagada ? .55 : 0; }, blancos: mapa.astros.filter(s => s.repo),
    luz(s) { const l = luces.get(s); return l ? lerp(1, l[0], llega(l[1])) : 1; }, toca(n) { if (cam.nivel !== mapa.universo || !n.repo) return false; util.pick(n.repo.nombre); return true; },
    traza(g) {
      if (!apagada) return; const lejos = cam.nivel === mapa.universo; for (const h of hebras) { const z = hilos.trenza(h.de).find(x => x.a === h.a); if (z) g.curva(z.P, clamp((t - h.nivel * .75 + .75) / .7, 0, 1), { alfa: h.efecto === 'stops' ? .95 : .5, ancho: h.efecto === 'stops' ? 1.7 : 1.1 }); }
      if (!lejos) return; for (const r of leves) { const p = g.en(busca(r).pos); if (p) g.aro(p, 6.5, { alfa: .85 * smooth(.6, 1.2, t), ancho: 1.2 }); }
      for (const [n, [l, nivel]] of luces) { if (n === apagada) continue; const p = g.en(n.pos), a = llega(nivel); if (p && a > .02) g.aro(p, 6.5, { alfa: a, lleno: l < .1 ? 1 : .5 }); } const p = g.en(apagada.pos); if (p) g.corona(p, 10, apagada.nombre, llega(0));
    },
  };
  return { lamina, entra(arg, otra) { if (otra && cam) universoYa(); if (arg !== (util.result?.id || '') || otra) util.pick(arg && busca(arg)?.repo?.nombre || (otra ? util.result?.id : null)); }, sale() { señala(null); }, paso(dt) { if (t >= 4) return false; t += dt; return !!apagada; }, markdown: util.markdown };
}
