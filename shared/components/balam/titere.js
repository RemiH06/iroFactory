// balam · mueve a las figuras de los murales. Cada una es un atlas de piezas horneadas y una
// malla que las dobla según la pose, en WebGL 2: el trazo es el del pincel y el movimiento no
// cuesta casi nada. El desgaste del muro se queda en el muro: la pintura pasa por debajo.
//
//   const C = await compania(['balam', 'kimi'])          pide atlas y medidas (una sola vez)
//   const T = titere(lienzo, C); T.mide(w, h, dpr)
//   T.pinta(k, ox, oy, [ [figura, figura], [sprite] ])   grupos: cada uno con su papel detrás
//     figura = { quien, pose, vida, x, y, k }  ·  sprite = { g, alza, x, y, k, m } (alza: 0 sentada, 1 de pie, 2 señala)
import { glLink } from '../../core/core.js';
import { arma } from './cuerpo.js';
import { malla, plano, reparto } from './malla.js';

const DATOS = new URL('../../../assets/data/balam/murales.json', import.meta.url), IMG = new URL('../../../assets/img/balam/murales/', import.meta.url), pedidos = new Map(); let datos = null;
const imagen = (n, w) => { const k = n + (w || ''); if (!pedidos.has(k)) pedidos.set(k, fetch(new URL(n + '.webp', IMG)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply', ...(w && { resizeWidth: w, resizeQuality: 'high' }) })).catch(e => { pedidos.delete(k); throw e; })); return pedidos.get(k); };
// las coordenadas de imagen de cada pieza salen de la misma malla, con la figura extendida
function prepara(D) { if (D.uv) return D; const F = {}, V = { t: 0, aire: 0, piso: 1e3 }; D.uv = {}; for (const [n, c] of Object.entries(D.c)) { const [base, tipo] = n.split('_'), Q = F[tipo || ''] ||= plano(D.L, tipo), [p] = malla(base.replace(/^(cabeza)\d$/, '$1') + (/^(sonaja|abanico)$/.test(base) ? '.f' : '.n'), Q, V, D.L); D.uv[n] = p.map(([x, y]) => [(x - c.b[0]) * D.k, (y - c.b[1]) * D.k]); } return D; }
// `media`: a la mitad, para pantallas donde una unidad mide menos de 4 pixeles
export async function compania(nombres, { media = false } = {}) { datos ||= fetch(DATOS).then(r => r.json()).catch(e => { datos = null; throw e; }); const J = await datos, C = {}; await Promise.all(nombres.map(async n => { C[n] = { D: J[n].g ? J[n] : prepara(J[n]), im: await imagen(n, media && !J[n].g ? Math.round(J[n].w / 2) : 0) }; })); return C; }

const VS = `#version 300 es
in vec2 p; in vec2 q; in vec2 c; uniform vec2 uE; out vec2 vQ; out vec2 vC; void main() { vQ = q; vC = c; gl_Position = vec4(p.x * uE.x - 1., 1. - p.y * uE.y, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 vQ; in vec2 vC; uniform sampler2D uT, uM; uniform vec3 uTono; uniform float uEsc; uniform vec2 uH; out vec4 o;
float gris(vec2 q) { vec4 b = texture(uT, q); return b.a < .5 ? .85 : dot(b.rgb / b.a, vec3(.3, .59, .11)); }
void main() { vec4 a = texture(uT, vQ); if (a.a < .004) discard; vec2 g = (vec2(gl_FragCoord.x, uH.y - gl_FragCoord.y)) / uEsc; vec3 n = texture(uM, g / 420.).rgb, f = texture(uM, g / 97. + .37).rgb;
  float agua = (n.r - .5) * .20 + (f.g - .5) * .12, gasta = smoothstep(.66, .80, n.b * .62 + f.b * .42) * vC.x, h = n.r * .55 + f.g * .45, luz = dot(a.rgb / a.a, vec3(.3, .59, .11));
  // hasta la mitad, el boceto (papel y tinta); de ahí en adelante entra el color. La línea es delgada: se
  // busca lo que es más oscuro que lo de junto, no lo oscuro a secas
  float junto = luz; if (vC.y < .999) { vec2 e = 3.2 / vec2(textureSize(uT, 0)); junto = .25 * (gris(vQ + e.xy * vec2(1., .3)) + gris(vQ - e.xy * vec2(1., .3)) + gris(vQ + e.xy * vec2(-.3, 1.)) + gris(vQ - e.xy * vec2(-.3, 1.))); }
  vec3 boceto = mix(vec3(.937, .898, .8), vec3(.17, .13, .12), max(smoothstep(.05, .2, junto - luz), smoothstep(.22, .13, luz) * .8)) * a.a; a.rgb = mix(boceto, a.rgb, smoothstep(0., .16, (vC.y * 2. - 1.) * 1.1 - h * .94));
  a.rgb *= uTono * (1. + agua); o = a * (1. - gasta * .82) * smoothstep(0., .16, min(1., vC.y * 2.) * 1.1 - h * .94); }`;
// el muro: manchas de agua (r, g) y dónde se cayó la pintura (b), en mosaico
let grano = null; function muro() { if (grano) return grano; const N = 256, D = new Uint8Array(N * N * 4), r = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, v = (x, y, p, s) => { const X = x * p / N, Y = y * p / N, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), q = (m, n) => r((i + m) % p, (j + n) % p, s); return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4; [[4, 9, 1], [6, 23, 2], [7, 31, 3]].forEach(([p, q, s], i) => { D[o + i] = 255 * (v(x, y, p, s) * .5 + v(x, y, q, s + 5) * .3 + v(x, y, q * 3, s + 9) * .2); }); D[o + 3] = 255; } return (grano = { N, D }); }

// un mural lejos de la pantalla suelta sus texturas y las recupera, una por cuadro, al volver
export function cuida(muro, T, nombres) { let v = 0, fuera = false; new IntersectionObserver(async ([e]) => { const yo = ++v; if (!e.isIntersecting) { fuera = true; T()?.vacia(); return; } if (!fuera) return; fuera = false; for (const n of nombres()) { await new Promise(r => setTimeout(r, 16)); if (yo !== v) return; T()?.sube(n); } }, { rootMargin: '1600px 0px' }).observe(muro); }

export function titere(lienzo, C, { alPerder } = {}) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!gl) return null; const pr = glLink(gl, VS, FS); if (!pr) return null;
  const u = n => gl.getUniformLocation(pr, n), U = { E: u('uE'), T: u('uT'), M: u('uM'), tono: u('uTono'), esc: u('uEsc'), H: u('uH') }, vb = gl.createBuffer(), ib = gl.createBuffer(), va = gl.createVertexArray(), tex = {}; let W = 1, H = 1, dpr = 1, V = new Float32Array(6 * 6000), I = new Uint16Array(24000), nv = 0, ni = 0, lotes = [], tono = [1, 1, 1];
  gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); [['p', 0], ['q', 8], ['c', 16]].forEach(([n, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 24, o); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pr); gl.uniform1i(U.T, 0); gl.uniform1i(U.M, 1);
  { const m = muro(), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, m.N, m.N, 0, gl.RGBA, gl.UNSIGNED_BYTE, m.D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.activeTexture(gl.TEXTURE0); }
  const sube = n => { if (tex[n]) return tex[n]; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, C[n].im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return (tex[n] = t); };
  const capa = (v, i) => (v >= 1 ? 1 : Math.max(0, Math.min(1, v * 2 - i * .5)));
  // una malla de `cols` columnas, desde la celda [ox, oy] del atlas
  const pon = (n, P, uv, cols, [ox, oy], gasta, ver = 1) => { if (ver <= 0) return;
    const D = C[n].D, filas = P.length / cols, b = nv; if ((nv + P.length) * 6 > V.length) { const q = new Float32Array(V.length * 2); q.set(V); V = q; } if (ni + P.length * 6 > I.length) { const q = new Uint16Array(I.length * 2); q.set(I); I = q; }
    for (let i = 0; i < P.length; i++) { const o = nv * 6; V[o] = P[i][0]; V[o + 1] = P[i][1]; V[o + 2] = (uv[i][0] + ox) / D.w; V[o + 3] = (uv[i][1] + oy) / D.h; V[o + 4] = gasta; V[o + 5] = ver; nv++; }
    const i0 = ni; for (let f = 0; f < filas - 1; f++) for (let c = 0; c < cols - 1; c++) { const a = b + f * cols + c, e = a + cols; I[ni++] = a; I[ni++] = a + 1; I[ni++] = e; I[ni++] = a + 1; I[ni++] = e + 1; I[ni++] = e; }
    const u = lotes[lotes.length - 1]; if (u && u[0] === n) u[2] += ni - i0; else lotes.push([n, i0, ni - i0]);
  };
  const figura = (f, k, ox, oy) => { // piezas de una figura, ya en la pantalla
    const D = C[f.quien].D, L = D.L, s = f.k || 1, F = arma(f.pose, L.talla), vida = f.vida, X = (f.x || 0), Y = (f.y || 0), x0 = f.pose.h[0] * (1 - s); const cara = vida.ojo > .6 ? 2 : vida.boca > .3 ? 1 : D.c.cabeza3 && Math.sin(vida.t * 1.7) > .4 ? 3 : 0;
    return reparto(L, F, vida).map(([id, z, g]) => { const [n, lado] = id.split('.'), [p, cols] = malla(id, F, vida, L), nom = n === 'mano' ? 'mano_' + (lado === 'f' ? F.bf : F.bn).tipo : n === 'cabeza' ? 'cabeza' + cara : n; return { id: n, n: f.quien, v: f.ver ?? 1, z: z + (f.z || 0), g: g && f.quien + g, cols, c: D.c[nom], h: D.c[n === 'cabeza' ? 'cabeza0' : nom].h, uv: D.uv[nom], P: p.map(([x, y]) => [(x0 + X + x * s) * k + ox, (Y + y * s) * k + oy]) }; });
  };
  const sprite = (f, k, ox, oy) => { const D = C.publico.D, q = D.g[f.g], s = (f.k || 1) * k, m = f.m || 1, [a, b, c, d] = D.b, e = f.estira || 1, X = f.x * k + ox, Y = f.y * k + oy, w = (c - a) * D.k, h = (d - b) * D.k; pon('publico', [[X + a * m * s, Y + b * s * e], [X + c * m * s, Y + b * s * e], [X + a * m * s, Y + d * s * e], [X + c * m * s, Y + d * s * e]], [[0, 0], [w, 0], [0, h], [w, h]], 2, q[1 + (+f.alza || 0)], .6, f.ver ?? 1); };
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); alPerder?.(); });
  return {
    get W() { return W; }, get H() { return H; }, set tono(t) { tono = t; }, sube(...n) { n.forEach(sube); },
    mide(w, h, d) { W = w; H = h; dpr = d; lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d); },
    pinta(k, ox, oy, grupos) {
      nv = ni = 0; lotes = [];
      for (const G of grupos) { if (G[0]?.g !== undefined) { for (const s of G) sprite(s, k, ox, oy); continue; } const T = G.flatMap(f => figura(f, k, ox, oy)); for (const p of T) if (p.h) pon(p.n, p.P, p.uv, p.cols, p.h, .25, capa(p.v, 0));
        const O = T.map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]).map(q => q[0]); for (let i = 0; i < O.length;) { let j = i + 1; if (O[i].g) while (j < O.length && O[j].g === O[i].g) j++; for (let q = i; q < j; q++) if (O[q].c.t) pon(O[q].n, O[q].P, O[q].uv, O[q].cols, O[q].c.t, .5, capa(O[q].v, 1)); for (let q = i; q < j; q++) pon(O[q].n, O[q].P, O[q].uv, O[q].cols, O[q].c.r, O[q].id === 'cabeza' ? .45 : 1, capa(O[q].v, 2)); i = j; } }
      gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!ni) return; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, nv * 6), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I.subarray(0, ni), gl.DYNAMIC_DRAW); gl.uniform2f(U.E, 2 / W, 2 / H); gl.uniform2f(U.H, lienzo.width, lienzo.height); gl.uniform1f(U.esc, dpr); gl.uniform3f(U.tono, ...tono);
      for (const [n, a, c] of lotes) { const t = sube(n); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawElements(gl.TRIANGLES, c, gl.UNSIGNED_SHORT, a * 2); }
    },
    vacia() { for (const n in tex) { gl.deleteTexture(tex[n]); delete tex[n]; } },
    suelta() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
