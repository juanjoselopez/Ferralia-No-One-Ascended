"""Lo que orienta a quien juega: carteles, escotillas, reglas de nivel, hitos de mirar y los íconos que flotan sobre la gente.

Todo lo que dice «aquí se puede» o «por allá se va» vive en este archivo. Si agregas un cartel o una marca nueva, va aquí,
y su lógica en src/systems/signs.ts, src/systems/hatches.ts o src/systems/beckon.ts.
"""
import numpy as np

from pixel import Canvas, cap, ell, poly, rgb

WOOD, PLANK, INKY = "#7A4A34", "#A8805A", "#4A2A24"
STEEL, BRASS, PLATE, CREAM = "#6A7090", "#B8863B", "#3E6E78", "#F2E6C8"
EDGE = rgb("#1A1024")


# --- Escotillas: la hoja cerrada tapa el suelo; abierta deja ver el hueco y la escalera. ---

HATCH = (64, 42)
"""Cerrada y abierta miden lo mismo, así el juego cambia una por otra sin moverla."""


def hatch(is_open: bool):
    c = Canvas(*HATCH)
    w, h = HATCH
    if not is_open:
        c.part([poly((6, h - 1), (10, h - 7), (54, h - 7), (58, h - 1))], "#4A5068", shade=2)          # marco
        c.part([poly((11, h - 5), (14, h - 11), (50, h - 11), (53, h - 5))], STEEL, shade=2)          # hoja
        c.part([cap(27, h - 12, 37, h - 12, 1.8)], BRASS, shade=1)                                     # manija
        return c.outline().image()
    # La hoja queda parada a la izquierda, apoyada en su bisagra.
    c.part([poly((8, h - 4), (3, 6), (9, 3), (16, h - 5))], STEEL, shade=3)
    c.part([cap(6, 16, 7, 24, 1.3)], BRASS, shade=1)
    c.part([ell(33, h - 5, 25, 4.6)], "#4A5068", shade=1)
    c.flat([ell(33, h - 5, 21.5, 2.9)], "#0E0A16")
    # Los pasamanos de la escalera asoman: se baja por aquí.
    for x in (26, 41):
        c.part([cap(x, h - 5, x, 17, 1.5)], BRASS, shade=1)
    c.part([cap(26, 17, 41, 17, 1.5)], BRASS, shade=1)
    c.part([cap(27, 26, 40, 26, 1)], BRASS, shade=0)
    return c.outline().image()


# --- Carteles de madera (afuera) y placas de metal (adentro). Cada uno apunta adonde de verdad se va. ---

def scribble(c, x1, x2, *rows, color=INKY):
    for k, y in enumerate(rows):
        c.flat([cap(x1, y, x2 - k * 8, y, .8)], color)


def sign_up():
    """Flecha hacia arriba: el camino sube."""
    c = Canvas(44, 60)
    c.part([cap(22, 20, 22, 59, 2.4)], WOOD, shade=1)
    c.part([poly((22, 1), (41, 17), (34, 17), (34, 34), (10, 34), (10, 17), (3, 17))], PLANK, shade=2)
    scribble(c, 14, 30, 21, 26)
    return c.outline().image()


def sign_down():
    c = Canvas(44, 60)
    c.part([cap(22, 20, 22, 59, 2.4)], WOOD, shade=1)
    c.part([poly((22, 36), (41, 20), (34, 20), (34, 3), (10, 3), (10, 20), (3, 20))], PLANK, shade=2)
    scribble(c, 14, 30, 9, 14)
    return c.outline().image()


