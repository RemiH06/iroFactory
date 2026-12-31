// sideral · monta el tema: arma el mapa con los datos, prepara el cielo y lleva el cuadro a cuadro. El ciclo solo corre
// mientras algo se mueve.
import { $, el, clamp, lerp, smooth, cssVar, trae, az, modos, quieto } from './kit.js';
import { trazaMapa, ASTRO } from './mapa.js';
import { creaCielo } from './cielo.js';
import { creaCamara, nivelada } from './camara.js';
import { creaViaje } from './viaje.js';
import { escucha } from './gestos.js';
import { creaRotulos } from './rotulos.js';
import { creaFicha } from './ficha.js';
import { creaRegla } from './regla.js';
import { creaTextos, creaSuelo } from './suelo.js';
import { creaPasado } from './tiempo-atras.js';
import { creaHilos } from './hilos.js';
import { creaIndice } from './indice.js';
import { creaSalto } from './salto.js';
import { creaAstrolabio } from './astrolabio.js';
import { creaTiempo } from './tiempo.js';
import { creaCatalogo } from './catalogo.js';
import { creaTinta } from './tinta.js';

const { log, min, max, sign, PI } = Math;
export async function mount({ datos, galaxias }) {
  const lienzo = $('#cielo'), ruta = $('#ruta'), aviso = $('#aviso'), nombreDe = document.title, letras = Promise.all(['15px', 'italic 15px'].map(t => document.fonts.load(`${t} ${cssVar('--letra').split(',')[0]}`))).catch(() => 0);
  let mapa, cielo, textos; const pasado = m => { const p = creaPasado(m, ASTRO); p.pon(null); return p; };
  function soloCatalogo() { document.body.classList.add('sin-cielo'); aviso.hidden = true; modos({ boton: $('#modo'), alCielo() {}, alVestir() {} }); const indice = creaIndice(mapa), catalogo = creaCatalogo($('#catalogo'), { mapa, textos, indice }); catalogo.abre(); let c = null; const nada = () => {}, abre = async (q, arg) => { c ||= (await import('./cuaderno.js')).creaCuaderno($('#cuaderno'), $('#abre-cuaderno'), { mapa, indice, textos, cam: null, señala: nada, despierta: nada, alCerrar() { history.replaceState(null, '', location.pathname + location.search); } }); c.abre(q, arg); };
    $('#abre-cuaderno').onclick = () => c?.abierto ? c.cierra() : abre(); const mira = () => { const [q, doc, arg] = parteRuta(); if (q) abre(doc, arg); else c?.cierra(); }; addEventListener('popstate', mira); mira(); return { mapa, sinCielo: true }; }
  const parteRuta = () => { const [q, doc, ...r] = location.hash.slice(1).split('/'); return q === 'cuaderno' ? [true, doc, r.join('/')] : [false]; };
  try {
    const [d, formas] = await Promise.all([trae(datos + 'universo.json', 'json'), trae(galaxias + 'galaxias.json', 'json')]); mapa = trazaMapa(d, formas); textos = creaTextos({ datos: d, carpeta: datos + 'leeme/' });
    if (!document.createElement('canvas').getContext('webgl2')) return soloCatalogo(); cielo = await creaCielo(lienzo, { max: mapa.astros.length + mapa.mundos.length * 2, carpeta: galaxias, galaxias: mapa.universo.hijos.map(a => ({ id: a.id, area: a, u: a.u.toArray(), v: a.v.toArray(), n: a.n.toArray(), bulto: a.forma.bulto, emax: formas.emax, margen: formas.margen })) });
  } catch (e) { aviso.textContent = 'No se pudieron cargar los datos. Vuelve a abrir la página para intentarlo otra vez.'; throw e; }
  const { universo, astros, mundos, direccion, busca } = mapa, antes = pasado(mapa), cam = creaCamara(mapa), hilos = creaHilos(mapa, cam), indice = creaIndice(mapa);

  // ── Cuaderno: se baja aparte, al abrirlo o cuando la página ya está quieta ──
  const tinta = creaTinta($('#tinta'), cam), quieta = { abierto: false, lamina: null, paso: () => false, mide() {}, viste() {}, cierra() {} }; let cuaderno = quieta, viene = null;
  async function abreCuaderno(q, arg) {
    try { viene ||= import('./cuaderno.js').then(m => m.creaCuaderno($('#cuaderno'), $('#abre-cuaderno'), { mapa, cam, hilos, indice, textos, tiempo, despierta, señala: n => { rotulos.apunta(n); despierta(); }, universoYa() { if (cam.nivel !== universo || viaje.vuelo || cam.d < cam.tope * .85) { viaje.corta(); viaje.vuela(universo, { historia: false }); } }, vuelaA: n => { hoy(n); viaje.corta(); viaje.vuela(n, { historia: false }); }, orbita: n => { viaje.corta(); viaje.vuela(n, { historia: false, orbita: n.tipo === 'mundo' }); }, visita(n) { cuaderno.cierra(); salta(n); }, alCerrar() { rutaDe = null; rotulos.apunta(null); if (location.hash.startsWith('#cuaderno')) history.replaceState(null, '', enlace(viaje.vuelo?.n || cam.nivel)); mideOcupado(); } })); cuaderno = await viene; }
    catch (e) { viene = null; aviso.textContent = 'No se pudo abrir el Cuaderno. Vuelve a intentarlo.'; aviso.hidden = false; setTimeout(() => { aviso.hidden = true; }, 5000); throw e; }
    if (!location.hash.startsWith('#cuaderno')) history.pushState(null, '', `#cuaderno/${q || cuaderno.actual || 'leer'}`); cuaderno.abre(q, arg); setTimeout(mideOcupado, 380);
  }

  const enlace = n => direccion(n) ? '#' + direccion(n) : location.pathname + location.search;

  // ── Piezas ──
  const viaje = creaViaje(cam, { despierta, prepara: m => suelo.prepara(m), alSalir: n => { if (!cuaderno.abierto && busca(location.hash.slice(1)) !== n) history.pushState(null, '', enlace(n)); } }), hoy = n => { if (n.nac === 0) tiempo.hoy(); if (cam.acomodo?.h && n !== universo && cuaderno.actual === 'diagrama') cuaderno.cierra(); }, // ir a lo que aún no nace regresa al presente; irse del Diagrama, a su lugar en el mapa
    vuela = (n, o) => { hoy(n); viaje.corta(); viaje.vuela(n, o); }, salta = n => { hoy(n); viaje.corta(); viaje.salto(n); }, sigue = (de, a) => { hoy(a); const hilo = hilos.hacia(de, a); viaje.corta(); viaje.vuela(a, { hilo }); };
  mapa.aqui = () => cam.nivel.tipo === 'mundo' && !cam.nivel.asteroide ? cam.nivel.padre : cam.nivel;
  const suelo = creaSuelo($('#suelo'), { cam, textos, lienzo }), rotulos = creaRotulos($('#rotulos'), mapa, cam, viaje, hilos);
  const ficha = creaFicha($('#ficha'), { mapa, sigue, resalta: n => { hilos.resalta(n); despierta(); }, alCambiar: mideOcupado }), regla = creaRegla($('#regla'), { mapa, cam, vuela, despierta });
  const sube = () => cuaderno.abierto ? cuaderno.cierra() : tiempo.abierto ? tiempo.abre(false) : vuela(cam.nivel.padre || universo), dedos = escucha(lienzo, cam, viaje, { despierta, universo, sube, alTocar(x, y) { const n = rotulos.toca(x, y); if (n && !(n.tipo !== 'hilo' && cuaderno.lamina?.toca?.(n))) n.tipo === 'hilo' ? sigue(n.de, n.a) : viaje.vuela(n); } });

  // ── Instrumentos ──
  const astrolabio = creaAstrolabio($('#astrolabio'), { mapa, cam, viaje, vuela, despierta }), tiempo = creaTiempo($('#tiempo'), $('#abre-tiempo'), { mapa, pasado: antes, cam, despierta });
  const buscador = creaSalto($('#salto'), { mapa, indice, alElegir: salta }), catalogo = creaCatalogo($('#catalogo'), { mapa, indice, textos, alElegir: salta });
  $('#abre-salto').onclick = () => buscador.abre(); $('#abre-catalogo').onclick = () => catalogo.abre(); $('#abre-cuaderno').onclick = () => cuaderno.abierto ? cuaderno.cierra() : abreCuaderno(); for (const e of [$('#salto'), $('#catalogo')]) e.addEventListener('close', () => { if (!suelo.firme) lienzo.focus({ preventScroll: true }); despierta(); });
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return; if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); return buscador.abre(); }
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const f = { '/': () => buscador.abre(), c: () => catalogo.abre(), t: () => $('#abre-tiempo').click(), n: () => $('#abre-cuaderno').click() }[e.key.toLowerCase()]; if (f) { e.preventDefault(); f(); }
  });
  const ocupado = []; let texto = [0, 0, 0, 0]; function mideOcupado() { ocupado.length = 0; { const r = $('#ficha').getBoundingClientRect(); texto = [r.left, r.top, r.right, r.bottom]; } for (const e of [$('#ficha'), $('#regla'), $('#regla .aqui') || ruta, $('#mandos'), $('#astrolabio'), $('#tiempo'), $('#cuaderno'), ruta]) { const r = e.getBoundingClientRect(); if (r.width) ocupado.push([r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]); } despierta(); } // donde un rótulo no debe caer

  // ── Cuadro ──
  const lista = Array.from({ length: astros.length + mundos.length * 2 }, () => ({})); let reloj = 0, adentro = 0, modo = 0, modoVa = 0, andando = false, previo = 0, reposo = 0, lento = 0, cuadros = 0, escala = 1, rutaDe = null, velo = 0;
  function pinta() {
    const { C, d, cerca, F1, L } = cam, k = 1 / d, lejos = cam.acomodo?.h || 0, dA = cerca.dAstro, suya = cerca.astro.padre; let n = 0; adentro = 1 - smooth(log(4.5), log(44), log(dA));
    const mete = (c, alfa) => { const o = lista[n++]; o.x = (c.pos.x - C.x) * k; o.y = (c.pos.y - C.y) * k; o.z = (c.pos.z - C.z) * k; o.D = o.x * o.x + o.y * o.y + o.z * o.z; o.r = c.r * k; o.alfa = alfa; return o; };
    for (const s of astros) {
      if (s.nac <= 0) continue;
      const D = C.distanceTo(s.pos), sale = s.repo ? 1 : 1 - lejos, o = mete(s, s.nac * sale); o.tipo = 0; o.b = s.nac * sale * (s.sombra ?? 1) * min(1.35, s.brillo * clamp((75 / D) ** .40, .40, s.viva ? 1.7 : 3)) * (1 - .45 * L); [o.p0, o.p1, o.p2] = s.tinte; o.p3 = s.cinturon ? 1 : 0; o.sx = o.sy = 0; o.sz = 1;
      const a = smooth(12, 44, s.dom / D * F1); if (a > 0) for (const w of s.hijos) { if (w.nac <= 0 || lejos > .3 && w.asteroide) continue; const e = mete(w, a * w.nac); e.tipo = w.es.tipo; e.b = 0; e.p0 = w.semilla; e.p1 = w.es.anillo; e.p2 = w.es.aire; e.p3 = w.tono; e.sx = w.sol.x; e.sy = w.sol.y; e.sz = w.sol.z; }
    }
    if (lejos > 0) for (const c of cam.acomodo.chispas) { const o = mete(c, smooth(.2, .7, lejos)); o.tipo = 0; o.b = c.brillo * smooth(.2, .7, lejos) * clamp((75 / C.distanceTo(c.pos)) ** .40, .40, 1.7); [o.p0, o.p1, o.p2] = c.tinte; o.p3 = 0; o.sx = o.sy = 0; o.sz = 1; }
    const parte = lista.slice(0, n).sort((a, b) => b.D - a.D), s = cerca.astro, px = s.dom / dA * F1, o = cielo.orbitas, propias = s.hijos.filter(w => !w.asteroide), warp = viaje.warp; // los asteroides no llevan órbita dibujada: su camino es el polvo
    o.uCentro.value.set((s.pos.x - C.x) * k, (s.pos.y - C.y) * k, (s.pos.z - C.z) * k); o.uLado.value = k; o.uN.value = min(24, propias.length); propias.forEach((w, i) => { if (i < 24) o.uR.value[i] = w.orbita; }); o.uAlfa.value = .115 * s.nac * smooth(20, 90, px) * smooth(3, 14, cerca.h);
    const c = cielo.cascara; c.uFuerza.value = s.viva ? 0 : .8 * s.nac * smooth(18, 120, px) * lerp(.35, 1, smooth(.3, 1.2, dA / s.dom)); c.uCentro.value.copy(o.uCentro.value); c.uR.value = s.dom * .92 * k; c.uSem.value = az(s.nombre);
    const p = cielo.polvo; p.uAlfa.value = s.polvo ? smooth(16, 110, px) * s.nac : 0; if (s.polvo) p.uAncho.value.set(s.polvo.de, s.polvo.a);
    cielo.dibuja({ centro: [-cam.tapa.x / cam.W, cam.tapa.y / cam.H], texto, hilos: hilos.pinta(C, k), salto: warp, lista: parte, n, q: cam.qv, k, modo, reloj, suelo: L, parte: viaje.va || dedos.size ? .8 : 1, tapado: suelo.firme, dentro: adentro, lugar: (g, v) => { v.set((g.area.pos.x - C.x) * k, (g.area.pos.y - C.y) * k, (g.area.pos.z - C.z) * k); return g.area.dom * k; }, fuerza: g => (1 - .7 * warp.fuerza) * (1 - velo) * (1 - lejos) * g.area.luz * (g.area === suya ? 1 - adentro : 1 - .62 * adentro) * lerp(1, .5, smooth(14, 5, cerca.h)) });
  }
  function pintaRuta() {
    const { nivel } = cam; if (rutaDe === nivel) return; rutaDe = nivel; document.body.dataset.nivel = nivel.tipo; if (nivel.tipo === 'sistema') for (const w of nivel.hijos) if (w.dato.doc) textos.pide(w); // los textos del sistema se piden al entrar
    const c = []; for (let n = nivel; n; n = n.padre) c.unshift(n); ruta.replaceChildren(...c.map(n => el('button', { type: 'button', textContent: n.nombre, onclick: () => vuela(n) }))); ruta.lastChild.setAttribute('aria-current', 'page');
    if (!cuaderno.abierto) document.title = nivel === universo ? nombreDe : `${nivel.nombre === 'README' || nivel.nombre === 'raíz' ? nivel.repo.nombre : nivel.nombre} · sideral`;
  }
  function despierta() { reposo = 0; if (!andando) { andando = true; previo = 0; cuadros = 0; requestAnimationFrame(cuadro); } }
  function cuadro(t) {
    const real = previo ? t - previo : 16.7, dt = clamp(real, 0, 50) / 1000; previo = t; cuadros++; lento = lerp(lento, real, .04);
    if (lento > 22 && escala > .6 && cuadros > 60 && !viaje.vuelo && !viaje.falta) { escala = max(.6, escala * .82); lento = 0; mide(); } // si la máquina no alcanza, menos puntos; nunca a medio vuelo
    const pide = regla.pide; if (pide !== null) viaje.lleva(pide); const corre = cam.tapa.x !== cam.cubre.x || cam.tapa.y !== cam.cubre.y; if (corre && !cam.corre(quieto.matches ? 1 : 1 - Math.exp(-dt * 7))) mideOcupado(); const va = viaje.paso(dt, dedos.size), anota = vela(dt), pasa = tiempo.paso(dt), teje = hilos.paso(dt, rotulos.foco, viaje.vuelo), revela = modo !== modoVa; if (revela) modo = clamp(modo + sign(modoVa - modo) * dt / 1.5, 0, 1);
    const gira = !quieto.matches && (adentro > .5 || hilos.hay) && cam.L < .9; if (gira) reloj += dt * (1 - cam.L); // los mundos giran y la estrella hierve solo cuando se alcanzan a ver
    pinta(); suelo.pinta(); const vivo = rotulos.pinta(dt, { ocupado, adentro, tocando: dedos.size }); lienzo.classList.toggle('apunta', !!rotulos.foco && !viaje.vuelo && viaje.cursor.dentro);
    pintaRuta(); regla.pinta(); ficha.pinta(cam.nivel); tiempo.pinta(cam.nivel); astrolabio.pinta(); { const l = cuaderno.lamina; if (l?.traza && cam.L < .3) { tinta.empieza(); l.traza(tinta); } else tinta.limpia(); if (cam.L > .5 && cam.cubre.y) cuaderno.cierra(); } $('#ficha').classList.toggle('corre', viaje.warp.fuerza > .03); $('#ficha').style.visibility = cam.L > .5 ? 'hidden' : 'visible';
    if (va || corre || anota || pasa || teje || pide !== null || revela || vivo || gira || dedos.size) reposo = 0; else reposo++;
    if (!va && !viaje.vuelo && !cuaderno.abierto) if (busca(location.hash.slice(1)) !== cam.nivel) history.replaceState(null, '', enlace(cam.nivel));
    if (reposo > 3 && !document.hidden) { andando = false; return; } requestAnimationFrame(cuadro);
  }
  function vela(dt) { // lo que el documento abierto le pide al cielo: bajar las galaxias, apagar estrellas, señalar lugares
    const l = cuaderno.lamina, k = 1 - Math.exp(-dt * 6), meta = l?.atenua || 0, mueve = cuaderno.paso(dt); let sigue = mueve; velo = Math.abs(meta - velo) < .004 ? meta : velo + (meta - velo) * k; if (velo !== meta) sigue = true;
    for (const s of astros) { const m = l?.luz?.(s) ?? 1, a = s.sombra ?? 1; if (a !== m) { s.sombra = Math.abs(m - a) < .004 ? m : a + (m - a) * min(1, k * 1.8); sigue = true; } } cam.blancos = l?.blancos || null; rotulos.señala(l?.señas); return sigue;
  }
  function mide() { cam.mide(innerWidth, innerHeight); cuaderno.mide(); tinta.mide(); cielo.medida(innerWidth, innerHeight, min(devicePixelRatio, 1.5) * escala); suelo.olvida(); regla.mide(); tiempo.mide(); mideOcupado(); }

  // ── Arranque ──
  nivelada(innerWidth >= innerHeight ? -PI / 2 : 0, 1.08, cam.q); cielo.tintas(cssVar('--cielo-noche'), cssVar('--placa-papel'), cssVar('--placa-tinta')); mide(); rotulos.mide(); letras.then(() => { rotulos.mide(); ficha.viste(); mideOcupado(); }); // el cielo no espera a la letra
  modos({ boton: $('#modo'), alCielo: (dia, ya) => { modoVa = dia ? 1 : 0; if (ya) modo = modoVa; despierta(); }, alVestir: () => { ficha.viste(); suelo.viste(); tiempo.viste(); tinta.viste(); cuaderno.viste(); despierta(); } });
  { // La tarjeta termina de preparar cada sombreador cuando lo ve en uso: se le enseña cada clase de lugar antes de abrir, no a medio vuelo.
    const de = cam.guarda(), m = modo, gl = cielo.renderer.getContext(), un = new Uint8Array(4), mayor = f => mundos.filter(f).sort((a, b) => b.dato.archivos - a.dato.archivos)[0], unTipo = q => mayor(w => w.es.que === q && !w.es.anillo);
    const vistas = [[unTipo('agua')], ...['agua', 'roca', 'gas', 'hielo', 'asteroide'].map(q => [unTipo(q), 1]), [mayor(w => w.es.anillo), 1], [astros.find(s => !s.viva)], [astros.find(s => s.polvo)], [universo.hijos.toSorted((a, b) => b.dom - a.dom)[0]]].filter(v => v[0]);
    for (const [n, orbita] of vistas) { cam.pon(cam.destino(n, orbita)); for (modo of [0, 1]) pinta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, un); } cam.pon(cam.destino(astros.find(s => mapa.lazos(s).length))); hilos.paso(1, null, null); viaje.warp.fuerza = .01; pinta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, un); viaje.warp.fuerza = 0; modo = m; cam.pon(de);
  }
  aviso.hidden = true; const inicio = busca(location.hash.slice(1)); if (inicio && inicio !== universo) viaje.vuela(inicio, { historia: false, salta: true }); if (location.hash === '#catalogo') catalogo.abre(); { const [q, doc, arg] = parteRuta(); if (q) abreCuaderno(doc, arg); else { const pide = () => import('./cuaderno.js').catch(() => {}); setTimeout(pide, 2000); $('#mandos').addEventListener('pointerenter', pide, { once: true }); } }
  addEventListener('resize', mide); addEventListener('popstate', () => { const [q, doc, arg] = parteRuta(); if (q) return abreCuaderno(doc, arg); cuaderno.cierra(); const n = busca(location.hash.slice(1)); if (n) viaje.vuela(n, { historia: false }); });
  const estrellas = cielo.estrellas().then(despierta);
  // La primera vez que se acomoda un README, Windows tarda unos 70 ms en buscar letras de respaldo para sus bloques y emoji: se paga aquí, con la página quieta.
  setTimeout(() => { if (!suelo.en && !viaje.vuelo) suelo.prepara(busca('Bakery/README') || mundos[0]); }, 60);
  return { mapa, cam, cielo, pinta, estrellas, abreCuaderno, get cuaderno() { return cuaderno; }, rotulos, vuela: (d, o) => vuela(busca(d), o), salta: d => salta(busca(d)), sigue: (a, b) => sigue(busca(a), busca(b)), hilos, tiempo, viaje, pasado: antes, proyecta: d => cam.proyecta(busca(d).pos, {}), get estado() { return { F: cam.F.toArray(), d: cam.d, q: cam.q.toArray(), L: cam.L, nivel: direccion(cam.nivel), vuelo: !!viaje.vuelo, andando, quieta: !viaje.va && modo === modoVa, adentro, modo, escala }; } };
}
