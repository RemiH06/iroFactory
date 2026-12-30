// Dónde cuelga cada frasco: [x, y, z, talla]. En pantallas anchas, a los lados de la planta, de zarcillos que salen de
// sus ramas; en vertical, en dos hileras de tres por delante de ella, la de abajo amarrada a la de arriba.
export const ANCHO = [[-4.55, 4.86, .5, 1.12], [-5.20, 1.02, .4, 1.10], [-3.95, -2.30, .8, 1.10], [5.0, 4.45, .4, 1.14], [3.75, -2.30, .8, 1.08], [5.35, .55, .4, 1.14]];
export const ALTO = [[-2.5, 4.9, 2.6, 1], [0, 4.9, 2.6, 1], [2.5, 4.9, 2.6, 1], [-2.5, 1.62, 2.6, 1], [-.12, 1.62, 2.6, .92], [2.5, 1.62, 2.6, 1]];
// Los bichos, alrededor de la planta: mosquito, camaleón y ballena.
export const BICHOS_ANCHO = [[-4.05, 4.30, 1.6, 1], [-3.75, -1.55, 1.6, 1.02], [3.95, 4.35, 1.6, 1.08]];
export const BICHOS_ALTO = [[-3.75, 3.9, 2.6, .94], [-.02, 3.98, 2.6, .92], [3.72, 3.9, 2.6, .96]];
// La corona: las 21 en un aro, del liquen a la pitahaya en el sentido del reloj, recargadas una en la siguiente.
// Devuelve [x, y, z, talla, inclinación].
export const RADIO = 4.55, CENTRO = [0, 2.05, 2.4];
export const rama21 = k => { const a = (k + .5) / 21 * Math.PI * 2, g = -a - (k < 2 ? .16 : .56 + .40 * (k % 2)); return [Math.sin(a) * (RADIO - .06), 2.05 + Math.cos(a) * (RADIO - .06), 1.05 + .22 * (k % 2), 1.40, Math.atan2(Math.sin(g), Math.cos(g))]; };
// Puntas de la planta de las que sale cada zarcillo.
export const RAMAS = [[-2.12, 6.06, .15], [-3.33, 2.80, .28], [-.96, 1.0, .58], [3.28, 5.08, -.1], [.78, .64, .66], [3.40, 2.08, .34]];
// Los juguetes. Qué número de parte lleva cada uno y dónde está: entre la planta, en la portada, y aparte, en su propia parada,
// lejos de ella para que la gráfica solo dibuje lo que se está usando. [x, y, z, talla]
export const PARTE = { hilo: 15, rodaja: 8, guadana: 9, rostro: 10 };
export const JUEGO_ANCHO = { guadana: [-4.70, 2.0, 1.4, 2.5], rostro: [4.35, 4.75, 1.4, .55], rodaja: [4.25, -1.55, 1.4, 1.42] };
export const JUEGO_ALTO = { guadana: [-3.0, 3.3, 2.6, 1.9], rostro: [1.75, 5.35, 2.6, .42], rodaja: [2.55, 1.75, 2.6, 1.08] };
// Sin la guadaña a la izquierda, la rodaja toma ese lado.
export const SOLA_ANCHO = [-4.05, -1.50, 1.4, 1.46], SOLA_ALTO = [-2.45, 1.75, 2.6, 1.12];
export const APARTE = { rodaja: [-17, 2, 0, 1.6], rostro: [-17, 16, 0, 1], guadana: [-17, -13, 0, 2.2] };
