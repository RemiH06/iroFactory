// La piel de las gemas: el rayo entra por la faceta que se ve, rebota en los planos de la talla y sale con la luz de
// donde salió. Lo que recorre por dentro es lo que se tiñe (Beer-Lambert). Escribe en el mismo primer pase que lo demás.
import { CAB } from './cosmos-piel.js';

export const VERT_GEMA = /* glsl */`
in vec2 aUv, aQ, aS; in vec4 aM; uniform mat3 uMN; out vec3 vN, vP, vL, vNL; out vec2 vUv, vQ, vS; flat out int vT; flat out vec3 vM;
void main(){ vec4 w = modelMatrix*vec4(position, 1.); vN = uMN*normal; vNL = normal; vP = w.xyz; vL = position; vUv = aUv; vQ = aQ; vS = aS; vT = int(aM.x + .5); vM = aM.yzw; gl_Position = projectionMatrix*viewMatrix*w; }`;

export const FRAG_GEMA = CAB + /* glsl */`
in vec3 vNL; uniform vec4 uPl[80]; uniform int uNP; uniform vec3 uOjoL; uniform mat3 uGL; uniform float uIor, uHondo;
// El cuarto donde está la gema: claro arriba a la izquierda, papel atrás y quien mira tapando el centro.
float cuarto(vec3 d){ float e = .05 + .34*smoothstep(-.35, .80, dot(d, vec3(-.33, .60, .73)));
  e += .95*smoothstep(.76, .84, dot(d, vec3(-.52, .56, .645))) + .62*smoothstep(.82, .88, dot(d, vec3(.72, .22, .658))) + .40*smoothstep(.86, .91, dot(d, vec3(.10, -.74, .665)));   // tres ventanas de orilla marcada: de ahí sale el centelleo
  e *= 1. - .85*smoothstep(.90, .975, d.z); float at = .04 + 1.05*smoothstep(.02, .30, sin(d.x*6.5 + 1.1)*sin(d.y*5.6 + .5) + .10*d.y); return mix(e, at, smoothstep(.05, -.20, d.z)); }   // atrás, un cuarto a cuadros: lo que se fuga también sale claro u oscuro
void main(){
  vec3 N = normalize(vN), Vv = normalize(uOjo - vP); if(dot(N, Vv) < 0.) N = -N; float NV = clamp(dot(N, Vv), 0., 1.); int k = int(vM.x + .5); vec3 tono = uTono[k], c; float den, luz, det, ve, res = 0., h, hx, cruz = .42, id = vM.z;
  if(vM.y > .5){ // bismuto: metal opaco; el color es el grueso del óxido en cada escalón
    float e = vS.y, f = fbm(vL.xy*3. + 4.), dl = clamp(dot(N, uLuz), 0., 1.); c = mix(vec3(.86,.83,.85), espectro(e*1.25 + .30*f + .22*(1. - NV)), .40 + .26*f); c = mix(c, vec3(.60,.56,.62), .20*(1. - dl)); den = .85; luz = .20 + .80*dl; res = smoothstep(.93, .99, dot(N, normalize(uLuz + Vv)))*.8; h = vUv.y; hx = vUv.x; det = 0.; ve = .16 + .4*res; }
  else {
    vec3 V = normalize(vL - uOjoL), n = normalize(vNL); if(dot(n, V) > 0.) n = -n; float fr = .05 + .95*pow(1. - abs(dot(n, V)), 5.); vec3 P = vL, D = refract(V, n, 1./uIor), S = vec3(0.); float w = 1., L = 0., cam = 0., orilla = 0.; int c0 = 0, c1 = 0;
    for(int b = 0; b < 4; b++){
      float t = 1e3, t2 = 1e3; int j = 0; for(int i = 0; i < uNP; i++){ float dn = dot(uPl[i].xyz, D); if(dn > 1e-3){ float ti = (uPl[i].w - dot(uPl[i].xyz, P))/dn; if(ti < t){ t2 = t; t = ti; j = i; } else t2 = min(t2, ti); } }
      t = max(t, .002); if(b == 0){ c0 = j; orilla = t2 - t; } if(b == 1) c1 = j; P += D*t; cam += t*w; vec3 q = -uPl[j].xyz, O = refract(D, q, uIor);
      if(dot(O, O) > .01){ float g = .04 + .96*pow(1. - abs(dot(O, q)), 5.), l = cuarto(uGL*O)*w*(1. - g); L += l; S += l*espectro(dot(O, vec3(1.3, 2.1, .7))); w *= g; } D = reflect(D, q); if(w < .04) break; }
    L += w*.30; vec3 K = -log(clamp(tono, .05, .97));
    if(k == 13){ float pl = smoothstep(-.5, .6, dot(uPl[c0].xyz, vec3(.6,.3,.7)) + .5*uPl[c1].x); K = -log(mix(vec3(.16,.50,.46), vec3(.46,.20,.66), pl)); }   // la alejandrita cambia de color según por dónde se mire
    L = clamp(L, 0., 1.4); c = exp(-K*(.24 + uHondo*cam*mix(.72, .46, smoothstep(.1, .9, L))))*(.56 + .50*min(L, 1.)); c = mix(c, vec3(1.), .20*smoothstep(.72, 1.25, L)); vec3 fu = S/max(L, .01); c = mix(c, mix(c, fu, .55)*1.1, (k == 2 || k == 1 ? .42 : .10)*smoothstep(.35, .9, L)); luz = clamp(.12 + .86*L, 0., 1.); den = mix(1.34, .62, smoothstep(.10, .95, L));
    res = smoothstep(.98, 1.25, L)*.75 + smoothstep(.90, 1.05, cuarto(uGL*reflect(V, n)))*fr*1.2 + smoothstep(.978, .995, dot(N, normalize(uLuz + Vv)))*.9; det = smoothstep(.055, 0., orilla)*.42;
    float a = float(c0)*2.39996; h = dot(vL.xy, vec2(cos(a), sin(a))); a = float(c1)*2.39996 + 1.; hx = dot(vL.xy, vec2(cos(a), sin(a))); cruz = .30; ve = pow(L, 2.2)*.85 + res*.5; id = vM.z + float(k)*13.; }
  res = clamp(res, 0., 1.); luz = clamp(luz + res*.6, 0., 1.); float d = min(raya(h, uEsp), raya(hx, uEsp*1.15)/1.4 + cruz) + res*2.;
  oPig = vec4(clamp(mix(vec3(.6), c, uPinta), 0., 1.), clamp(den*uPinta*(1. - .85*res)/1.6, 0., 1.)); oTin = vec4(clamp(d*.6, 0., 1.), clamp(det*(1. - res), 0., 1.), luz, (mod(id*97., 251.) + 3.)/255.);
  oSav = vec4(vP.y*.5, clamp(ve, 0., 2.), .25*NV*NV + .12*pow(1. - NV, 2.2), vM.x + .35*res); }`;

// Índice de refracción (subido a propósito respecto al real, para que rebote más luz) y qué tanto tiñe por dentro.
export const PIEDRA = { 1: [1.9, .30], 2: [2.42, .42], 3: [1.85, .75], 4: [1.9, .70], 5: [1.5, 0], 6: [1.8, .62], 7: [2, .85], 8: [1.95, .80], 9: [1.85, .72], 10: [1.85, .85], 11: [1.8, .60], 12: [2, .72], 13: [1.95, .62] };
