// Hilo aparte: arma la planta o las lunas sin congelar la página.
if (self.location.search === '?lunas') {
  const { lunasDatos } = await import('./luna-datos.js'), l = lunasDatos();
  postMessage(l, [l.mapa.px.buffer, ...l.piezas.flatMap(q => [q.pos.buffer, q.nor.buffer, q.q.buffer, q.ix.buffer])]);
} else {
  const [{ planta }, { ligera }] = await Promise.all([import('./planta.js'), import('./malla.js')]), p = planta(); p.i = ligera(p.v, p.i, p.nv, p.grupos, .024);
  postMessage(p, [p.v.buffer, p.i.buffer, p.brote.buffer]);
}
