// El mundo: los seis escenarios con sus estaciones, las criaturas y las plantas. Los textos son de Remi (derechos reservados, ver LICENSE).
export const EPOCAS = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
export const ESCENARIOS = [
  { id: 'campo-ceruleo', nombre: 'Campo Cerúleo', texto: 'Una pradera sobre una isla que flota en el cielo. Su frasco es una esfera.',
    epocas: ['Se abren las flores azules y a los árboles les salen hojas nuevas.', 'El pasto ya creció y el arroyo cae por la orilla de la isla.', 'Las copas cambian de color y empiezan a perder las hojas.', 'La isla se cubre de nieve y se forma hielo en las raíces que cuelgan.'] },
  { id: 'cavernas-eclipticas', nombre: 'Cavernas Eclípticas', texto: 'Una geoda abierta con un lago adentro. Al fondo se ve un eclipse que tarda un año en completarse.',
    epocas: ['El techo gotea y la Luna apenas se acerca al Sol.', 'Aparecen los primeros hongos luminosos.', 'La Luna ya cubre la mitad del Sol y hay hongos en toda la orilla.', 'El eclipse es total y el lago se congela.'] },
  { id: 'humedal-liquenoso', nombre: 'Humedal Liquenoso', texto: 'Una selva de árboles que crecen sobre raíces altas, como zancos, y están cargados de líquenes. Su frasco es una campana.',
    epocas: ['Se abren los nenúfares blancos.', 'Los líquenes crecen y aparecen los juncos.', 'Salen hongos rojos en todos los montículos.', 'El agua se congela alrededor de las raíces.'] },
  { id: 'dulce-desierto', nombre: 'Dulce Desierto', texto: 'Un desierto de dunas con nopales y órganos. Su frasco es un farol de seis vidrios.',
    epocas: ['Después de la lluvia florecen todas las cactáceas.', 'Al maguey le crece el quiote.', 'Los nopales se llenan de tunas rojas.', 'Las dunas amanecen cubiertas de nieve.'] },
  { id: 'puerto-olas-altas', nombre: 'Puerto Olas Altas', texto: 'Un puerto con oleaje. Su frasco es una botella acostada.',
    epocas: ['Hay macetas con flores y los barcos empiezan a salir.', 'El mar está en calma y llegan las gaviotas.', 'El cielo se nubla y las olas empiezan a subir.', 'Llegan las olas más altas del año y hay hielo entre los barcos.'] },
  { id: 'noche-de-coniferas', nombre: 'Noche de Coníferas', texto: 'Un bosque donde siempre es de noche. En el cielo están los doce pedazos de la Luna.',
    epocas: ['A los alerces les salen hojas nuevas entre los pinos.', 'Hay luciérnagas sobre el arroyo.', 'Los alerces se ponen dorados y pierden las hojas.', 'Hay aurora y las ramas están cubiertas de nieve.'] },
];

