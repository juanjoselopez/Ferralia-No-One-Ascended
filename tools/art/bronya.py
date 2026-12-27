"""Empaqueta los sprites ilustrados de Bronya sin redibujarlos."""
import json
from io import BytesIO
from zipfile import ZipFile
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "bronya-sprites.zip"
OUT = HERE.parents[1] / "src/assets"

# Cuadros de la hoja ilustrada y poses adicionales.
POSES = {
    "idle": ["00", "00", "00", "00", "00", "00"],
    "run": ["04", "05", "06", "07"],
    "runshoot": ["04", "05", "06", "07"],
    "jump": ["08"], "fall": ["09"], "dash": ["10"],
    "hurt": ["dano"], "slash": ["preparacion", "golpe", "barrido", "00"],
    "slash2": ["preparacion", "barrido", "golpe", "00"],
    "slash3": ["preparacion", "golpe_fuerte", "golpe_fuerte", "00"],
    "spin": ["preparacion", "giro", "barrido", "00"],
    "thrust": ["estocada"], "upslash": ["preparacion", "golpe_arriba", "15"],
    "shoot": ["12", "13"], "airshoot": ["13"], "shootup": ["up", "up"],
    "kneel": ["kneel"], "brace": ["kneel"], "swing": ["balanceo", "08"],
    "glide": ["planear"], "wall": ["climb"], "dive": ["picada"],
    "swim": ["nadar"], "hammer": ["preparacion", "martillazo", "martillazo", "kneel"],
    "hold": ["kneel"], "rise": ["kneel", "08"], "sit": ["kneel"],
    "roll": ["roll0", "roll1", "roll2", "roll3"],
    # Sin dibujo propio todavía. Al llegar, se cambia el nombre aquí y se suma su medida en ANCHOR.
    "hug": ["00"], "aim": ["12"],
}
# Poses que la hoja anterior no tenía: cuántos cuadros lleva cada una.
ADDED = {"hug": 4, "aim": 1}


def source_image(name):
    folder = "frames" if name.isdigit() or name.startswith("roll") or name in {"quiet", "kneel", "climb", "up"} else "acciones"
    with ZipFile(SOURCE) as archive:
        return Image.open(BytesIO(archive.read(f"{folder}/{name}.png"))).convert("RGBA")


# Dónde está la cabeza en cada ilustración y cuánto hay que agrandarla para que mida lo mismo que en «00».
# nombre: (escala, x de la cabeza en el original, x de la cabeza en el juego, y del suelo en el original)
# Las ilustraciones 00 a 15 ya comparten medida: van a escala 1, sin perder ni repetir píxeles.
HEAD = 43
ANCHOR = {
    "00": (1, 42, HEAD, 64), "01": (1, 42, HEAD, 64),
    "04": (1.1, 40, HEAD + 1, 58), "05": (1, 44, HEAD + 1, 64),
    "06": (1, 45, HEAD + 1, 64), "07": (1, 44, HEAD + 1, 64),
    "08": (1, 42, HEAD, 64), "09": (1, 44, HEAD, 64), "10": (0.92, 47, HEAD + 3, 64),
    "12": (1, 38, HEAD, 64), "13": (1, 32.5, HEAD - 1, 64), "15": (1, 34, HEAD - 7, 64),
    "up": (1.2, 40, HEAD - 3, 62), "kneel": (1.2, 42, HEAD, 62), "climb": (1.2, 40, HEAD, 62),
    "preparacion": (0.95, 46, HEAD, 64), "golpe": (1, 42, HEAD + 2, 64),
    "barrido": (1.09, 42, HEAD + 2, 63), "golpe_fuerte": (1.13, 38, HEAD + 2, 63),
    "giro": (1.18, 48, HEAD, 64), "estocada": (1.27, 36, HEAD + 2, 63),
    "golpe_arriba": (1.32, 35, HEAD, 64), "martillazo": (1.32, 35, HEAD, 64),
    "balanceo": (1.27, 31, HEAD, 62), "dano": (1.15, 35, HEAD - 2, 64),
    "picada": (1.1, 52, HEAD + 3, 64), "planear": (1.25, 49, HEAD + 3, 62),
    "nadar": (1.12, 45, HEAD, 62),
}
FULL_W, FULL_H, FLOOR = 72, 64, 62
BALL = 21  # La de Rook mide 22 × 20.
PAD = 32  # Lo que un efecto puede salirse del cuadro sin cortarse.


def twice(im):
    """Duplica el tamaño siguiendo los contornos (Scale2x), sin inventar colores."""
    w, h = im.size
    px = im.load()
    out = Image.new("RGBA", (w * 2, h * 2))
    to = out.load()
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            a, d = px[x, max(y-1, 0)], px[x, min(y+1, h-1)]
            c, b = px[max(x-1, 0), y], px[min(x+1, w-1), y]
            free = a != d and c != b
            to[2*x, 2*y] = a if free and c == a else p
            to[2*x+1, 2*y] = b if free and a == b else p
            to[2*x, 2*y+1] = c if free and d == c else p
            to[2*x+1, 2*y+1] = d if free and b == d else p
    return out


