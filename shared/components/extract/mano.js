// El correr del pigmento: dos octavas de ruido suave en una textura chica que se repite sin costura. Lo usan todas las pieles, así que
// leerla en vez de calcularla abarata cada pixel y, sobre todo, cada programa que Firefox tiene que compilar.
import * as THREE from 'three';
import { azar } from './malla.js';

const N = 256, CELDAS = 32, r = azar(80), red = n => Float32Array.from({ length: n * n }, r), s = f => f * f * (3 - 2 * f);
const suave = (a, n, x, y) => { const i = Math.floor(x), j = Math.floor(y), f = s(x - i), g = s(y - j), p = (u, v) => a[(v % n) * n + u % n]; return (p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - g) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * g; };
const A = red(CELDAS), B = red(CELDAS * 2), px = new Uint8Array(N * N);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + .5) / N * CELDAS, v = (y + .5) / N * CELDAS; px[y * N + x] = Math.round(255 * (suave(A, CELDAS, u, v) * .65 + suave(B, CELDAS * 2, u * 2, v * 2) * .35)); }
const t = new THREE.DataTexture(px, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
export const uMano = { value: t };
