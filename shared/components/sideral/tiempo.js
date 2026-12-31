// sideral · la máquina del tiempo: una cinta de meses que se arrastra bajo una aguja. Las barras son la curva de luz
// del lugar donde se está (sus commits de cada mes) y las estrellas, los repositorios que nacieron.
import { clamp, cssVar, plural, quieto } from './kit.js';
import { nombraMes } from './tiempo-atras.js';

const { abs, floor, max, min, exp, sqrt, round, ceil } = Math, PASO = 27, INICIALES = 'efmamjjasond';
export function creaTiempo(caja, boton, { mapa, pasado, cam, despierta }) {
  caja.innerHTML = '<div class="dice"><output></output><p></p></div><button type="button" class="corre"></button><canvas tabindex="0" role="slider" aria-label="Fecha del cielo"></canvas>';
  const [cabeza, corre, lienzo] = caja.children, [fecha, cuentas] = cabeza.children, { hoy, inicio } = pasado; let t = hoy, meta = null, v = 0, abierto = false, anda = false, cierra = false, jala = null, mes = -1, de = null, curva = null, alto = 1, tintas = null, W = 0, H = 0, sucio = true;
  let tapa = 0; const naceEn = new Map(), pon = x => { t = clamp(x, inicio, hoy); sucio = true; };
  function ajusta() { const b = lienzo.getBoundingClientRect(), k = min(devicePixelRatio, 2); if (!b.width) return; tapa = innerHeight - caja.getBoundingClientRect().top + 14; W = b.width; H = b.height; lienzo.width = round(W * k); lienzo.height = round(H * k); lienzo.getContext('2d').setTransform(k, 0, 0, k, 0, 0); sucio = true; }
  function mira(n) { de = n; curva = pasado.curva(n); alto = max(4, ...curva.values()); naceEn.clear(); for (const r of pasado.reposDe(n)) { const k = floor(r.nace); naceEn.set(k, (naceEn.get(k) || 0) + 1); } sucio = true; mes = -1; }
  function dibuja() {
    const g = lienzo.getContext('2d'), c = W / 2, base = H - 30, [tinta, tenue, linea, acento] = tintas ||= ['--text', '--dim', '--line', '--accent'].map(cssVar), letra = cssVar('--letra'); g.clearRect(0, 0, W, H); g.textAlign = 'center';
    for (let m = max(inicio, floor(t - c / PASO) - 1); m <= min(ceil(hoy), t + c / PASO + 1); m++) {
      const x = c + (m - t) * PASO, a = 1 - (abs(x - c) / c) ** 4, enero = m % 12 === 0, n = curva.get(m) || 0, h = n ? 3 + (base - 34) * sqrt(n / alto) : 0, fin = min(m + 1, hoy), lleno = clamp(t - m, 0, fin - m), an = (fin - m) * PASO - 4; if (a <= 0) continue; g.globalAlpha = a;
      if (m < hoy && h) { g.fillStyle = linea; g.fillRect(x + 2, base - h, max(1, an), h); if (lleno > 0) { g.fillStyle = tinta; g.fillRect(x + 2, base - h, max(1, an * lleno / (fin - m)), h); } }
      g.fillStyle = enero ? tinta : linea; g.fillRect(x - .5, base, 1, enero ? 9 : 5); g.fillStyle = tenue; g.font = `14px ${letra}`; if (m < hoy) g.fillText(INICIALES[m % 12], x + PASO / 2, base + 16); if (enero || m === inicio) { g.fillStyle = tinta; g.font = `19px ${letra}`; g.textAlign = 'left'; g.fillText(floor(m / 12), x + 5, 15); g.textAlign = 'center'; }
      const k = naceEn.get(m) || 0; g.fillStyle = m <= t ? acento : linea; for (let i = 0; i < k; i++) { const X = x + PASO / 2 + (i % 3 - (min(3, k - (i / 3 | 0) * 3) - 1) / 2) * 6.5, Y = base - h - 7 - (i / 3 | 0) * 7; g.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? 1 : 3.4, an2 = q * .7854; g.lineTo(X + r * Math.sin(an2), Y - r * Math.cos(an2)); } g.fill(); }
    }
    g.globalAlpha = 1; g.fillStyle = linea; g.fillRect(0, base, W, 1); g.fillStyle = acento; g.fillRect(c - .75, 18, 1.5, base - 12); g.beginPath(); g.moveTo(c - 5, 14); g.lineTo(c + 5, 14); g.lineTo(c, 21); g.fill();
  }
  function escribe() {
    const k = min(t, hoy - 1e-6), u = pasado.cuenta(de, t), que = de.tipo === 'universo' ? u.repos ? `${plural(u.repos, 'repositorio', 'repositorios')} en ${plural(u.areas, 'área', 'áreas')}` : 'Todavía no había repositorios' : de.tipo === 'area' ? plural(u.repos, 'repositorio', 'repositorios') : u.repos ? '' : 'Todavía no existía', com = u.repos ? plural(u.commits, 'commit', 'commits') + ' en el mes' : '';
    const s = nombraMes(k); fecha.textContent = t >= hoy ? 'Hoy' : s[0].toUpperCase() + s.slice(1); cuentas.textContent = [que, com].filter(Boolean).join(', ') + '.'; lienzo.setAttribute('aria-valuemin', 0); lienzo.setAttribute('aria-valuemax', floor(hoy) - inicio); lienzo.setAttribute('aria-valuenow', floor(k) - inicio); lienzo.setAttribute('aria-valuetext', `${fecha.textContent}. ${cuentas.textContent}`);
  }
  const rotula = () => { corre.textContent = anda ? 'Pausar' : 'Reproducir'; };
  const va = x => { meta = clamp(x, inicio, hoy); anda = false; v = 0; rotula(); despierta(); };
  function abre(si) { if (si === abierto) return; abierto = si; boton.setAttribute('aria-pressed', si); document.body.classList.toggle('con-tiempo', si); caja.hidden = !si; anda = false; v = 0; rotula(); if (si) { cierra = false; ajusta(); mira(cam.nivel.tipo === 'mundo' && !cam.nivel.asteroide ? cam.nivel.padre : cam.nivel); escribe(); } else { cierra = true; va(hoy); } despierta(); }
  boton.addEventListener('click', () => abre(!abierto)); corre.addEventListener('click', () => { if (anda) { anda = false; } else { if (t >= hoy - .02) pon(inicio); anda = true; meta = null; v = 0; } rotula(); despierta(); });
  lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); jala = { x: e.clientX, x0: e.clientX, t: e.timeStamp, v: 0, movio: false }; meta = null; v = 0; anda = false; rotula(); });
  lienzo.addEventListener('pointermove', e => { if (!jala) return; const d = e.clientX - jala.x, dt = max(8, e.timeStamp - jala.t) / 1000; if (abs(e.clientX - jala.x0) > 4) jala.movio = true; pon(t - d / PASO); jala.v += (-d / PASO / dt - jala.v) * .4; jala.x = e.clientX; jala.t = e.timeStamp; despierta(); });
  const suelta = e => { if (!jala) return; if (jala.movio) { if (e.timeStamp - jala.t < 60) v = clamp(jala.v, -60, 60); } else if (e.type === 'pointerup') va(t + (e.clientX - lienzo.getBoundingClientRect().left - W / 2) / PASO); jala = null; despierta(); };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); va((meta ?? t) + (e.deltaY + e.deltaX) * (e.deltaMode ? 33 : 1) / 100); }, { passive: false });
  lienzo.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -12, PageUp: 12 }[e.key]; if (d) va((meta ?? t) + d); else if (e.key === 'Home') va(inicio); else if (e.key === 'End') va(hoy); else if (e.key === ' ') corre.click(); else return; e.preventDefault(); e.stopPropagation(); });
  rotula(); caja.hidden = true;
  return {
    abre, lleva(m) { if (m === null && t >= hoy && meta === null) return; cierra = false; va(m ?? hoy); }, hoy() { abierto ? abre(false) : this.lleva(null); }, get abierto() { return abierto; }, /* lleva: a una fecha, sin abrir la cinta */ mide: ajusta, viste() { tintas = null; sucio = true; },
    paso(dt) { // devuelve si la fecha cambió
      const antes = t, va = abierto ? tapa : 0, sube = cam.reserva !== va; if (sube) { cam.reserva = quieto.matches || abs(va - cam.reserva) < .6 ? va : cam.reserva + (va - cam.reserva) * (1 - exp(-dt * 7)); cam.encuadra(); } // el universo se acomoda en lo que queda libre
      if (anda) { pon(t + dt * 2.6); if (t >= hoy) { anda = false; rotula(); } } else if (meta !== null) { const k = 1 - exp(-dt * (cierra ? 7 : 11)); pon(quieto.matches || abs(meta - t) < (cierra ? .02 : .004) ? meta : t + (meta - t) * k); if (t === meta) meta = null; } else if (abs(v) > .05 && !jala) { pon(t + v * dt); v *= exp(-dt / .28); if (t === inicio || t === hoy) v = 0; } else if (!jala) v = 0;
      if (t !== antes) { pasado.pon(t >= hoy ? null : t); } return sube || t !== antes || anda || meta !== null || abs(v) > .05;
    },
    pinta(nivel) { if (!abierto) return; const n = nivel.tipo === 'mundo' && !nivel.asteroide ? nivel.padre : nivel; if (n !== de) mira(n); if (floor(t * 4) !== mes) { mes = floor(t * 4); escribe(); } if (sucio) { sucio = false; dibuja(); } },
  };
}
