// Pinta fuera del hilo principal y devuelve imágenes: el jarrón con su fénix y
// sus cenefas, o la sala (biombo y recortes) si se le pide `que: 'sala'`.
const img = c => c.transferToImageBitmap();
self.onmessage = async ({ data }) => {
  if (data.que === 'sala') { const m = await import('./paisaje.js'), b = [img(m.biombo(data)), img(m.recortes({ res: data.res / 2 }))]; self.postMessage(b, b); return; }
  const m = await import('./cobalto.js'), cv = m.paint(data), cen = await m.cenefas(cv), b = [img(cv), img(m.ave())]; self.postMessage([...b, cen], b);
};
