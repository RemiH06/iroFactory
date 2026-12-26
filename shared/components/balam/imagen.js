// balam · imágenes para lienzo, listas para dibujar sin detener la página. createImageBitmap
// sobre una <img> decodifica en el hilo principal (unos 50 ms por lámina); aquí el archivo
// se decodifica y se reduce en un Worker, y si no se puede, cae a la <img> de siempre.
//
//   const a = await archivo(src);        a → { im, blob, w, h }
//   const m = await mapa(a, w, h);       ImageBitmap de ese tamaño (o la <img>)
const FAENA = 'onmessage = async e => { const { id, blob, w, h } = e.data; try { const m = await createImageBitmap(blob, w ? { resizeWidth: w, resizeHeight: h, resizeQuality: "high" } : {}); postMessage({ id, m }, [m]); } catch (x) { postMessage({ id }); } };';
let peon, turno = 0; const espera = new Map();
const obrero = () => {
  if (peon !== undefined) return peon;
  try {
    const u = URL.createObjectURL(new Blob([FAENA], { type: 'text/javascript' })); peon = new Worker(u);
    peon.onmessage = ({ data: { id, m } }) => { espera.get(id)?.(m); espera.delete(id); };
    peon.onerror = () => { peon = null; espera.forEach(f => f()); espera.clear(); };
  } catch { peon = null; }
  return peon;
};

export const archivo = async src => {
  const r = await fetch(src); if (!r.ok) throw new Error(`${src}: ${r.status}`);
  const blob = await r.blob(), im = new Image(), u = URL.createObjectURL(blob);
  await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; });
  return { im, blob, w: im.naturalWidth, h: im.naturalHeight };
};

export const mapa = async (a, w = 0, h = 0) => {
  const p = obrero();
  const m = p && await new Promise(ok => { const id = ++turno; espera.set(id, ok); p.postMessage({ id, blob: a.blob, w, h }); });
  return m || a.im;
};
