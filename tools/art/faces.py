"""Los retratos de los diálogos: quién usa cada dibujo en el acabado nuevo, y el juego original para el clásico."""
from pathlib import Path

from PIL import Image

import faces_cogsend as cogsend
import faces_grove as grove
import faces_harbor as harbor
import faces_hull as hull
import faces_lab as lab
import faces_house as house
import faces_ledger as ledger
import faces_lead as lead
import faces_machines as machines
import faces_quarry as quarry
import faces_refinery as refinery
import faces_sewer as sewer
import faces_sunken as sunken
import faces_tide as tide
import faces_volt as volt
import faces_waste as waste
from brush import SIZE
from pixel import Canvas
from portraits import classic_portraits

CAST = {
    lead: ("rook", "miri", "elia", "aldric", "varro"),
    cogsend: ("barnaby", "pip", "olmo", "lia", "neighbor", "worker", "traveler"),
    sewer: ("tula", "moss", "rattigan"),
    waste: ("sera", "dunia", "bruno", "pilgrim", "brakk", "ossia", "nadia", "tallyman"),
    harbor: ("fermin", "amparo", "beto", "celia", "ramona", "tobias"),
    tide: ("mateo", "soldier", "ines", "gully", "corwen"),
    grove: ("tilo", "rufina", "yema", "pico", "hackett", "cardo"),
    refinery: ("candida", "gaspar", "tita", "mabel", "varga"),
    quarry: ("grit", "basalto", "vera", "timo", "rocco"),
    lab: ("remedios", "nico", "sloth", "volunteer", "fango", "lucanne", "nine"),
    volt: ("nela", "casimiro", "abel", "dominga", "salas", "volta", "kade", "switcher"),
    hull: ("remache", "harrow", "marga", "nilo", "yara", "auditor", "ostrich", "gorilla", "toucan", "crab"),
    ledger: ("ofelia", "nemesio", "baltasar", "girl", "tinta", "masked", "agua", "simon", "grano", "rosalba", "aire", "julian"),
    sunken: ("sibyl", "cerberus", "argument", "sentinel", "siren", "operator", "child", "radio", "tomas"),
    house: ("hipolito", "eusebio", "perpetua", "meridian", "stranger"),
    machines: ("drone", "garm", "eco", "voice", "rootmother"),
}


MOODS = {"miri": ("smile", "laugh", "cry", "shy", "tender", "calm"), "rook": ("moved", "glad", "calm")}
"""Caras de los momentos que lo piden. En el acabado clásico no hay: se usa la de siempre."""


def padded(image: Image.Image) -> Image.Image:
    """Los retratos clásicos son más chicos: se apoyan en el mismo piso que los nuevos."""
    out = Image.new("RGBA", (SIZE, SIZE))
    out.paste(image, ((SIZE - image.width) // 2, SIZE - image.height))
    return out


def portrait_frames() -> dict:
    names = [(module, name) for module, group in CAST.items() for name in group]
    if Canvas.style == "fine":
        moods = {f"portrait/{who}_{mood}": getattr(lead, f"{who}_{mood}")().image() for who, group in MOODS.items() for mood in group}
        frames = {f"portrait/{name}": getattr(module, name)().image() for module, name in names} | moods
    else:
        old = classic_portraits()
        frames = {f"portrait/{name}": padded(old[name]) for _, name in names} | {f"portrait/{who}_{mood}": padded(old[who]) for who, group in MOODS.items() for mood in group}
    # El PNG de la bata sustituye esta cara solo en el acabado fino.
    frames["portrait/miri_gowned"] = frames["portrait/miri"]
    return frames


def cast_sheet() -> Image.Image:
    """Cada retrato junto a su sprite: la forma rápida de ver si alguien no se parece a sí mismo."""
    # Usar la misma selección de retratos y sprites que el atlas del juego.
    from build import all_frames

    sprites = all_frames("fine")
    alias = {"miri_gowned": "gowned/idle/0", "drone": "scout/fly/0", "simon": "agua/bare/0", "rosalba": "grano/bare/0", "julian": "aire/bare/0", "agua": "agua/run/0", "aire": "aire/fly/0"}
    columns, zoom, wide, tall = 7, 2, SIZE + 74, SIZE + 6
    frames = {name.split("/")[1]: image for name, image in sprites.items() if name.startswith("portrait/")}
    sheet = Image.new("RGB", (columns * wide * zoom, -(-len(frames) // columns) * tall * zoom), (44, 33, 70))
    for i, (name, face) in enumerate(frames.items()):
        x, y = i % columns * wide * zoom, i // columns * tall * zoom
        big = face.resize((SIZE * zoom, SIZE * zoom), 0)
        sheet.paste(big, (x, y + 4 * zoom), big)
        body = sprites.get(alias.get(name, f"{name}/idle/0"))
        if not body:
            continue
        body = body.crop(body.getbbox())
        k = min(zoom, 70 * zoom / body.width, SIZE * zoom / body.height)
        body = body.resize((int(body.width * k), int(body.height * k)), 0)
        sheet.paste(body, (x + (SIZE + 2) * zoom, y + (SIZE + 4) * zoom - body.height), body)
    return sheet


if __name__ == "__main__":   # Uso: python3 tools/art/faces.py · actualiza la lámina de la documentación
    cast_sheet().save(Path(__file__).parents[2] / "docs" / "img" / "reparto.png", optimize=True)
