// balam · figuras del códice que se pintan solas. Cada archivo f-<nombre>.webp trae seis
// capas (3 x 2): tinta, silueta y orden del pincel; azul, rojo y ocre. Un solo contexto
// de WebGL dibuja todas y copia el cuadro a un lienzo 2D; quieta, una figura no cuesta.
//
//   const F = figuras({ base, colores });       colores(el) → { papel, tinta, azul, rojo, ocre } en 0..1; con `directo`, sin papel de reserva
//   F.monta(raiz)                               busca [data-figura], pone su lienzo y la pinta al verla
//   F.copia(nombre, lienzo, alto, colores?)     dibujo terminado, para carteles y boletos
//   F.pinta(nombre, lienzo, alto, colores, ms)  la pinta encima de lo que ya había en el lienzo
//   F.tema()                                    vuelve a pintar con los colores del modo
import { glProgram, reduceMotion } from '../../core/core.js';
import { archivo, mapa } from './imagen.js';

const FS = `precision highp float;
uniform sampler2D uT; uniform vec2 uR; uniform vec3 uPapel, uTinta, uAzul, uRojo, uOcre; uniform float uP, uRes;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uR.y - gl_FragCoord.y), u = clamp(p / uR, .002, .998);
  #define C(i, j) texture2D(uT, (u + vec2(i, j)) / vec2(3., 2.)).r
  float tin = C(0., 0.), sil = C(1., 0.), o = C(2., 0.), a = C(0., 1.), r = C(1., 1.), oc = C(2., 1.);
  float g = n(p * .9), m = n(p * .045) * .6 + n(p * .13) * .4, ras = n(vec2(p.x * .03, p.y * .42));
  // la reserva se pinta de abajo hacia arriba; el pigmento llega después de la tinta de su zona
  float s = smoothstep(.38, .56, sil) * smoothstep(0., .14, uP * 1.7 - (1. - u.y) * .7 - (ras - .5) * .22), v = smoothstep(o, o + .045, uP * 1.25 - .12), w = smoothstep(o + .10, o + .26, uP * 1.45 - .12 + (m - .5) * .12);
  vec3 c = uPapel * (.96 + .07 * (m - .5) + .05 * (g - .5)); float carga = (.90 + .22 * (m - .5) + .10 * (ras - .5)) * w;
  c = mix(c, uAzul * (.94 + .16 * m), smoothstep(.35, .65, a) * carga); c = mix(c, uRojo * (.94 + .16 * m), smoothstep(.35, .65, r) * carga); c = mix(c, uOcre * (.94 + .16 * m), smoothstep(.35, .65, oc) * carga);
  float t = smoothstep(.06, .52, tin) * v; c = mix(c, uTinta, t); float pg = max(max(smoothstep(.35, .65, a), smoothstep(.35, .65, r)), smoothstep(.35, .65, oc)) * min(carga * 1.1, 1.) * s; float al = max(mix(pg, s, uRes), t); gl_FragColor = vec4(c, al);
}`;