def plate(kind: str):
    """Placa esmaltada con flecha: los barcos, las fábricas y la ciudad hundida no usan madera."""
    both = kind == "both"
    c = Canvas(52, 54)
    c.part([cap(26, 10, 26, 53, 2)], STEEL, shade=1)
    c.part([cap(19, 52, 33, 52, 1.6)], STEEL, shade=1)
    c.part([poly((3, 3), (49, 3), (49, 24), (3, 24))], PLATE, shade=2)
    c.flat([poly((5, 5), (47, 5), (47, 6), (5, 6)), poly((5, 21), (47, 21), (47, 22), (5, 22))], CREAM)
    if both:
        c.flat([cap(15, 13.5, 37, 13.5, 1.2), poly((8, 13.5), (16, 8.5), (16, 18.5)), poly((44, 13.5), (36, 8.5), (36, 18.5))], CREAM)
    elif kind == "side":
        c.flat([cap(11, 13.5, 32, 13.5, 1.4), poly((42, 13.5), (31, 7.6), (31, 19.4))], CREAM)
    elif kind == "up":
        c.flat([cap(26, 14, 26, 19, 1.5), poly((26, 7), (19, 14), (33, 14))], CREAM)
    else:
        c.flat([cap(26, 8, 26, 13, 1.5), poly((26, 20), (19, 13), (33, 13))], CREAM)
    return c.outline().image()


def lookpost():
    """Hito de los Hacedores: un poste bajo con un ojo de vidrio. Marca los lugares donde solo hay algo que mirar."""
    c = Canvas(24, 38)
    c.part([poly((5, 37), (7, 32), (17, 32), (19, 37))], STEEL, shade=2)
    c.part([cap(12, 33, 12, 18, 2.2)], BRASS, shade=1)
    c.part([ell(12, 11, 9, 8.4)], BRASS, shade=2)
    c.part([ell(12, 11, 6.4, 5.8)], "#1E4A58", shade=0)
    c.part([ell(12, 11, 3.6)], "#5FE0D2", shade=1)
    c.dot(10, 9, "#FFFFFF", 2, 2)
    return c.outline().image()


# --- Regla de nivel: la aguja baja de una regla a la siguiente. ---

GAUGE_LEVELS = {1: 20, 2: 58, 3: 100}
"""Altura de la aguja en cada regla, en px desde arriba: llena, a la altura del hombro y a la de la rodilla."""


def gauge(level: int):
    y = GAUGE_LEVELS[level]
    c = Canvas(34, 122)
    c.part([poly((3, 2), (29, 2), (29, 120), (3, 120))], "#D8E0D4", shade=3)
    c.part([poly((4, y), (28, y), (28, 119), (4, 119))], "#7FB4B8", shade=0, line=0)
    for k, at in enumerate(range(12, 116, 8)):
        c.part([cap(8, at, 22 if k % 3 == 0 else 15, at, .8)], "#2A3230", shade=0)
    c.part([poly((22, y), (32, y - 6), (32, y + 6))], "#C43A3A", shade=1)
    return c.outline().image()


# --- Íconos que flotan. Se dibujan píxel a píxel: a este tamaño, una curva suave es una mancha. ---

INKS = {"#": EDGE, "g": rgb("#FFD24A"), "G": rgb("#E0A030"), "t": rgb("#5FE0D2"), "T": rgb("#2E8A8E"), "w": rgb("#FFF6E4"), "r": rgb("#E0553C"), "p": rgb("#C8A0F0"), "b": rgb("#8890A8")}

