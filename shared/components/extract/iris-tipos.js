// Los trece iris. Cada raza trae su color de los datos; aquí va cómo es su tejido, con lo que de verdad cambia de un iris a otro:
// cuántas fibras se ven, qué tan sueltas van, cuántas criptas las separan, dónde cae el collarete y cuánto pigmento lo cubre.
// fib fibras · gr grosor · on onda · cri criptas [adentro, afuera] · col radio del collarete · pic su quiebre · sur surcos
// ter terciopelo (pigmento que tapa las fibras) · lim orilla · ram ramas · centro color junto a la pupila y cuánto
export const IRIS = {
  blanca: { s: 11, fib: 96, gr: .8, on: .10, cri: [5, 3], col: .50, pic: .035, sur: 1, ter: .10, lim: .55, ram: .25, centro: ['#B9C6CE', .35] },
  azul: { s: 24, fib: 78, gr: 1.05, on: .15, cri: [9, 7], col: .52, pic: .055, sur: 2, ter: .06, lim: .85, ram: .35, centro: ['#CFE0F4', .55] },
  amarilla: { s: 35, fib: 120, gr: .75, on: .06, cri: [4, 0], col: .46, pic: .030, sur: 2, ter: .22, lim: .75, ram: .20, centro: ['#A9521C', .80] },
  naranja: { s: 41, fib: 70, gr: 1.05, on: .20, cri: [6, 5], col: .50, pic: .060, sur: 2, ter: .18, lim: .80, ram: .50, centro: ['#F7D06A', .70] },
  'sin-color': { s: 52, fib: 60, gr: .8, on: .10, cri: [4, 6], col: .52, pic: .045, sur: 5, ter: .72, lim: .80, ram: .15, centro: ['#C48A4C', .60] },
  negra: { s: 63, fib: 54, gr: .75, on: .08, cri: [2, 2], col: .56, pic: .030, sur: 6, ter: .85, lim: .50, ram: .10, centro: ['#5A4660', .50] },
  roja: { s: 74, fib: 44, gr: 1.35, on: .26, cri: [5, 4], col: .48, pic: .070, sur: 0, ter: .14, lim: .80, ram: .95, centro: ['#F2A07E', .60] },
  'rojo-claro': { s: 85, fib: 64, gr: 1.15, on: .10, cri: [7, 0], col: .50, pic: .065, sur: 1, ter: .05, lim: .45, ram: .20, centro: ['#FCE6D8', .75] },
  'roja-oscura': { s: 96, fib: 66, gr: 1.0, on: .18, cri: [3, 8], col: .44, pic: .040, sur: 3, ter: .40, lim: .85, ram: .60, centro: ['#D9793E', .65] },
  verde: { s: 107, fib: 84, gr: .95, on: .15, cri: [8, 5], col: .51, pic: .060, sur: 2, ter: .15, lim: .85, ram: .35, centro: ['#DDB44C', .85] },
  'azul-oscura': { s: 118, fib: 70, gr: 1.05, on: .22, cri: [8, 9], col: .50, pic: .055, sur: 3, ter: .28, lim: 1.0, ram: .45, centro: ['#7E9FDC', .60] },
  'azul-clara': { s: 129, fib: 58, gr: 1.35, on: .18, cri: [11, 6], col: .54, pic: .070, sur: 0, ter: .02, lim: .60, ram: .30, centro: ['#F4FAFC', .80] },
  violeta: { s: 140, fib: 88, gr: .95, on: .17, cri: [7, 7], col: .50, pic: .055, sur: 2, ter: .12, lim: .85, ram: .40, centro: ['#E2C4F0', .60] },
};
// En la lámina horneada van en cuadros de `REJA` por `REJA`, en este orden.
export const REJA = 4, ORDEN = Object.keys(IRIS), PUPILA = .30, ANCHO_IRIS = .94;   // radio de la pupila en el dibujo, y qué parte del cuadro ocupa el iris
