// rem · las obras del portafolio: un proun de cada tema hecho vitral o mosaico.
//
// cut   opciones de Zootropo para el cartón (build.mjs). Menos colores y más área
//       mínima dan menos plomo; más colores y menos área, más divisiones.
// paint opciones de shared/components/rem/vitral.js:
//       style 'vitral' o 'mosaico'; mix cuánto color del original entra al vidrio;
//       line fuerza del trazo de grisalla; lift cuánto se aclara el vidrio de
//       color que el original deja casi negro (el vidrio oscuro sigue siendo de color);
//       edges umbral para que el plomo siga también los bordes fuertes del dibujo (0: no);
//       regionLead false: el plomo no sigue las fronteras de color del cartón (solo vidrios y bordes);
//       edgeKeep fracción de vidrios donde los bordes del dibujo ponen plomo (1: todos);
//       circles plomo circular [cx, cy, r] en pixeles del original a 1280 × 720;
//       fx centro horizontal del recorte para la ventana (0 a 1; si falta, donde más dibujo hay);
//       cell tamaño de los vidrios (fracción del ancho); lead grosor del plomo.
//
// Lo que no se dice toma el valor de DEFAULT.

export const DEFAULT = {
  cut: { colores: 6, area: 30000, tolerancia: 14 },
  paint: { style: 'vitral', mix: 0.5, line: 0.82, lift: 0, edges: 0, regionLead: true, edgeKeep: 1, circles: [], cell: 1 / 4, lead: 1 / 300 },
};

export const OBRAS = [
  // Los rayos, las flores y la escalinata se leen mejor en teselas que bajo plomo.
  { id: 'apolo', paint: { style: 'mosaico' } },
  { id: 'bookworm', paint: { style: 'mosaico' } },
  { id: 'disco' },
  { id: 'elixir' },
  // Las franjas del original daban líneas de plomo de lado a lado: sin plomo en
  // las fronteras de color, y los bordes del dibujo solo en algunos vidrios:
  // ninguna línea cruza la obra entera.
  {
    id: 'lambda', paint: {
      regionLead: false, edges: 0.16, edgeKeep: 0.45,
      // Los círculos del original: cuatro verde oliva a la izquierda, cuatro rojos a la derecha.
      circles: [[160, 190, 155], [320, 190, 160], [160, 490, 170], [330, 490, 170],
        [1150, 190, 140], [1090, 280, 180], [1050, 370, 190], [960, 480, 190]],
    },
  },
  { id: 'ludus' },
  { id: 'metro' },
  // Como mosaico las alas se leen mejor que con plomo.
  { id: 'odysseus', paint: { style: 'mosaico' } },
  // Casi gris: como mosaico se lee mejor.
  { id: 'sherry', paint: { style: 'mosaico' } },
  // Los peces se leen mejor en teselas.
  { id: 'shui', paint: { style: 'mosaico' } },
  // La franja morada es casi negra en el original.
  { id: 'tarot', paint: { lift: 1 } },
].map((o, i) => ({
  id: o.id, cut: { ...DEFAULT.cut, ...o.cut }, paint: { ...DEFAULT.paint, ...o.paint },
  // Ventana en la nave de rem: las ocho bajas de las naves laterales, en orden de
  // recorrido, y las tres bajas del ábside (tarot al centro, detrás del altar).
  ventana: i < 8 ? 'nave' : 'abside',
}));
