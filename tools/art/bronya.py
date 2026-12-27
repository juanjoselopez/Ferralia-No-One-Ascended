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
    "idle": ["quiet", "quiet", "quiet", "quiet", "quiet", "quiet"],
    "run": ["04", "05", "06", "07"],
    "runshoot": ["04", "05", "06", "07"],
    "jump": ["08"], "fall": ["09"], "dash": ["10"],
    "hurt": ["dano"], "slash": ["preparacion", "golpe", "barrido", "00"],
    "slash2": ["preparacion", "barrido", "golpe", "01"],
    "slash3": ["preparacion", "golpe_fuerte", "golpe_fuerte", "00"],
    "spin": ["preparacion", "giro", "barrido", "00"],
    "thrust": ["estocada"], "upslash": ["preparacion", "golpe_arriba", "15"],
    "shoot": ["12", "13"], "airshoot": ["13"], "shootup": ["up", "up"],
    "kneel": ["kneel"], "brace": ["kneel"], "swing": ["balanceo", "08"],
    "glide": ["planear"], "wall": ["climb"], "dive": ["picada"],
    "swim": ["nadar"], "hammer": ["preparacion", "martillazo", "martillazo", "kneel"],
    "hold": ["kneel"], "rise": ["kneel", "08"], "sit": ["kneel"],
    "roll": ["10", "giro", "10", "kneel"],
}


def source_image(name):
    folder = "frames" if name.isdigit() or name in {"quiet", "kneel", "climb", "up"} else "acciones"
    with ZipFile(SOURCE) as archive:
        return Image.open(BytesIO(archive.read(f"{folder}/{name}.png"))).convert("RGBA")


def main():
    layout = json.loads((OUT / "bronya.json").read_text())
    width = max(x+w for x,y,w,h in layout.values())
    height = max(y+h for x,y,w,h in layout.values())
    sheet = Image.new("RGBA", (width, height))
    for key, (x,y,w,h) in layout.items():
        if key == "portrait/bronya":
            im = Image.open(HERE / "bronya-portrait.png").convert("RGBA").resize((w,h), Image.Resampling.LANCZOS)
        else:
            _, action, index = key.split("/")
            poses = POSES[action]
            name = poses[int(index) % len(poses)]
            im = source_image(name)
            # Mantiene la ilustración y alinea los pies con la fila 62 de Rook.
            box = im.getbbox()
            if name in {"quiet", "kneel", "climb", "up"}:
                if action == "idle" and int(index) in (2, 3):
                    breathing = Image.new("RGBA", (w,h))
                    breathing.paste(im.crop((0,0,w,46)), (0,1))
                    breathing.paste(im.crop((0,47,w,h)), (0,47))
                    im = breathing
                sheet.paste(im, (x,y))
                continue
            if box:
                im = im.crop(box)
                scale = min(.87, 68 / im.width, 58 / im.height)
                im = im.resize((max(1, round(im.width*scale)), max(1, round(im.height*scale))), Image.Resampling.NEAREST)
            canvas = Image.new("RGBA", (w,h))
            canvas.paste(im, (round((w-im.width)/2), 62-im.height))
            im = canvas
        sheet.paste(im, (x,y))
    sheet.save(OUT / "bronya.webp", lossless=True)


if __name__ == "__main__":
    main()
