"""Comprueba que la documentación diga lo mismo que el juego. Uso: npm run docs"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
LINE = re.compile(r"""^\s+'([^']+)': ('(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`),$""", re.M)


def texts(name: str) -> dict:
    source = (ROOT / "src/i18n" / name).read_text().split("  en: {")[0]
    return {m[1]: m[2][1:-1].replace("\\'", "'") for m in LINE.finditer(source)}


def main() -> int:
    script = (ROOT / "docs/GUION.md").read_text()
    quests = (ROOT / "docs/MISIONES.md").read_text()
    # Los rótulos en inglés y los del modo de desarrollo no van en los documentos.
    files = [path.name for path in sorted((ROOT / "src/i18n").glob("*.ts")) if path.name not in ("index.ts", "en.ts", "dev.ts")]
    owners: dict = {}
    for name in files:
        for key in texts(name):
            owners.setdefault(key, []).append(name)
    clashes = [f"Clave repetida · {key}: {', '.join(names)}" for key, names in owners.items() if len(names) > 1]
    every = {key: value for name in files for key, value in texts(name).items()}
    missing = clashes + [f"GUION.md · {key}: {value}" for key, value in every.items() if re.match(r"(P|C\d+)-", key) and value.strip("«».") not in script]
    missing += [f"MISIONES.md · {key}: {value}" for key, value in every.items() if re.match(r"quest\.\w+(\.\d+)?$", key) and value not in quests
                and key not in ("quest.main", "quest.side", "quest.done", "quest.where", "quest.new", "quest.newside", "quest.next", "quest.complete")]
    # La portada dice hasta qué capítulo se puede jugar: tiene que ser el último que existe, en los dos idiomas.
    last = max(int(m[1]) for key in every if (m := re.fullmatch(r"chapter\.(\d+)", key)))
    for name in ("es.ts", "en.ts"):
        title = re.search(r"'title\.version': '([^']*)'", (ROOT / "src/i18n" / name).read_text())[1]
        if not re.search(rf"\b{last}\b", title):
            missing.append(f"Portada · {name}: dice «{title}» y el último capítulo es el {last}")
    print("\n".join(missing) or "La documentación coincide con el juego")
    return 1 if missing else 0


sys.exit(main())
