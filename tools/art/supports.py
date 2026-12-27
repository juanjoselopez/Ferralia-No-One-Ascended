"""Lo que sostiene a las plataformas: postes, cadenas, escuadras y pilares, según de qué esté hecho cada lugar."""
import numpy as np

from pixel import mix, rgb

T = 16
# Orden de las columnas, después de las baldosas de siempre. El juego las lee igual en src/systems/supports.ts.
PARTS = ("post", "head", "foot", "hang", "anchor", "clasp", "wallLeftHigh", "wallLeftLow", "wallRightHigh", "wallRightLow",
         "pillarLeft", "pillarRight", "capLeft", "capRight", "baseLeft", "baseRight", "tip")
FAMILIES = {
    "wood": "town glass trench office river harbor stumps timber manor stilt quarry felt shaft noon strand stand dry posts bilge tween store books deckhouse school",
    "stone": "drowned geode crown avenue shelter",
    "maker": "maker calm abyssal ascent archive garden core12",
    "root": "woods marsh",
}
INK = (18, 12, 28)


def family(theme):
    return next((name for name, themes in FAMILIES.items() if theme in themes.split()), "iron")


def palette(theme, colors, kind):
    """Tres tonos apagados: tiene que leerse detrás de la plataforma, nunca antes que ella."""
    base, detail, top, board = (rgb(c) for c in colors)
    body = {"wood": mix(board, base, .35), "root": mix(board, base, .45), "maker": mix(detail, base, .4), "stone": mix(detail, base, .35)}.get(kind, mix(detail, base, .5))
    body = mix(body, INK, .16)
    return mix(body, INK, .42), body, mix(body, top, .3)


