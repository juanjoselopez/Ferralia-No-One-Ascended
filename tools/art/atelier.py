"""Ilustración de personajes. El original para el juego es la hoja de celdas de 84 px."""
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image

from pixel import cap, ell, poly

ROOT = Path(__file__).parent / "atelier"
SIZE = 84
# Cada clave alternativa declara su equivalente para el acabado histórico.
ALTERNATES = {
    "rook-alert": "rook", "rook-tired": "rook", "rook-relief": "rook",
    "miri-quiet": "miri", "miri-scared": "miri", "eco-sad": "eco",
    "ines-free": "ines", "barnaby-bare": "barnaby", "counter": "tallyman",
    "marine": None,
    "barnaby-clean": "barnaby", "ines-wrap": "ines", "eco-open": "eco",
    "miri-hat": "miri", "miri-gown": "miri", "brakk-free": "brakk",
    "baltasar-hat": "baltasar", "abel-stars": "abel", "nilo-swim": "nilo", "nela-rest": "nela",
}


@lru_cache(None)
def originals():
    names = (ROOT / "portraits.txt").read_text().splitlines()
    sheet = Image.open(ROOT / "portraits.png").convert("RGBA")
    result = {}
    for i, name in enumerate(names):
        x, y = (i % 10) * SIZE, (i // 10) * SIZE
        tile = sheet.crop((x, y, x + SIZE, y + SIZE))
        if name in result or tile.getbbox() is None:
            raise ValueError(f"Retrato vacío o repetido: {name}")
        result[name] = tile
    return result


# Ancho, alto y altura del corte bajo la barbilla. El centro sigue el cuello articulado.
CUTS = {
    "rook": (20, 22, 76), "miri": (22, 22, 62), "barnaby": (22, 19, 56),
    "ines": (17, 28, 60), "brakk": (22, 19, 56), "mabel": (23, 21, 52),
    "vera": (22, 24, 58), "nico": (24, 20, 51), "pip": (21, 27, 68),
    "nela": (26, 23, 61), "varro": (19, 27, 58), "masked": (19, 27, 66),
    "lia": (23, 23, 66), "neighbor": (24, 21, 64), "worker": (23, 20, 63),
    "traveler": (22, 22, 60), "tula": (22, 21, 62), "moss": (22, 20, 67),
    "bruno": (26, 20, 67), "celia": (21, 21, 61), "tilo": (23, 22, 66),
    "candida": (21, 21, 62), "timo": (20, 19, 57), "olmo": (21, 25, 70),
    "aldric": (21, 20, 62), "sera": (21, 25, 57), "pilgrim": (19, 26, 65),
    "dunia": (22, 22, 56), "nadia": (23, 20, 54), "ossia": (19, 24, 59),
    "fermin": (24, 19, 59), "amparo": (22, 23, 71), "ramona": (24, 19, 60),
    "tobias": (24, 21, 64), "mateo": (21, 18, 49), "gully": (22, 19, 49),
    "rufina": (20, 22, 64), "pico": (24, 20, 51), "hackett": (22, 21, 66),
    "cardo": (22, 25, 60), "rattigan": (23, 22, 59), "beto": (24, 21, 61),
    "varga": (22, 22, 60), "grit": (23, 19, 58), "basalto": (24, 20, 63),
    "remedios": (21, 21, 57), "fango": (25, 18, 58), "salas": (21, 22, 59),
    "marga": (20, 18, 52), "yara": (21, 21, 59), "ofelia": (23, 21, 67),
    "nemesio": (21, 18, 58), "girl": (22, 24, 62), "soldier": (22, 20, 65),
    "yema": (21, 22, 64), "gaspar": (22, 21, 66), "tita": (25, 18, 60),
    "rocco": (24, 19, 62), "sloth": (20, 19, 55), "volunteer": (23, 21, 60),
    "casimiro": (24, 20, 59), "abel": (21, 23, 61), "dominga": (22, 18, 54),
    "nilo": (24, 19, 60), "baltasar": (21, 19, 59), "tallyman": (23, 23, 69),
    "auditor": (20, 23, 69),
}


@lru_cache(None)
def head_piece(name, scale, variant):
    width, height, bottom = CUTS[name]
    tile = originals()[variant or name].crop((0, 0, SIZE, bottom))
    tile = tile.crop(tile.getbbox()).resize((round(width * scale), round(height * scale)), Image.Resampling.LANCZOS)
    px = np.array(tile)
    px[..., 3] = np.where(px[..., 3] >= 114, 255, 0)
    return px


def attach(c, look, head, neck, pose):
    name = look.species
    if name not in CUTS:
        return False
    x, y = head
    nx, ny = neck
    if not look.neck:
        c.part([cap(x - 1, y + 4, nx, ny + 3, 4, 4.6)], look.coat)
    else:
        c.part([cap(x, y + 3, nx, ny + 2, 3.2, 4)], look.fur)
    if name == "miri":
        wave = pose.flare * 1.45
        for j, col in enumerate(("#622437", "#8D3627", "#C35F2A")):
            a = x - 7 - j * 1.7
            c.part([cap(a, y - 1, a - wave, y + 7, 3.2, 3.5),
                    cap(a - wave, y + 7, a - 1 - wave * 1.6, y + 15 - j - wave * .7, 3.4, .7)], col, shade=1)
    piece = head_piece(name, c.k, look.variant)
    h, w = piece.shape[:2]
    ox = round(x * c.k - w * .45)
    oy = round((y + 7.8) * c.k) - h
    ox, oy = max(0, min(c.w - w, ox)), max(0, min(c.h - h, oy))
    zone = c.px[oy:oy+h, ox:ox+w]
    solid = piece[..., 3] > 0
    zone[solid] = piece[solid]
    if name == "rook":
        if pose.blink:
            zone[11:12, 12:16] = (62, 34, 44, 255)
        else:
            zone[11, 14] = (255, 233, 173, 255)
            zone[11, 15] = (40, 20, 27, 255)
        c.part([cap(nx - 4, ny, nx - 12 - pose.flare * 2, ny + 4 - pose.flare * 2, 2.2, 1)], "#407B79", shade=1)
        c.part([cap(nx - 5, ny, nx + 5, ny + 1, 2.25)], "#4E918C", shade=1)
        c.crease([cap(nx - 4, ny - .6, nx + 3, ny + .7, .55)], "#68B9AD", light=1)
    return True


def back(c, look, neck, hip, pose):
    x, y = neck
    hx, hy = hip
    name = look.species
    if name in ("vera", "abel"):
        tip = hx - 16 - pose.flare
        c.part([poly((x - 3, y + 5), (x - 9, y - 5), (tip, hy + 7),
                     (tip + 5, hy + 4), (tip + 8, hy + 7), (hx - 3, hy + 3))], "#653D5A")
        c.flat([cap(x - 9, y - 4, tip + 1, hy + 5, .7),
                cap(x - 9, y - 4, tip + 6, hy + 3, .6)], "#D98150")
    elif name == "mabel":
        for j in range(4):
            a = x - 7 - j * 1.6
            c.part([cap(a, y + j * 4, a - 3, y + 5 + j * 4, 4.6, 3)], "#988475", shade=1)
            c.crease([cap(a - 3, y + j * 4, a, y + j * 4 + 2, .7)], "#E0B787", light=1)
    elif name == "dunia":
        c.part([ell(x - 6, y + 6, 6, 9)], look.coat)
    elif name in ("varro", "masked", "auditor"):
        c.part([poly((x - 6, y - 3), (x + 4, y), (hx + 5, hy + 9),
                     (hx - 12 - pose.flare, hy + 9))], "#342337")
        c.flat([cap(x - 6, y - 2, hx - 10 - pose.flare, hy + 8, .8)], "#764561")


def tail(c, look, x, y, swing):
    if look.species == "rook":
        end = (x - 17, y - 11 + swing * 6)
        body = c.part([cap(x, y, x - 10, y + 1, 2.2, 5.3), cap(x - 10, y + 1, x - 17, y - 5 + swing * 3, 5.3, 3.9),
                       cap(x - 17, y - 5 + swing * 3, *end, 4, 1.1)], "#F5D197", shade=2)
        c.flat([cap(x - 13, y - 2, x - 8, y + 2, 2.6, 3.4)], "#F7B868", body)
        c.flat([cap(x - 18, y - 6 + swing * 3, *end, 2.3, 1)], "#FFF0C2", body)
        return True
    if look.species == "varga":
        c.part([cap(x, y, x - 13, y - 3, 3, 7), cap(x - 13, y - 3, x - 18, y - 19 + swing * 6, 7, 4)], "#282132")
        c.flat([cap(x - 4, y - 1, x - 15, y - 4, 1.5, 2.2), cap(x - 15, y - 4, x - 19, y - 19 + swing * 6, 2.2, 1.5)], "#FFF1DA")
        return True
    return False




# El esqueleto conserva el ancla y las articulaciones de combate.
COSTUME = {
    "varro": dict(tail="none", bulk=-.5, coat_len=11),
    "aldric": dict(bulk=1.4, coat_len=10),
    "ines": dict(bulk=-.8, coat_len=10),
    "neighbor": dict(bulk=2.5, coat_len=6),
    "brakk": dict(bulk=4, coat_len=4),
    "gaspar": dict(bulk=1.6, coat_len=6, coat="#AC7139"),
    "worker": dict(bulk=2.8, coat_len=4),
    "rocco": dict(bulk=2.7, coat_len=6),
    "bruno": dict(bulk=3.4, coat_len=6),
    "barnaby": dict(bulk=2.2, coat_len=7),
    "lia": dict(coat_len=5, bulk=.5),
    "pip": dict(satchel=True, coat_len=5, bulk=-.4),
    "nela": dict(coat_len=6, bulk=.7),
    "nico": dict(bulk=1, coat_len=9),
    "vera": dict(coat_len=6, sleeve="#553747"),
    "dunia": dict(bulk=1.5, neck=5),
    "ramona": dict(bulk=2, coat_len=9),
    "mabel": dict(bulk=2.7, coat_len=6),
    "tula": dict(bulk=1.7),
    "timo": dict(bulk=-.4),
    "remedios": dict(neck=4),
    "traveler": dict(coat_len=7, bulk=1.7),
}

# Desplazamientos de hombro, codo e inclinación en el punto alto del reposo.
GESTURES = {
    "aldric": (1.24, .87, -.18), "olmo": (1.95, .60, -.25),
    "tula": (1.1, 1.4, .23), "moss": (1.56, 1.46, .14),
    "bruno": (.8, .45, .2), "celia": (1.4, 1.33, -.15),
    "tilo": (2.1, .08, .2), "candida": (1.14, .10, .28),
    "sera": (.44, .52, -.3), "dunia": (1.5, .41, .19),
    "nadia": (1.14, .6, -.11), "fermin": (.15, .3, -.20),
    "amparo": (1.27, .35, .32), "ramona": (.85, .7, .33),
    "tobias": (1.1, .5, .14), "mateo": (1.5, 1.5, -.2),
    "rufina": (.97, .12, .29), "pico": (.92, .8, .15),
    "beto": (.34, .38, .19), "yema": (.95, .85, .32),
    "gaspar": (.44, .42, -.32), "tita": (1.1, .22, .1),
    "rocco": (.23, .51, .3), "pilgrim": (.52, 1.2, .18),
    "barnaby": (1.31, 1.74, .28), "lia": (1.36, 1.55, .5),
    "neighbor": (.75, .45, .13), "nela": (.56, .8, .48),
}


def act(name, anim, pose, i, poses):
    from dataclasses import replace
    if anim in ("run", "runshoot"):
        pose = replace(pose, tail=poses[i-1].tail, flare=poses[i-1].flare)
    if name in ("brakk", "basalto", "grit", "hackett", "cardo", "varga"):
        if anim in ("idle", "run", "jump") or (name == "basalto" and anim in ("rush", "brace")):
            angle = .98 if name not in ("cardo", "varga") else .49
            pose = replace(pose, arm=.85, elbow=.43, tool=angle + pose.bob * .06)
    if anim == "idle" and name in GESTURES:
        a, b, lean = GESTURES[name]
        t = (0, 0, .34, .86, .48, 0)[i % 6]
        pose = replace(pose, lean=lean*t, arm=pose.arm*(1-t)+a*t, elbow=pose.elbow*(1-t)+b*t)
    return pose


def details(c, look, neck, hip, pose):
    nx, ny = neck
    x, y = hip
    name = look.species
    if name == "grit":
        c.part([cap(nx+4, ny+3, nx+9, ny+7, 1, 2.6)], "#C28138")
        c.part([ell(nx+9, ny+7, 1.6, 2.6)], "#F7C04D", shade=1)
        c.dot(nx+9, ny+6, "#572D25", 1, 2)
    elif name == "candida":
        c.dot(nx+3, ny+4, "#8BD2CF", 3, 3)
        c.dot(nx+3, ny+4, "#FFF6CF")
    elif name == "nico":
        c.dot(x+2, y-7, "#F1DBB2", 6, 4)
        for j in range(3):
            c.dot(x+2+j*2, y-6, "#553334", 1, 2)
        c.flat([cap(x+2, y-4, x+5, y-7, .55)], "#A54536")
    elif name == "miri" and look.satchel:
        c.part([ell(nx+3, ny+2, 1.8)], "#D89737", shade=1)
        c.dot(nx+3, ny+1, "#FFF0B2")
    elif name in ("brakk", "worker"):
        c.part([poly((x-8, y-6), (x-4, y-7), (x-4, y-3), (x-8, y-3))], "#906141", shade=1)
    elif name == "sloth":
        c.dot(nx-6, ny-7, "#819346", 3, 2)



def finish(frames):
    """Luz alta en el borde de los materiales y tinta ciruela en los planos oscuros.
    Conservar transparencia, centros de giro y señales luminosas del combate."""
    actors = {key.split("/")[0] for key in frames if key.endswith("/idle/0")}
    actors.update("agua aire diver argus scout drone rattigan-mech".split())
    for key, image in frames.items():
        if key.split("/")[0] not in actors or image.mode != "RGBA":
            continue
        px = np.array(image)
        solid = px[..., 3] > 0
        rgb = px[..., :3].astype(np.int16)
        value = rgb.max(axis=2)
        shadow = solid & (value < 105)
        rgb[shadow] = (rgb[shadow] * 4 + [44, 24, 62]) // 5
        # Dos píxeles hacia arriba e izquierda, para dejar intacto el contorno.
        pad = np.pad(solid, ((2, 0), (2, 0)))
        rim = solid & (~pad[:-2, 2:] | ~pad[2:, :-2]) & (value >= 90) & (value < 235)
        rgb[rim] = (rgb[rim] * 4 + [255, 206, 141]) // 5
        px[..., :3] = rgb
        frames[key] = Image.fromarray(px)
