// sideral · monta el tema: arma el mapa con los datos, prepara el cielo y lleva el cuadro a cuadro. El ciclo solo corre
// mientras algo se mueve.
import { $, el, clamp, lerp, smooth, cssVar, trae, az, modos, quieto } from './kit.js';
import { trazaMapa } from './mapa.js';
import { creaCielo } from './cielo.js';
import { creaCamara, nivelada } from './camara.js';
import { creaViaje } from './viaje.js';
import { escucha } from './gestos.js';
import { creaRotulos } from './rotulos.js';
import { creaFicha } from './ficha.js';
import { creaRegla } from './regla.js';
import { creaSuelo } from './suelo.js';

const { log, min, max, sign, PI } = Math;
export async function mount({ datos, galaxias }) {
  const lienzo = $('#cielo'), ruta = $('#ruta'), aviso = $('#aviso'), nombreDe = document.title, letras = Promise.all(['15px', 'italic 15px'].map(t => document.fonts.load(`${t} ${cssVar('--letra').split(',')[0]}`))).catch(() => 0);
  let mapa, cielo;
  try {
    const [d, formas] = await Promise.all([trae(datos + 'universo.json', 'json'), trae(galaxias + 'galaxias.json', 'json')]); mapa = trazaMapa(d, formas);
    cielo = await creaCielo(lienzo, { max: mapa.astros.length + mapa.mundos.length, carpeta: galaxias, galaxias: mapa.universo.hijos.map(a => ({ id: a.id, area: a, u: a.u.toArray(), v: a.v.toArray(), n: a.n.toArray(), bulto: a.forma.bulto, emax: formas.emax, margen: formas.margen })) });
  } catch (e) { aviso.textContent = document.createElement('canvas').getContext('webgl2') ? 'No se pudieron cargar los datos. Vuelve a abrir la página para intentarlo otra vez.' : 'Este navegador no pudo dibujar el cielo: hace falta WebGL 2.'; throw e; }
  const { universo, astros, mundos, direccion, busca } = mapa, cam = creaCamara(mapa);

  const enlace = n => direccion(n) ? '#' + direccion(n) : location.pathname + location.search;

  // ── Piezas ──
  const viaje = creaViaje(cam, { despierta, prepara: m => suelo.prepara(m), alSalir: n => { if (busca(location.hash.slice(1)) !== n) history.pushState(null, '', enlace(n)); } }), vuela = (n, o) => { viaje.corta(); viaje.vuela(n, o); };
  const suelo = creaSuelo($('#suelo'), { mapa, cam, carpeta: datos + 'leeme/', lienzo }), rotulos = creaRotulos($('#rotulos'), mapa, cam, viaje);
  const ficha = creaFicha($('#ficha'), { mapa, vuela, alCambiar: mideOcupado }), regla = creaRegla($('#regla'), { mapa, cam, vuela }), dedos = escucha(lienzo, cam, viaje, { despierta, universo, sube: () => vuela(cam.nivel.padre || universo) });
  const ocupado = []; function mideOcupado() { ocupado.length = 0; for (const e of [$('#ficha'), $('#regla'), $('#modo'), ruta]) { const r = e.getBoundingClientRect(); if (r.width) ocupado.push([r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]); } despierta(); } // donde un rótulo no debe caer

  // ── Cuadro ──
  const lista = Array.from({ length: astros.length + mundos.length }, () => ({})); let reloj = 0, adentro = 0, modo = 0, modoVa = 0, andando = false, previo = 0, reposo = 0, lento = 0, cuadros = 0, escala = 1, rutaDe = null;
  function pinta() {
    const { C, d, cerca, F1, L } = cam, k = 1 / d, dA = cerca.dAstro, suya = cerca.astro.padre; let n = 0; adentro = 1 - smooth(log(4.5), log(44), log(dA));
    const mete = (c, alfa) => { const o = lista[n++]; o.x = (c.pos.x - C.x) * k; o.y = (c.pos.y - C.y) * k; o.z = (c.pos.z - C.z) * k; o.D = o.x * o.x + o.y * o.y + o.z * o.z; o.r = c.r * k; o.alfa = alfa; return o; };
    for (const s of astros) {
      const D = C.distanceTo(s.pos), o = mete(s, 1); o.tipo = 0; o.b = min(1.35, s.brillo * clamp((75 / D) ** .40, .40, s.viva ? 1.7 : 3)) * (1 - .45 * L); [o.p0, o.p1, o.p2] = s.tinte; o.p3 = s.cinturon ? 1 : 0; o.sx = o.sy = 0; o.sz = 1;
      const a = smooth(12, 44, s.dom / D * F1); if (a > 0) for (const w of s.hijos) { const e = mete(w, a); e.tipo = w.es.tipo; e.b = 0; e.p0 = w.semilla; e.p1 = w.es.anillo; e.p2 = w.es.aire; e.p3 = w.tono; e.sx = w.sol.x; e.sy = w.sol.y; e.sz = w.sol.z; }
    }
    const parte = lista.slice(0, n).sort((a, b) => b.D - a.D), s = cerca.astro, px = s.dom / dA * F1, o = cielo.orbitas, propias = s.hijos.filter(w => !w.asteroide); // los asteroides no llevan órbita dibujada: su camino es el polvo
    o.uCentro.value.set((s.pos.x - C.x) * k, (s.pos.y - C.y) * k, (s.pos.z - C.z) * k); o.uLado.value = k; o.uN.value = min(24, propias.length); propias.forEach((w, i) => { if (i < 24) o.uR.value[i] = w.orbita; }); o.uAlfa.value = .115 * smooth(20, 90, px) * smooth(3, 14, cerca.h);
    const c = cielo.cascara; c.uFuerza.value = s.viva ? 0 : .8 * smooth(18, 120, px) * lerp(.35, 1, smooth(.3, 1.2, dA / s.dom)); c.uCentro.value.copy(o.uCentro.value); c.uR.value = s.dom * .92 * k; c.uSem.value = az(s.nombre);
    const p = cielo.polvo; p.uAlfa.value = s.polvo ? smooth(16, 110, px) : 0; if (s.polvo) p.uAncho.value.set(s.polvo.de, s.polvo.a);
    cielo.dibuja({ lista: parte, n, q: cam.qv, k, modo, reloj, suelo: L, parte: viaje.va || dedos.size ? .8 : 1, tapado: suelo.firme, dentro: adentro, lugar: (g, v) => { v.set((g.area.pos.x - C.x) * k, (g.area.pos.y - C.y) * k, (g.area.pos.z - C.z) * k); return g.area.dom * k; }, fuerza: g => (g.area === suya ? 1 - adentro : 1 - .62 * adentro) * lerp(1, .5, smooth(14, 5, cerca.h)) });
  }
  function pintaRuta() {
    const { nivel } = cam; if (rutaDe === nivel) return; rutaDe = nivel; if (nivel.tipo === 'sistema') for (const w of nivel.hijos) if (w.dato.doc) suelo.pide(w); // los textos del sistema se piden al entrar
    const c = []; for (let n = nivel; n; n = n.padre) c.unshift(n); ruta.replaceChildren(...c.map(n => el('button', { type: 'button', textContent: n.nombre, onclick: () => vuela(n) }))); ruta.lastChild.setAttribute('aria-current', 'page');
    document.title = nivel === universo ? nombreDe : `${nivel.nombre === 'README' || nivel.nombre === 'raíz' ? nivel.repo.nombre : nivel.nombre} · sideral`;
  }
  function despierta() { reposo = 0; if (!andando) { andando = true; previo = 0; cuadros = 0; requestAnimationFrame(cuadro); } }
  function cuadro(t) {
    const real = previo ? t - previo : 16.7, dt = clamp(real, 0, 50) / 1000; previo = t; cuadros++; lento = lerp(lento, real, .04);
    if (lento > 22 && escala > .6 && cuadros > 60 && !viaje.vuelo && !viaje.falta) { escala = max(.6, escala * .82); lento = 0; mide(); } // si la máquina no alcanza, menos puntos; nunca a medio vuelo
    const va = viaje.paso(dt, dedos.size), revela = modo !== modoVa; if (revela) modo = clamp(modo + sign(modoVa - modo) * dt / 1.5, 0, 1);
    const gira = !quieto.matches && adentro > .5 && cam.L < .9; if (gira) reloj += dt * (1 - cam.L); // los mundos giran y la estrella hierve solo cuando se alcanzan a ver
    pinta(); suelo.pinta(); const vivo = rotulos.pinta(dt, { ocupado, adentro, tocando: dedos.size }); lienzo.classList.toggle('apunta', !!rotulos.foco && !viaje.vuelo && viaje.cursor.dentro);
    pintaRuta(); ficha.pinta(cam.nivel); $('#ficha').style.visibility = cam.L > .5 ? 'hidden' : 'visible'; regla.pinta();
    if (va || revela || vivo || gira || dedos.size) reposo = 0; else reposo++;
    if (!va && !viaje.vuelo) if (busca(location.hash.slice(1)) !== cam.nivel) history.replaceState(null, '', enlace(cam.nivel));
    if (reposo > 3 && !document.hidden) { andando = false; return; } requestAnimationFrame(cuadro);
  }
  function mide() { cam.mide(innerWidth, innerHeight); cielo.medida(innerWidth, innerHeight, min(devicePixelRatio, 1.5) * escala); suelo.olvida(); regla.mide(); mideOcupado(); }

  // ── Arranque ──
  nivelada(innerWidth >= innerHeight ? -PI / 2 : 0, 1.08, cam.q); cielo.tintas(cssVar('--cielo-noche'), cssVar('--placa-papel'), cssVar('--placa-tinta')); mide(); rotulos.mide(); letras.then(() => { rotulos.mide(); ficha.viste(); mideOcupado(); }); // el cielo no espera a la letra
  modos({ boton: $('#modo'), alCielo: (dia, ya) => { modoVa = dia ? 1 : 0; if (ya) modo = modoVa; despierta(); }, alVestir: () => { ficha.viste(); suelo.viste(); } });
  { // La tarjeta termina de preparar cada sombreador cuando lo ve en uso: se le enseña cada clase de lugar antes de abrir, no a medio vuelo.
    const antes = cam.guarda(), m = modo, gl = cielo.renderer.getContext(), un = new Uint8Array(4), mayor = f => mundos.filter(f).sort((a, b) => b.dato.archivos - a.dato.archivos)[0], unTipo = q => mayor(w => w.es.que === q && !w.es.anillo);
    const vistas = [[unTipo('agua')], ...['agua', 'roca', 'gas', 'hielo', 'asteroide'].map(q => [unTipo(q), 1]), [mayor(w => w.es.anillo), 1], [astros.find(s => !s.viva)], [astros.find(s => s.polvo)], [universo.hijos.toSorted((a, b) => b.dom - a.dom)[0]]].filter(v => v[0]);
    for (const [n, orbita] of vistas) { cam.pon(cam.destino(n, orbita)); for (modo of [0, 1]) pinta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, un); } modo = m; cam.pon(antes);
  }
  aviso.hidden = true; const inicio = busca(location.hash.slice(1)); if (inicio && inicio !== universo) viaje.vuela(inicio, { historia: false, salta: true });
  addEventListener('resize', mide); addEventListener('popstate', () => { const n = busca(location.hash.slice(1)); if (n) viaje.vuela(n, { historia: false }); });
  const estrellas = cielo.estrellas().then(despierta);
  // La primera vez que se acomoda un README, Windows tarda unos 70 ms en buscar letras de respaldo para sus bloques y emoji: se paga aquí, con la página quieta.
  setTimeout(() => { if (!suelo.en && !viaje.vuelo) suelo.prepara(busca('Bakery/README') || mundos[0]); }, 60);
  return { mapa, cam, cielo, pinta, estrellas, vuela: (d, o) => vuela(busca(d), o), proyecta: d => cam.proyecta(busca(d).pos, {}), get estado() { return { F: cam.F.toArray(), d: cam.d, q: cam.q.toArray(), L: cam.L, nivel: direccion(cam.nivel), vuelo: !!viaje.vuelo, andando, quieta: !viaje.va && modo === modoVa, adentro, modo, escala }; } };
}
