// API de ejemplo de empress: un taller de porcelana inventado. De aquí salen
// el inicio rápido, la matriz de rangos, la Audiencia, los endpoints y los
// errores; para documentar otra API se cambia este archivo.
const ESMALTES = ['cobalto', 'wujin', 'celadon'];
const PIEZA = { id: 'pz_0417', nombre: 'Jarrón de cola de fénix', esmalte: 'cobalto', alto_cm: 46 };
const id = { nombre: 'id', en: 'path', tipo: 'string', requerido: true, ejemplo: 'pz_0417', nota: 'Identificador de la pieza.' };
const cuerpoPieza = [
  { nombre: 'nombre', tipo: 'string', requerido: true, ejemplo: 'Cuenco de lotos', nota: 'De 1 a 80 caracteres. No se repite.' },
  { nombre: 'esmalte', tipo: 'string', requerido: true, ejemplo: 'cobalto', opciones: ESMALTES, nota: 'Esmalte con el que se hornea.' },
  { nombre: 'alto_cm', tipo: 'number', ejemplo: 12, nota: 'Alto en centímetros, mayor que cero.' }
];

export const API = {
  nombre: 'API del taller', version: '1.2.0', base: 'https://api.example.com',
  rangos: [
    { id: 'visita', nombre: 'Visita', puede: 'Consulta el catálogo.', minuto: 10, dia: 500 },
    { id: 'taller', nombre: 'Taller', puede: 'Registra y corrige piezas.', minuto: 60, dia: 10000 },
    { id: 'intendencia', nombre: 'Intendencia', puede: 'Programa hornadas y retira piezas.', minuto: 300, dia: 100000 },
    { id: 'emperatriz', nombre: 'Emperatriz', puede: 'Administra las llaves.', minuto: 1200, dia: null }
  ],
  endpoints: [
    { metodo: 'GET', ruta: '/v1/piezas', titulo: 'Listar piezas', grupo: 'Piezas', rango: 0, estado: 200, params: [
      { nombre: 'esmalte', en: 'query', tipo: 'string', opciones: ESMALTES, nota: 'Solo las de este esmalte.' },
      { nombre: 'limite', en: 'query', tipo: 'integer', ejemplo: 20, nota: 'De 1 a 100. Por omisión, 20.' }], respuesta: { datos: [PIEZA], siguiente: null }, errores: [401, 422, 429] },
    { metodo: 'GET', ruta: '/v1/piezas/{id}', titulo: 'Ver una pieza', grupo: 'Piezas', rango: 0, estado: 200, params: [id], respuesta: PIEZA, errores: [401, 404, 429] },
    { metodo: 'POST', ruta: '/v1/piezas', titulo: 'Registrar una pieza', grupo: 'Piezas', rango: 1, estado: 201, cuerpo: cuerpoPieza, respuesta: { id: 'pz_0420', nombre: 'Cuenco de lotos', esmalte: 'cobalto', alto_cm: 12 }, errores: [400, 401, 403, 409, 422, 429] },
    { metodo: 'PUT', ruta: '/v1/piezas/{id}', titulo: 'Corregir una pieza', grupo: 'Piezas', rango: 1, estado: 200, params: [id], cuerpo: cuerpoPieza, respuesta: { ...PIEZA, nombre: 'Cuenco de lotos', alto_cm: 12 }, errores: [400, 401, 403, 404, 409, 422, 429] },
    { metodo: 'DELETE', ruta: '/v1/piezas/{id}', titulo: 'Retirar una pieza', grupo: 'Piezas', rango: 2, estado: 204, params: [id], respuesta: null, errores: [401, 403, 404, 429] },
    { metodo: 'GET', ruta: '/v1/hornadas', titulo: 'Listar hornadas', grupo: 'Hornadas', rango: 1, estado: 200, respuesta: { datos: [{ id: 'hr_032', grados: 1320, piezas: ['pz_0417'] }], siguiente: null }, errores: [401, 403, 429] },
    { metodo: 'POST', ruta: '/v1/hornadas', titulo: 'Programar una hornada', grupo: 'Hornadas', rango: 2, estado: 201, cuerpo: [
      { nombre: 'grados', tipo: 'integer', requerido: true, ejemplo: 1320, nota: 'De 1200 a 1400 °C.' },
      { nombre: 'piezas', tipo: 'array', requerido: true, ejemplo: ['pz_0417', 'pz_0418'], nota: 'Identificadores de las piezas.' }], respuesta: { id: 'hr_033', grados: 1320, piezas: ['pz_0417', 'pz_0418'] }, errores: [400, 401, 403, 422, 429, 503] },
    { metodo: 'GET', ruta: '/v1/llaves', titulo: 'Listar llaves', grupo: 'Llaves', rango: 3, estado: 200, respuesta: { datos: [{ id: 'll_07', rango: 'taller', vence: '2027-03-01' }], siguiente: null }, errores: [401, 403, 429] }
  ],
  // `espera`: qué hacer al reintentar. no: corregir antes; cabecera: lo que
  // diga Retry-After; doble: esperas que se duplican.
  errores: [
    { codigo: 400, titulo: 'Petición mal escrita', causa: 'El cuerpo no es JSON válido.', arreglo: 'Revisa comas y comillas, y manda Content-Type: application/json.', espera: 'no' },
    { codigo: 401, titulo: 'Sin credencial', causa: 'Falta la llave, está mal copiada o ya venció.', arreglo: 'Manda la cabecera Authorization con una llave vigente.', espera: 'no' },
    { codigo: 403, titulo: 'Rango insuficiente', causa: 'La llave es válida, pero su rango no alcanza.', arreglo: 'Usa una llave del rango que pide el endpoint.', espera: 'no' },
    { codigo: 404, titulo: 'No existe', causa: 'No hay una pieza con ese identificador, o ya se retiró.', arreglo: 'Busca el identificador en GET /v1/piezas.', espera: 'no' },
    { codigo: 409, titulo: 'Nombre repetido', causa: 'Ya hay otra pieza con ese nombre.', arreglo: 'Cambia el nombre, o corrige la pieza que ya existe con PUT.', espera: 'no' },
    { codigo: 422, titulo: 'Datos fuera de regla', causa: 'El JSON se lee, pero un campo falta o tiene un valor que no se acepta.', arreglo: 'La respuesta dice qué campo y por qué.', espera: 'no' },
    { codigo: 429, titulo: 'Cuota agotada', causa: 'Se acabaron las peticiones de este minuto.', arreglo: 'Espera los segundos que indica Retry-After.', espera: 'cabecera' },
    { codigo: 500, titulo: 'Falla interna', causa: 'Se rompió algo en el servicio. No es tu petición.', arreglo: 'Reintenta con esperas cada vez más largas. Si sigue, manda el identificador de la petición.', espera: 'doble' },
    { codigo: 503, titulo: 'Horno apagado', causa: 'El servicio está en mantenimiento.', arreglo: 'Espera los segundos que indica Retry-After.', espera: 'cabecera' }
  ],
  cambios: [
    { v: '1.2.0', date: '2026-12-10', notes: [['added', 'Hornadas: listar y programar.'], ['changed', 'Los errores siguen el formato problem+json (RFC 9457).']] },
    { v: '1.1.1', date: '2026-11-18', notes: [['fixed', 'Retry-After llegaba en cero cuando la cuota se agotaba al final del minuto.']] },
    { v: '1.1.0', date: '2026-11-02', notes: [['added', 'Filtro por esmalte al listar piezas.'], ['deprecated', 'El parámetro color. Usa esmalte.']] },
    { v: '1.0.0', date: '2026-10-05', notes: [['added', 'Primera versión: piezas y llaves.']] }
  ]
};
export const PIEZAS = [PIEZA, { id: 'pz_0418', nombre: 'Plato de olas', esmalte: 'cobalto', alto_cm: 5 }, { id: 'pz_0419', nombre: 'Tibor negro', esmalte: 'wujin', alto_cm: 38 }];
