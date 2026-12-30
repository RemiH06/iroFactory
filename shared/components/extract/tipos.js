// Qué superficie es cada pieza (el shader decide su pigmento, su rayado y su savia) y a qué parte pertenece.
export const PARTES = ['raiz', 'tallo', 'flor', 'baya', 'corteza', 'cactacea', 'fruto', 'hoja'];
export const P = Object.fromEntries(PARTES.map((k, i) => [k.toUpperCase(), i]));
const nombres = [
  'CORMO', 'CORMO_CORTE', 'RAICILLA', 'YEMA',            // taro
  'TALLO', 'TALLO_CORTE', 'VAINA',                       // ruibarbo (y su paso a cada rama)
  'CORTEZA', 'LIQUEN',                                   // canela
  'CLADODIO', 'AREOLA', 'ESPINA', 'PITAYA', 'ESCAMA', 'PULPA',  // pitahaya
  'BAYA', 'BAYA_CORTE',                                  // mora azul
  'CEREZA', 'CEREZA_CORTE', 'HUESO',                     // cereza
  'HOJA',                                                // menta
  'TEPALO', 'LABELO', 'COLUMNA', 'BOTON',                // vainilla
  'RAMITA', 'LUNA',
];
export const T = Object.fromEntries(nombres.map((k, i) => [k, i]));
export const DEFINE = nombres.map((k, i) => `#define ${k} ${i}`).join('\n');
