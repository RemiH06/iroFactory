// ══════════════════════════════════════════════════════
// La pintura horneada · los archivos de assets/img/empress/ que hace
// assets/data/empress/hornear.mjs con cobalto.js y paisaje.js. En vivo tardaban
// de 4 a 9 s. La página lo carga aparte, en la cabeza, para que lo más pesado
// empiece a bajar sin esperar a Three. (Con <link rel="preload"> Chrome cortaba la
// petición si la escena la pedía a media descarga, y el jarrón no salía.)
//   trae(archivo) → Response     imagen(nombre) → ImageBitmap
// ══════════════════════════════════════════════════════
const pide = n => fetch(new URL(`../../../assets/img/empress/${n}`, import.meta.url));
const antes = new Map(['estudio.bin', 'jarron.webp', 'fenix.webp'].map(n => { const p = pide(n); p.catch(() => {}); return [n, p]; }));

export async function trae(n) {
  const p = antes.get(n); antes.delete(n); // una respuesta se lee una sola vez
  const r = await (p || pide(n)); if (!r.ok) throw new Error(`${n}: ${r.status}`); return r;
}
// Sin conversiones: los canales son datos (línea, aguada, silueta), no colores.
export const imagen = async n => createImageBitmap(await (await trae(`${n}.webp`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
