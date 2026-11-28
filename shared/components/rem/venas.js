// rem · las raíces rojas de la portada: suben desde el borde de abajo y se
// ramifican como venas, más delgadas y más claras hacia la punta. Crecen al
// arrancar y, al bajar, se recogen rama por rama en el orden inverso (las
// puntas primero, con un desvanecido suave, y una franja de transparencia que
// baja desde arriba) hasta desaparecer cuando la sección `until` llega a la
// pantalla; al subir vuelven a crecer. Con reduced motion aparecen ya completas.
//
// Se dibujan en la GPU: cada trazo es una cápsula (un rectángulo instanciado
// con extremos redondos) en un búfer que se sube una vez. Crecer y recogerse es
// un solo número (uT) que se pasa al shader, así que no cuesta nada aunque haya
// miles de trazos ni aunque se recojan en cada cuadro del scroll. Sin WebGL2,
// un canvas 2D las dibuja completas y al bajar se hunden y desvanecen.
//
// mount({ canvas, reduced, seed, until }) → { start(), dispose() }
// No crece hasta start(): el tema la arranca cuando la escena ya dibujó su
// primer cuadro, para que no compitan por el hilo principal.
import { cssVar, hexRgb } from '../../core/core.js';

const DUR = 3200, END = DUR + 300; // ms de crecimiento

export function mount({ canvas, reduced = false, seed = 7, until = null }) {
  let W = 0, H = 0, dpr = 1, t0 = 0, raf = 0, started = false, grown = false;
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, alpha: true });
  const painter = gl ? glPainter(gl) : canvasPainter(canvas.getContext('2d'));

  function grow() {
    const r = rng(seed), segs = [];
    const trunks = Math.max(4, Math.round(W / 210));
    // Una raíz: avanza hacia arriba con un poco de deriva y se parte en dos de vez en cuando.
    const root = (x, y, ang, w, depth, birth) => {
      let len = 0;
      while (w > 0.35 && y > H * 0.04 && len < 900) {
        const step = 5 + r() * 6;
        ang += (r() - 0.5) * 0.42 + (Math.PI * -0.5 - ang) * 0.025;   // tiende a subir
        const nx = x + Math.cos(ang) * step, ny = y + Math.sin(ang) * step;
        segs.push({ x, y, nx, ny, w, birth });
        x = nx; y = ny; len += step; birth += step * 2.2;
        w *= 0.986;
        if (r() < 0.055 && depth < 6) root(x, y, ang + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.6), w * 0.72, depth + 1, birth);
      }
    };
    for (let i = 0; i < trunks; i++) {
      const x = W * (i + 0.5) / trunks + (r() - 0.5) * W / trunks * 0.6;
      root(x, H + 4, -Math.PI / 2 + (r() - 0.5) * 0.9, 7 + r() * 7, 0, r() * 500);
    }
    // Gotas salpicadas cerca del suelo, como en la portada de referencia (cápsulas de largo cero).
    for (let i = 0; i < W / 9; i++) { const x = r() * W, y = H - Math.pow(r(), 2.2) * H * 0.55, w = (0.6 + r() * 2.2) * 2; segs.push({ x, y, nx: x, ny: y, w, birth: r() * DUR, drop: true }); }
    const maxBirth = Math.max(...segs.map(s => s.birth));
    segs.forEach(s => { s.birth = (s.birth / maxBirth) * DUR; s.a = Math.min(1, (s.y / H) * 1.6) * (s.drop ? 0.8 : 1); });   // más arriba, más transparente
    painter.load(segs, W, H, dpr);
  }

  // Cuánto queda de raíz según el scroll: 1 arriba de todo, 0 al llegar a `until`.
  const left = () => (until ? Math.min(1, Math.max(0, 1 - scrollY / Math.max(1, until.offsetTop - innerHeight * 0.5))) : 1);
  const colors = () => [hexRgb(cssVar('--sangre-honda') || '#8e0f1e'), hexRgb(cssVar('--sangre') || '#ea3e53')];

  // Un cuadro: lo que ha crecido (por tiempo) y lo que queda (por scroll).
  function frame(now) {
    const k = left();
    const grownT = grown ? END : Math.max(0, now - t0);
    painter.draw(Math.min(grownT, k * END), k, colors());
    canvas.style.visibility = k <= 0 ? 'hidden' : '';
  }
  function tick(now) {
    frame(now);
    if (now - t0 < END) raf = requestAnimationFrame(tick);
    else grown = true;
  }

  // Al bajar o subir, se vuelve a dibujar a lo mucho una vez por cuadro (es barato).
  let pending = false;
  const onScroll = () => { if (started && !pending) { pending = true; requestAnimationFrame(now => { pending = false; if (grown) frame(now); }); } };
  addEventListener('scroll', onScroll, { passive: true });

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    grow();
    if (started) frame(performance.now());
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  canvas.style.visibility = 'hidden';
  // El color sigue al modo.
  const mo = new MutationObserver(() => { if (grown) frame(performance.now()); });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function start() {
    if (started) return;
    started = true;
    if (reduced) { grown = true; frame(performance.now()); return; }
    t0 = performance.now();
    raf = requestAnimationFrame(tick);
  }
  return { start, dispose() { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); removeEventListener('scroll', onScroll); painter.dispose(); } };
}

