// El mundo: los seis escenarios con sus estaciones, las criaturas y las plantas. Los textos son de Remi (derechos reservados, ver LICENSE).
export const EPOCAS = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
export const ESCENARIOS = [
  { id: 'campo-ceruleo', nombre: 'Campo Cerúleo', texto: 'Una isla del cielo: una pradera que flota dentro de una esfera.',
    epocas: ['Abren las flores azules y los árboles echan hoja.', 'El pasto crece y el arroyo cae por la orilla de la isla.', 'Las copas se encienden y sueltan la hoja.', 'Nieve arriba, y hielo en las raíces que cuelgan.'] },
  { id: 'cavernas-eclipticas', nombre: 'Cavernas Eclípticas', texto: 'Una geoda abierta con un lago, y al fondo un eclipse que tarda un año.',
    epocas: ['El techo gotea. La Luna apenas se acerca al Sol.', 'Salen los primeros hongos que alumbran.', 'La Luna ya cubre medio Sol y los hongos llenan la orilla.', 'Eclipse total. El lago se hiela.'] },
  { id: 'humedal-liquenoso', nombre: 'Humedal Liquenoso', texto: 'Una selva de árboles en zancos, cargados de líquenes, bajo una campana.',
    epocas: ['Abren los nenúfares blancos.', 'Los líquenes se alargan y salen los juncos.', 'Hongos rojos en cada montículo.', 'El agua se hiela alrededor de los zancos.'] },
  { id: 'dulce-desierto', nombre: 'Dulce Desierto', texto: 'Dunas, nopales y órganos en un farol de seis vidrios.',
    epocas: ['Llovió: florecen todas las cactáceas.', 'El maguey echa su quiote.', 'Tunas rojas en los nopales.', 'Amanece nevado sobre las dunas.'] },
  { id: 'puerto-olas-altas', nombre: 'Puerto Olas Altas', texto: 'Un puerto en una botella acostada, con el mar vivo.',
    epocas: ['Macetas en flor y barcos que salen.', 'El mar se calma y llegan las gaviotas.', 'El cielo se cierra y las olas empiezan a subir.', 'Las olas más altas del año, con hielo entre los barcos.'] },
  { id: 'noche-de-coniferas', nombre: 'Noche de Coníferas', texto: 'Un bosque donde siempre es de noche, con los doce pedazos de la Luna encima.',
    epocas: ['Los alerces reverdecen entre los pinos.', 'Luciérnagas sobre el arroyo.', 'Los alerces se ponen dorados y sueltan la aguja.', 'Aurora y nieve en cada rama.'] },
];

