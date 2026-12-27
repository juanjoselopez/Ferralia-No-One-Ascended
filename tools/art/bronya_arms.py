"""Capas de armas para los cuadros ilustrados de Bronya."""
from dataclasses import replace
import numpy as np
from PIL import Image
import people as p
from pixel import Canvas


def weapon_layer(look, pose):
    """Conserva los píxeles que añade el arma al mismo cuerpo y pose."""
    armed = np.array(p.framed(look, pose, 1).convert("RGBA"))
    bare = np.array(p.framed(look, replace(pose, tool=None), 1).convert("RGBA"))
    changed = np.any(armed != bare, axis=2)
    armed[~changed] = 0
    return Image.fromarray(armed)


def layers():
    Canvas.style = "fine"
    look = p.look_of("rook")
    stab = [
        p.Pose(lean=-.7, legs=((.4,.3),(-.6,.3)), arm=1.2, elbow=.9, tool=1.57, back_arm=.6, flare=.6),
        p.Pose(bob=1, lean=1.3, legs=((1.1,.7),(-1,.2)), arm=1.55, elbow=0, tool=1.57, back_arm=-1, flare=3),
        p.Pose(bob=1, lean=1.1, legs=((1,.6),(-.9,.2)), arm=1.5, elbow=.1, tool=1.55, back_arm=-.8, flare=2),
    ]
    slow = [p.SLASH3[0], p.SLASH3[0], p.SLASH3[1], p.SLASH3[2], p.SLASH3[3]]
    sets = {
        "spear": (replace(look, spear=True), {"stab": stab, "sweep": p.SLASH2, "up": p.UPSLASH, "spin": p.SPIN, "dash": p.THRUST, "dive": p.DIVE, "wind": [replace(stab[0], bob=b) for b in (0,.6)]}),
        "maul": (replace(look, maul=True), {"swing": slow, "back": [p.SLASH2[0], *p.SLASH2], "up": p.UPSLASH, "spin": p.SPIN, "dive": p.DIVE}),
    }
    for weapon, (look, moves) in sets.items():
        for action, poses in moves.items():
            for i, pose in enumerate(poses):
                yield weapon, action, i, weapon_layer(look, pose)