export function figuras({ base, colores }) {
  const taller = document.createElement('canvas'), G = glProgram(taller, FS, { preserveDrawingBuffer: false }), hojas = new Map(), vivas = new Set();
  let ultima = null; const tope = G ? G.gl.getParameter(G.gl.MAX_TEXTURE_SIZE) : 0;
  // la hoja se reduce al tamaño en que se ve: así no hay sierra y pesa menos en la tarjeta
  const hoja = n => { if (!hojas.has(n)) hojas.set(n, archivo(`${base}f-${n}.webp`).then(a => ({ a, im: a.im, w: a.w / 3, h: a.h / 2, tex: null, ew: 0 }))); return hojas.get(n); };
  const sube = (H, f, ew) => { const { gl } = G; gl.activeTexture(gl.TEXTURE0); if (H.tex) gl.deleteTexture(H.tex); H.tex = gl.createTexture(); H.ew = ew; gl.bindTexture(gl.TEXTURE_2D, H.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); };
  const mal = (H, ew) => !H.tex || H.ew < ew * .8 || H.ew > ew * 1.6, talla = (H, w) => { const ew = Math.min(w, H.w | 0, (tope / 3) | 0); return [ew, Math.max(1, Math.round(ew * H.h / H.w))]; };
  // la reducción se hace fuera del hilo principal, antes de que la figura entre en pantalla
  const alista = async (H, w) => { if (!G) return; const [ew, eh] = talla(H, w); if (!mal(H, ew) || H.va === ew) return; H.va = ew; const b = await mapa(H.a, ew * 3, eh * 2); if (b !== H.im && mal(H, ew)) sube(H, b, ew); b.close?.(); H.va = 0; };
  const prepara = (H, w) => { const { gl } = G, [ew, eh] = talla(H, w); if (!mal(H, ew)) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, H.tex); return; } const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = ew * 3; c.height = eh * 2; x.imageSmoothingQuality = 'high'; x.drawImage(H.im, 0, 0, c.width, c.height); sube(H, c, ew); };
  // sin WebGL: el dibujo terminado, punto por punto y una sola vez
  const aMano = (H, l, col) => { const w = l.width, h = l.height, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w * 3; c.height = h * 2; x.drawImage(H.im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, y = l.getContext('2d'), o = y.createImageData(w, h), en = (i, j, k, q) => d[((k + q * h) * w * 3 + j + i * w) * 4] / 255;
    for (let k = 0; k < h; k++) for (let j = 0; j < w; j++) { const q = (k * w + j) * 4, t = Math.min(1, en(0, j, k, 0) * 2); let s = en(1, j, k, 0) > .47 && !col.directo ? 1 : 0, c3 = col.papel; if (col.directo && (en(0, j, k, 1) > .5 || en(1, j, k, 1) > .5 || en(2, j, k, 1) > .5)) s = 1; if (en(0, j, k, 1) > .5) c3 = col.azul; if (en(1, j, k, 1) > .5) c3 = col.rojo; if (en(2, j, k, 1) > .5) c3 = col.ocre; for (let z = 0; z < 3; z++) o.data[q + z] = (c3[z] * (1 - t) + col.tinta[z] * t) * 255; o.data[q + 3] = Math.max(s, t) * 255; } y.putImageData(o, 0, 0); };
  const dibuja = (H, l, p, col, encima) => {
    if (!l.width || !l.height) return; if (!G) { if (p >= 1) aMano(H, l, col); return; }
    const { gl, u } = G, w = l.width, h = l.height; if (taller.width < w || taller.height < h) { taller.width = Math.max(taller.width, w); taller.height = Math.max(taller.height, h); } gl.viewport(0, 0, w, h); prepara(H, w); // el lienzo solo crece: cambiarlo de tamaño en cada figura cuesta un cuadro
    gl.uniform1i(u('uT'), 0); gl.uniform2f(u('uR'), w, h); gl.uniform1f(u('uP'), p); gl.uniform1f(u('uRes'), col.directo ? 0 : 1); for (const [n, k] of [['uPapel', 'papel'], ['uTinta', 'tinta'], ['uAzul', 'azul'], ['uRojo', 'rojo'], ['uOcre', 'ocre']]) gl.uniform3fv(u(n), col[k]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); const x = l.getContext('2d'); if (!encima) x.clearRect(0, 0, w, h); x.drawImage(taller, 0, taller.height - h, w, h, 0, 0, w, h);
  };
  const mide = v => { const r = v.l.clientWidth, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(Math.min(r * d, v.H.w * 1.5)), h = Math.round(w * v.H.h / v.H.w); if (!w || (v.l.width === w && v.l.height === h)) return false; v.l.width = w; v.l.height = h; return true; };
  const corre = v => { if (v.raf) return; const t0 = performance.now(), T = +v.el.dataset.tarda || 1900, col = colores(v.el); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / T)); v.p = 1 - (1 - k) ** 1.5; dibuja(v.H, v.l, v.p, k < 1 ? col : colores(v.el)); v.raf = k < 1 ? requestAnimationFrame(f) : 0; }; v.raf = requestAnimationFrame(f); };
  const io = new IntersectionObserver(es => es.forEach(async e => { const v = e.target._figura; if (!e.isIntersecting || !v || v.vista) return; v.vista = true; io.unobserve(e.target); try { v.H = await hoja(v.n); } catch { return; } mide(v); await alista(v.H, v.l.width); if (reduceMotion.matches || !G) { v.p = 1; dibuja(v.H, v.l, 1, colores(v.el)); } else corre(v); }), { threshold: .18 });
  const antes = new IntersectionObserver(es => es.forEach(async e => { if (!e.isIntersecting) return; antes.unobserve(e.target); const v = e.target._figura; try { const H = await hoja(v.n); if (!v.H) { v.H = H; mide(v); v.H = null; } await alista(H, v.l.width); } catch { /* se intenta otra vez al verla */ } }), { rootMargin: '1100px 600px' });
  const ro = new ResizeObserver(es => es.forEach(e => { const v = e.target._figura; if (v?.H && v.p && mide(v) && !v.raf) dibuja(v.H, v.l, v.p, colores(v.el)); }));
  return {
    monta(raiz = document) { raiz.querySelectorAll('[data-figura]').forEach(el => { if (el._figura) return; const l = document.createElement('canvas'); l.setAttribute('aria-hidden', 'true'); el.prepend(l); const v = { el, l, n: el.dataset.figura, p: 0 }; el._figura = v; vivas.add(v); antes.observe(el); io.observe(el); ro.observe(el); }); },
    async copia(n, lienzo, alto, col) { const H = await hoja(n); lienzo.height = Math.round(Math.min(alto, H.h * 1.3)); lienzo.width = Math.round(lienzo.height * H.w / H.h); await alista(H, lienzo.width); dibuja(H, lienzo, 1, col || colores(lienzo)); return lienzo; },
    async pinta(n, l, alto, col, ms) {
      const H = await hoja(n), h = Math.round(Math.min(alto, H.h * 1.3)), w = Math.round(h * H.w / H.h), turno = (l._turno = (l._turno || 0) + 1); await alista(H, w); if (turno !== l._turno) return; if (l.width !== w || l.height !== h) { l.width = w; l.height = h; ms = 0; }
      if (!ms || !G || reduceMotion.matches) { dibuja(H, l, 1, col); return; }
      const t0 = performance.now(), f = t => { if (turno !== l._turno) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); dibuja(H, l, k, col, k < 1); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    },
    tema() { vivas.forEach(v => { if (v.H && v.p && !v.raf) dibuja(v.H, v.l, v.p, colores(v.el)); }); },
  };
}
