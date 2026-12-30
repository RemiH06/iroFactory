// El año de un frasco: bajar por su parada lo lleva de la primavera (0) al invierno (3), con un descanso en cada estación.
const sua = (a, b, v) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
export const ANO = p => sua(.12, .32, p) + sua(.42, .62, p) + sua(.70, .90, p);
export const DESCANSO = [.04, .37, .66, .96];   // a qué altura de la parada queda cada estación
