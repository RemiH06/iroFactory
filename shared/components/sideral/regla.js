// sideral · la regla de escalas: dónde se está entre el universo y la superficie, y un botón para ir a cada una. La marca
// se arrastra (o se mueve con las flechas): la cámara persigue la altura a la que se suelte.
import { el, clamp } from './kit.js';
import { GALAXIA, MUNDO } from './mapa.js';
import { SUELO } from './camara.js';

const { log, max } = Math;
export function creaRegla(caja, { mapa, cam, vuela, despierta }) {
  const { universo, busca } = mapa, marca = caja.appendChild(el('i', { tabIndex: 0, role: 'slider', ariaLabel: 'Escala', ariaOrientation: 'vertical', ariaValueMin: 0, ariaValueMax: 4 })), lugar = q => { // desde el universo no hay nada elegido: se va a un ejemplo
    const n = cam.nivel, s = n.tipo === 'mundo' ? n.padre : cam.cerca.astro; if (n === universo && q) return busca(['', 'area/herramientas', 'Bakery', 'Bakery/README'][q]); return [universo, n.tipo === 'area' ? n : s.padre, s, n.tipo === 'mundo' ? n : s.hijos[0]][q]; };
  const ESCALAS = [['Universo', () => cam.tope / 1.12, 0], ['Galaxia', () => GALAXIA * 2.7, 1], ['Sistema', () => 2.7, 2], ['Planeta', () => MUNDO * 2.7, 3, { orbita: true }], ['Superficie', () => MUNDO * SUELO, 3]];
  const enRegla = a => clamp((log(cam.tope / 1.12) - log(a)) / (log(cam.tope / 1.12) - log(MUNDO * SUELO)), 0, 1);
  const botones = ESCALAS.map(([t, , q, o]) => caja.appendChild(el('button', { type: 'button', textContent: t, onclick: () => vuela(lugar(q), o) }))); let cual = -1, jala = null;
  const alturaEn = y => { const b = caja.getBoundingClientRect(), k = clamp((y - b.top) / b.height, 0, 1), a = log(cam.tope / 1.12), z = log(MUNDO * SUELO); return a + (z - a) * k; }, alto = () => { const { cerca, d } = cam; return cerca.h < 60 ? max(cerca.h, SUELO * .9) * cerca.mundo.r : d; };
  marca.addEventListener('pointerdown', e => { e.preventDefault(); marca.setPointerCapture(e.pointerId); jala = { y: e.clientY }; caja.classList.add('jala'); marca.focus({ preventScroll: true }); despierta(); });
  marca.addEventListener('pointermove', e => { if (jala) { jala.y = e.clientY; despierta(); } }); const suelta = () => { jala = null; caja.classList.remove('jala'); despierta(); }; marca.addEventListener('pointerup', suelta); marca.addEventListener('pointercancel', suelta);
  marca.addEventListener('keydown', e => { const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key], q = e.key === 'Home' ? 0 : e.key === 'End' ? 4 : d && clamp(cual + d, 0, 4); if (q === undefined) return; e.preventDefault(); e.stopPropagation(); vuela(lugar(ESCALAS[q][2]), ESCALAS[q][3]); });
  return {
    mide() { botones.forEach((b, i) => b.style.top = enRegla(ESCALAS[i][1]()) * 100 + '%'); this.alto = caja.clientHeight; },
    get pide() { return jala ? alturaEn(jala.y) - log(alto()) : null; }, // cuánto falta para la altura que se pide con la marca, en logaritmo
    pinta() {
      const { nivel, L } = cam; marca.style.transform = `translate3d(0,${(enRegla(alto()) * this.alto).toFixed(1)}px,0)`;
      const c = L > .5 ? 4 : { universo: 0, area: 1, sistema: 2, mundo: 3 }[nivel.tipo]; if (c !== cual) { cual = c; marca.ariaValueNow = c; marca.ariaValueText = ESCALAS[c][0]; botones.forEach((b, i) => { b.classList.toggle('aqui', i === c); i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
    },
  };
}
