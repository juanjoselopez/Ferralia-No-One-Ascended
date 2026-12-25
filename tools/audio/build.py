"""Arma los instrumentos del juego: baja las grabaciones libres, las recorta y las empaqueta en un solo archivo.

Uso: python3 tools/audio/build.py [--uso uso.json]
Con `--uso` (lo escribe tests/music.mjs) solo se guardan las notas que alguna partitura toca.
Escribe src/assets/music/instruments.bin (todos los MP3 seguidos) e instruments.json (dónde está cada nota).
"""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

from catalog import FLUID, HITS, PITCHED

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'src/assets/music'
CACHE = Path(os.environ.get('FERRALIA_SAMPLES', Path.home() / '.cache/ferralia-samples'))
SR = 32000
NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

# Un chasquido al principio de cada archivo dice dónde empieza de verdad: cada navegador agrega un retraso distinto al MP3.
MARK_S, GAP_S = 0.14, 0.05
# Tramo que se repite mientras la nota se sostiene: dónde puede empezar, cuánto se funde y cuánto sobra después.
LOOP_FROM_S, LOOP_FADE_S, LOOP_TAIL_S = 0.85, 0.16, 0.05
# Volumen de lo que se sostiene y de lo que se pulsa: un golpe breve necesita más para sonar igual de presente.
HELD, STRUCK = 0.13, 0.17
# Los graves engañan a la medición, y los golpes son puro pico: se bajan para que 1 signifique lo mismo en todos.
LOW = {'upright': 0.4, 'finger': 0.4, 'pick': 0.45, 'slap': 0.5, 'contra': 0.6, 'timpani': 0.6}
DRUMS = 0.4


def cached(url):
    return CACHE / (hashlib.md5(url.encode()).hexdigest() + os.path.splitext(url)[1])


def download(urls):
    CACHE.mkdir(parents=True, exist_ok=True)
    missing = [url for url in dict.fromkeys(urls) if not cached(url).exists()]
    if missing:
        config = CACHE / 'curl.cfg'
        config.write_text(''.join(f'url = "{url}"\noutput = "{cached(url)}"\n' for url in missing))
        subprocess.run(['curl', '-sS', '-f', '--parallel', '--parallel-max', '12', '-K', config], check=True)


def load(url):
    # Un solo canal: sumar los dos lados de una grabación ancha borra unas notas y refuerza otras.
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', cached(url), '-af', 'pan=mono|c0=c0', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def onset(x, level=0.04):
    first = int(np.argmax(np.abs(x) > level * np.abs(x).max()))
    return x[max(0, first - int(0.003 * SR)):]


