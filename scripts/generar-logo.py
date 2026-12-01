"""Genera el logo de EcoScan: hoja dentro de un marco de visor de cámara.
Uso: python logo.py <carpeta_assets_images> <carpeta_preview>
"""
import math
import sys
from pathlib import Path
from PIL import Image, ImageDraw

SS = 4  # supermuestreo para bordes suaves
VERDE_CLARO = (76, 175, 80)
VERDE_OSCURO = (27, 94, 32)


def degradado(size):
    """Degradado diagonal de verde claro (arriba-izq) a verde oscuro (abajo-der)."""
    small = 256
    img = Image.new('RGB', (small, small))
    px = img.load()
    for y in range(small):
        for x in range(small):
            t = (x + y) / (2 * (small - 1))
            px[x, y] = tuple(round(a + (b - a) * t) for a, b in zip(VERDE_CLARO, VERDE_OSCURO))
    return img.resize((size, size), Image.BICUBIC).convert('RGBA')


def marca(size, escala, color=(255, 255, 255, 255), con_marco=True):
    """Dibuja la marca (blanca, con nervaduras transparentes) centrada en un lienzo transparente."""
    S = size * SS
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    box = S * escala              # lado del cuadro que ocupa la marca
    o = (S - box) / 2             # margen
    P = lambda u, v: (o + u * box, o + v * box)  # coordenadas unitarias -> píxeles

    # --- Marco del visor: 4 esquinas en L con extremos redondeados ---
    if con_marco:
        w = 0.075 * box
        arm = 0.25
        r = w / 2
        def linea(a, b):
            d.line([P(*a), P(*b)], fill=color, width=round(w))
            for p in (a, b):
                x, y = P(*p)
                d.ellipse([x - r, y - r, x + r, y + r], fill=color)
        m = 0.04
        for (cx, cy, sx, sy) in [(m, m, 1, 1), (1 - m, m, -1, 1), (m, 1 - m, 1, -1), (1 - m, 1 - m, -1, -1)]:
            linea((cx, cy), (cx + sx * arm, cy))
            linea((cx, cy), (cx, cy + sy * arm))

    # --- Hoja (vesica) inclinada 45°: punta abajo-izq -> punta arriba-der ---
    L, h = 0.30, 0.15                   # media longitud y medio ancho (unidades de la marca)
    c = (L * L - h * h) / (2 * h)
    R = c + h
    ang = math.radians(-45)             # eje Y de la imagen apunta hacia abajo
    cx0, cy0 = 0.5, 0.5
    def rot(x, y):
        return (cx0 + x * math.cos(ang) - y * math.sin(ang),
                cy0 + x * math.sin(ang) + y * math.cos(ang))
    n = 120
    sup = [(-L + 2 * L * i / n, -(-c + math.sqrt(max(R * R - (-L + 2 * L * i / n) ** 2, 0)))) for i in range(n + 1)]
    inf = [(x, -y) for x, y in reversed(sup)]
    d.polygon([P(*rot(x, y)) for x, y in sup + inf], fill=color)

    # Tallo saliendo de la punta inferior
    tw = 0.04 * box
    a, b = rot(-L + 0.02, 0), rot(-L - 0.11, 0.02)
    d.line([P(*a), P(*b)], fill=color, width=round(tw))
    x, y = P(*b)
    d.ellipse([x - tw / 2, y - tw / 2, x + tw / 2, y + tw / 2], fill=color)

    # Nervaduras recortadas (transparentes)
    hueco = (0, 0, 0, 0)
    vw = round(0.024 * box)
    d.line([P(*rot(-L + 0.06, 0)), P(*rot(L - 0.05, 0))], fill=hueco, width=vw)
    for xv, largo in [(-0.12, 0.085), (0.0, 0.085), (0.12, 0.06)]:
        for lado in (1, -1):
            d.line([P(*rot(xv, 0)), P(*rot(xv + largo * 0.9, lado * largo))], fill=hueco, width=vw)

    return img.resize((size, size), Image.LANCZOS)


def main():
    out = Path(sys.argv[1])
    prev = Path(sys.argv[2])
    prev.mkdir(parents=True, exist_ok=True)

    # Ícono principal (iOS / legado): fondo a sangre completo; el sistema recorta las esquinas
    icon = degradado(1024)
    icon.alpha_composite(marca(1024, 0.64))
    icon.convert('RGB').save(out / 'icon.png')

    # Android adaptativo: fondo + primer plano dentro de la zona segura (~66 % central)
    degradado(512).convert('RGB').save(out / 'android-icon-background.png')
    marca(512, 0.45).save(out / 'android-icon-foreground.png')
    marca(432, 0.45).save(out / 'android-icon-monochrome.png')

    # Splash: marca blanca sobre el color de fondo del splash (#2E7D32)
    marca(512, 1.0).save(out / 'splash-icon.png')

    # Favicon web
    icon.convert('RGB').resize((48, 48), Image.LANCZOS).save(out / 'favicon.png')

    # Vistas previas: ícono redondeado (iOS), círculo (Android) y tamaño pequeño
    def mascara(size, radio):
        m = Image.new('L', (size * SS, size * SS), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, size * SS - 1, size * SS - 1], radius=radio * SS, fill=255)
        return m.resize((size, size), Image.LANCZOS)
    lienzo = Image.new('RGB', (1000, 420), (245, 245, 245))
    ios = icon.resize((300, 300), Image.LANCZOS); ios.putalpha(mascara(300, 68))
    lienzo.paste(ios, (40, 60), ios)
    adapt = degradado(300); adapt.alpha_composite(marca(300, 0.45 * 108 / 72))
    adapt.putalpha(mascara(300, 150))
    lienzo.paste(adapt, (380, 60), adapt)
    for i, s in enumerate([96, 48]):
        t = icon.resize((s, s), Image.LANCZOS); t.putalpha(mascara(s, s * 0.22))
        lienzo.paste(t, (740 + i * 130, 160), t)
    lienzo.save(prev / 'preview.png')


if __name__ == '__main__':
    main()
