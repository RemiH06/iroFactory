// sideral · astros, mundos y asteroides: una sola figura, del punto al suelo.
import { BASE } from './glsl-base.js';

export const VERT_CUERPO = /* glsl */`
  uniform mat3 uVista; uniform float uF, uPx, uDia, uLargo;
  in vec3 aCentro, aSol; in vec4 aDatos, aPiel; // radio, tamaño o brillo, alfa, tipo (0 astro, 1 agua, 2 roca, 3 gas, 4 hielo, 5 asteroide) · color del astro, o semilla, anillo, aire y tono
  out vec2 vP; flat out vec3 vE, vSol; flat out vec4 vD, vPiel; flat out vec3 vT; flat out vec2 vC; uniform vec2 uRes;
  ${BASE}
  void main() {
    float D = length(aCentro), r = aDatos.x; vec3 e = aCentro / D, x, y; base(e, x, y);
    float tE = r / sqrt(max(D * D - r * r, 1e-10)), tM = (aDatos.w < .5 ? .6 : .55) * uPx / uF, tH = sqrt(tE * tE + tM * tM), lado;
    if (aDatos.w < .5) lado = max(tE * 1.6, (14. + 210. * uLargo * aDatos.y * (1. + 2.2 * smoothstep(.95, 1.35, aDatos.y))) * uPx / uF); // hasta dónde llegan sus destellos
    else { lado = tH * (aPiel.y > .5 ? 2.5 : 1.01) + 2. / uF; if (aPiel.z > 0.) { float sa = min(.998, 1.06 * r / D); lado = max(lado, sa / sqrt(1. - sa * sa) * tH / tE); } } // el aire llega hasta 1.06 radios
    vP = position.xy * lado; vec4 q = projectionMatrix * vec4(uVista * e, 1.); vC = (q.xy / q.w * .5 + .5) * uRes; vE = e; vSol = aSol; vD = vec4(D / r, aDatos.yzw); vT = vec3(tE, tH, lado); vPiel = aPiel;
    gl_Position = projectionMatrix * vec4(uVista * (e + x * vP.x + y * vP.y), 1.); gl_Position.z = 0.;
  }`;