def weighted(x, share):
    """Volumen percibido, a grandes rasgos: los graves cuentan menos. `share`: 100 mira el momento más fuerte."""
    y = sosfilt(butter(2, 180, 'highpass', fs=SR, output='sos'), x)
    size = int(0.12 * SR)
    blocks = [np.sqrt(np.mean(y[i:i + size] ** 2)) for i in range(0, max(1, len(y) - size), size // 2)]
    return float(np.percentile(blocks, share)) + 1e-6


def fade_out(x, seconds):
    size = min(len(x), int(seconds * SR))
    x[-size:] *= np.cos(np.linspace(0, np.pi / 2, size)) ** 2
    return x


def steadied(x):
    """Empareja el volumen de una nota sostenida: al repetirse, cualquier oleaje se nota."""
    size = int(0.09 * SR)
    window = np.hanning(size) / np.hanning(size).sum()
    level = np.sqrt(np.convolve(x ** 2, window, 'same')) + 1e-5
    body = np.median(level[int(0.4 * SR):int(2.2 * SR)])
    correction = np.clip((body / level) ** 0.75, 0.4, 2.6)
    # El ataque queda como fue grabado.
    entry = np.clip((np.arange(len(x)) / SR - 0.18) / 0.3, 0, 1)
    return x * (1 + (correction - 1) * entry)


def looped(x, seconds):
    """Busca dos puntos que se parezcan y funde uno en el otro. Devuelve el sonido y el tramo, en segundos."""
    start, fade, tail = int(min(LOOP_FROM_S, seconds - 1) * SR), int(LOOP_FADE_S * SR), int(LOOP_TAIL_S * SR)
    window = 2048
    mould = x[start - window:start]
    best, end = -2.0, 0
    for at in range(start + int(0.7 * SR), min(int(seconds * SR), len(x) - 1), 2):
        piece = x[at - window:at]
        score = float(np.dot(mould, piece) / (np.linalg.norm(mould) * np.linalg.norm(piece) + 1e-9))
        if score > best:
            best, end = score, at
    ramp = np.linspace(0, 1, fade)
    # Si las ondas van juntas, la suma es directa; si no, se conserva la energía.
    fall, rise = (1 - ramp, ramp) if best > 0.5 else (np.cos(ramp * np.pi / 2), np.sin(ramp * np.pi / 2))
    y = x[:end].copy()
    y[end - fade:end] = x[end - fade:end] * fall + x[start - fade:start] * rise
    return np.concatenate([y, x[start:start + tail]]), start / SR, end / SR, best


def punch(x, amount):
    """Cuerpo y pegada para la percusión: realza el golpe y redondea los picos."""
    x = x / np.abs(x).max()
    if amount:
        low = sosfilt(butter(2, 110, 'lowpass', fs=SR, output='sos'), x)
        x = np.tanh((x + low * 0.6) * (1 + amount)) / np.tanh(1 + amount)
    return x / np.abs(x).max()


def encode(x, kbps):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k',
                           '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout


def assemble(pieces):
    """Une los sonidos en una tira con la marca al principio. `pieces`: (clave, sonido, tramo o None)."""
    mark = np.zeros(int(MARK_S * SR))
    burst = np.hanning(64) * np.cos(np.arange(-32, 32) * 2 * np.pi * 3000 / SR)
    mark[:64] = burst * 0.95
    strip, zones, at = [mark], [], len(mark)
    for key, sound, span in pieces:
        # Los tiempos se cuentan desde el centro de la marca.
        zones.append([key, round((at - 32) / SR, 5), round(len(sound) / SR, 5), *([round(value, 5) for value in span] if span else [])])
        strip += [sound, np.zeros(int(GAP_S * SR))]
        at += len(sound) + int(GAP_S * SR)
    return np.concatenate(strip), zones


def pitched(name, wanted):
    source, first, last, step, seconds, sustains = PITCHED[name]
    keys = list(range(first, last, step)) + [last]
    if wanted is not None:
        # Solo las grabaciones más cercanas a una nota que se toca.
        keys = sorted({min(keys, key=lambda key: abs(key - note)) for note in wanted})
    pieces = []
    for key in keys:
        x = onset(load(FLUID.format(name=source, note=f'{NAMES[key % 12]}{key // 12 - 1}')))
        x *= HELD / weighted(x[:int(1.6 * SR)], 80) if sustains else STRUCK / weighted(x[:SR], 100)
        if sustains:
            x, start, end, _ = looped(steadied(x), seconds)
            pieces.append((key, x, (start, end)))
        else:
            pieces.append((key, fade_out(x[:int(seconds * SR)], 0.3), None))
    return pieces


def hit(name):
    seconds, mics, amount = HITS[name]
    sounds = [(load(url), level) for url, level in mics]
    size = max(len(sound) for sound, _ in sounds)
    mix = sum(np.pad(sound, (0, size - len(sound))) * level for sound, level in sounds)
    gentle = name in ('swell', 'bowed', 'chimes')
    x = (mix if gentle else onset(mix, 0.08))[:int(seconds * SR)]
    return punch(fade_out(x, min(0.3, seconds * 0.45)), amount)


def main():
    use = json.loads(Path(sys.argv[sys.argv.index('--uso') + 1]).read_text()) if '--uso' in sys.argv else None
    names = [name for name in PITCHED if use is None or use['notes'].get(name)]
    hits = [name for name in HITS if use is None or name in use['hits']]
    download([FLUID.format(name=PITCHED[name][0], note=f'{NAMES[key % 12]}{key // 12 - 1}')
              for name in names for key in [*range(PITCHED[name][1], PITCHED[name][2], PITCHED[name][3]), PITCHED[name][2]]]
             + [url for name in hits for url, _ in HITS[name][1]])
    blob, index = b'', {}
    for name in names:
        strip, zones = assemble(pitched(name, use['notes'][name] if use else None))
        peak = np.abs(strip[int(MARK_S * SR):]).max() / 0.92
        strip[int(MARK_S * SR):] /= peak
        data = encode(strip, 48)
        index[name] = {'at': len(blob), 'size': len(data), 'gain': round(float(peak) * LOW.get(name, 1), 4), 'zones': zones}
        blob += data
    strip, zones = assemble([(name, hit(name) * 0.92, None) for name in hits])
    data = encode(strip, 64)
    index['drums'] = {'at': len(blob), 'size': len(data), 'gain': DRUMS, 'zones': zones}
    blob += data
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'instruments.bin').write_bytes(blob)
    (OUT / 'instruments.json').write_text(json.dumps(index, separators=(',', ':')))
    print(f'{len(names)} instrumentos, {len(hits)} golpes, {len(blob) / 1e6:.2f} MB')


if __name__ == '__main__':
    main()
