"""Hornea una galaxia por área: su textura, sus estrellas sueltas y el lugar de cada sistema.
Uso: python assets/data/sideral/hornear.py [area ...] [--lado 1024]   (después de `bajar.mjs`; tarda unos 25 s)
Un sistema es un repo o un cinturón; los repos que están dentro de otro no tienen lugar propio.
La forma sale de los datos: 3 sistemas o menos es irregular; pocos repos con cambios en 90 días, disco viejo con
anillo de polvo; un repo que pesa más de 3/4 del área pone una barra; lo demás son espirales. Más commits, más
estrellas azules. La distancia al centro es hace cuánto no se toca un repo."""
import json, sys, zlib
from concurrent.futures import ProcessPoolExecutor
from datetime import date
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

AQUI = Path(__file__).parent; SAL = AQUI.parents[1] / 'img/sideral/galaxias'; MARGEN = 1.18; T = 1024; EMAX = 6.0
az = lambda s: zlib.crc32(s.encode())
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def tela(rng, beta):  # ruido fractal que se repite sin costura, con media 0 y desviación 1
    f = np.hypot(np.fft.fftfreq(T)[:, None], np.fft.rfftfreq(T)[None]); f[0, 0] = 1
    n = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((T, T))) * f ** (-beta / 2), s=(T, T)); n -= n.mean(); return (n / n.std()).astype(np.float32)
mira = lambda t, u, v: map_coordinates(t, [np.mod(v, 1) * T, np.mod(u, 1) * T], order=1, mode='grid-wrap')

def tipo(rs):
    vivos = sum(r['commits90'] > 0 for r in rs) / len(rs); peso = max(r['kb'] for r in rs) / max(1, sum(r['kb'] for r in rs))
    return 'irregular' if len(rs) <= 3 else 'vieja' if vivos < .5 else 'barrada' if peso > .75 else 'espiral'

def sistemas(u, area):
    rs = [r for r in u['repos'] if r['area'] == area and not r.get('dentro')]
    for c in u['cinturones']:
        d = [r for r in u['repos'] if r.get('dentro') == c['id']]
        if c['area'] == area: rs.append(dict(nombre=c['id'], commits90=sum(r['commits90'] for r in d), kb=sum(r['kb'] for r in d), ultimo=max(r['ultimo'] for r in d)))
    return rs

