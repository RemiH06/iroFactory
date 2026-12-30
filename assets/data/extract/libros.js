// Los ocho extractos: de cada libro, su sabor, su época y su premisa. Los textos son de Remi (derechos reservados, ver LICENSE).
// `parte` es el órgano de la planta; `lado`, de qué lado va el texto cuando la pantalla es ancha. `extractos.js` acepta también
// `inicio`, `prota`, `escrito`, `duda`, `ironia`, `arcos` (con `partes`, su nombre) y `deja`; lo que no viene, no sale.
export const LIBROS = [
  {
    id: 'te', clave: 'TE', parte: 'raiz', sabor: 'Taro', apodo: 'Génesis', organo: 'Raíz', lado: 1,
    frase: 'Genesis, lore and worldbuilding.',
    premisa: 'Cuenta la creación en doce instantes, los cinco Edenes y el diluvio.',
    epoca: 'Del inicio de los tiempos a los primeros humanos',
  },
  {
    id: 're', clave: 'RE', parte: 'tallo', sabor: 'Rhubarb', apodo: 'Éxodo', organo: 'Tallo', lado: -1,
    frase: 'Stories and even more lore.',
    premisa: 'Reúne historias de los primeros imperios, cuando líderes, semidioses y ángeles imponían su poder.',
    epoca: 'Primeros imperios',
  },
  {
    id: 've', clave: 'VE', parte: 'flor', sabor: 'Vanilla', organo: 'Flor', lado: 1,
    frase: 'Kid with cancer gotta kill God of Thunder.',
    premisa: 'Un herbolario de 16 años sabe que le queda un año de vida y sale a conocer los paisajes del libro de la biblioteca.',
    epoca: '16 de octubre de 112,000 a.c.',
  },
  {
    id: 'be', clave: 'BE', parte: 'baya', sabor: 'Blueberry', organo: 'Baya', lado: 1,
    frase: 'Old ah time wizard gotta save two towns at once (both places are separated by a frozen ocean).',
    premisa: 'Kushim es un prodigio de la Persistencia de Tiempo y profesor por vocación. Cuando arrasan su pueblo huye al futuro, con la esperanza de volver al pasado.',
    epoca: '1 de secembre de 8000 a.c.',
  },
  {
    id: 'ce', clave: 'CE', parte: 'corteza', sabor: 'Cinnamon', organo: 'Corteza', lado: -1,
    frase: 'Blind girl gotta cross the globe cause her brother wants to revive an ancient demon.',
    premisa: 'Jesús, Constantina y Amari son trillizos semidioses de Issho: el bien, el equilibrio y el mal. De niños, Amari le rasguña los ojos a Constantina, que desde entonces es ciega y usa Asiduidad de Viento.',
    epoca: '7 de heptembre del año 0',
  },
  {
    id: 'de', clave: 'DE', parte: 'cactacea', sabor: 'Dragonfruit', organo: 'Cactácea', lado: -1,
    frase: 'Magic prodigy slave gotta use his talents to free a continent.',
    premisa: 'Está escrito como bitácora. Herkin, hijo de un mago esclavo, domina la Asiduidad, libera Abya Yala y sale a acabar con las monarquías de Érebo.',
    epoca: '21 de dodembre de 1524',
  },
  {
    id: 'he', clave: 'HE', parte: 'fruto', sabor: 'Cherry', organo: 'Fruto', lado: -1,
    frase: 'Autistic girl gotta build a time machine for the Death Goddess.',
    premisa: 'La protagonista pierde a su hermano Michael, que muere buscándola de noche. Ella termina su elixir, «M Fuel», y construye una máquina del tiempo que acaba reducida a un reloj de bolsillo.',
    epoca: '10 de hexembre de 1973 a 6 de quartembre de 2002',
  },
  {
    id: 'me', clave: 'ME', parte: 'hoja', sabor: 'Mint', organo: 'Hoja', lado: 1,
    frase: 'Orphan teen is possessed by a high demon and gotta take it out of his body.',
    premisa: 'Niels es mitad demonio y apostador, tiene dos personalidades y es el recipiente del Genio de la vida.',
    epoca: '6 de trecembre de 2002 a 29 de noviembre de 2057',
  },
];
