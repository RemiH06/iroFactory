"""python assets/data/gallery/abanico.py [tema ...]

Las miniaturas del abanico, en assets/img/abanico/. Volver a correrlo si cambia un proun o entra un tema.
  <tema>.webp                      el proun impreso en tinta: lo oscuro es tinta, lo claro es papel y el
                                   medio tono es transparente, para que se vea el color del gajo
  <tema>-light.webp, -dark.webp    el proun a color, el que sale al señalar o elegir el gajo
Pide Pillow y numpy.
"""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parents[3]
SALE = RAIZ / 'assets/img/abanico'
TINTA, PAPEL = (27, 26, 36), (246, 243, 236)
W, H = 620, 350


def temas():
    s = (RAIZ / 'assets/data/gallery/themes.js').read_text(encoding='utf8')
    for bloque in re.split(r"\n  \{\n", s)[1:]:
        proun = re.search(r"proun: \{(.*)\}", bloque)[1]
        yield (re.search(r"id: '(\w+)'", bloque)[1], *(re.search(m + r": '([^']+)'", proun)[1] for m in ('light', 'dark')), re.findall(r'#\w{6}', proun))


def abre(ruta, tinte):
    im = Image.open(RAIZ / ruta).convert('RGBA')
    im = ImageOps.fit(Image.alpha_composite(Image.new('RGBA', im.size, PAPEL), im).convert('RGB'), (W, H), Image.LANCZOS)
    return ImageOps.colorize(im.convert('L'), *tinte) if tinte else im


def impreso(im):
    l = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=2).resize((W * 2 // 3, H * 2 // 3), Image.LANCZOS), float) / 255
    # la mitad de los pixeles queda abajo de `m`: así una foto oscura no se come el color del gajo
    m = np.clip(np.median(l), .3, .7)
    oscuro, claro = np.clip((m - l) / m, 0, 1), np.clip((l - m) / (1 - m), 0, 1)
    rgb = np.where((l < m)[..., None], TINTA, PAPEL)
    return Image.fromarray(np.dstack([rgb, 255 * (.78 * oscuro ** 1.25 + .5 * claro ** 1.5)]).astype('uint8'), 'RGBA')


if __name__ == '__main__':
    SALE.mkdir(parents=True, exist_ok=True)
    pide, total = sys.argv[1:], 0
    for id_, claro, oscuro, tinte in temas():
        if pide and id_ not in pide:
            continue
        a, b = abre(claro, tinte), abre(oscuro, tinte)
        impreso(a).save(SALE / f'{id_}.webp', quality=30, alpha_quality=40, method=4)
        a.save(SALE / f'{id_}-light.webp', quality=72, method=4)
        b.save(SALE / f'{id_}-dark.webp', quality=72, method=4)
        total += sum((SALE / f'{id_}{s}.webp').stat().st_size for s in ('', '-light', '-dark'))
        print(id_, *(round((SALE / f'{id_}{s}.webp').stat().st_size / 1024) for s in ('', '-light', '-dark')), 'KB')
    print('total', round(total / 1024), 'KB')
