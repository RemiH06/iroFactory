// balam · la serpiente que lleva las cuentas, el hilo para saber dónde vas. El cuerpo es
// el de la lámina 35 (puntos en el vientre, anillos en el lomo) y la cabeza, calco de la
// 36. La cabeza está donde se lee: se arrastra para recorrer la página. Atrás queda el
// cuerpo; adelante, el camino en puntos con los días que faltan en cada curva.
// Encima, el jaguar chico: dice la sección, se pone la máscara de su color y abre el claro.
//
//   mount({ nav, F, colores, mascara, alAbrir }) → { tema(), viste(), get aqui }
//   nav: <canvas>, <ol><li><a href="#id"><span class="s-num"><span class="s-nom">,
//        <button class="s-abre"><canvas class="s-jaguar"><span class="s-aqui">, <span class="s-cabeza">
import { clamp, reduceMotion } from '../../core/core.js';

// la cabeza de la lámina 36, calcada en pocas líneas para que se lea chica. Coordenadas de
// la lámina (ancho = 1000), con la nuca en el origen y el hocico hacia la izquierda
const T = q => q.split(' ').map(v => { const [a, b] = v.split(','); return [a - 772, b - 1157]; });
const CRANEO = T('775,1143 767,1147 758,1137 759,1125 755,1118 746,1113 735,1112 728,1112 724,1103 718,1095 708,1088 697,1086 689,1091 686,1100 685,1108 681,1114 683,1122 689,1123 690,1118 695,1117 699,1123 701,1136 704,1149 714,1156 727,1159 738,1165 750,1163 775,1163'), QUIJADA = T('775,1171 764,1177 755,1181 735,1183 710,1184 694,1184 684,1183 681,1177 686,1170 690,1177 699,1173 708,1169 718,1166 729,1164 740,1168 752,1163 775,1160'), FAUCES = T('702,1142 714,1154 728,1158 742,1163 742,1170 730,1166 716,1167 704,1171 706,1160');
const LINEAS = [[2.6, '724,1130 726,1119 734,1113 744,1112 753,1116 759,1125 758,1137 767,1147 776,1143'], [2.2, '729,1112 724,1103 718,1095 708,1088 697,1086 689,1091 686,1100 685,1108'], [3.2, '706,1100 714,1106 719,1116 721,1128 723,1140 729,1149 740,1153 752,1150'], [2.6, '684,1122 681,1114 686,1109 696,1110 704,1118 708,1132 711,1146 719,1155 732,1159 740,1165'], [2.8, '776,1171 764,1177 755,1181 735,1183 710,1184 694,1184 684,1183 681,1177 686,1170 690,1177 699,1173 708,1169 718,1166 729,1164 738,1169'], [3, '760,1155 766,1162 764,1172 757,1180'], [1.9, '736,1128 745,1130 748,1138 745,1145 737,1148 730,1142 730,1134 737,1128']].map(([g, q]) => [g, T(q)]);