// ── Bestiario ── `pasos` acompaña al control de cada bicho: lo que hace en ese momento.
export const ESTRATOS = [
  { n: 0, nombre: 'Proteínas' },
  { n: 1, nombre: 'Virus', quien: [['Los que provocan quimeras, que existen porque Ereshiki quería crear vida']] },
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
    pasos: ['La sangre que almacena necesita otros gases además del oxígeno.', 'Cuando respira a gran altura separa del aire gases como el nitrógeno o el helio, y los guarda en el abdomen.', 'Entre más se expande el abdomen, más transparente se vuelve, y la sangre se ve adentro como en una lámpara de lava.'],
    datos: [['Alimento', 'Come las impurezas de la sangre ajena. Pica a especies grandes, que se dejan porque las limpia.'], ['Sangre', 'La guarda para reproducirse, no para alimentarse.']] },
  { id: 'trioceros', nombre: 'Trioceros Pteras', comun: 'Camaleón meteoro', control: ['Trepa', 'Cae'],
    pasos: ['Trepa a lugares muy altos y desde ahí se lanza a buscar alimento.', 'Mientras planea, el peso de la cabeza lo jala hacia abajo. Para no perder el impulso despliega la cola en forma de delta.', 'Al final cae en picada y empala a la presa contra el suelo.'],
    datos: [['Ácido', 'Lo produce con su sangre y lo dispara por cuatro narinas, dos de ellas debajo de los ojos. Le sirve para rematar a la presa y despegarla de los cuernos.'], ['Lengua', 'Puede medir lo mismo que todo su cuerpo, de la cabeza a la cola. Con ella lame los restos de la presa.']] },
  { id: 'balaenoptera', nombre: 'Balaenoptera Aetherica', comun: 'Ballena voladora', control: ['Exhala', 'Inhala'],
    pasos: ['Cuando exhala pierde altura. Al volar mueve la cabeza de arriba abajo.', 'Aspira por nueve espiráculos, y así alcanza a inflarse antes de caer.', 'Con el vientre lleno emprende el vuelo, y se mantiene a flote mientras respira y aletea.'],
    datos: [['Cuerpo', 'Tiene los huesos huecos y los órganos planos, acomodados lo más arriba posible para que el vientre se pueda expandir.'], ['Ojos', 'Tiene cuatro. Los de los lados son de pupila horizontal, y los otros dos, uno al frente y uno abajo, son de pupila vertical.'], ['Aletas', 'Tiene seis, de puro músculo.']] },
];
export const FICHAS = [
  { id: 'homo-sapiens', nombre: 'Homo sapiens', corto: 'Humano', otros: 'Humano, Organismo Divino, Favorito de Dios, Hijo de Dios, Constructor, Destructor', cataloga: 'Sí mismo', vive: 'Los cinco jardines', come: 'Omnívora', estrato: '6 nato, 7 adquirido', teme: 'Estrato 7 y superior', humano: 'Amor y guerra', cita: 'No importa de qué color sea, tan solo no dejes que se extinga, si sigues navegando eventualmente llegarás a tierra firme.' },
  { id: 'dermopteros', nombre: 'Dermópteros', corto: 'Colugo', otros: 'Colugo, Galeopiteco, Kaguang', cataloga: 'Illinger, Audebert, Linnaeus', vive: 'Bosques tropicales del sudeste assuwático', come: 'Hojas, frutas y fibras vegetales', estrato: '5', teme: 'El humano y las aves de los estratos 6 y 7', humano: 'La destrucción de los bosques amenaza su hábitat', cita: 'Se mecía suavemente, planeando entre las ramas cuando una sombra oscura cruzó el cielo.' },
  { id: 'escandentios', nombre: 'Escandentios', corto: 'Tupaya', otros: 'Tupaya', cataloga: 'Wagner', come: 'Insectos, pequeños vertebrados, frutos y semillas', estrato: '5 y 6', teme: 'Los estratos 6 y 7, sobre todo las aves', humano: 'Consumen capsaicina por gusto. Se ha experimentado con ellos por la miopía y el estrés', cita: 'Un ardor repentino llenó su boca y lengua, pero también una explosión de sabor que nunca había experimentado.' },
];
// Otras criaturas, sin dibujo.
export const OTRAS = [
  ['Un gran cetáceo', 'Es lento y voraz. En las costas muerde la arena para soltar un aroma dulce, que hace creer a otras criaturas que encontraron un refugio.'],
  ['La criatura continente', 'Sus parásitos crecieron hasta absorberla. La criatura se convirtió en un continente y los cadáveres de los parásitos se convirtieron en las islas.'],
  ['Una araña sin machos adultos', 'Deja dos grupos de ootecas. En el primero, los machos fecundan a las hembras antes de que eclosionen. El segundo lo intercambia con una vecina, a la que llama con feromonas.'],
  ['Variaciones humanas', 'Casi todas están en Gea.'],
  ['Syceebal', 'Es un ojo que mira a todos. No tiene poderes ni representa nada.'],
];
// Las 21 plantas de la corona, de la más antigua a la más compleja: [nombre, especie, epíteto, parte de su libro].
export const PLANTAS = [
  ['Liquen', 'Cladonia rangiferina', 'Simbiosis primitiva'], ['Musgo', 'Bryophyta', 'Alfombra silenciosa'], ['Helecho', 'Pteridium aquilinum', 'Sombra prehistórica'], ['Bambú', 'Bambuseae', 'Flexibilidad oriental'], ['Taro', 'Colocasia esculenta', 'Raíz ancestral', 'raiz'], ['Ruibarbo', 'Rheum rhabarbarum', 'Tallo agridulce', 'tallo'], ['Menta', 'Mentha', 'Frescura herbácea', 'hoja'],
  ['Romero', 'Rosmarinus officinalis', 'Memoria perenne'], ['Lavanda', 'Lavandula angustifolia', 'Serenidad púrpura'], ['Eucalipto', 'Eucalyptus globulus', 'Respiración del bosque'], ['Cedro', 'Cedrus libani', 'Majestuosidad ancestral'], ['Olivo', 'Olea europaea', 'Paz milenaria'], ['Mora azul', 'Vaccinium corymbosum', 'Fruto del bosque', 'baya'], ['Cereza', 'Prunus avium', 'Dulzura primaveral', 'fruto'],
  ['Rosa', 'Rosa gallica', 'Reina floral'], ['Girasol', 'Helianthus annuus', 'Seguidor solar'], ['Jazmín', 'Jasminum officinale', 'Perfume nocturno'], ['Vainilla', 'Vanilla planifolia', 'Orquídea aromática', 'flor'], ['Cacao', 'Theobroma cacao', 'Alimento de dioses'], ['Canela', 'Cinnamomum verum', 'Corteza especiada', 'corteza'], ['Pitahaya', 'Hylocereus undatus', 'Fruto del dragón', 'cactacea'],
];
