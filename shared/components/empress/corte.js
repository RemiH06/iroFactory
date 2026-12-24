// ══════════════════════════════════════════════════════
// La corte · una API de mentira que responde de verdad. Guarda sus piezas en
// memoria: lo que se registra con POST luego se puede ver, corregir y
// retirar. Sin DOM, para poder probarla sola.
//   crearCorte(API, piezas) → { pedir(petición, ahora), gastar(rango, ahora), uso(rango, ahora) }
//   petición: { metodo, id, cuerpo (texto), rango (índice), llave: 'vigente'|'vencida'|'ninguna', falla: 0|500|503 }
//   respuesta: { estado, cabeceras, cuerpo, pasos: [[nombre, 'pasa'|'falla'|'pendiente']] }
// ══════════════════════════════════════════════════════
export const PASOS = ['Credencial', 'Cuota', 'Rango', 'Datos', 'Servicio'];
const MINUTO = 60000;

export function crearCorte(api, piezas) {
  const datos = new Map(piezas.map(p => [p.id, { ...p }])), cuenta = new Map();
  let folio = Math.max(...piezas.map(p => +p.id.slice(3))) + 1, serie = 0;
  const ventana = (r, ahora) => { let v = cuenta.get(r); if (!v || ahora - v.desde >= MINUTO) cuenta.set(r, v = { desde: ahora, n: 0 }); return v; };
  const uso = (r, ahora) => { const v = ventana(r, ahora), limite = api.rangos[r].minuto; return { usadas: v.n, limite, segundos: v.n ? Math.max(1, Math.ceil((v.desde + MINUTO - ahora) / 1000)) : 0 }; };
  const validar = c => {
    const campos = api.endpoints.find(e => e.metodo === 'POST' && e.ruta === '/v1/piezas').cuerpo, mal = [];
    for (const k of Object.keys(c)) if (!campos.some(f => f.nombre === k)) mal.push([k, 'No es un campo de una pieza.']);
    if (typeof c.nombre !== 'string' || !c.nombre.trim() || c.nombre.length > 80) mal.push(['nombre', 'Es obligatorio y va de 1 a 80 caracteres.']);
    const op = campos.find(f => f.nombre === 'esmalte').opciones; if (!op.includes(c.esmalte)) mal.push(['esmalte', `Debe ser ${op.slice(0, -1).join(', ')} o ${op.at(-1)}.`]);
    if (c.alto_cm !== undefined && !(typeof c.alto_cm === 'number' && c.alto_cm > 0)) mal.push(['alto_cm', 'Debe ser un número mayor que cero.']);
    return mal.map(([campo, motivo]) => ({ campo, motivo }));
  };

  function pedir({ metodo, id = '', cuerpo = '', rango = 0, llave = 'vigente', falla = 0 }, ahora = Date.now()) {
    const peticion = `req_${String(++serie).padStart(4, '0')}`, cabeceras = { 'X-Request-Id': peticion };
    let paso = 0;
    const fin = (estado, c) => ({ estado, cabeceras: c ? { 'Content-Type': estado >= 400 ? 'application/problem+json' : 'application/json', ...cabeceras } : cabeceras, cuerpo: c, pasos: PASOS.map((n, i) => [n, estado < 400 || i < paso ? 'pasa' : i === paso ? 'falla' : 'pendiente']) });
    const error = (codigo, detail, extra = {}) => fin(codigo, { type: `${api.base}/errores/${codigo}`, title: api.errores.find(e => e.codigo === codigo).titulo, status: codigo, detail, ...extra });
    const ep = api.endpoints.find(e => e.metodo === metodo && e.ruta === (metodo === 'POST' || (metodo === 'GET' && !id) ? '/v1/piezas' : '/v1/piezas/{id}'));

    if (llave !== 'vigente') { cabeceras['WWW-Authenticate'] = 'Bearer'; return error(401, llave === 'vencida' ? 'La llave ya venció.' : 'Falta la cabecera Authorization.'); }
    paso = 1;
    const v = ventana(rango, ahora), u = uso(rango, ahora);
    if (v.n >= u.limite) { cabeceras['Retry-After'] = String(u.segundos); return error(429, `Tu rango permite ${u.limite} peticiones por minuto.`); }
    v.n++; cabeceras['X-RateLimit-Limit'] = String(u.limite); cabeceras['X-RateLimit-Remaining'] = String(u.limite - v.n);
    paso = 2;
    if (rango < ep.rango) return error(403, `${metodo} ${ep.ruta} pide el rango ${api.rangos[ep.rango].nombre}.`);
    paso = 3;
    if (ep.ruta.includes('{id}') && !datos.has(id)) return error(404, id ? `No hay una pieza ${id}.` : 'Falta el identificador de la pieza.');
    let pieza;
    if (ep.cuerpo) {
      try { pieza = JSON.parse(cuerpo); } catch { return error(400, 'El cuerpo no es JSON válido.'); }
      if (!pieza || typeof pieza !== 'object' || Array.isArray(pieza)) return error(422, 'El cuerpo debe ser un objeto.');
      const errores = validar(pieza); if (errores.length) return error(422, 'Hay campos fuera de regla.', { errores });
      const otra = [...datos.values()].find(p => p.nombre === pieza.nombre && (metodo === 'POST' || p.id !== id)); if (otra) return error(409, `La pieza ${otra.id} ya se llama así.`);
    }
    paso = 4;
    if (falla === 503) { cabeceras['Retry-After'] = '30'; return error(503, 'El horno está apagado por mantenimiento.'); }
    if (falla) return error(500, `Falla interna. Menciona ${peticion} al reportarla.`);
    if (metodo === 'GET') return fin(200, id ? { ...datos.get(id) } : { datos: [...datos.values()].map(p => ({ ...p })), siguiente: null });
    if (metodo === 'DELETE') { datos.delete(id); return fin(204, null); }
    const guardada = { id: metodo === 'POST' ? `pz_${String(folio++).padStart(4, '0')}` : id, ...pieza }; datos.set(guardada.id, guardada);
    if (metodo === 'POST') cabeceras.Location = `/v1/piezas/${guardada.id}`;
    return fin(metodo === 'POST' ? 201 : 200, { ...guardada });
  }
  return { pedir, uso, gastar: (r, ahora = Date.now()) => { ventana(r, ahora).n = api.rangos[r].minuto; }, ids: () => [...datos.keys()], nombre: id => datos.get(id)?.nombre };
}
