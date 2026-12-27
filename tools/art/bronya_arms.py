"""La lanza y el martillo en las manos de Bronya: se pintan donde está la mano de cada ilustración, sin tocar el dibujo."""
from dataclasses import replace

import people
from pixel import Canvas

# Mano de adelante en el cuadro de 72 × 64, y hacia dónde apunta el arma (0 abajo, 1.57 adelante, 3.14 arriba).
HAND = {
    "preparacion": (53, 45, 2.45), "golpe": (58, 43, 1.7), "barrido": (57, 45, 1.2), "golpe_fuerte": (57, 48, 1.1), "00": (54, 47, .8),
    "giro": (50, 38, 1.57), "estocada": (60, 37, 1.57), "golpe_arriba": (66, 6, 2.6), "15": (64, 17, 2.2), "picada": (45, 42, .15), "10": (61, 49, 1.57),
}
# Qué ilustración va en cada momento del golpe. Son tantas como las de Rook.
STAB, SWEEP = ["preparacion", "estocada", "estocada"], ["preparacion", "barrido", "golpe", "00"]
UP, SPIN = ["preparacion", "golpe_arriba", "15"], ["preparacion", "giro", "barrido", "00"]
MOVES = {
    "spear": {"stab": STAB, "sweep": SWEEP, "up": UP, "spin": SPIN, "dash": ["10"], "dive": ["picada"], "wind": ["preparacion", "preparacion"]},
    "maul": {"swing": ["preparacion", "preparacion", "golpe_fuerte", "golpe_fuerte", "00"], "back": ["preparacion", *SWEEP], "up": UP, "spin": SPIN, "dive": ["picada"]},
}
# La lanza se carga apuntando adelante; el martillo termina apoyado.
ANGLE = {("spear", "stab", 0): 1.57, ("spear", "wind", 0): 1.57, ("spear", "wind", 1): 1.57, ("maul", "swing", 3): .8, ("maul", "swing", 4): .5}


def layers(width, height, pad):
    """Arma, golpe, cuadro, ilustración que lleva debajo y el arma ya puesta en su lugar."""
    Canvas.style = "fine"
    look = people.look_of("rook")
    for weapon, moves in MOVES.items():
        held = replace(look, **{weapon: True})
        for action, names in moves.items():
            for index, name in enumerate(names):
                x, y, angle = HAND[name]
                canvas = Canvas(width + pad * 2, height + pad * 2)
                people.draw_tool(canvas, held, x + pad, y + pad, ANGLE.get((weapon, action, index), angle))
                yield weapon, action, index, name, canvas.outline().image()