// ── WebGL2: una cápsula instanciada por trazo ──
function glPainter(gl) {
  const vs = `#version 300 es
    layout(location=0) in vec2 corner;            // esquina del rectángulo: (-1..1, -1..1)
    layout(location=1) in vec4 seg;               // x0 y0 x1 y1 (px CSS)
    layout(location=2) in vec4 info;              // ancho, alfa, nacimiento, color (0 hondo, 1 vivo)
    uniform vec2 size; uniform float dpr;
    out vec2 p; out vec2 a; out vec2 b; out float r; out float alpha; out float birth; out float tone;
    void main(){
      a = seg.xy; b = seg.zw; r = info.x * .5 + .5 / dpr; alpha = info.y; birth = info.z; tone = info.w;
      vec2 d = b - a; float len = length(d); vec2 dir = len > 1e-4 ? d / len : vec2(1, 0); vec2 nrm = vec2(-dir.y, dir.x);
      p = (a + b) * .5 + dir * corner.x * (len * .5 + r + 1.) + nrm * corner.y * (r + 1.);
      gl_Position = vec4(p / size * 2. - 1., 0, 1); gl_Position.y = -gl_Position.y;
    }`;
  const fs = `#version 300 es
    precision highp float;
    in vec2 p; in vec2 a; in vec2 b; in float r; in float alpha; in float birth; in float tone;
    uniform float uT, k, dpr, h; uniform vec3 deep, bright;
    out vec4 o;
    void main(){
      vec2 pa = p - a, ba = b - a;
      float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.);
      float cov = clamp((r - length(pa - ba * t)) * dpr + .5, 0., 1.);   // borde suave de un pixel
      // Las puntas no aparecen ni se van de golpe: medio segundo de desvanecido.
      float life = 1. - smoothstep(uT - 450., uT, birth);
      // Al recogerse, una franja de transparencia baja desde arriba.
      float top = h * (1. - k) * .85;
      float veil = k > .999 ? 1. : smoothstep(top, top + h * .24, p.y);
      float aa = cov * alpha * life * veil;
      if (aa <= .002) discard;
      o = vec4(mix(deep, bright, tone) * aa, aa);
    }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
  const U = {}; for (const n of ['size', 'dpr', 'h', 'uT', 'k', 'deep', 'bright']) U[n] = gl.getUniformLocation(prog, n);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
  let n = 0, W = 1, H = 1, dpr = 1;
  return {
    load(segs, w, h, d) {
      W = w; H = h; dpr = d; n = segs.length;
      const buf = new Float32Array(n * 8);
      segs.forEach((s, i) => buf.set([s.x, s.y, s.nx, s.ny, s.w, s.a, s.birth, s.drop || s.w > 3 ? 0 : 1], i * 8));
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    },
    draw(uT, k, [deep, bright]) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!n || uT <= 0) return;
      gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(U.size, W, H); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.h, H);
      gl.uniform1f(U.uT, uT); gl.uniform1f(U.k, k);
      gl.uniform3f(U.deep, deep[0] / 255, deep[1] / 255, deep[2] / 255); gl.uniform3f(U.bright, bright[0] / 255, bright[1] / 255, bright[2] / 255);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    },
    dispose() { gl.deleteBuffer(quad); gl.deleteBuffer(inst); gl.deleteVertexArray(vao); gl.deleteProgram(prog); },
  };
}

// ── Sin WebGL2: se dibujan completas una vez; al bajar se hunden y desvanecen ──
function canvasPainter(ctx) {
  let segs = [], W = 0, H = 0, dpr = 1, last = -1;
  return {
    load(s, w, h, d) { segs = [...s].sort((a, b) => a.birth - b.birth); W = w; H = h; dpr = d; last = -1; },
    draw(uT, k, [deep, bright]) {
      const c = ctx.canvas;
      c.style.transform = `translateY(${((1 - k) * 70).toFixed(2)}%)`; c.style.opacity = Math.min(1, k * 1.6).toFixed(3);
      const t = Math.round(k < 1 ? END : uT);
      if (t === last) return;
      last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
      const rgb = v => `rgb(${v.join(',')})`;
      for (const s of segs) {
        if (s.birth > t) break;
        ctx.globalAlpha = s.a; ctx.strokeStyle = rgb(s.drop || s.w > 3 ? deep : bright); ctx.lineWidth = s.w;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.nx + (s.drop ? 0.01 : 0), s.ny); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
    dispose() {},
  };
}

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
