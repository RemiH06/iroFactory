// balam · el claro: el menú de la página. La selva se cierra sobre lo que se lee y, al
// abrirse, hay una figura del códice por sección, medio escondida entre las hojas. El
// puntero, el dedo o el foco las apartan; al elegir, todo se cierra y se abre allá.
//
//   const C = mount({ base, F, secciones, colores, piel, alAbrir, alIr });
//     secciones: [{ id, nombre, figura, campo, brota: 'abajo' | 'arriba', num() }]
//     colores(): pigmentos de las figuras · piel(): los del jaguar
//   C.abre(i)   C.tema()   C.prepara()
import { azar, E, follaje } from './hojas.js';
import { clamp, lerp, reduceMotion, theme } from '../../core/core.js';

// proporción de cada figura (ancho entre alto), su piso y su tamaño en pantallas anchas
const MOLDE = { jaguar: [.693, 0, .42], bestia: [.70, 1, .43], guacamaya: [.623, 1, .43], perro: [.708, 1, .41], guajolote: [1.041, 0, .27], carga26: [1.284, 0, .30], eclipse: [.65, 1, .43], vibora: [.91, 0, .28], pozo: [1.066, 0, .29] };
const MONTE = [[E.makal, E.xate, E.comun], [E.platanillo, E.ramita, E.rasgada], [E.xate, E.helecho, E.makal], [E.rasgada, E.ramon, E.platanillo], [E.guano, E.xate, E.helecho], [E.comun, E.platanillo, E.ramita], [E.ceiba, E.ramon, E.ramita], [E.helecho, E.makal, E.guano], [E.platanillo, E.xate, E.comun]];
const sale = t => 1 - (1 - t) ** 3, entraSale = t => (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), rectos = -Math.PI / 2;