// ── Bestiario ── `pasos` acompaña al control de cada bicho: lo que hace en ese momento.
export const ESTRATOS = [
  { n: 0, nombre: 'Proteínas' },
  { n: 1, nombre: 'Virus', quien: [['Los que provocan quimeras. Existen porque Ereshiki quería crear vida.']] },
  { n: 2, nombre: 'Unicelulares' },
  { n: 3, nombre: 'Plantas', quien: [['Las veintiuna de la corona', 'herbario'], ['Microlicias, exclusivas del valle de Kiroiro'], ['Cebolla de montaña de Minnesota']] },
  { n: 4, nombre: 'Hongos' },
  { n: 5, nombre: 'Animales herbívoros', quien: [['Dermópteros', 'ficha-dermopteros'], ['Escandentios', 'ficha-escandentios']] },
  { n: 6, nombre: 'Carnívoros', caza: 'cazadores de herbívoros', quien: [['Homo sapiens, nato', 'ficha-homo-sapiens'], ['Escandentios', 'ficha-escandentios']] },
  { n: 7, nombre: 'Carnívoros', caza: 'cazadores de carnívoros', quien: [['Homo sapiens, adquirido', 'ficha-homo-sapiens']] },
  { n: 8, nombre: 'Bestias verdaderas', caza: 'cazadoras de carnívoros' },
  { n: 9, nombre: 'Bestias verdaderas', caza: 'cazadoras de bestias' },
];
export const BICHOS = [
  { id: 'culex', nombre: 'Culex Leviglobus', comun: 'Mosquito globo', control: ['Vacío', 'Lleno'],
    pasos: ['La sangre que almacena pide más gases que solo oxígeno.', 'A gran altura, al respirar, separa del aire gases como el nitrógeno o el helio y los guarda en el abdomen.', 'Mientras más se expande, más transparente. Adentro, la sangre se ve como una lámpara de lava.'],
    datos: [['Alimento', 'Las impurezas de la sangre ajena. Pica especies grandes, y ellas se dejan porque las limpia.'], ['Sangre', 'No se la come: la guarda para reproducirse.']] },
  { id: 'trioceros', nombre: 'Trioceros Pteras', comun: 'Camaleón meteoro', control: ['Trepa', 'Cae'],
    pasos: ['Trepa hasta grandes alturas para lanzarse en busca de alimento.', 'Planea. Su cabeza pesa y lo jala hacia abajo, así que despliega la cola en delta para no perder el impulso.', 'Cae en picada y empala a la presa contra el suelo.'],
    datos: [['Ácido', 'Lo hace con su sangre y lo dispara por cuatro narinas, dos de ellas bajo los ojos. Remata a la presa y la despega de los cuernos.'], ['Lengua', 'Puede medir lo que él de cola a cabeza. Con ella lame lo que quede.']] },
  { id: 'balaenoptera', nombre: 'Balaenoptera Aetherica', comun: 'Ballena voladora', control: ['Exhala', 'Inhala'],
    pasos: ['Exhala y pierde altura. Mueve la cabeza de arriba abajo al volar.', 'Aspira por nueve espiráculos, para inflarse en menos tiempo del que tarda en caer.', 'Con el vientre lleno emprende el vuelo. Flota mientras respira y aletea.'],
    datos: [['Cuerpo', 'Huesos huecos y órganos planos, puestos lo más arriba posible para que el vientre se expanda.'], ['Ojos', 'Cuatro. Uno por lado, de pupila horizontal; uno al frente y otro abajo, de pupila vertical.'], ['Aletas', 'Seis, de puro músculo.']] },
];
export const FICHAS = [
  { id: 'homo-sapiens', nombre: 'Homo sapiens', corto: 'Humano', otros: 'Humano, Organismo Divino, Favorito de Dios, Hijo de Dios, Constructor, Destructor', cataloga: 'Sí mismo', vive: 'Los cinco jardines', come: 'Omnívora', estrato: '6 nato, 7 adquirido', teme: 'Estrato 7 y superior', humano: 'Amor y guerra', cita: 'No importa de qué color sea, tan solo no dejes que se extinga, si sigues navegando eventualmente llegarás a tierra firme.' },
  { id: 'dermopteros', nombre: 'Dermópteros', corto: 'Colugo', otros: 'Colugo, Galeopiteco, Kaguang', cataloga: 'Illinger, Audebert, Linnaeus', vive: 'Bosques tropicales del sudeste assuwático', come: 'Hojas, frutas y fibras vegetales', estrato: '5', teme: 'El humano y las aves de los estratos 6 y 7', humano: 'La destrucción de los bosques amenaza su hábitat', cita: 'Se mecía suavemente, planeando entre las ramas cuando una sombra oscura cruzó el cielo.' },
  { id: 'escandentios', nombre: 'Escandentios', corto: 'Tupaya', otros: 'Tupaya', cataloga: 'Wagner', come: 'Insectos, pequeños vertebrados, frutos y semillas', estrato: '5 y 6', teme: 'Los estratos 6 y 7, sobre todo las aves', humano: 'Consumen capsaicina por gusto. Se ha experimentado con ellos por la miopía y el estrés', cita: 'Un ardor repentino llenó su boca y lengua, pero también una explosión de sabor que nunca había experimentado.' },
];
// Otras criaturas, sin dibujo.
export const OTRAS = [
  ['Un gran cetáceo', 'Lento y voraz. En las costas da mordiscos a la arena para soltar un aroma dulce, y otras criaturas creen haber encontrado un refugio.'],
  ['La criatura continente', 'Sus parásitos crecieron hasta absorberla. De ella nació un continente, y de los cadáveres de ellos, las islas.'],
  ['Una araña sin machos adultos', 'Deja dos grupos de ootecas. En una, los machos fecundan a las hembras antes de que eclosionen; la otra la intercambia con una vecina, a la que llama con feromonas.'],
  ['Variaciones humanas', 'Casi todas en Gea.'],
  ['Syceebal', 'Un ojo que mira a todos. No tiene poderes ni representa nada.'],
];
// Las 21 plantas de la corona, de la más antigua a la más compleja: [nombre, especie, epíteto, parte de su libro].
export const PLANTAS = [
  ['Liquen', 'Cladonia rangiferina', 'Simbiosis primitiva'], ['Musgo', 'Bryophyta', 'Alfombra silenciosa'], ['Helecho', 'Pteridium aquilinum', 'Sombra prehistórica'], ['Bambú', 'Bambuseae', 'Flexibilidad oriental'], ['Taro', 'Colocasia esculenta', 'Raíz ancestral', 'raiz'], ['Ruibarbo', 'Rheum rhabarbarum', 'Tallo agridulce', 'tallo'], ['Menta', 'Mentha', 'Frescura herbácea', 'hoja'],
  ['Romero', 'Rosmarinus officinalis', 'Memoria perenne'], ['Lavanda', 'Lavandula angustifolia', 'Serenidad púrpura'], ['Eucalipto', 'Eucalyptus globulus', 'Respiración del bosque'], ['Cedro', 'Cedrus libani', 'Majestuosidad ancestral'], ['Olivo', 'Olea europaea', 'Paz milenaria'], ['Mora azul', 'Vaccinium corymbosum', 'Fruto del bosque', 'baya'], ['Cereza', 'Prunus avium', 'Dulzura primaveral', 'fruto'],
  ['Rosa', 'Rosa gallica', 'Reina floral'], ['Girasol', 'Helianthus annuus', 'Seguidor solar'], ['Jazmín', 'Jasminum officinale', 'Perfume nocturno'], ['Vainilla', 'Vanilla planifolia', 'Orquídea aromática', 'flor'], ['Cacao', 'Theobroma cacao', 'Alimento de dioses'], ['Canela', 'Cinnamomum verum', 'Corteza especiada', 'corteza'], ['Pitahaya', 'Hylocereus undatus', 'Fruto del dragón', 'cactacea'],
];
