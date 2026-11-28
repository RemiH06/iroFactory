// rem · estado compartido entre las plantillas: la obra elegida. La ficha, la
// lente del proceso y el certificado hablan de la misma pieza; elegirla en una
// la elige en las demás. Solo avisa cuando la obra cambia de verdad.
const listeners = new Set();
let obra = null;
export const obraActual = () => obra;
export function setObra(id) { if (!id || id === obra) return; obra = id; listeners.forEach(f => f(id)); }
export const onObra = f => { listeners.add(f); return () => listeners.delete(f); };
