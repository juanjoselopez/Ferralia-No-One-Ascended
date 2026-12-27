"""Guarda en disco lo que dibuja cada módulo, y lo rehace solo si cambió ese archivo o alguno de los que usa."""
import hashlib
import pickle
import re
from pathlib import Path

HERE = Path(__file__).parent
STORE = HERE / ".cache"
IMPORT = re.compile(r"^(?:from|import) ([\w.]+)", re.M)


def sources(module: str, seen: dict) -> dict:
    """El archivo del módulo y todos los que importa, de forma directa o no."""
    path = HERE / f"{module.split('.')[0]}.py"
    if module in seen or not path.exists():
        return seen
    seen[module] = path.read_bytes()
    if module == "atelier":
        for asset in ("portraits.png", "portraits.txt"):
            seen[asset] = (HERE / "atelier" / asset).read_bytes()
    for name in IMPORT.findall(seen[module].decode()):
        sources(name, seen)
    return seen


def cached(draw, style: str) -> dict:
    """Lo que devuelve `draw()`, leído del disco si nada cambió."""
    code = sources(draw.__module__, {})
    stamp = hashlib.sha1(b"".join(code[name] for name in sorted(code)) + style.encode() + draw.__name__.encode()).hexdigest()
    path = STORE / f"{draw.__module__}-{draw.__name__}-{style}.pickle"
    if path.exists():
        known, frames = pickle.loads(path.read_bytes())
        if known == stamp:
            return frames
    frames = draw()
    STORE.mkdir(exist_ok=True)
    path.write_bytes(pickle.dumps((stamp, frames)))
    return frames
