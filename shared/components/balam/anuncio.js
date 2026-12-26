// balam · «El anuncio»: una pieza en cuatro formatos (plantilla format-board) dibujada en
// lienzo, así que cada una se descarga en PNG a su tamaño real.
import { mount as tablero } from '../format-board/format-board.js';
import { cartel, CAMPOS } from './cartel.js';
import { DUELOS } from './duelo.js';
import { alCambiar, fiesta, lee, guarda, baja, largo } from './fiesta.js';

const FORMATOS = [
  { id: 'cartel', name: 'Cartel', size: '40 × 60 cm', note: 'impreso, 150 ppp', ratio: [2, 3], px: [2362, 3543], safe: [4, 5] },
  { id: 'historia', name: 'Historia', size: '9:16', note: 'pantalla completa', ratio: [9, 16], px: [1080, 1920], safe: [13, 18] },
  { id: 'post', name: 'Publicación', size: '4:5', note: 'para la retícula', ratio: [4, 5], px: [1080, 1350], safe: [4, 5] },
  { id: 'banner', name: 'Portada de evento', size: '1.91:1', note: 'encabezado de la página', ratio: [1920, 1005], px: [1920, 1005], safe: [6, 6] },
];
const FIGURAS = [...Object.entries(DUELOS).map(([k, d]) => [k, d.nombre]), ['guacamaya', 'Guacamaya'], ['caminante', 'Caminante'], ['perro', 'Perro'], ['carga26', 'Cargador']];

export function mount({ el, salidas, base, copia, tonos }) {
  const s = { figura: 'duelo1', campo: 'rojo', dato: 'Patio del taller, 8 de la noche', titulo: '', ...lee('anuncio', {}) }; let C = null, B = null, mio = !!s.titulo, turno = 0;
  const val = () => ({ ...s, titulo: s.titulo || fiesta()?.nombre || 'Fiesta' }), dato = () => ({ titulo: val().titulo, dato: s.dato, figura: s.figura, campo: s.campo, e: fiesta() });
  // una pieza por cuadro: las cuatro juntas detenían la página al llegar aquí
  const cola = new Map(); let sirve = false;
  const surte = async () => { if (sirve) return; sirve = true; await C.entinta(s.campo, s.figura); while (cola.size) { const [l, a] = cola.entries().next().value; cola.delete(l); await new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r, 0); }); }); try { await C.dibuja(l, ...a, dato()); } catch (er) { console.warn(er); } } sirve = false; };
  const paint = (caja, f) => { let l = caja.firstElementChild; if (!l) { l = document.createElement('canvas'); caja.append(l); } if (!C || !fiesta()) return; const w = caja.clientWidth * Math.min(devicePixelRatio || 1, 2), r = Math.round(Math.max(240, Math.min(w, 1200))); cola.set(l, [r, Math.round(r * f.ratio[1] / f.ratio[0])]); surte(); };
  // el tablero se arma desde el principio, con su alto final; solo el dibujo espera a que se acerque
  const arma = () => {
    B = tablero({ el, name: 'Anuncio', formats: FORMATOS, value: val, paint, describe: (f, v) => `${f.name}: ${v.titulo}, ${largo(fiesta().f)}, ${DUELOS[v.figura] ? `con ${DUELOS[v.figura].nombre}` : `con la figura ${FIGURAS.find(x => x[0] === v.figura)[1].toLowerCase()} del códice`} sobre campo ${v.campo}`,
      controls: [{ type: 'text', id: 'titulo', label: 'Título', max: 42 }, { type: 'text', id: 'dato', label: 'Lugar y hora', max: 60 }, { type: 'choice', id: 'figura', label: 'Figura', options: FIGURAS }, { type: 'choice', id: 'campo', label: 'Campo', options: Object.keys(CAMPOS).map(k => [k, k[0].toUpperCase() + k.slice(1)]) }],
      onChange: (k, v) => { s[k] = v; if (k === 'titulo') mio = !!v; guarda('anuncio', { ...s, titulo: mio ? s.titulo : '' }); clearTimeout(turno); turno = setTimeout(() => B.update(), k === 'titulo' || k === 'dato' ? 120 : 0); },
      spec: (f, v) => [`${f.px[0]} × ${f.px[1]} px`, v.campo], specHead: ['PNG', 'Campo'] });
    salidas.innerHTML = '<span>Descargar en PNG:</span>' + FORMATOS.map(f => `<button type="button" class="boton chico" data-png="${f.id}">${f.name}</button>`).join('') + '<span role="status"></span>';
    salidas.addEventListener('click', async e => { const b = e.target.closest('[data-png]'); if (!b || !C) return; const f = FORMATOS.find(x => x.id === b.dataset.png), l = document.createElement('canvas'), dice = salidas.lastElementChild; b.disabled = true; dice.textContent = 'Dibujando…'; await new Promise(r => setTimeout(r, 30)); await C.dibuja(l, f.px[0], f.px[1], dato()); l.toBlob(o => { baja(`balam-${f.id}.png`, o); dice.textContent = `Listo: balam-${f.id}.png, ${Math.round(o.size / 1024)} KB.`; b.disabled = false; l.width = 0; }, 'image/png'); });
    alCambiar(() => { const t = el.querySelector('[data-id="titulo"]'); if (t && !mio) t.value = val().titulo; B.update(); });
    let w0 = el.clientWidth; new ResizeObserver(() => { if (Math.abs(el.clientWidth - w0) > 40) { w0 = el.clientWidth; B.update(); } }).observe(el);
  };
  arma();
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); cartel({ base, copia, tonos }).then(c => { C = c; B.update(); }).catch(er => { console.warn(er); salidas.textContent = 'No se pudo dibujar el cartel en este navegador.'; }); } }, { rootMargin: '500px 0px' }).observe(el);
  return { get listo() { return !!C; } };
}
