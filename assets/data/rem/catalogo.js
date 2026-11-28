// rem · catálogo razonado de ejemplo: una ficha por obra de la nave.
// Las fechas son las reales (cuando nació el tema de cada proun, ver
// assets/data/gallery/themes.js); las medidas, ediciones, estados y precios
// son de ejemplo, para que las plantillas tengan algo que mostrar.
import { OBRAS } from './obras.js';

const NACIO = { apolo: '2026-05-13', bookworm: '2026-05-12', disco: '2026-05-11', elixir: '2026-05-11', lambda: '2026-05-11', ludus: '2026-05-11', metro: '2026-05-10', odysseus: '2026-05-13', sherry: '2026-05-10', shui: '2026-05-13', tarot: '2026-05-12' };
// Medida del panel (cm, ancho × alto), edición, estado y precio, de ejemplo.
const EJEMPLO = {
  apolo: [180, 101, '1 / 3', 'disponible', 38000],
  bookworm: [160, 90, 'única', 'vendida', 34000],
  disco: [200, 113, '2 / 5', 'disponible', 41000],
  elixir: [160, 90, 'única', 'reservada', 36000],
  lambda: [180, 101, 'única', 'vendida', 40000],
  ludus: [220, 124, '1 / 3', 'disponible', 46000],
  metro: [160, 90, '3 / 5', 'disponible', 29000],
  odysseus: [200, 113, 'única', 'no a la venta', 0],
  sherry: [140, 79, '1 / 5', 'disponible', 24000],
  shui: [200, 113, 'única', 'vendida', 44000],
  tarot: [240, 135, 'única', 'no a la venta', 0],
};

export const ESTADOS = [
  ['disponible', 'Disponible'],
  ['reservada', 'Reservada'],
  ['vendida', 'Vendida'],       // el punto rojo de las galerías
  ['no a la venta', 'No a la venta'],
];

export const CATALOGO = OBRAS.map((o, i) => {
  const [w, h, edicion, estado, precio] = EJEMPLO[o.id];
  const tramo = i < 8 ? `tramo ${['I', 'II', 'III', 'IV'][i >> 1]}, ${i % 2 ? 'derecha' : 'izquierda'}` : ['ábside, izquierda', 'ábside, derecha', 'ábside, al centro'][i - 8];
  return {
    id: o.id,
    numero: `REM-${String(i + 1).padStart(3, '0')}`,
    titulo: o.id,
    fecha: NACIO[o.id],
    tecnica: o.paint.style === 'mosaico' ? 'Mosaico de pasta vítrea sobre vectorización' : 'Vidrio emplomado con grisalla sobre vectorización',
    medidas: { w, h },
    edicion, estado, precio,
    procedencia: 'Taller de RemLam, iroFactory',
    exposiciones: [`Nave nocturna, ${tramo} (2026)`],
    origen: `Proun del tema ${o.id}`,
    imagen: `vitral/${o.id}.webp`,
  };
});
