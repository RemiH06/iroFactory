// Lo que más tarda empieza primero: la planta y las lunas se arman en dos hilos en cuanto llega la cabecera,
// mientras la página todavía pide lo demás.
const hilo = q => new Promise((ok, no) => { const w = new Worker(new URL('./brote.js?' + q, import.meta.url), { type: 'module' }); w.onmessage = e => { ok(e.data); w.terminate(); }; w.onerror = e => no(new Error(e.message || 'no se pudo armar la planta')); });
export const brote = Promise.all([hilo('planta'), hilo('lunas')]).then(([planta, lunas]) => ({ planta, lunas }));
brote.catch(() => {});   // quien la espera decide qué hacer si falla
