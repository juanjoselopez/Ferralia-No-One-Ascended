"""Genera los cuadros alternativos con las poses originales de Rook."""
import json
from pathlib import Path
from PIL import Image
from people import people_frames
from pixel import Canvas

OUT = Path(__file__).resolve().parents[2] / "src/assets"


def main():
    Canvas.style = "fine"
    frames = people_frames(bronya_only=True)
    portrait = Image.open(Path(__file__).parent / "bronya-portrait.png").convert("RGBA").resize((84,84), Image.Resampling.LANCZOS)
    frames["portrait/bronya"] = portrait
    sheet = Image.new("RGBA", (72 * 10, 64 * ((len(frames)+9)//10) + 84))
    data = {}
    for i, (key, im) in enumerate(frames.items()):
        if key == "portrait/bronya":
            x, y = 0, sheet.height - 84
        else:
            x, y = (i % 10)*72, (i//10)*64
        sheet.paste(im, (x,y))
        data[key] = [x,y,im.width,im.height]
    sheet.save(OUT / "bronya.webp", lossless=True)
    (OUT / "bronya.json").write_text(json.dumps(data,separators=(",",":")))


if __name__ == "__main__":
    main()
