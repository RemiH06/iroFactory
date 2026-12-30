// Los datos de Anillos y Tus ojos. Los textos son de Remi (derechos reservados, ver LICENSE).

// ── Anillos ── Cada zona del tronco tiene su escala: [desde, hasta, años por anillo, radio donde empieza, radio donde acaba].
export const ZONAS = [[-112000, -8000, 8000, .085, .305], [-8000, 1500, 500, .305, .555], [1500, 1900, 25, .555, .735], [1900, 2060, 10, .735, .945]];
// Cuándo empieza y termina cada libro. `a: null` es la médula, que no tiene fecha.
export const FECHAS = [
  { a: null, l: 'TE', f: 'Sin fecha', t: 'El inicio de los tiempos', n: 'Es la médula del tronco. Los doce instantes, los cinco Edenes y el diluvio pasan antes de que alguien empiece a contar los años.' },
  { a: -112000, l: 'VE', f: '16 de octubre de 112,000 a.c.', t: 'Empieza Vanilla' },
  { a: -8000, l: 'BE', f: '1 de secembre de 8000 a.c.', t: 'Empieza Blueberry' },
  { a: 0, l: 'CE', f: '7 de heptembre del año 0', t: 'Empieza Cinnamon' },
  { a: 126, l: 'RE', f: '23 de novembre de 126', t: 'Una historia de Rhubarb', n: 'Es la única historia del libro que tiene fecha.' },
  { a: 1524, l: 'DE', f: '21 de dodembre de 1524', t: 'Empieza Dragonfruit', n: 'El libro está escrito como diario de a bordo.' },
  { a: 1973, l: 'HE', f: '10 de hexembre de 1973', t: 'Empieza Cherry' },
  { a: 2002, l: 'HE', f: '6 de quartembre de 2002', t: 'Termina Cherry' },
  { a: 2002.7, l: 'ME', f: '6 de trecembre de 2002', t: 'Empieza Mint' },
  { a: 2057, l: 'ME', f: '29 de noviembre de 2057', t: 'Termina Mint', n: 'Es la última fecha de la saga. Lo que sigue hacia afuera es la corteza.' },
];

// ── Tus ojos ── [id, raza, color del iris, capacidad, atributo físico, magia, dominio, deidad, mandamiento, lugar, estrato]
export const RAZAS = [
  ['blanca', 'Blanca', '#DCE3E8', 'Vista', 'Rasgos élficos', 'Persistencia', 'Espacio', 'Eon', 'Amarás a Dios (Eon) por sobre todas las cosas', 'Albion', 'Primaria'],
  ['azul', 'Azul', '#2F6FE0', 'Cambia extremidades', 'Piel escamosa', 'Constancia', 'Luz', 'Nuskustra', 'No adorarás', 'Kafkasya', 'Primaria'],
  ['amarilla', 'Amarilla', '#F0BE2C', 'Físico incrementado', 'Musculatura', 'Fortaleza', 'Electricidad', 'Illapa', 'No mentirás', 'Zhōnwa', 'Primaria'],
  ['naranja', 'Naranja', '#EE7F2B', 'Telequinesis', 'Alas', 'Asiduidad', 'Aire', 'Quetzalcóatl', 'Respetarás todo lo ajeno a tu prole', 'Bhāratasca', 'Terciaria'],
  ['sin-color', 'Sin color', '#7A5238', 'Tecnología', , 'Continuidad', 'Muerte', 'Ereshiki', 'No abusarás del débil o inocente', 'Sahara', 'Cuaternaria'],
  ['negra', 'Negra', '#2B2433', 'Plasmar creaciones', 'Apariencia joven', 'Constancia', 'Oscuridad', 'Kali', 'No entrarás en conflictos si hay una alternativa a la violencia', 'Pueblos nómadas de Kali', 'Primaria'],
  ['roja', 'Roja', '#D42E2A', 'Piroquinesis', 'Armadura natural', 'Firmeza', 'Calor', 'Heimdallir', 'Santificarás la familia por sobre todas las cosas', 'Reinos de Heimdallir', 'Primaria'],
  ['rojo-claro', 'Rojo claro', '#F28C8A', 'Veneno', 'Estética', 'Fortaleza', 'Tierra', 'Nuna', 'No cometerás actos impuros', 'Amazonia', 'Secundaria'],
  ['roja-oscura', 'Roja oscura', '#8A1B34', 'Control de seres', 'Atributos de otras especies', 'Continuidad', 'Vida', 'Cerunnos', 'No matarás si no es por alimento', 'Meshiko', 'Secundaria'],
  ['verde', 'Verde', '#37A862', 'Crioquinesis', 'Pelaje', 'Firmeza', 'Frío', 'Fujin', 'No te rendirás', 'Antarkpolus', 'Terciaria'],
  ['azul-oscura', 'Azul oscura', '#24448F', 'Respiración', 'Branquias', 'Asiduidad', 'Agua', 'Dengenloa', 'No robarás', 'Türkistania', 'Secundaria'],
  ['azul-clara', 'Azul clara', '#86C8EE', 'Videncia', 'Ojos extra', 'Persistencia', 'Tiempo', 'Seshat', 'No procrastinarás', 'Arkpolus', 'Secundaria'],
  ['violeta', 'Violeta', '#8C52C8', 'Aprendizaje acelerado', 'Brillo', 'Las seis, combinadas', 'Todos', 'Issho', 'Todos los anteriores', 'Valhalla', 'Terciaria'],
].map(([id, raza, color, capacidad, atributo, magia, dominio, dios, ley, lugar, estrato]) => ({ id, raza, color, capacidad, atributo, magia, dominio, dios, ley, lugar, estrato }));
// De qué dos pueblos sale cada raza terciaria.
export const MEZCLAS = { 'amarilla azul': 'La raza verde viene de la mezcla de estos dos pueblos.', 'azul roja': 'La raza violeta viene de la mezcla de estos dos pueblos.', 'amarilla roja': 'La raza naranja viene de la mezcla de estos dos pueblos.' };
