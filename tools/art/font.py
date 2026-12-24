"""Convierte una tipografía pixel libre (Jersey 10, licencia OFL) en un atlas nítido."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

CHARS = "".join(chr(i) for i in range(32, 127)) + "ÁÉÍÓÚÜÑáéíóúüñ¿¡«»…—–·’“”°▸▾▴◆×"
SIZE = 20   # Múltiplo exacto de su cuadrícula: 2 px por punto.


def build_font(path: Path):
    font = ImageFont.truetype(str(path), SIZE)
    ascent, descent = font.getmetrics()
    line = ascent + descent
    sheet = Image.new("L", (512, 512))
    draw = ImageDraw.Draw(sheet)
    draw.fontmode = "1"
    x = y = 0
    chars = {}
    for ch in CHARS:
        width = max(1, round(font.getlength(ch)))
        if x + width + 4 > 512:
            x, y = 0, y + line + 2
        if ch == "▸":
            draw.polygon([(x, y + 7), (x + 5, y + 11), (x, y + 15)], fill=255)
            width = 9
        elif ch == "▾":
            draw.polygon([(x, y + 9), (x + 8, y + 9), (x + 4, y + 13)], fill=255)
            width = 11
        elif ch == "▴":
            draw.polygon([(x, y + 13), (x + 8, y + 13), (x + 4, y + 9)], fill=255)
            width = 11
        elif ch == "◆":
            draw.polygon([(x, y + 11), (x + 4, y + 7), (x + 8, y + 11), (x + 4, y + 15)], fill=255)
            width = 12
        else:
            draw.text((x + 1, y), ch, font=font, fill=255)
        chars[str(ord(ch))] = [x, y, width + 2, line, width]
        x += width + 4
    sheet = sheet.crop((0, 0, 512, y + line + 2))
    out = Image.new("RGBA", sheet.size, (255, 255, 255, 0))
    out.putalpha(sheet)
    return out, {"lineHeight": line, "chars": chars}
