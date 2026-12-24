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
    spoken = {**texts("es.ts"), **texts("chapter1.ts"), **texts("undercity.ts"), **texts("glass.ts"), **texts("waste.ts"), **texts("crisol.ts")}
    missing = [f"GUION.md · {key}: {value}" for key, value in spoken.items() if re.match(r"(P|C\d)-", key) and value.strip("«».") not in script]
    missing += [f"MISIONES.md · {key}: {value}" for key, value in {**texts("notebook.ts"), **texts("glass.ts"), **texts("waste.ts"), **texts("crisol.ts")}.items() if re.match(r"quest\.\w+(\.\d+)?$", key) and value not in quests
                and key not in ("quest.main", "quest.side", "quest.done", "quest.where", "quest.new", "quest.newside", "quest.next", "quest.complete")]
    print("\n".join(missing) or "La documentación coincide con el juego")
    return 1 if missing else 0


sys.exit(main())