export function mount({ base, F, secciones, colores, piel, alAbrir = () => {}, alIr }) {
  const D = document.createElement('dialog'); D.className = 'abra'; D.setAttribute('aria-label', 'El claro: elige una sección');
  D.innerHTML = `<canvas class="a-fondo" aria-hidden="true"></canvas><div class="a-figs" aria-hidden="true"></div><canvas class="a-hojas" aria-hidden="true"></canvas><ol></ol><button type="button" class="a-cierra">Volver</button>`;
  const [fondo, figs, hojas, ol, cierra] = D.children, N = secciones.length, ap = new Float32Array(10), vel = new Float32Array(N), pul = new Float32Array(N);
  const A = secciones.map(s => { const c = document.createElement('canvas'), li = document.createElement('li'); figs.append(c); li.innerHTML = `<a href="#${s.id}"${s.campo ? ` data-campo="${s.campo}"` : ''}><span class="a-nom"><span class="s-num" aria-hidden="true"></span><span>${s.nombre}</span></span></a>`; ol.append(li); return { ...s, c, a: li.firstChild, num: s.num, pone: li.querySelector('.s-num'), k: -1 }; });
  document.body.append(D);

  let M = null, W = 0, H = 0, lugar = [], raf = 0, ocupa = false, aqui = 0, dedo = -1, pend = null, t0 = 0, sus = 1.2, marca = '', pintada = '', espera = null, tintas = null;
  const S = { t: 0, cierra: 0, fuera: 1, mano: [0, 0, 150, 0], aparta: ap, noche: theme.dark ? 1 : 0, luz: [0, 0, 260, 0] }; let fuerza = 0, mx = 0, my = 0, hay = false;

  // dónde va cada figura: en ancho, unas cuelgan del cielo y otras pisan; en vertical, tres por tres
  const traza = () => {
    const ancho = W / H > 1.12;
    if (!ancho) { const cw = W / 3, ch = (H - 78) / 3; return A.map((s, i) => { const [r] = MOLDE[s.figura], h = Math.min(ch - 54, cw * (r > 1.2 ? 1.06 : .94) / r), x = cw * (i % 3 + .5), pie = 12 + ch * (i / 3 | 0) + ch - 46 + (i % 3 === 1 ? -9 : 4); return { x, y: pie - h, w: h * r, h }; }); }
    const u = Math.min(H, W * .60), f = [[], []]; A.forEach((s, i) => f[MOLDE[s.figura][1]].push(i)); const L = [], rot = H < 520 ? 30 : 46, util = H < 520 ? W - 92 : W; // en apaisado chico, «Volver» ocupa la esquina
    f.forEach((fila, arriba) => { const m = fila.map(i => { const [r, , k] = MOLDE[A[i].figura]; return [u * k * r, u * k]; }), hueco = ((arriba ? util : W) * .97 - m.reduce((a, b) => a + b[0], 0)) / (fila.length + (arriba ? 1 : 0)); let x = W * .015 + hueco * (arriba ? 1 : .5); fila.forEach((i, j) => { const [w, h] = m[j]; L[i] = { x: x + w / 2, y: arriba ? H * .03 + (j % 2) * u * .012 : H - rot - 14 - h - (j % 2) * u * .012, w, h }; x += w + hueco; }); });
    return L;
  };
  // las hojas: las de cada figura y las del marco, que son las que se cierran
  const siembra = () => {
    const r = azar(41), de = (a, b) => a + (b - a) * r(), P = [], g = Math.min(W, H);
    lugar.forEach((l, i) => {
      const arriba = A[i].brota === 'arriba', n = 9, C = MONTE[i], y = arriba ? l.y + l.h * .10 : l.y + l.h * 1.03, m = [];
      for (let j = 0; j < n; j++) { const v = (j + .5) / n * 2 - 1, lado = v < 0 ? -1 : 1, h = l.h * lerp(.48, .74, Math.abs(v)) * de(.74, 1.24) * (l.w > l.h ? 1.18 : 1), cel = C[(j * 2 + (r() * 2 | 0)) % C.length]; m.push({ x: l.x + v * l.w * .50 + de(-.03, .03) * l.w, y: y + de(-.02, .03) * l.h, a: (arriba ? -rectos : rectos) + (arriba ? -1 : 1) * v * .80 + de(-.2, .2), h, w: h * .5 * (cel === E.guano ? 1.3 : 1.08), cel, de: i, gira: (arriba ? -1 : 1) * lado * de(.95, 1.35), oc: lerp(1, .55, Math.abs(v)), orden: Math.abs(v) + de(0, .3), fuera: [0, arriba ? -(y + h * 1.4) : H - y + h * 1.4], cierra: [0, 0] }); }
      m.sort((a, b) => b.orden - a.orden).forEach(h => P.push(h));
    });
    // el marco: cada hoja tiene su lugar cuando la selva se cierra, y de ahí se va a su orilla
    const L = clamp(g * .52, 190, 470), paso = L * .35, nx = Math.ceil(W / paso) + 1, ny = Math.ceil(H / paso) + 1, Q = [], alto = W / H < 1.12, X = [E.platanillo, E.rasgada, E.makal, E.comun, E.platanillo, E.ramita, E.xate, E.helecho, E.guano, E.ceiba];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const cx = (i + de(.1, .9)) * W / nx, cy = (j + de(.1, .9)) * H / ny, dx = (cx - W / 2) / (W / 2), dy = (cy - H * .5) / (H / 2), an = Math.atan2(dy + de(-.25, .25), dx + de(-.25, .25)), c = Math.cos(an), s = Math.sin(an), t = 1 / Math.max(Math.abs(c), Math.abs(s)), bx = W / 2 + c * t * W / 2, by = H / 2 + s * t * H / 2, esq = Math.min(Math.abs(c * t), Math.abs(s * t)), h = L * de(.8, 1.2), cel = X[r() * X.length | 0];
      const a = Math.atan2(H / 2 - by, W / 2 - bx) + de(-.65, .65), mete = h * lerp(alto ? .08 : .10, alto ? .28 : .40, esq * esq) * de(.6, 1.2), ux = Math.cos(a), uy = Math.sin(a); let v = mete;
      // si la punta le tapa la cabeza a una figura, la hoja se recoge
      for (let k = 0; k < 5 && lugar.some(l => { const px = bx + ux * v * 1.1, py = by + uy * v * 1.1; return Math.abs(px - l.x) < l.w * .5 + h * .16 && py > l.y - h * .1 && py < l.y + l.h * .6; }); k++) v -= h * .11;
      const x = bx + ux * (v - h * .9), y = by + uy * (v - h * .9);
      Q.push({ x, y, a, h, w: h * .5 * (cel === E.guano ? 1.25 : 1), cel, oc: de(.45, 1), cierra: [cx - ux * h * .52 - x, cy - uy * h * .52 - y], fuera: [-ux * h * 1.1 - 40 * ux, -uy * h * 1.1 - 40 * uy] });
    }
    Q.sort((a, b) => a.oc - b.oc).forEach(h => P.push(h)); P.forEach(h => { h.fase = r() * 6.28; h.droop ??= de(.3, .9); h.lat = de(-.3, .3); h.pliegue = de(.12, .34); h.matiz = r() < .06 ? de(.3, .8) : de(-.5, .12); }); return P;
  };
  // lo lejano: palmas y espesura deslavadas detrás de las figuras
  const lejos = () => {
    const r = azar(12), de = (a, b) => a + (b - a) * r(), P = [], g = Math.min(W, H);
    const mata = (x, y, n, h, abre, C, bruma) => { for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1, k = h * de(.8, 1.15), cel = C[r() * C.length | 0]; P.push({ x: x + de(-.05, .05) * h, y, a: rectos + v * abre + de(-.1, .1), h: k, w: k * .5, cel, oc: de(.6, 1), bruma, droop: de(.4, 1), lat: v * .4, pliegue: .2, fase: r() * 6, matiz: de(-.3, .1) }); } };
    for (let i = 0; i < 12; i++) mata(W * (i + r()) / 12, H * de(.16, .56), 11, g * de(.15, .24), 2.5, [E.guano, E.helecho], de(.86, .93));
    for (let i = 0; i < 22; i++) mata(W * (i + r()) / 22, H * de(.56, .66), 6, g * de(.16, .27), .8, [E.platanillo, E.rasgada, E.ramita, E.xate], de(.80, .90));
    for (let i = 0; i < 20; i++) mata(W * (i + r()) / 20, H * de(.74, .84), 6, g * de(.18, .28), .9, [E.makal, E.ramon, E.helecho, E.comun], de(.66, .80));
    for (let i = 0; i < 18; i++) mata(W * (i + r()) / 18, H * de(.97, 1.08), 7, g * de(.20, .30), 1.1, [E.makal, E.xate, E.helecho, E.guano], de(.40, .60)); return P;
  };

  const mide = () => {
    W = D.clientWidth || document.documentElement.clientWidth; H = D.clientHeight || innerHeight; const llave = `${W} ${H} ${theme.dark} ${piel().rojo}`; if (llave === marca) return; marca = llave; lugar = traza(); S.mano[2] = clamp(Math.min(W, H) * .20, 90, 180); S.luz[2] = clamp(Math.min(W, H) * .32, 130, 300); S.noche = theme.dark ? 1 : 0; D.classList.toggle('chica', H < 520);
    lugar.forEach((l, i) => { const { c, a } = A[i], x = Math.max(l.w, 96); Object.assign(c.style, { left: `${l.x - l.w / 2}px`, top: `${l.y}px`, width: `${l.w}px`, height: `${l.h}px`, transformOrigin: MOLDE[A[i].figura][1] ? '50% 0' : '50% 100%' }); Object.assign(a.style, { left: `${l.x - x / 2}px`, top: `${l.y}px`, width: `${x}px`, height: `${l.h + (H < 520 ? 30 : 46)}px` }); });
    if (M) { M.mide(W, H, Math.min(devicePixelRatio || 1, 1.5)); M.fondo(fondo, lejos(), S); M.planta(siembra()); D.classList.add('viva'); }
  };
  // las figuras se piden juntas y aparecen conforme quedan pintadas
  const pinta = () => { if (pintada !== marca) { pintada = marca; tintas = Promise.all(A.map((s, i) => F.copia(s.figura, s.c, lugar[i].h * Math.min(devicePixelRatio || 1, 2), s.figura === 'jaguar' ? piel() : colores()).then(() => s.c.classList.add('lista')).catch(() => {}))); } return tintas; };
  const prepara = () => (espera ??= (async () => { mide(); pinta(); try { M = await follaje({ lienzo: hojas, base }); } catch { M = null; } marca = ''; mide(); await tintas; if (M && D.open && !ocupa) { S.fuera = 1; corre(); va({ fuera: 0 }, 700, sale); } })());

  // la mano, el foco y lo que se mueve solo entre las hojas
  const cuadro = ms => {
    raf = 0; const t = ms / 1000, dt = clamp(t - t0, .001, .04), quieto = reduceMotion.matches; t0 = t; if (!quieto) S.t += dt; const foco = D.classList.contains('visto') ? A.findIndex(s => s.a === document.activeElement && s.a.matches(':focus-visible')) : -1, cual = dedo >= 0 ? dedo : foco;
    if (!quieto && (sus -= dt) < 0) { sus = 1.1 + Math.random() * 1.9; pul[Math.random() * N | 0] = 1; }
    A.forEach((s, i) => { pul[i] = Math.max(0, pul[i] - dt * 1.9); const meta = i === cual ? 1 : Math.max(i === aqui ? .42 : 0, .34 * Math.sin(pul[i] * Math.PI)); if (quieto) ap[i] = meta; else { vel[i] += ((meta - ap[i]) * 120 - vel[i] * 13) * dt; ap[i] += vel[i] * dt; } if (Math.abs(ap[i] - s.k) > .003) { s.k = ap[i]; s.c.style.transform = `translateY(${((1 - s.k) * (MOLDE[s.figura][1] ? -1.5 : 3)).toFixed(2)}%) scale(${(.95 + .07 * s.k).toFixed(4)})`; } });
    fuerza *= Math.exp(-dt * 1.5); S.mano[3] += (Math.min(fuerza, 1) - S.mano[3]) * (1 - Math.exp(-dt * 8)); S.mano[0] = mx; S.mano[1] = my;
    // de noche la luz va con la mano; sin ella, alumbra a quien tenga el foco o a la sección que se lee
    const l = lugar[cual >= 0 && !hay ? cual : aqui], lx = hay ? mx : l.x, ly = hay ? my : l.y + l.h * .5, q = quieto ? 1 : 1 - Math.exp(-dt * 7); S.luz[0] += (lx - S.luz[0]) * q; S.luz[1] += (ly - S.luz[1]) * q; S.luz[3] = .9 + .08 * Math.sin(S.t * 3.1) + .05 * Math.sin(S.t * 7.7);
    M?.dibuja(S); if (D.open && (!quieto || ocupa)) raf = requestAnimationFrame(cuadro);
  };
  const corre = () => { if (!raf) { t0 = performance.now() / 1000; raf = requestAnimationFrame(cuadro); } };
  const va = (meta, ms, curva) => new Promise(ok => { const de = Object.fromEntries(Object.keys(meta).map(k => [k, S[k]])), t1 = performance.now(), paso = () => { const k = clamp((performance.now() - t1) / ms, 0, 1), e = curva(k); for (const q in meta) S[q] = lerp(de[q], meta[q], e); if (k < 1) requestAnimationFrame(paso); else ok(); }; paso(); });

  const abre = async (i = 0) => {
    if (D.open) return; aqui = i; dedo = -1; hay = false; ap.fill(0); vel.fill(0); A.forEach((s, k) => { s.pone.innerHTML = s.num(); s.k = -1; if (k === i) s.a.setAttribute('aria-current', 'location'); else s.a.removeAttribute('aria-current'); });
    D.showModal(); alAbrir(true); mide(); pinta(); prepara(); const l = lugar[i]; S.luz[0] = l.x; S.luz[1] = l.y + l.h / 2;
    if (M && !reduceMotion.matches) { ocupa = true; S.cierra = 0; S.fuera = 1; corre(); va({ fuera: 0 }, 420, sale); await va({ cierra: 1 }, 540, sale); await Promise.race([tintas, new Promise(ok => setTimeout(ok, 1500))]); D.classList.add('visto'); A[i].a.focus({ preventScroll: true }); await va({ cierra: 0 }, 860, entraSale); ocupa = false; } else { S.cierra = S.fuera = 0; D.classList.add('visto'); A[i].a.focus({ preventScroll: true }); corre(); }
    if (pend) { const f = pend; pend = null; f(); }
  };
  const cerrar = async ir => {
    if (!D.open) return; if (ocupa) { pend = () => cerrar(ir); return; }
    const salta = () => { D.classList.remove('visto'); if (ir != null) alIr(A[ir].id); };
    if (M && !reduceMotion.matches) { ocupa = true; corre(); await va({ cierra: 1 }, 460, sale); salta(); va({ fuera: 1 }, 760, entraSale); await va({ cierra: 0 }, 760, entraSale); ocupa = false; } else salta();
    D.close(); cancelAnimationFrame(raf); raf = 0; alAbrir(false, ir);
  };

  ol.addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const i = A.findIndex(s => s.a === a); dedo = i; cerrar(i); });
  cierra.addEventListener('click', () => cerrar()); D.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  D.addEventListener('focusin', () => { if (reduceMotion.matches) corre(); });
  const mueve = e => { const v = Math.hypot(e.clientX - mx, e.clientY - my); if (hay) fuerza = Math.min(fuerza + v / 90, 1.5); mx = e.clientX; my = e.clientY; hay = true; dedo = lugar.findIndex(l => mx > l.x - l.w * .5 && mx < l.x + l.w * .5 && my > l.y && my < l.y + l.h + 46); if (reduceMotion.matches) corre(); };
  D.addEventListener('pointermove', mueve, { passive: true }); D.addEventListener('pointerdown', mueve, { passive: true }); D.addEventListener('pointerleave', () => { dedo = -1; hay = false; });
  // la página de atrás no se mueve; quitarle la barra de scroll la recorrería de lado
  D.addEventListener('wheel', e => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
  D.addEventListener('keydown', e => { hay = false; dedo = -1; if (/^(Page|Home|End)/.test(e.key) || (e.key === ' ' && e.target !== cierra)) e.preventDefault(); const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k || !D.classList.contains('visto')) return; e.preventDefault(); const i = A.findIndex(s => s.a === document.activeElement); A[(i + k + N) % N].a.focus(); });
  addEventListener('resize', () => { if (!D.open) return; mide(); pinta(); corre(); });
  return { D, abre, cerrar, prepara, tema() { if (!espera) return; marca = ''; mide(); pinta(); } };
}