def hornea(a, rs, lado, commits):
    rng = np.random.default_rng(az(a.get('semilla', a['id']))); cual = tipo(rs); act = np.log1p(commits) / np.log1p(460)
    x, y = np.meshgrid(np.linspace(-MARGEN, MARGEN, lado, dtype=np.float32), np.linspace(-MARGEN, MARGEN, lado, dtype=np.float32))
    suelto, fino, grano = tela(rng, 3.2), tela(rng, 2.5), tela(rng, 1.7); g = float(rng.uniform(0, 6.283))
    al = .3 if cual == 'vieja' else 1  # una galaxia vieja casi no tiene desorden
    X = x + al * .042 * mira(suelto, x * .33, y * .33) + al * .011 * mira(fino, x * .8 + .3, y * .8); Y = y + al * .042 * mira(suelto, x * .33 + .5, y * .33 + .5) + al * .011 * mira(fino, x * .8, y * .8 + .6)
    r0 = np.hypot(x, y); r = np.hypot(X, Y) + 1e-4; th = np.arctan2(Y, X); lr = np.log(r)
    paso = {'barrada': .33, 'espiral': .30, 'vieja': .13, 'irregular': .6}[cual] * float(rng.uniform(.9, 1.15)); k = 1 / np.tan(paso)
    m = 2 if cual != 'espiral' else int(rng.choice([2, 2, 3])); barra = .34 if cual == 'barrada' else 0; r1 = barra or .1
    fase = lambda rr, t: t - g - np.log(rr / r1) * k  # constante a lo largo de un brazo
    ps = th - g - (lr - np.log(r1)) * k; d = (np.mod(ps * m + np.pi, 2 * np.pi) - np.pi) / m; b = np.mod(np.round((ps * m - d * m) / (2 * np.pi)), m).astype(int)  # d: a qué ángulo del brazo; b: cuál brazo
    # ruido acomodado al giro: estirado a lo largo del brazo y otro más abierto para las plumas que salen de él
    ang = th / (2 * np.pi); corre = lambda t, p, n, e, o=0: mira(t, n * (ang - (lr / np.tan(p)) / (2 * np.pi)) + o, lr * e + o)
    veta = corre(fino, paso, 1, .22); hilo = corre(tela(rng, 2.1), paso + .05, 3, .7, .13); rama = corre(tela(rng, 2.2), paso + .62, 4, 1.1, .61); pluma = corre(fino, paso + .38, 2, .5, .37); isla = mira(grano, x * .9, y * .9); nube = mira(fino, x * .55, y * .55)
    filo = lambda n, w: np.exp(-(n / w) ** 2)
    largo = np.array(rng.uniform(.72, 1.08, 3), np.float32)[b % 3]
    if cual == 'irregular':
        c = [(rng.uniform(-.35, .35), rng.uniform(-.35, .35), rng.uniform(.13, .3)) for _ in range(5)]
        cuerpo = sum(np.exp(-(((X - p) ** 2 + (Y - q) ** 2) / s ** 2) ** .8) for p, q, s in c); brazo = np.clip(cuerpo * (.6 + .6 * nube), 0, 1.6); viejo = .55 * np.exp(-(r / .42) ** 1.6) * (1 + .3 * nube)
        polvo = filo(nube + .1, .17) * suave(.7, .1, r) * 1.1 + filo(isla * .5 + veta * .6, .12) * .5 * cuerpo; bulto = (.0, .1, .9)
    else:
        ancho = {'barrada': .30, 'espiral': .33, 'vieja': .55}[cual] * (1 + .5 * r) * (2 / m); lad = np.where(d > 0, ancho, ancho * .55)
        brazo = np.exp(-np.abs(d / lad) ** 1.6) * suave(r1 * .75, r1 * 1.25, r) * suave(1.1, .55, r / largo) * (1 + .38 * mira(suelto, lr * .23 + b * .31, b * .17 + .1 * ang))
        if cual == 'espiral': brazo += .32 * np.clip(corre(suelto, paso + .1, 2, .4, .7), 0, 2) * suave(.12, .4, r) * suave(1., .5, r)
        brazo = np.clip(brazo, 0, 1.7); viejo = 1.25 * np.exp(-r / .19) * (1 + .3 * brazo) + .17 * np.exp(-r / .36) * (1 + 1.3 * brazo + .25 * nube)
        # el polvo es un haz de hilos rotos pegado al lado interior del brazo, no una cuerda; las ramas salen de él hacia el siguiente
        w0 = .15 + .05 * r; haz = np.exp(-((d + ancho * .30) / w0) ** 2) * suave(r1 * .7, r1 * 1.1, r) * suave(1.0, .45, r / largo); lejos = suave(.05, .22, r) * suave(.92, .4, r)
        polvo = haz * (1.5 * filo(hilo, .34) + 1.1 * filo(veta + .35, .22) + .8 * filo(rama, .2) + .42 * np.clip(nube + .4, 0, 2)) + lejos * ((.18 + .5 * brazo) * (1.0 * filo(rama + .25, .13) + .8 * filo(hilo - .5, .12)) + .5 * filo(pluma, .1) * np.clip(.5 + .6 * nube, 0, 1.3))
        bulto = {'barrada': (.85, .085, .75), 'espiral': (1.25, .1, .8), 'vieja': (1.7, .2, .72)}[cual]
        if cual == 'vieja':
            brazo *= .4; rs_ = r + .004 * hilo + .004 * rama; anillo = np.exp(-((rs_ - .70) / .05) ** 2) + .5 * np.exp(-((rs_ - .585) / .018) ** 2) + .35 * np.exp(-((rs_ - .81) / .022) ** 2); polvo = 2.5 * anillo * (.5 + .7 * filo(rama, .6) + .3 * np.clip(hilo, -1, 1.4)) + .55 * polvo; viejo = .80 * np.exp(-r / .25) + .15 * np.exp(-(np.abs(r - .70) / .20) ** 2.2) * (1 + .3 * veta + .2 * nube)
        if barra:
            u = X * np.cos(g) + Y * np.sin(g); v = -X * np.sin(g) + Y * np.cos(g); viejo += 1.0 * np.exp(-((np.abs(u) / (barra * .92)) ** 2.6 + (np.abs(v) / (.115 + .03 * np.abs(u))) ** 2)); s = np.sign(u)
            polvo += (1.3 * np.exp(-((v * s + .03 + .10 * np.abs(u) - .010 * hilo) / .012) ** 2) + .8 * filo(rama, .22) * np.exp(-((v * s + .04 + .10 * np.abs(u)) / .045) ** 2)) * suave(barra * 1.02, barra * .6, np.abs(u)) * suave(.02, .07, np.abs(u)) * (.6 + .4 * np.clip(pluma + .5, 0, 1.6))
    fuera = suave(1.16, .62, r0 * (1 + .05 * mira(suelto, x * .2 + .2, y * .2))); polvo = np.clip(polvo, 0, 3.4) * fuera
    joven = (brazo * np.exp(-r / .7) * np.clip(.62 + .30 * nube + .22 * veta, .05, 2.4) + .10 * np.exp(-r / .5) * np.clip(1 + .5 * veta, 0, 2.5)) * (.4 + .95 * act)
    E = viejo[..., None] * np.array([1., .80, .60], np.float32) * (1 + np.clip(r - .3, 0, 1)[..., None] * np.array([-.35, .02, .55], np.float32)) + .78 * joven[..., None] * np.array([.36, .58, 1.], np.float32)
    # cúmulos de estrellas nuevas y nubes de hidrógeno: puntos sueltos con brillo muy desigual, no manchas parejas
    p = np.clip(brazo * np.exp(-r / .8) * np.clip(.15 + .55 * isla + .5 * nube + .25 * veta, 0, 3) ** 2 * suave(1.1, .8, r0), 0, None).ravel().astype(np.float64); cdf = np.cumsum(p); cdf /= cdf[-1]
    def siembra(n, alfa, tope): m_ = np.zeros(lado * lado, np.float32); i = np.searchsorted(cdf, rng.random(n)); np.add.at(m_, i, np.minimum(rng.pareto(alfa, n) * .5, tope).astype(np.float32)); return m_.reshape(lado, lado)
    e = (lado / 1024) ** 2; n = int((2600 + 15000 * act) * (.4 if cual == 'irregular' else .3 if cual == 'vieja' else 1) * e); chico = siembra(n, 1.35, 9); medio = siembra(n // 9, 1.3, 22); hii = siembra(n // 16, 1.3, 16); s = lado / 1024
    E += (gaussian_filter(chico, .62 * s) * 1.5 + gaussian_filter(medio, 1.5 * s) * 3.2)[..., None] * np.array([.52, .72, 1.], np.float32)
    E += (gaussian_filter(hii, 1.7 * s) * 4.6 + gaussian_filter(hii, 5 * s) * 9)[..., None] * np.array([1., .23, .30], np.float32) * (.5 if cual == 'vieja' else 1)
    E += (np.clip(grano[(np.arange(lado) % T)[:, None], (np.arange(lado) % T)[None]], 0, 4) * .035 * (viejo + joven))[..., None] * np.array([1., .9, .8], np.float32)
    E *= np.exp(-polvo[..., None] * np.array([.62, .92, 1.25], np.float32)) * fuera[..., None]
    img = np.clip(E / EMAX, 0, 1) ** (1 / 2.6) + (rng.random(E.shape) - .5) / 255
    rgba = np.dstack([img, np.clip(polvo / 3.4, 0, 1)]); Image.fromarray((np.clip(rgba, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(SAL / f"{a['id']}.webp", quality=88, alpha_quality=80, method=5, exact=True)
    # estrellas sueltas: el mismo dibujo, en puntos con altura, para que haya profundidad al entrar
    N = 14000; lum = E.sum(2); pp = np.clip(lum, 0, 2.2).ravel().astype(np.float64) ** .8; c = np.cumsum(pp); c /= c[-1]; i = np.searchsorted(c, rng.random(N)); fy, fx = np.divmod(i, lado); q = 2 * MARGEN / (lado - 1)
    px = fx * q - MARGEN + rng.normal(0, q, N); py = fy * q - MARGEN + rng.normal(0, q, N); pr = np.hypot(px, py); pz = rng.normal(0, .014 + bulto[1] * .55 * np.exp(-(pr / (bulto[1] * 1.6)) ** 2), N)
    col = E.reshape(-1, 3)[i]; col = col / col.max(1, keepdims=True); col = np.clip(col * (1 + rng.normal(0, .12, col.shape)), .05, 1); br = np.clip(rng.pareto(1.9, N) * .22 + .06, 0, 1)
    dato = np.zeros(N, dtype=[('p', '<i2', 4), ('c', 'u1', 4)]); dato['p'][:, 0] = px / 1.3 * 32767; dato['p'][:, 1] = py / 1.3 * 32767; dato['p'][:, 2] = np.clip(pz / 1.3, -1, 1) * 32767; dato['c'][:, :3] = col * 255; dato['c'][:, 3] = br * 255
    (SAL / f"{a['id']}.bin").write_bytes(dato.tobytes())
    # lugares: del centro hacia afuera según hace cuánto no se tocan, sobre un brazo y lejos de los demás
    lug = {}; ya = []
    for j, rr in enumerate(sorted(rs, key=lambda r: (r['ultimo'], r['nombre']), reverse=True)):
        rad = (.24 if len(rs) > 3 else .2) + .70 * np.sqrt((j + .5) / len(rs)) * (1 if len(rs) > 3 else .6); mejor = None
        for _ in range(260):
            rq = np.clip(rad + rng.normal(0, .035), .16, .95); t = rng.uniform(0, 6.283) if cual in ('irregular', 'vieja') else g + np.log(rq / r1) * k + 2 * np.pi * rng.integers(m) / m + rng.normal(.06, .10)
            P = np.array([np.cos(t) * rq, np.sin(t) * rq]); sep = min([np.hypot(*(P - o)) for o in ya] or [1]); val = min(sep, 1.5 / np.sqrt(len(rs))) + .02 * rng.random()
            if mejor is None or val > mejor[0]: mejor = (val, P)
        ya.append(mejor[1]); lug[rr['nombre']] = [round(float(v), 4) for v in mejor[1]]
    return a['id'], dict(tipo=cual, brazos=m, bulto=[round(float(v), 3) for v in bulto], actividad=round(float(act), 3), lugares=lug)

if __name__ == '__main__':
    arg = sys.argv[1:]; lado = int(arg[arg.index('--lado') + 1]) if '--lado' in arg else 1024; pide = [v for v in arg if not v.startswith('--') and not v.isdigit()]
    u = json.loads((AQUI / 'universo.json').read_text('utf8')); f = SAL / 'galaxias.json'; todo = json.loads(f.read_text('utf8')) if f.exists() else {}
    with ProcessPoolExecutor(4) as ex:
        for fut in [ex.submit(hornea, a, sistemas(u, a['id']), lado, sum(r['commits90'] for r in u['repos'] if r['area'] == a['id'])) for a in u['areas'] if not pide or a['id'] in pide]:
            i, d = fut.result(); todo[i] = d; print(i, d['tipo'], d['brazos'], d['actividad'], (SAL / f'{i}.webp').stat().st_size // 1024, 'KB')
    todo = {'emax': EMAX, 'margen': MARGEN, **{k: v for k, v in todo.items() if k not in ('emax', 'margen')}}; f.write_text(json.dumps(todo, ensure_ascii=False), 'utf8')