GLYPHS = {
    # Lupa: aquí hay algo que mirar.
    "ui/mark/look/0": """
..####.....
.#wwww#....
#wttttw#...
#wtwttw#...
#wttttw#...
#wttttw#...
.#wwww##...
..####gG#..
......#gG#.
.......#gG#
........##.""",
    # Flecha en círculo: esto gira si se golpea. Distingue las ruedas de verdad de los engranajes del fondo.
    "ui/mark/turn/0": """
...#####.##.
..#ttttt#t#.
.#tt###ttt#.
#tt#..#ttt#.
#t#..#tttt#.
#t#...#####.
#t#......##.
#tt#....#tt#
.#tt####tt#.
..#tttttt#..
...######...""",
    # Exclamación dorada: tiene una misión que dar.
    "ui/mark/offer/0": """
.#####.
#ggggg#
#ggggG#
#ggggG#
#ggggG#
.#ggG#.
.#ggG#.
..###..
.......
..###..
.#ggG#.
.#gGG#.
..###..""",
    # Interrogación dorada: ya se puede cerrar lo que pidió.
    "ui/mark/ready/0": """
..######..
.#gggggg#.
#ggg##ggG#
#gg#..#gG#
.##..#ggG#
....#ggG#.
...#ggG#..
...####...
...#gG#...
...#GG#...
....##....""",
    # Puntos celestes: aceptada, todavía pendiente.
    "ui/mark/waiting/0": """
.##..##..##.
#tt##tt##tt#
#tT##tT##tT#
.##..##..##.""",
    # Los del mapa, más chicos.
    # La cara de Rook: se busca antes que una flecha.
    "ui/map/here/0": """
##.......##
#r##...##r#
#rr#####rr#
#rrrrrrrrr#
#rggrrrggr#
#rwwrrrwwr#
##rwwwwwr##
.##ww#ww##.
..##www##..
...#####...""",
    "ui/map/beacon/0": """
..###..
.#www#.
#wtttw#
#wtttw#
.#www#.
..#b#..
.#bbb#.
#######""",
    # Salida sin explorar: apunta a la derecha y el juego la gira.
    "ui/map/way/0": """
##...
#g#..
#gg#.
#ggg#
#gg#.
#g#..
##...""",
    "ui/map/offer/0": """
.###.
#ggg#
#ggg#
#ggg#
.#g#.
.###.
.#g#.
.###.""",
    "ui/map/ready/0": """
.####.
#gggg#
#g##g#
.##gg#
.#gg#.
.####.
.#gg#.
.####.""",
    "ui/map/waiting/0": """
.####.
#tttt#
#t##t#
.##tt#
.#tt#.
.####.
.#tt#.
.####.""",
}


def glyph(rows: str):
    lines = rows.strip("\n").split("\n")
    wide = max(map(len, lines))
    px = np.zeros((len(lines), wide, 4), np.uint8)
    for y, line in enumerate(lines):
        for x, mark in enumerate(line):
            if mark != ".":
                px[y, x] = (*INKS[mark], 255)
    c = Canvas(wide, len(lines))
    c.px[...] = px
    return c.image()


BUBBLE = (21, 24)


def bubble(mark):
    """Globo oscuro de borde dorado: sin él, un ícono tan chico se pierde sobre los fondos con mucho detalle."""
    w, h = BUBBLE
    px = np.zeros((h, w, 4), np.uint8)
    body = h - 4
    px[1:body - 1, :] = px[:body, 1:-1] = (*EDGE, 255)
    px[2:body - 2, 1:-1] = px[1:body - 1, 2:-2] = (*INKS["G"], 255)
    px[2:body - 2, 2:-2] = (*rgb("#2C2146"), 255)
    # La punta, hacia lo que señala.
    for k in range(4):
        y = body - 2 + k
        px[y, w // 2 - 3 + k:w // 2 + 4 - k] = (*INKS["G"], 255)
        px[y, [w // 2 - 4 + k, w // 2 + 4 - k]] = (*EDGE, 255)
    px[body + 2, w // 2] = (*EDGE, 255)
    c = Canvas(w, h)
    c.px[...] = px
    image = c.image()
    image.alpha_composite(mark, ((w - mark.width) // 2, (body - mark.height) // 2))
    return image


def wayfinding_frames() -> dict:
    out = {"prop/hatch": hatch(False), "prop/hatch/open": hatch(True), "prop/sign/up": sign_up(), "prop/sign/down": sign_down(), "prop/lookpost": lookpost()}
    out |= {f"prop/waysign/{kind}": plate(kind) for kind in ("side", "both", "up", "down")}
    out |= {f"prop/gauge/{level}": gauge(level) for level in GAUGE_LEVELS}
    for name, rows in GLYPHS.items():
        drawing = glyph(rows)
        out[name] = bubble(drawing) if name.startswith("ui/mark/") else drawing
    return out
