"""Piezas del boss rush: la bomba que tira Miri y la carta que deja."""
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).parent / "hojas" / "codigo"))
from kit import C, hx  # noqa: E402
from miri import bomba  # noqa: E402

CARD = {".": None, "#": "#1A1228", "r": "#962C48", "R": "#BE4A58", "c": "#F2D7B0", "C": "#FFF2DA", "o": "#D65E34", "O": "#F0874E", "d": "#AE3E2C", "f": "#F4DEBC", "g": "#1F9A7A", "n": "#BA5554", "y": "#D8A03C"}
DRAWING = """
..############..
.#RRRRRRRRRRRr#.
.#RCCCCCCCCCcr#.
.#RCoCCCCCoCcr#.
.#RCooCCCoocCr#.
.#RCofoOOofocr#.
.#RCoOOOOOoocr#.
.#ROOooOoooocr#.
.#ROofffoffocr#.
.#ROogffffgocr#.
.#RdofffnffoCr#.
.#RddofffffdCr#.
.#RCdcffffcdcr#.
.#RCCRRyyRRccr#.
.#RCRRRRRRRRcr#.
.#rrrrrrrrrrrr#.
..############..
"""


def rush_frames() -> dict:
    out = {}
    for i in range(2):
        c = C()
        bomba(c, 36, 40, 0, i)
        out[f"fx/mirabomb/{i}"] = c.done().crop((26, 28, 46, 48))
    rows = DRAWING.strip().split("\n")
    card = Image.new("RGBA", (16, len(rows)))
    for y, row in enumerate(rows):
        for x, key in enumerate(row):
            if CARD[key]:
                card.putpixel((x, y), (*hx(CARD[key]), 255))
    return out | {"item/miricard/0": card}
