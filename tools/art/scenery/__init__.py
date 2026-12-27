"""Fondos pintados: cada lugar en tres o cuatro planos, con luz, materia y aire entre uno y otro."""
from concurrent.futures import ProcessPoolExecutor

import numpy as np

from . import aurelia, brig, fleet, oil, prologue, stone, sunken, tally, tide, timber, verdin, volt, waste

SCENES = {name: paint for part in (prologue, waste, tide, timber, oil, stone, verdin, volt, fleet, tally, brig, sunken, aurelia) for name, paint in part.SCENES.items()}
ORDER = ("sky", "far", "mid", "near")


def paint(name: str) -> dict:
    """Las capas de un lugar, ya reducidas a pocos colores."""
    return {f"{name}-{layer}": plane.image() for layer, plane in SCENES[name]().items()}


def tone(layers: list) -> list:
    """El color que queda en el ojo al mirar un lugar: el promedio de sus capas, una sobre otra."""
    seen = np.zeros((*layers[0].shape[:2], 3))
    for px in layers:
        alpha = px[..., 3:] / 255
        seen = seen * (1 - alpha) + px[..., :3] * alpha
    return [int(v) for v in seen.reshape(-1, 3).mean(0)]


def backdrops() -> dict:
    with ProcessPoolExecutor() as pool:
        return {key: px for layers in pool.map(paint, SCENES) for key, px in layers.items()}