def ball(im):
    """La bola mide lo mismo que la de Rook, para que quepa en los conductos: apoyada en el suelo y centrada en el cuerpo."""
    im = im.crop(im.getbbox())
    k = BALL / max(im.size)
    im = twice(twice(twice(im))).resize((round(im.width * k), round(im.height * k)), Image.Resampling.NEAREST)
    out = Image.new("RGBA", (FULL_W + PAD * 2, FULL_H + PAD * 2))
    out.paste(im, (PAD + round((FULL_W - im.width) / 2), PAD + FLOOR + 1 - im.height))
    return out


def normalize(im, name):
    """Misma cabeza, mismo sitio y mismos pies para todas. Devuelve un cuadro con margen PAD."""
    if name.startswith("roll"):
        return ball(im)
    scale, head, target, floor = ANCHOR[name]
    if name == "04":  # Restos sueltos de la hoja, debajo de los pies.
        im.paste((0, 0, 0, 0), (0, 59, im.width, im.height))
    fine = 1
    if scale != 1:
        im = twice(twice(twice(im)))
        fine = 8
    k = fine / scale
    size = (FULL_W + PAD * 2, FULL_H + PAD * 2)
    # El centro de la cabeza cae en `target` y la planta de los pies en FLOOR.
    dx = head * fine - (target + PAD) * k
    dy = floor * fine - (FLOOR + PAD) * k
    return im.transform(size, Image.Transform.AFFINE, (k, 0, dx, 0, k, dy), resample=Image.Resampling.NEAREST)


def breathe(im):
    """Baja un píxel la cabeza y el pecho; las piernas no se mueven."""
    waist = PAD + 46
    out = Image.new("RGBA", im.size)
    out.paste(im.crop((0, 0, im.width, waist)), (0, 1))
    out.paste(im.crop((0, waist + 1, im.width, im.height)), (0, waist + 1))
    return out


def main():
    layout = json.loads((OUT / "bronya.json").read_text())
    cache, boxes = {}, {}
    for key in dict.fromkeys([*layout, *(f"bronya/{pose}/{i}" for pose, n in ADDED.items() for i in range(n))]):
        if key != "portrait/bronya" and (len(key.split("/")) != 3 or key.split("/")[1] not in POSES):
            continue
        if key == "portrait/bronya":
            w, h = layout[key][2:4]
            cell = (Image.open(HERE / "bronya-portrait.png").convert("RGBA").resize((w, h), Image.Resampling.LANCZOS), None)
            cache[key] = cell
            boxes[key] = key
            continue
        _, action, index = key.split("/")
        name = POSES[action][int(index) % len(POSES[action])]
        rest = action == "idle" and int(index) in (2, 3)
        boxes[key] = (name, rest)
        if (name, rest) not in cache:
            im = normalize(source_image(name), name)
            if rest:
                im = breathe(im)
            box = im.getbbox()
            cache[name, rest] = (im.crop(box), (box[0] - PAD, box[1] - PAD))
    # Variantes de armas y cadenas con los mismos cuadros y puntos de apoyo.
    from bronya_arms import layers
    for weapon, action, index, name, layer in layers(FULL_W, FULL_H, PAD):
        key = f"bronya/{weapon}/{action}/{index}"
        im = normalize(source_image(name), name)
        im.alpha_composite(layer)
        box = im.getbbox()
        cache[key] = (im.crop(box), (box[0] - PAD, box[1] - PAD))
        boxes[key] = key

    # Las cadenas comparten poses de cuerpo cuando no hay un arma en la mano.
    atlas = json.loads((OUT / "atlas.json").read_text())
    for original in atlas:
        if not original.startswith("chained/"):
            continue
        suffix = original.split("/", 1)[1]
        key = "bronya/chained/" + suffix
        action, index = suffix.split("/")
        alias = {"up": "upslash", "rise": "rise", "dive": "dive"}.get(action, action)
        candidates = sorted(k for k in boxes if k.startswith(f"bronya/{alias}/"))
        if candidates:
            boxes[key] = boxes[candidates[int(index) % len(candidates)]]

    # Cada dibujo se guarda una sola vez, recortado; varias poses pueden apuntar al mismo.
    places, x, y, row, width = {}, 1, 1, 0, 720
    for name, (im, _) in sorted(cache.items(), key=lambda cell: -cell[1][0].height):
        if x + im.width + 1 > width:
            x, y, row = 1, y + row + 1, 0
        places[name] = (x, y)
        x += im.width + 1
        row = max(row, im.height)
    sheet = Image.new("RGBA", (width, y + row + 1))
    for name, (im, _) in cache.items():
        sheet.paste(im, places[name])
    # x, y, ancho, alto; y para las poses, su lugar dentro del cuadro de 72 × 64 (puede ser negativo) y ese cuadro.
    data = {}
    for key, name in boxes.items():
        im, at = cache[name]
        data[key] = [*places[name], *im.size, *([*at, FULL_W, FULL_H] if at else [])]
    (OUT / "bronya.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
    sheet.save(OUT / "bronya.webp", lossless=True)


if __name__ == "__main__":
    main()