def vertical(px, x0, x1, tones, kind, rng, y0=0, y1=T):
    """Un miembro parado: luz a la izquierda, sombra a la derecha y contorno."""
    dark, mid, lit = tones
    w = x1 - x0
    for x in range(x0, x1):
        k = (x - x0) / max(1, w - 1)
        px[y0:y1, x, :3] = lit if k < .24 else mid if k < .7 else dark
        px[y0:y1, x, 3] = 255
    for x in (x0 - 1, x1):
        if 0 <= x < T:
            px[y0:y1, x] = (*mix(dark, INK, .6), 255)
    if kind in ("wood", "root"):
        for _ in range(3 if w < 8 else 6):   # Veta.
            x, y = int(rng.integers(x0, x1)), int(rng.integers(y0, max(y0 + 1, y1 - 4)))
            px[y:min(y1, y + int(rng.integers(3, 9))), x, :3] = dark
    elif kind == "stone":
        px[y0 + (7 - y0) % 8:y1:8, x0:x1, :3] = dark
        px[y0 + (8 - y0) % 8:y1:8, x0:x1, :3] = lit
    elif kind == "iron":
        for y in range(4, T, 8):
            if y0 <= y < y1:
                px[y, x0 + w // 2, :3] = lit
                px[y + 1, x0 + w // 2, :3] = dark
    else:
        px[y0:y1, x0 + w // 2, :3] = mix(lit, (190, 255, 236), .5)


def block(px, x0, y0, x1, y1, tones):
    dark, mid, lit = tones
    px[y0:y1, x0:x1] = (*mid, 255)
    px[y0, x0:x1, :3] = lit
    px[y1 - 1, x0:x1, :3] = dark
    for x in (x0 - 1, x1):
        if 0 <= x < T:
            px[y0:y1, x] = (*mix(dark, INK, .6), 255)


def slope(px, x0, y0, x1, y1, tones, thick=3):
    """Una riostra a 45 grados."""
    dark, mid, lit = tones
    n = max(abs(x1 - x0), abs(y1 - y0)) * 2
    for k in range(n + 1):
        x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
        for d in range(-1, thick + 1):
            yy, xx = int(round(y)) + d, int(round(x))
            if 0 <= yy < T and 0 <= xx < T:
                tone = mix(dark, INK, .6) if d in (-1, thick) else lit if d == 0 else mid if d < thick - 1 else dark
                if d in (-1, thick) and px[yy, xx, 3]:
                    continue
                px[yy, xx] = (*tone, 255)


def rope(px, tones, kind, y0=0, y1=T):
    dark, mid, lit = tones
    for y in range(y0, y1):
        if kind in ("wood", "root"):   # Soga trenzada, o liana.
            for x, tone in ((6, mix(dark, INK, .6)), (7, lit if (y // 2) % 2 else mid), (8, mid if (y // 2) % 2 else dark), (9, mix(dark, INK, .6))):
                px[y, x] = (*tone, 255)
            if kind == "root" and y % 7 == 3:
                px[y, 5], px[y, 10] = (*mix(lit, (110, 190, 90), .5), 255), (*mix(mid, (110, 190, 90), .5), 255)
        elif kind == "maker":
            px[y, 7], px[y, 8] = (*mix(lit, (190, 255, 236), .4), 255), (*dark, 255)
        else:   # Cadena: un eslabón de frente y uno de canto.
            k = y % 8
            if k < 5:
                px[y, 6], px[y, 9] = (*lit, 255), (*dark, 255)
                if k in (0, 4):
                    px[y, 7:9] = (*mid, 255)
            else:
                px[y, 7], px[y, 8] = (*mid, 255), (*dark, 255)


def pillar(px, side, tones, kind, rng):
    """La mitad de un pilar de dos baldosas de ancho."""
    dark, mid, lit = tones
    left = side == "left"
    if kind in ("stone", "root", "maker"):
        for x in range(T):
            u = (x if left else x + T) / (2 * T)
            edge = {"stone": .12, "root": .1, "maker": .24}[kind]
            if edge <= u <= 1 - edge:
                k = (u - edge) / (1 - 2 * edge)
                px[:, x] = (*(lit if k < .2 else mid if k < .66 else dark), 255)
        inside = np.nonzero(px[0, :, 3])[0]
        px[:, inside[0] if left else inside[-1]] = (*mix(dark, INK, .6), 255)
        if kind == "stone":
            for y in (7, 15):
                px[y, inside, :3] = dark
            px[0:7, 9 if left else 5, :3] = dark
        elif kind == "root":
            for _ in range(7):
                x, y = int(rng.choice(inside)), int(rng.integers(0, 10))
                px[y:y + int(rng.integers(4, 7)), x, :3] = dark if rng.random() < .7 else lit
        else:
            px[:, 14 if left else 1, :3] = mix(lit, (190, 255, 236), .6)
        return
    x0 = 2 if left else 10   # Torre de dos parantes, con cruces entre ellos.
    slope(px, *((6, 0, 15, 8) if left else (0, 8, 9, 0)), tones, 2)
    slope(px, *((15, 7, 6, 15) if left else (9, 15, 0, 7)), tones, 2)
    vertical(px, x0, x0 + 4, tones, kind, rng)


def draw(part, tones, kind, rng):
    px = np.zeros((T, T, 4), np.uint8)
    slim = {"wood": (5, 11), "iron": (5, 11), "stone": (4, 12), "maker": (6, 10), "root": (4, 12)}[kind]
    if part == "post":
        vertical(px, *slim, tones, kind, rng)
    elif part == "head":   # Comparte baldosa con la plataforma: solo se ve la mitad de abajo.
        slope(px, 2, 8, 6, 13, tones, 2)
        slope(px, 13, 8, 9, 13, tones, 2)
        vertical(px, *slim, tones, kind, rng, 6)
    elif part == "foot":
        vertical(px, *slim, tones, kind, rng, 0, 12)
        block(px, slim[0] - 3, 12, slim[1] + 3, 16, tones)
    elif part == "hang":
        rope(px, tones, kind)
    elif part == "anchor":
        rope(px, tones, kind, 3)
        block(px, 4, 0, 12, 4, tones)
    elif part == "clasp":
        rope(px, tones, kind, 0, 11)
        block(px, 5, 11, 11, 16, tones)
    elif part == "tip":
        vertical(px, *slim, tones, kind, rng, 3)
        block(px, slim[0] - 1, 1, slim[1] + 1, 4, tones)
    elif part.startswith("wall"):
        left, high = "Left" in part, part.endswith("High")
        a = (15, 8, 7, 16) if high else (7, 0, 0, 7)
        slope(px, *(a if left else (15 - a[0], a[1], 15 - a[2], a[3])), tones, 3)
        if not high:   # Placa contra la pared.
            block(px, *((0, 3, 3, 14) if left else (13, 3, 16, 14)), tones)
    else:
        side = "left" if part.endswith("Left") else "right"
        pillar(px, side, tones, kind, rng)
        if part.startswith("cap"):
            block(px, *((0, 0, 16, 5)), tones)
        elif part.startswith("base"):
            block(px, *((0, 11, 16, 16)), tones)
    return px


def supports(theme, colors, rng) -> list:
    kind = family(theme)
    tones = palette(theme, colors, kind)
    return [draw(part, tones, kind, rng) for part in PARTS]
