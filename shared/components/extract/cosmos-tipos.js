// Superficies de la cosmogonía. Las partes van del 0 (Gea) al 12 (cada deidad, con su pilar y su tesoro); la 13 es la Luna.
const nombres = [
  'GEA', 'PILAR', 'SIGNO', 'ARBOL', 'ESTATUA', 'HILO', 'VIAL', 'ESTELA',           // el mundo
  'ORBE', 'METAL', 'ESPEJO', 'PETALO', 'PLASMA', 'CUERO', 'CHISPA', 'CRISTAL', 'HUECO', 'TINTA', 'FUEGO', 'GLIFO', 'OXIDO', 'BRASA', 'ESCARCHA', 'GOTA',   // los tesoros
  'COSMICO', 'ESPECTRO', 'PLUMA', 'MANTO', 'NEGRO', 'LLAMA', 'BARRO', 'BROTE',             // las formas de origen
  'GEMA',                                                                                  // las gemas de Nuna
  'BOVEDA', 'VIDRIO', 'CUERDA', 'SUELO', 'BRIZNA', 'ROCA', 'COPA', 'HOJITA', 'MADERA', 'FLORECITA', 'NIEVE', 'HIELO', 'AGUA', 'MAR', 'ARENA', 'CACTO', 'AGATA', 'USNEA', 'FRONDE', 'SETA', 'MURO', 'NUBE', 'ECLIPSE', 'ACICULA', 'LUCERO', 'VELA',   // los terrarios
  'GLOBO', 'SANGRE', 'QUITINA', 'ALA', 'BALLENA', 'OJO', 'ESCAMADO', 'CUERNO', 'MEMBRANA',   // los bichos
  'RAMO',                                                                                  // la corona de las 21 plantas
  'ANILLO', 'COSTRA', 'ALFILER', 'TALLITO', 'HOJUELA', 'SAVIA', 'PIEL', 'IRIS', 'ESCAMITA', 'FIBRA', 'PLUMON', 'PLACA', 'PELO', 'BRANQUIA', 'FULGOR', 'CORDON',   // los juguetes
];
export const C = Object.fromEntries(nombres.map((k, i) => [k, i]));
export const DEFINE_C = nombres.map((k, i) => `#define ${k} ${i}`).join('\n');
// El espectro en siete pigmentos de acuarela, no en luz de pantalla.
export const ESPECTRO = /* glsl */`vec3 espectro(float h){ const vec3 P[7] = vec3[7](vec3(.79,.25,.22), vec3(.90,.53,.22), vec3(.93,.78,.31), vec3(.48,.65,.33), vec3(.25,.60,.60), vec3(.26,.41,.72), vec3(.52,.32,.64)); float x = fract(h)*7.; int i = int(x); return mix(P[i], P[(i + 1) % 7], smoothstep(.15, .85, fract(x))); }`;
export const RG = 4, INICIO = 2;                  // radio de Gea · el instante k ocurre en n = k + 2
export const rumbo = k => k * Math.PI / 6;        // cada pilar está en su hora: el 12 arriba, el 3 a la derecha
export const DIRES = Array.from({ length: 13 }, (_, k) => { const a = rumbo(k), l = Math.hypot(1, .17); return [Math.sin(a) / l, Math.cos(a) / l, .17 / l]; });
// Por dónde cae el pedazo de la deidad k: de la Luna a su capital, rodeando a Gea si le toca del otro lado.
export const caida = k => { const d = DIRES[k], b = 1 - (d[1] + 1) / 2, s = k === 12 ? 0 : d[0] >= -.01 ? 1 : -1; return [[0, 14.6, 0], [d[0] * (6 + 5 * b) + s * (1 + 5.5 * b), 9.5 - 6 * b, 1.5], d.map(x => x * RG)]; };