export function mount({ nav, F, colores, mascara, alAbrir }) {
  const q = s => nav.querySelector(s), L = q(':scope > canvas'), x = L.getContext('2d'), as = [...nav.querySelectorAll('ol a')], secs = as.map(a => document.querySelector(a.getAttribute('href'))), abre = q('.s-abre'), donde = q('.s-aqui'), jaguar = q('.s-jaguar'), asa = q('.s-cabeza'), N = as.length;
  const ru = Float32Array.from({ length: 400 }, (_, i) => Math.sin(i * 12.9898) * 43758.5453 % 1), r = i => ru[((i | 0) % 400 + 400) % 400];
  let W = 0, H = 0, dpr = 1, parada = [], alto = 1, p = 0, meta = 0, vel = 0, brio = 0, yA = scrollY, raf = 0, t0 = 0, col = colores(), camino = '', aqui = -1, jala = false, lista = false, traje = '';

  // el lomo: s de 0 (arriba, o a la izquierda en el teléfono) a 1
  const echada = () => W > H, orilla = () => (echada() ? [6, 40] : [14, 74]), ondas = () => (echada() ? 3 : N);
  const lomo = (s, t) => {
    const [a, b] = orilla(), l = (echada() ? W : H) - a - b, m = echada() ? H / 2 + 4 : W / 2 + 9, A = echada() ? H * .15 : Math.min(W * .165, 30, l / N * .42), pos = a + s * l, n = ondas(), ent = clamp(s * n * 1.6, 0, 1);
    const d = m + (echada() ? A : -A) * Math.sin(Math.PI * n * s) * (.35 + .65 * ent) + brio * (echada() ? 2.5 : 6) * Math.sin(s * 21 - t * 8) * clamp((p - s) * 9, 0, 1);
    return echada() ? [pos, d] : [d, pos];
  };
  const paradas = () => { alto = Math.max(1, document.documentElement.scrollHeight - innerHeight); parada = secs.map((e, i) => (i ? Math.min(e.getBoundingClientRect().top + scrollY - innerHeight * .35, alto - (N - 1 - i)) : 0)); };
  // de la altura de la página al lugar en el lomo, y de vuelta
  const aLomo = y => { let i = 0; while (i < N - 1 && y >= parada[i + 1]) i++; const f = i < N - 1 ? (y - parada[i]) / Math.max(1, parada[i + 1] - parada[i]) : (y - parada[i]) / Math.max(1, alto - parada[i]) / 2; return [i, (i + .5 + clamp(f, 0, i < N - 1 ? 1 : .5)) / N]; };
  const aPagina = s => { const k = clamp(s * N - .5, 0, N - .5), i = Math.min(k | 0, N - 1), f = k - i; return i < N - 1 ? parada[i] + f * (parada[i + 1] - parada[i]) : parada[i] + f * 2 * (alto - parada[i]); };

  const mide = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = L.clientWidth; H = L.clientHeight; if (!W || !H) return; L.width = W * dpr; L.height = H * dpr;
    const [a, b] = orilla(); as.forEach((e, i) => { const s = (i + .5) / N; e.parentNode.style.setProperty('--y', `${(L.offsetTop + a + s * (H - a - b)).toFixed(1)}px`); e.parentNode.dataset.lado = i % 2 ? 'i' : 'd'; }); viste(); pide();
  };
  const lee = () => { const y = scrollY, [i, s] = aLomo(y); meta = s; vel += Math.abs(y - yA); yA = y;
    if (i !== aqui) { aqui = i; as.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'))); donde.textContent = as[i].querySelector('.s-nom').textContent; nav.dataset.mascara = secs[i].dataset.campo || (i ? 'papel' : ''); viste(); } };
  // el jaguar se vuelve a pintar encima de sí mismo con la máscara de la sección
  const viste = () => { const h = jaguar.clientHeight; if (!h || !lista) return; const c = mascara(), llave = JSON.stringify(c) + h; if (llave === traje) return; F.pinta('jaguar', jaguar, h * dpr, c, traje && 620); traje = llave; };

  const pinta = t => {
    const G = echada() ? H * .115 : Math.min(W * .10, 13, H / N * .16), P = [], n = 200, s0 = -.05; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    // adelante, el camino que falta
    const [a, b] = orilla(), l = (echada() ? W : H) - a - b; x.fillStyle = camino; for (let s = p + (echada() ? 42 : 58) / l, i = 0; s < 1.02; s += 8.5 / l, i++) { const o = lomo(s, t); x.globalAlpha = .62; x.beginPath(); x.arc(o[0] + r(i) * .6, o[1] + r(i + 50) * .6, 1.35 + .35 * r(i + 9), 0, 7); x.fill(); } x.globalAlpha = 1;
    const lomoA = echada() ? -1 : 1; let largo = 0; for (let i = 0; i <= n; i++) { const s = p + (s0 - p) * (i / n), u = lomo(s + .003, t), v = lomo(s - .003, t), c = lomo(s, t), dx = u[0] - v[0], dy = u[1] - v[1], h = Math.hypot(dx, dy) || 1; if (i) largo += Math.hypot(c[0] - P[i - 1].x, c[1] - P[i - 1].y); P.push({ x: c[0], y: c[1], nx: -dy / h * lomoA, ny: dx / h * lomoA, d: largo, an: Math.atan2(dy, dx) }); }
    P.forEach(o => { o.g = Math.max(.9, G * (.80 + .20 * clamp(o.d / 40, 0, 1)) * Math.pow(clamp((largo - o.d) / Math.min(110, largo * .7), 0, 1), .55)); });
    const lado = (k, m = 0) => P.map((o, i) => { const e = o.g * k + (m ? m * (1 + .38 * r(o.d * .35 + (k > 0 ? 3 : 90))) * Math.sign(k) : 0); return [o.x + o.nx * e, o.y + o.ny * e]; }), cinta = (u, v) => { x.beginPath(); u.forEach(o => x.lineTo(...o)); for (let i = n; i >= 0; i--) x.lineTo(...v[i]); x.closePath(); x.fill(); };
    const rgb = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`, en = d => { let i = 1; while (i < n && P[i].d < d) i++; return P[i]; };
    // la cabeza mira hacia donde se avanza; su reserva va debajo del cuerpo para no cortar la nuca
    const o = P[0], w = echada() ? H * .70 : Math.min(W * .53, H / N * .95), planta = () => { x.save(); x.translate(o.x, o.y); if (echada()) { x.scale(-1, 1); x.rotate(-o.an * .5); } else x.rotate(o.an * .55 + Math.PI * .225 - Math.PI); x.scale(w / 92, w / 92); x.lineJoin = x.lineCap = 'round'; };
    const forma = q => { x.beginPath(); q.forEach(v => x.lineTo(...v)); x.closePath(); }, curva = q => { x.beginPath(); x.moveTo(...q[0]); for (let i = 1; i < q.length - 1; i++) x.quadraticCurveTo(...q[i], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); x.lineTo(...q[q.length - 1]); x.stroke(); };
    planta(); x.fillStyle = x.strokeStyle = rgb(col.papel); x.lineWidth = 12; for (const q of [CRANEO, QUIJADA, FAUCES]) { forma(q); x.stroke(); x.fill(); } x.restore();
    x.fillStyle = rgb(col.papel); cinta(lado(1, 3.2), lado(-1, 3.2)); x.fillStyle = rgb(col.azul); cinta(lado(.88), lado(-.22)); x.fillStyle = rgb(col.ocre); cinta(lado(-.30), lado(-.88));
    x.fillStyle = rgb(col.tinta); cinta(lado(1), lado(1, echada() ? 1.3 : 1.9)); cinta(lado(-1), lado(-1, echada() ? 1.8 : 2.8));
    // los puntos del vientre y los anillos del lomo van pegados a la piel: avanzan con ella
    for (let d = 24, i = 0; d < largo - 22; d += echada() ? 4 : 5.2, i++) { const o = en(d), e = -o.g * .26; x.beginPath(); x.arc(o.x + o.nx * e, o.y + o.ny * e, (echada() ? .75 : 1.15) * (1 + .3 * r(i)), 0, 7); x.fill(); }
    x.strokeStyle = rgb(col.tinta); x.lineWidth = echada() ? 1 : 1.5; for (let d = echada() ? 34 : 46, i = 0; d < largo - 40; d += echada() ? 23 : 37, i++) { const o = en(d), e = o.g * .40, z = o.g * (.33 + .05 * r(i)); x.fillStyle = rgb(col.papel); x.beginPath(); x.ellipse(o.x + o.nx * e, o.y + o.ny * e, z * 1.15, z, o.an, 0, 7); x.fill(); x.stroke(); x.fillStyle = rgb(col.tinta); x.beginPath(); x.arc(o.x + o.nx * e, o.y + o.ny * e, z * .28, 0, 7); x.fill(); }
    for (let i = 0; i < 4; i++) { const o = en(largo - 2 - i * (echada() ? 3 : 4.5)); x.fillStyle = rgb(i % 2 ? col.papel : col.tinta); x.beginPath(); x.arc(o.x, o.y, (echada() ? 2 : 3.4) + i * .25, 0, 7); x.fill(); x.stroke(); }
    planta(); for (const [q, c] of [[FAUCES, 'rojo'], [CRANEO, 'azul'], [QUIJADA, 'ocre']]) { x.fillStyle = rgb(col[c]); forma(q); x.fill(); }
    x.fillStyle = rgb(col.papel); x.beginPath(); x.ellipse(-33, -19, 9, 10, 0, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = rgb(col.tinta); for (const [g, q] of LINEAS) { x.lineWidth = g * 1.45; curva(q); }
    for (const [u, v, g] of [[-34, -18, 3.6], [-37, -36, 2.4], [-29, -37, 2.2], [-22, -33, 2.4]]) { x.beginPath(); x.arc(u, v, g, 0, 7); x.fill(); } x.restore();
    const f = echada() ? [w * .42, 0] : [0, w * .40]; asa.style.transform = `translate(${(L.offsetLeft + o.x + f[0]).toFixed(1)}px, ${(L.offsetTop + o.y + f[1]).toFixed(1)}px) translate(-50%, -50%)`;
  };
  const cuadro = ms => {
    const t = ms / 1000, dt = clamp(t - t0, .001, .05); t0 = t; if (reduceMotion.matches) { p = meta; brio = 0; } else { p += (meta - p) * (1 - Math.exp(-dt * (jala ? 30 : 8))); brio += (Math.min(vel / 90, 1) - brio) * (1 - Math.exp(-dt * (vel > 2 ? 6 : 2.2))); vel *= Math.exp(-dt * 14); }
    pinta(t); raf = Math.abs(meta - p) > .0004 || brio > .012 ? requestAnimationFrame(cuadro) : 0;
  };
  const pide = () => { if (!raf && W) { t0 = performance.now() / 1000 - .016; raf = requestAnimationFrame(cuadro); } };

  // arrastrar la cabeza recorre la página
  let falta = 0; const eje = e => (echada() ? e.clientX : e.clientY), donde0 = () => { const c = L.getBoundingClientRect(), [a, b] = orilla(); return echada() ? [c.left + a, W - a - b] : [c.top + a, H - a - b]; };
  asa.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); asa.setPointerCapture(e.pointerId); const [a, l] = donde0(); falta = eje(e) - (a + p * l); jala = true; nav.classList.add('jala'); });
  asa.addEventListener('pointermove', e => { if (!jala) return; const [a, l] = donde0(); scrollTo({ top: aPagina(clamp((eje(e) - falta - a) / l, 0, 1)), behavior: 'instant' }); });
  for (const f of ['pointerup', 'pointercancel', 'lostpointercapture']) asa.addEventListener(f, () => { jala = false; nav.classList.remove('jala'); });

  abre.addEventListener('click', () => alAbrir(Math.max(aqui, 0)));
  addEventListener('scroll', () => { lee(); pide(); }, { passive: true });
  new ResizeObserver(() => { mide(); }).observe(L); new ResizeObserver(() => { paradas(); lee(); pide(); }).observe(document.body);
  const tinta = () => { col = colores(); camino = getComputedStyle(nav).color; };
  tinta(); paradas(); lee(); p = meta; mide(); lista = true; viste();
  return { tema() { tinta(); viste(); mide(); }, viste, get aqui() { return Math.max(aqui, 0); } };
}
