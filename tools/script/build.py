"""
Genera desde un solo archivo los diálogos, los textos en los dos idiomas y la sección de GUION.md de un capítulo.
Uso: python3 tools/script/build.py chapter12 aurelia AURELIA 12 "Cumbres Aurelia"
Formato: `## ID | título`, `* acotación`, `! presentación · subtítulo`, `[condición] nota` y `quien: español || inglés`.
Con `quien[cara]:` esa línea usa otra cara; las que hay están en src/data/dialogues/types.ts.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
source, file, constant, number, title = sys.argv[1:6]
NAMES = {}
for path in (ROOT / "src/i18n").glob("*.ts"):
    for key, value in re.findall(r"'who\.(\w+)': '([^']*)'", path.read_text().split("  en: {")[0] if path.name != "en.ts" else ""):
        NAMES.setdefault(key, value)
NAMES |= {"hipolito": "Hipólito", "eusebio": "Eusebio", "perpetua": "Perpetua", "stranger": "???", "meridian": "MERIDIAN"}

quote = lambda text: "'" + text.replace("\\", "\\\\").replace("'", "\\'") + "'"
scenes, es, en, guide = {}, {}, {}, []
current = None
for raw in (HERE / f"{source}.txt").read_text().splitlines():
    line = raw.strip()
    if not line:
        continue
    if line.startswith("## "):
        current, name = (part.strip() for part in line[3:].split("|"))
        assert current not in scenes, current
        scenes[current] = []
        guide.append(f"### {current} · {name}")
    elif line.startswith("# "):
        guide.append(f"## {line[2:]}" if line.startswith(("# Finales",)) else f"### {line[2:]}")
    elif line.startswith("* "):
        guide.append(f"*{line[2:]}*")
    elif line.startswith("! "):
        name, sub = line[2:].split(" · ")
        guide.append(f"> **{name}** · *{sub}*")
    elif line.startswith("["):
        label, rest = re.match(r"\[(.*?)\]\s*(.*)", line).groups()
        guide.append(f"**[{label}]**" + (f" *{rest}*" if rest else ""))
    else:
        who, text = line.split(": ", 1)
        who, _, mood = who.rstrip("]").partition("[")
        spanish, english = (part.strip() for part in text.split("||"))
        key = f"{current}.{len(scenes[current]) + 1}"
        scenes[current].append((who, key, mood))
        es[key], en[key] = spanish, english
        guide.append(f"**{NAMES[who].upper()}:** {spanish}")
scenes = {key: lines for key, lines in scenes.items() if lines}

(ROOT / f"src/data/dialogues/{file}.ts").write_text(
    f"/** Conversaciones del capítulo {number}. Se generan desde tools/script/{source}.txt con tools/script/build.py. */\nimport {{ feel, say, type Step }} from './types';\n\n"
    f"export const {constant}: Record<string, Step[]> = {{\n" + "".join(f"  '{key}': [\n" + "".join(f"    feel('{who}', '{mood}', '{text}'),\n" if mood else f"    ...say('{who}', '{text}'),\n" for who, text, mood in lines) + "  ],\n" for key, lines in scenes.items()) + "};\n")
table = lambda words: "".join(f"    '{key}': {quote(text)},\n" for key, text in words.items())
(ROOT / f"src/i18n/{file}.ts").write_text(
    f"/** Conversaciones del capítulo {number}. Se generan desde tools/script/{source}.txt con tools/script/build.py. */\nexport const {file} = {{\n  es: {{\n{table(es)}  }},\n  en: {{\n{table(en)}  }},\n}} as const;\n")

script = ROOT / "docs/GUION.md"
whole = script.read_text()
start = whole.index(f"## Capítulo {number}. {title}")
old = whole[start:]
intro = "*La mansión Vantorre: jardines verdes bajo cúpulas de vidrio, sobre un mundo gris.*"
new = f"## Capítulo {number}. {title}\n\n{intro}\n\n" + "\n\n".join(guide) + "\n"
lost = [line for line in re.findall(r"^\*\*[^*\[]+(?:\s\*\([^)]*\)\*)?:\*\* (.*)$", old, re.M) if re.sub(r"^\*\([^)]*\)\*\s*", "", line) not in new]
print(len(scenes), "conversaciones,", len(es), "líneas. Perdidas del guion anterior:", lost)
if not lost:
    script.write_text(whole[:start] + new)
