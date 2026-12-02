#!/usr/bin/env python3
"""Genera productos.json (el índice del buscador) a partir de las páginas del catálogo.
Uso: python3 generar_productos.py <carpeta del repositorio del catálogo>
Correrlo cada vez que se actualice el catálogo, y publicar productos.json junto con buscador.js."""
import html, json, re, sys
from pathlib import Path

# Páginas con productos, en el orden en que salen las secciones en el buscador
PAGINAS = ['pijamas-navidenas', 'juguetes', 'john-deere', 'jellycat', 'decoracion-navidad', 'carters',
           'cat-and-jack-nina', 'cat-and-jack-nino', 'cat-and-jack-cloud-island-bebe', 'childrens-place', 'gap',
           'hope-and-henry', 'janie-and-jack', 'ralph-lauren-bebe', 'ralph-lauren-nina', 'ralph-lauren-nino',
           'ralph-lauren-mujer', 'ralph-lauren-hombre', 'tommy-hilfiger', 'on-cloud', 'pre-venta',
           'maquillaje-skincare', 'owala']

def txt(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s or ''))).strip()

def archivo(raiz, slug):
    for c in (raiz / f'{slug}.html', raiz / slug / 'index.html'):
        if c.exists():
            return c
    return None

def main(raiz):
    raiz = Path(raiz)
    pages, items = [], []
    for slug in PAGINAS:
        f = archivo(raiz, slug)
        if not f:
            print('No encontré la página', slug, file=sys.stderr)
            continue
        h = f.read_text(encoding='utf-8')
        m = re.search(r'<title>(.*?)</title>', h, re.S)
        title = txt(m.group(1)) if m else slug
        title = re.sub(r' · (Catálogo|Boys & Girls LM)$', '', title)
        title = re.sub(r'^(Menú |The )', '', title)
        pi = len(pages)
        pages.append([slug, title])
        for card in re.split(r'<article class="card"', h)[1:]:
            card = card.split('</article>')[0]
            n = re.search(r'class="card-name"[^>]*>(.*?)</h3>', card, re.S)
            if not n:
                continue
            marca = re.search(r'class="card-marca"[^>]*>(.*?)</span>', card, re.S)
            badges = [txt(b) for b in re.findall(r'class="badge[^"]*"[^>]*>(.*?)</span>', card, re.S)]
            badges = [b for b in badges if not re.search(r'nuevo|vendido|oferta|%', b, re.I)]
            precio = re.search(r'data-price="(\d+)"', card)
            items.append([txt(n.group(1)), txt(marca.group(1)) if marca else '', ' '.join(badges),
                          int(precio.group(1)) if precio else 0, pi])
    out = raiz / 'productos.json'
    out.write_text(json.dumps({'pages': pages, 'items': items}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(items)} artículos en {len(pages)} páginas -> {out}')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
