// sideral · la regla de escalas: dónde se está entre el universo y la superficie, y un botón para ir a cada una.
import { el, clamp } from './kit.js';
import { GALAXIA, MUNDO } from './mapa.js';
import { SUELO } from './camara.js';

const { log, max } = Math;
export function creaRegla(caja, { mapa, cam, vuela }) {
  const { universo, busca } = mapa, marca = caja.appendChild(el('i')), lugar = q => { // desde el universo no hay nada elegido: se va a un ejemplo
    const n = cam.nivel, s = n.tipo === 'mundo' ? n.padre : cam.cerca.astro; if (n === universo && q) return busca(['', 'area/herramientas', 'Bakery', 'Bakery/README'][q]); return [universo, n.tipo === 'area' ? n : s.padre, s, n.tipo === 'mundo' ? n : s.hijos[0]][q]; };
  const ESCALAS = [['Universo', () => cam.tope / 1.12, 0], ['Galaxia', () => GALAXIA * 2.7, 1], ['Sistema', () => 2.7, 2], ['Planeta', () => MUNDO * 2.7, 3, { orbita: true }], ['Superficie', () => MUNDO * SUELO, 3]];
  const enRegla = a => clamp((log(cam.tope / 1.12) - log(a)) / (log(cam.tope / 1.12) - log(MUNDO * SUELO)), 0, 1);
  const botones = ESCALAS.map(([t, , q, o]) => caja.appendChild(el('button', { type: 'button', textContent: t, onclick: () => vuela(lugar(q), o) }))); let cual = -1;
  return {
    mide() { botones.forEach((b, i) => b.style.top = enRegla(ESCALAS[i][1]()) * 100 + '%'); this.alto = caja.clientHeight; },
    pinta() {
      const { cerca, nivel, L } = cam, alto = cerca.h < 60 ? max(cerca.h, SUELO * .9) * cerca.mundo.r : cam.d; marca.style.transform = `translate3d(0,${(enRegla(alto) * this.alto).toFixed(1)}px,0)`;
      const c = L > .5 ? 4 : { universo: 0, area: 1, sistema: 2, mundo: 3 }[nivel.tipo]; if (c !== cual) { cual = c; botones.forEach((b, i) => { b.classList.toggle('aqui', i === c); i === c ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
    },
  };
}
