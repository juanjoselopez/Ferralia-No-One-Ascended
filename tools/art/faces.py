"""Los retratos de los diálogos: quién usa cada dibujo en el acabado nuevo, y el juego original para el clásico."""
from pathlib import Path

from PIL import Image

from atelier import ALTERNATES, originals
import faces_cogsend as cogsend
import faces_grove as grove
import faces_harbor as harbor
import faces_hull as hull
import faces_lab as lab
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
    machines: ("drone", "garm", "eco", "voice", "rootmother"),
}


def padded(image: Image.Image) -> Image.Image:
    """Los retratos clásicos son más chicos: se apoyan en el mismo piso que los nuevos."""
    out = Image.new("RGBA", (SIZE, SIZE))
    out.paste(image, ((SIZE - image.width) // 2, SIZE - image.height))
    return out


def portrait_frames() -> dict:
    names = [(module, name) for module, group in CAST.items() for name in group]
    if Canvas.style == "fine":
        art = originals()
        if set(art) != {name for _, name in names} | set(ALTERNATES):
            raise ValueError("Revisar el índice de retratos de atelier")
        return {f"portrait/{name}": image for name, image in art.items()}
    old = classic_portraits()
    frames = {f"portrait/{name}": padded(old[name]) for _, name in names}
    for name, source in ALTERNATES.items():
        frames[f"portrait/{name}"] = frames[f"portrait/{source}"] if source else originals()[name]
    return frames


def cast_sheet() -> Image.Image:
    """Cada retrato junto a su sprite: la forma rápida de ver si alguien no se parece a sí mismo."""
    import json

    assets = Path(__file__).parents[2] / "src" / "assets"
    sheet = Image.open(assets / "atlas.webp")
    index = json.loads((assets / "atlas.json").read_text())
    bodies = Image.open(assets / "figures.webp")
    figures = json.loads((assets / "figures.json").read_text())
    sprites = {key: sheet.crop((x, y, x+w, y+h)) for key, (x, y, w, h, *_) in index.items() if key.endswith("/0")}
    alias = {"drone": "scout/fly/0", "simon": "agua/bare/0", "rosalba": "grano/bare/0", "julian": "aire/bare/0", "agua": "agua/run/0", "aire": "aire/fly/0"}
    columns, zoom, wide, tall = 7, 2, SIZE + 74, SIZE + 6
    frames = originals()
    sheet = Image.new("RGB", (columns * wide * zoom, -(-len(frames) // columns) * tall * zoom), (44, 33, 70))
    for i, (name, face) in enumerate(frames.items()):
        x, y = i % columns * wide * zoom, i // columns * tall * zoom
        big = face.resize((SIZE * zoom, SIZE * zoom), 0)
        sheet.paste(big, (x, y + 4 * zoom), big)
        base = ALTERNATES.get(name) or name
        body = sprites.get(f"{name}/idle/0") or sprites.get(alias.get(base, f"{base}/idle/0"))
        figure = figures.get("gowned" if name == "miri-gown" else name) or figures.get(base)
        if figure:
            u, v, w, h = figure[:4]
            body = bodies.crop((u, v, u + 3*w, v + 3*h))
        if not body:
            continue
        body = body.crop(body.getbbox())
        k = min(zoom / 3 if figure else zoom, 70 * zoom / body.width, SIZE * zoom / body.height)
        body = body.resize((int(body.width * k), int(body.height * k)), Image.Resampling.LANCZOS if figure else 0)
        sheet.paste(body, (x + (SIZE + 2) * zoom, y + (SIZE + 4) * zoom - body.height), body)
    return sheet


if __name__ == "__main__":   # Uso: python3 tools/art/faces.py · actualiza la lámina de la documentación
    cast_sheet().save(Path(__file__).parents[2] / "docs" / "img" / "reparto.png", optimize=True)
