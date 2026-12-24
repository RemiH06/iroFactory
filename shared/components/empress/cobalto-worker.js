// Pinta el jarrón y el fénix fuera del hilo principal y los devuelve como imágenes.
import { paint, ave } from './cobalto.js';
self.onmessage = ({ data }) => { const b = [paint(data).transferToImageBitmap(), ave().transferToImageBitmap()]; self.postMessage(b, b); };