export const FRAG_CUERPO = /* glsl */`
  precision highp float; precision highp sampler3D;
  uniform float uF, uPx, uT, uDia, uSuelo, uLargo; uniform vec2 uCruz; uniform sampler3D uRuido, uCrater;
  in vec2 vP; flat in vec3 vE, vSol; flat in vec4 vD, vPiel; flat in vec3 vT; flat in vec2 vC; out vec4 color;
  ${BASE}
  vec4 N(vec3 p) { return textureLod(uRuido, p, 0.); } vec4 Cr(vec3 p) { return textureLod(uCrater, p, 0.); }
  float ve(float f, float g) { return 1. - smoothstep(.03, .10, g * f); } // un detalle se apaga antes de medir menos que un pixel
  vec4 capas(vec3 p, float g, float f, float a, float cae) { vec4 s = vec4(0.); for (int i = 0; i < 6; i++) { float v = ve(f, g); if (v <= 0.) break; vec4 n = N(p * f + float(i) * .173); s += v * a * vec4(n.x, n.yzw * f); f *= 5.3; a *= cae; } return s; }
  vec3 inclina(vec3 n, vec3 G, float k) { return normalize(n - k * (G - n * dot(G, n))); }
  mat3 eje(float s) { float a = .12 + .5 * fract(s * 7.13), b = s * 40.; vec3 z = vec3(sin(a) * cos(b), sin(a) * sin(b), cos(a)), x = normalize(cross(vec3(0., 1., 0.), z)); return mat3(x, cross(z, x), z); }

  vec3 agua(vec3 n, vec3 s, vec3 ojo, float g, float sem, float gira, mat3 M) {
    vec4 h = capas(n + sem, g, .34, 1., .2); vec4 w = N(n * .5 + sem + .4); float alto = h.x + .35 * w.x - .06, costa = smoothstep(-.012, .012, alto), lat = abs(n.z);
    vec3 mar = mix(vec3(.006, .030, .080), vec3(.018, .105, .135), smoothstep(-.28, 0., alto)), tierra = mix(vec3(.085, .10, .038), vec3(.30, .21, .11), smoothstep(-.1, .5, h.x * .6 + .5 * w.y * .1 + .55 - lat * 1.1)); tierra = mix(tierra, vec3(.22, .19, .16), smoothstep(.25, .6, alto));
    float hielo = smoothstep(.80, .87, lat + h.x * .10); vec3 c = mix(mix(mar, tierra, costa), vec3(.72, .78, .82), hielo);
    vec3 nb = inclina(n, h.yzw, .05 * costa); float l = max(0., dot(nb, s));
    vec4 a = N(n * .42 + sem * 1.7); vec3 m = n + .0055 * cross(n, a.yzw); vec4 b = capas(m * vec3(1., 1., 1.8) + sem * 2.3, g, .62, 1., .36); float nube = smoothstep(.02, .72, b.x + .55 * a.x + .10) * .92;
    float sombra = 1. - .5 * nube; vec3 r = reflect(-s, n); float brillo = pow(max(0., dot(r, ojo)), 60.) * (1. - costa) * (1. - nube) * .16;
    float ln = max(0., dot(inclina(n, b.yzw, .035), s)); return mix(c * l * sombra * 2.2 + vec3(1., .9, .75) * brillo, vec3(.80, .84, .88) * ln * 1.15, nube);
  }
  vec3 roca(vec3 n, vec3 nb, vec3 s, float g, float sem, float tono) { // n: dónde se lee la piedra; nb: hacia dónde mira
    vec4 h = capas(n + sem, g, .5, 1., .2); vec3 G = h.yzw * .55; float mar = N(n * .3 + sem * 3.).x, liso = .25 + .75 * smoothstep(-.35, .05, mar + .3 * h.x), f = .36, a = 1., k = 0.; // en los llanos hay menos cráteres 
    for (int i = 0; i < 6; i++) { float v = ve(f * 2., g); if (v <= 0.) break; vec4 c = Cr(n * f + sem * 1.3 + float(i) * .31); G += v * a * liso * c.yzw * f * 1.5; k += v * a * liso * c.x; f *= 2.35; a *= .5; }
    vec3 A = tono < .25 ? vec3(.36, .17, .085) : tono < .5 ? vec3(.24, .225, .21) : tono < .75 ? vec3(.33, .27, .18) : vec3(.17, .16, .165), B = tono < .25 ? vec3(.17, .085, .055) : tono < .5 ? vec3(.12, .115, .115) : tono < .75 ? vec3(.17, .13, .09) : vec3(.27, .21, .16);
    vec3 c = mix(B, A, smoothstep(-.5, .45, .45 * h.x + mar)) * (1. + .28 * clamp(k * 1.6, -1., 1.)); return c * pow(max(0., dot(inclina(nb, G, .075), s)), .85) * 2.05;
  }
  // Un asteroide es la misma piedra sin redondear: se busca su superficie dentro de la esfera, que se vuelve lisa al llegar al suelo.
  const vec3 LARGO = vec3(1., 1.36, 1.52);
  vec4 bulto(vec3 p, float sem, float k) { vec4 a = N(p * .30 + sem), b = N(p * .82 + sem * 1.9); vec3 S = mix(vec3(1.), LARGO, k); float l = max(length(p * S), 1e-4); vec4 r = vec4(l - 1., p * S * S / l); float ca = .17 * k, cb = .062 * k; r += vec4(ca * (a.x + .9), ca * a.yzw * .30) + vec4(cb * (b.x + .8), cb * b.yzw * .82); return r; }
  float piedra(vec3 p, vec3 d, float px, float sem, float k, out vec3 q, out vec3 nb) { // devuelve cuánto tapa
    float t = 0., roce = 1.; vec4 h = vec4(1.); q = p; nb = p; float hasta = -2. * dot(p, d) + .001;
    for (int i = 0; i < 30; i++) { q = p + d * t; h = bulto(q, sem, k); roce = min(roce, h.x); if (h.x < .0012) break; t += max(.004, h.x * .72); if (t > hasta) break; }
    nb = normalize(h.yzw); return h.x < .004 ? 1. : clamp(.5 - roce / px, 0., 1.);
  }
  float tapada(vec3 p, vec3 s, float sem, float k) { float m = 1., t = .05; for (int i = 0; i < 7; i++) { float h = bulto(p + s * t, sem, k).x; m = min(m, 9. * h / t); t += .09; } return clamp(m, 0., 1.); } // la sombra que se echa a sí mismo
  vec3 gas(vec3 n, vec3 s, float g, float sem, float tono) {
    vec4 a = N(vec3(n.xy * .30, n.z * .55) + sem), b = N(vec3(n.xy * .9, n.z * 1.9) + sem * 2.); vec3 m = n + .0042 * cross(n, a.yzw) + .0030 * cross(n, b.yzw); // el viento corre a lo largo de las curvas de nivel
    float v2 = ve(5., g); if (v2 > 0.) m += v2 * .0011 * cross(n, N(vec3(m.xy * 2.6, m.z * 5.) + sem).yzw); float z = m.z + .006 * a.x;
    float t = N(vec3(sem, .3, z * .55)).x * .9 + N(vec3(.7, sem, z * 1.7)).x * .55 + N(vec3(sem, sem, z * 4.3)).x * .22 * ve(4.3, g) + .20 * ve(6., g) * N(vec3(m.xy * 1.3, m.z * 11.) + sem).x + .07 * ve(26., g) * N(vec3(m.xy * 6., m.z * 44.) + sem).x; t = smoothstep(-.85, .95, t);
    vec3 A, B, C; if (tono < .4) { A = vec3(.30, .145, .065); B = vec3(.66, .47, .29); C = vec3(.86, .80, .70); } else if (tono < .7) { A = vec3(.34, .24, .12); B = vec3(.66, .54, .34); C = vec3(.80, .74, .58); } else { A = vec3(.035, .10, .26); B = vec3(.10, .27, .47); C = vec3(.46, .66, .76); }
    vec3 c = t < .5 ? mix(A, B, t * 2.) : mix(B, C, t * 2. - 1.); c = mix(c, c * vec3(.62, .68, .78), smoothstep(.55, .95, abs(n.z))); float l = max(0., dot(n, s)); return c * pow(l, .8) * 1.45;
  }
  vec3 hielo(vec3 n, vec3 s, float g, float sem, float tono) {
    vec4 h = capas(n + sem, g, .45, 1., .2); float r = 0., f = .9, a = .5; vec3 G = h.yzw * .10;
    for (int i = 0; i < 11; i++) { float j = float(i) + sem * 9.; vec3 p = normalize(fract(sin(vec3(j * 12.99, j * 78.23, j * 37.72)) * 4375.85) - .5); float o = .55 * (fract(j * 7.31) - .5), e = dot(n, p) - o + .010 * h.x, an = .004 + .007 * fract(j * 3.7), l = exp(-pow(e / (an + g), 2.)) * an / (an + g), doble = exp(-pow((abs(e) - an * 2.2) / (an * .8 + g), 2.)) * an / (an + g); // fracturas: arcos largos, a veces dobles
      float hay = smoothstep(-.25, .25, N(n * .4 + j).x + .15); r += (l * .55 + doble * .8) * hay; G += p * sign(e) * doble * hay * 5.; }
    for (int i = 0; i < 5; i++) { float v = ve(f * 1.6, g); if (v <= 0.) break; vec4 c = N(n * f + sem * 2.7 + float(i) * .29); float e = exp(-abs(c.x) * 20.); r += v * a * e * .6; G += v * a * f * c.yzw * sign(c.x) * e * .35; f *= 2.9; a *= .62; }
    vec3 c = mix(vec3(.62, .68, .70), vec3(.44, .53, .58), smoothstep(-.4, .5, h.x)); c = mix(c, tono < .5 ? vec3(.33, .19, .12) : vec3(.16, .32, .40), min(.88, r * .9)); return c * pow(max(0., dot(inclina(n, G, .035), s)), .8) * 1.25;
  }

  void main() {
    float t = length(vP); vec3 x, y; base(vE, x, y); vec3 lado = t > 0. ? (x * vP.x + y * vP.y) / t : x;
    if (vD.w < .5) { // ── astro: luz pura, se suma ──
      float I = vD.y, R = vT.x * uF / uPx, tt = t, s = tt / sqrt(1. + tt * tt), m = s * vD.x; vec3 tinte = vPiel.rgb, c = vec3(0.); float filo = clamp((vT.x - t) / max(fwidth(t), 1e-7) + .5, 0., 1.);
      float cerca = smoothstep(7., 60., R), frio = vPiel.w; // frio: una enana marrón es una brasa, no un foco
      if (R > 2. && filo > 0.) { float mu = sqrt(max(0., 1. - m * m)), cc = 1. / sqrt(1. + tt * tt), mm = min(m, 1.); vec3 n = mm * (cc * lado - s * vE) + mu * (-cc * vE - s * lado); float g = 1.4 / R;
        vec4 a = N(n * .9 + vec3(0., 0., uT * .006)), b = N(n * 4.6 - vec3(uT * .010) + a.yzw * .012); float grano = .5 + .5 * b.x, mancha = smoothstep(.62, .95, N(n * .55 + 3.7).x + .25 * a.x);
        c += filo * mix(mix(vec3(1.), tinte, .35 + .6 * cerca) * mix(9., (.30 + 1.0 * pow(mu, .6)) * mix(1., .30 + 1.4 * grano, ve(6., g)) * (1. - .75 * mancha) * 1.05, cerca), tinte * (.16 + .62 * pow(mu, .7)) * mix(1., .55 + .9 * smoothstep(.2, .8, .5 + .5 * N(vec3(n.xy * .4, n.z * 2.2)).x), .8), frio); }
      // el brillo de un punto: núcleo, falda y, de noche, la cruz del espejo; de día, el halo del vidrio
      vec2 S = (gl_FragCoord.xy - vC) / uPx; float q = R > 3. ? max(0., (t - vT.x) * uF / uPx) : length(S), nucleo = exp(-q * q / (.55 + 1.5 * I)) * (2.2 + 26. * I) * (1. - filo * step(2., R)) * (1. - cerca) * (1. - .93 * frio); float orilla = t / vT.z, falda = I * (1.1 / (1. + q * q * .055) + .045 / (1. + q * q * .0016)) * (1. - .85 * filo) * pow(max(0., 1. - orilla * orilla), 2.);
      vec2 P = vec2(dot(S, uCruz), dot(S, vec2(-uCruz.y, uCruz.x))), A = abs(P); float largo = 9. + 150. * uLargo * I * (1. + 2.2 * smoothstep(.95, 1.35, I)), gr = .55 + .9 * I;
      float s1 = exp(-A.y * A.y / (gr * (1. + A.x * .006))) * pow(max(0., 1. - A.x / largo), 2.6), s2 = exp(-A.x * A.x / (gr * (1. + A.y * .006))) * pow(max(0., 1. - A.y / largo), 2.6);
      vec3 iris = .82 + .30 * cos(vec3(6.4, 5.4, 4.5) * max(A.x, A.y) * .055 + vec3(0., .4, .9)); // cada color dobla distinto en la orilla del soporte
      vec3 cruz = (s1 + s2) * iris * smoothstep(.02, .2, I) * (.25 + 2.6 * I) * (1. - filo);
      float Rh = 27., hh = q / Rh, halo = (hh < 1. ? .30 * exp(-hh * 1.9) + .035 : .105 * exp(-(hh - 1.) * 2.1)) * (1. - .8 * exp(-pow((hh - 1.) / .045, 2.))) * smoothstep(.25, .6, I) * 1.5 * (1. - cerca) * (1. - smoothstep(.75, 1., t / vT.z));
      c += mix(vec3(1.), tinte, .45) * nucleo + tinte * falda + tinte * cruz * (1. - uDia) + halo * uDia * vec3(1.);
      color = vec4(c * vD.z, 0.); return;
    }
    // ── mundo: tapa lo de atrás ──
    float aa = vT.y > .02 ? max(fwidth(t), 1e-7) : 1. / uF, a = clamp((vT.y - t) / aa + .5, 0., 1.);
    float tt = t * vT.x / vT.y, c = 1. / sqrt(1. + tt * tt), s = tt * c, m0 = s * vD.x, m = min(1., m0), mu = sqrt(1. - m * m);
    vec3 n = m * (c * lado - s * vE) + mu * (-c * vE - s * lado), dir = c * vE + s * lado; float g = length(fwidth(n)); if (g > .5) g = .5; g = max(g, 1.2 / max(vT.y * uF, 1.));
    float sem = vPiel.x, gira = uT * .012 * (.6 + fract(sem * 13.)); mat3 M = eje(sem); float cg = cos(gira), sg = sin(gira); mat3 Rz = mat3(cg, sg, 0., -sg, cg, 0., 0., 0., 1.);
    vec3 nl = Rz * (n * M), sl = Rz * (vSol * M), ol = Rz * (-dir * M), col = vec3(0.); vec4 sal = vec4(0.);
    if (vD.w > 4.5) { // asteroide
      if (a <= 0.) discard; float k = smoothstep(.05, 1.1, vD.x - 1.) * smoothstep(2., 5., vT.x * uF / uPx), luz = 1.; vec3 q = nl, nb = nl;
      if (k > .01) { a = piedra(nl, -ol, max(vD.x - 1., .02) / uF, sem, k, q, nb) * a; if (a <= 0.) discard; luz = tapada(q + nb * .012, sl, sem, k); g = max(1.2 * vD.x / uF, .0004); }
      col = roca(q, nb, sl, g, sem, vPiel.w) * luz * .92 + vec3(.0035, .004, .0055); color = vec4(col * a, a) * vD.z; return;
    }
    if (a > 0.) {
      col = vD.w < 1.5 ? agua(nl, sl, ol, g, sem, gira, M) : vD.w < 2.5 ? roca(nl, nl, sl, g, sem, vPiel.w) : vD.w < 3.5 ? gas(nl, sl, g, sem, vPiel.w) : hielo(nl, sl, g, sem, vPiel.w);
      col += vec3(.0035, .004, .0055); // la noche del mundo no es un hueco
      if (vPiel.z > 0.) { float l = dot(n, vSol), dia = smoothstep(-.18, .35, l), rim = pow(1. - mu, 3.2); vec3 cielo = mix(vec3(.95, .42, .16), vec3(.20, .46, 1.), smoothstep(-.08, .30, l)); col = mix(col, cielo * .9 * dia, vPiel.z * rim * mix(.85, .5, uSuelo)); col += cielo * dia * .035 * vPiel.z; }
      if (vPiel.y > .5) { float den = dot(vSol, M[2]), u = -dot(n, M[2]) / (abs(den) < .02 ? .02 : den); vec3 p = n + vSol * u; float ro = length(p); if (u > 0. && ro > 1.32 && ro < 2.3) col *= 1. - .6 * smoothstep(-.5, .4, N(vec3(ro * 1.9, sem, .2)).x); }
      sal = vec4(col * a, a);
    }
    if (vPiel.z > 0. && m0 > .995 && a < 1.) { // el aire asoma en la orilla
      float h = max(0., m0 - 1.), dens = (exp(-h / .0058) + .09 * exp(-h / .015)) * smoothstep(.056, .025, h); vec3 nb = c * lado - s * vE; float l = dot(normalize(nb), vSol); vec3 cielo = mix(vec3(1., .40, .13), vec3(.24, .52, 1.), smoothstep(-.10, .22, l)); float ocaso = exp(-pow((l - .02) / .16, 2.));
      sal.rgb += (1. - a) * cielo * dens * (smoothstep(-.16, .30, l) + ocaso * .9) * .75 * vPiel.z;
    }
    if (vPiel.y > .5) { // anillos: tantos como subcarpetas
      vec3 A = M[2], C = vE * vD.x; float dn = dot(dir, A), tp = dot(C, A) / (abs(dn) < 1e-4 ? 1e-4 : dn); vec3 p = dir * tp - C; float ro = length(p), w = fwidth(ro);
      float hay = smoothstep(1.32, 1.32 + w, ro) * (1. - smoothstep(2.3 - w, 2.3, ro)) * step(0., tp), delante = step(tp, dot(C, dir) - mu);
      if (hay > 0.) { float f = N(vec3(ro * 1.9, sem, .2)).x + .6 * N(vec3(ro * 5.2, .1, sem)).x * (1. - smoothstep(.01, .05, w)) + .4 * N(vec3(ro * 14., sem, sem)).x * (1. - smoothstep(.003, .015, w)), o = clamp(.52 + .55 * f, .02, .92) * hay * (1. - .92 * smoothstep(.03, .0, abs(ro - 1.98)));
        float k = dot(p, vSol), sombra = k < 0. ? smoothstep(.97, 1.03, length(p - vSol * k)) : 1.; vec3 cr = mix(vec3(.42, .34, .25), vec3(.80, .74, .64), smoothstep(-.6, .7, f)) * (.10 + 1.0 * sombra * (.35 + .65 * abs(dot(vSol, A))));
        if (delante > .5 || a <= 0.) sal = sal * (1. - o) + vec4(cr * o, o); else sal = sal + (1. - sal.a) * vec4(cr * o, o); }
    }
    sal *= vD.z; if (sal.a + sal.r + sal.g + sal.b <= .0004) discard; color = sal;
  }`;
