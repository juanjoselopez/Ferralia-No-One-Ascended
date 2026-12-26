"""Ruido que se repite cada 640 px, para que ningún fondo muestre la costura."""
from functools import lru_cache

import numpy as np

W, H = 640, 360


def smooth(t):
    return t * t * (3 - 2 * t)


def lattice(seed, cols, rows):
    return np.random.default_rng(seed).random((rows + 2, cols))


def value(seed, cols, cell_h, h=H, w=W):
    """Ruido suave: `cols` celdas a lo ancho y celdas de `cell_h` px de alto."""
    rows = int(h / cell_h) + 2
    grid = lattice(seed, cols, rows)
    x, y = np.arange(w) * cols / w, np.arange(h) / cell_h
    xi, yi = x.astype(int), y.astype(int)
    fx, fy = smooth(x - xi)[None, :], smooth(y - yi)[:, None]
    a, b = grid[yi][:, xi % cols], grid[yi][:, (xi + 1) % cols]
    c, d = grid[yi + 1][:, xi % cols], grid[yi + 1][:, (xi + 1) % cols]
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy).astype(np.float32)


@lru_cache(maxsize=256)
def fbm(seed, cols=8, squash=1.0, octaves=5, gain=.5):
    """Suma de octavas en 0..1. `squash` mayor que uno aplasta: sirve para nubes y vetas."""
    out, total, amp = np.zeros((H, W), np.float32), 0, 1
    for k in range(octaves):
        n = cols * 2 ** k
        if n > W // 2:
            break
        out += amp * value(seed * 31 + k, n, max(1.5, W / n / squash))
        total, amp = total + amp, amp * gain
    out /= total
    low, high = np.percentile(out, (1, 99))
    return np.clip((out - low) / (high - low), 0, 1)


@lru_cache(maxsize=64)
def ridge(seed, cols=5, octaves=5, gain=.5):
    """Perfil de una línea de horizonte, en 0..1, que calza en los bordes."""
    out, amp, total = np.zeros(W, np.float32), 1, 0
    for k in range(octaves):
        n = min(cols * 2 ** k, W // 3)
        row = np.random.default_rng(seed * 17 + k).random(n)
        x = np.arange(W) * n / W
        i = x.astype(int)
        f = smooth(x - i)
        out += amp * (row[i % n] * (1 - f) + row[(i + 1) % n] * f)
        total, amp = total + amp, amp * gain
    out /= total
    return (out - out.min()) / (out.max() - out.min())


def cells(seed, cw, ch, stagger=False):
    """Un número al azar por ladrillo, baldosa o plancha."""
    y, x = np.mgrid[0:H, 0:W]
    row = y // ch
    col = ((x + (row % 2) * (cw // 2) * stagger) // cw) % (W // cw)
    return np.random.default_rng(seed).random((H // ch + 1, W // cw + 1))[row, col].astype(np.float32)
