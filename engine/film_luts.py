"""Film LUTs made for footage of people: 33-point .cube files in assets/luts/.

    python -m engine.film_luts            write them all and check them

Each one is a small film print worked out in OKLCh, where light, colour strength and hue can be moved one at a time:
rich colours get darker like dye does (not neon), highlights lose colour, shadows and highlights lean two ways, and
hues are pulled together. Skin has its own window (hue 25 to 80 degrees): it takes only a small part of any lean.
The files also open in Premiere, Resolve and CapCut. Input is normal video (Rec.709 / sRGB).
"""

from __future__ import annotations

from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "assets" / "luts"
N = 33

# con: S-curve. toe/top: black floor and white ceiling. sat: colour strength. dye: how much rich colour darkens.
# low/high: (hue, amount) the shadows and highlights lean to. pull: [(from hue, to hue, target, how much)].
FILM = {
    "film-print": dict(con=0.72, toe=0.035, top=0.965, sat=1.04, dye=0.30, low=(215, 0.020), high=(80, 0.016), pull=[(100, 160, 135, 0.25), (200, 280, 238, 0.35)]),
    "teal-orange": dict(con=0.85, toe=0.025, top=0.975, sat=1.08, dye=0.24, low=(212, 0.034), high=(66, 0.022), pull=[(110, 300, 208, 0.65), (20, 110, 58, 0.30)]),
    "golden-hour": dict(con=0.52, toe=0.035, top=0.98, sat=1.06, dye=0.20, low=(45, 0.012), high=(78, 0.042), pull=[(90, 160, 108, 0.45)]),
    "night-blue": dict(con=0.90, toe=0.022, top=0.90, sat=0.80, dye=0.30, low=(255, 0.046), high=(235, 0.012), pull=[(120, 320, 248, 0.55)]),
    "bleach": dict(con=1.10, toe=0.018, top=0.965, sat=0.46, dye=0.10, low=(235, 0.010), high=(95, 0.006), pull=[]),
    "pastel": dict(con=0.12, toe=0.085, top=0.985, sat=0.86, dye=0.04, low=(300, 0.014), high=(75, 0.014), pull=[(100, 160, 165, 0.30)]),
    "emerald": dict(con=0.80, toe=0.028, top=0.955, sat=0.88, dye=0.28, low=(168, 0.032), high=(88, 0.018), pull=[(90, 260, 172, 0.45)]),
    "silver": dict(con=1.00, toe=0.026, top=0.97, sat=0.0, dye=0.0, low=(0, 0.0), high=(0, 0.0), pull=[]),
}

_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
_I1, _I2 = np.linalg.inv(_M1), np.linalg.inv(_M2)


def to_lab(rgb: np.ndarray) -> np.ndarray:
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((np.maximum(rgb, 0) + 0.055) / 1.055) ** 2.4)
    return np.cbrt(lin @ _M1.T) @ _M2.T


def _linear(lab: np.ndarray) -> np.ndarray:
    return ((lab @ _I2.T) ** 3) @ _I1.T


def to_rgb(lab: np.ndarray) -> np.ndarray:
    """Back to video. Colours that do not fit lose colour, never hue or light."""
    lo, hi = np.zeros(lab.shape[:-1]), np.ones(lab.shape[:-1])
    for _ in range(14):
        mid = (lo + hi) / 2
        lin = _linear(np.concatenate([lab[..., :1], lab[..., 1:] * mid[..., None]], -1))
        ok = ((lin > -2e-4) & (lin < 1 + 2e-4)).all(-1)
        lo, hi = np.where(ok, mid, lo), np.where(ok, hi, mid)
    lin = np.clip(_linear(np.concatenate([lab[..., :1], lab[..., 1:] * lo[..., None]], -1)), 0, 1)
    return np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)


def _window(h: np.ndarray, a: float, b: float, soft: float) -> np.ndarray:
    return np.clip((h - a + soft) / soft, 0, 1) * np.clip((b + soft - h) / soft, 0, 1)


def film(rgb: np.ndarray, k: dict) -> np.ndarray:
    # light first, on a display-like scale, so the grey ramp stays smooth and rising
    lab = to_lab(rgb)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    C, h = np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360
    skin = _window(h, 30, 75, 14) * np.clip((C - 0.02) / 0.03, 0, 1) * np.clip((0.21 - C) / 0.05, 0, 1)
    s = L + k["con"] * L * (1 - L) * (2 * L - 1.08)  # the S turns just above skin's own light, so faces do not sink
    s = np.where(s > 0.82, 0.82 + (s - 0.82) * (1 - 0.18 * np.clip((s - 0.82) / 0.18, 0, 1)), s)
    lo, hi = np.cbrt((k["toe"] + 0.055) / 1.055) ** 2.4, np.cbrt(((k["top"] + 0.055) / 1.055) ** 2.4)
    s = np.clip(lo * (1 - s) ** 2 + s * hi, 0, 1)
    # hues pulled together
    for f, t, target, how in k["pull"]:
        w = _window(h, f, t, 22) * how * (1 - 0.8 * skin)
        h = h + (target - h) * w
    # colour: less in deep shadow and in highlights; rich colour gets denser
    sat = k["sat"] * (1 - 0.35 * np.clip((s - 0.8) / 0.2, 0, 1)) * (1 - 0.3 * np.clip((0.25 - s) / 0.25, 0, 1))
    C2 = C * (sat * (1 - 0.35 * skin) + 0.35 * skin * (1.0 if k["sat"] > 0 else 0.0))
    C2 = C2 / (1 + np.maximum(C2 - 0.12, 0) * 1.6)
    s = s * (1 - k["dye"] * np.clip(C2 - 0.05, 0, 1) * (1 - 0.7 * skin))
    r = np.radians(h)
    a2, b2 = C2 * np.cos(r), C2 * np.sin(r)
    keep = 1 - 0.65 * skin
    for (hue, amount), w in ((k["low"], np.clip(1 - s / 0.62, 0, 1) ** 0.8 * np.clip((s - 0.1) / 0.25, 0, 1)), (k["high"], np.clip((s - 0.42) / 0.4, 0, 1) * np.clip((1.02 - s) / 0.12, 0, 1))):
        a2 = a2 + np.cos(np.radians(hue)) * amount * w * keep
        b2 = b2 + np.sin(np.radians(hue)) * amount * w * keep
    return to_rgb(np.stack([s, a2, b2], -1))


def grid() -> np.ndarray:
    v = np.linspace(0, 1, N)
    b, g, r = np.meshgrid(v, v, v, indexing="ij")
    return np.stack([r, g, b], -1).reshape(-1, 3)


def write(path: Path, table: np.ndarray, title: str) -> None:
    path.write_text(f'TITLE "{title}"\nLUT_3D_SIZE {N}\n' + "\n".join("%.6f %.6f %.6f" % tuple(x) for x in np.clip(table, 0, 1)) + "\n", encoding="ascii")


def read(path: Path) -> tuple[np.ndarray, int]:
    size, rows = 0, []
    for line in path.read_text(encoding="utf-8", errors="ignore").splitlines():
        p = line.split()
        if p and p[0] == "LUT_3D_SIZE":
            size = int(p[1])
        elif len(p) == 3 and p[0][0] in "-0123456789.":
            rows.append([float(x) for x in p])
    if not size or len(rows) != size**3:
        raise SystemExit(f"{path} is not a 3D .cube LUT")
    return np.array(rows), size


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    skins = np.array([[0.95, 0.80, 0.72], [0.87, 0.68, 0.56], [0.76, 0.56, 0.44], [0.61, 0.42, 0.37], [0.45, 0.30, 0.23], [0.30, 0.19, 0.15]])
    ramp = np.repeat(np.linspace(0, 1, 256)[:, None], 3, 1)
    for name, k in FILM.items():
        write(OUT / f"{name}.cube", film(grid(), k), name)
        L = to_lab(film(ramp, k))[:, 0]
        x, y = to_lab(skins), to_lab(film(skins, k))
        hue = lambda q: np.degrees(np.arctan2(q[:, 2], q[:, 1]))  # noqa: E731
        turn = np.abs(hue(y) - hue(x)).max() if k["sat"] else 0
        print(f"{name:12} greys rise {'yes' if (np.diff(L) > -1e-4).all() else 'NO '}   black {film(ramp[:1], k)[0].max():.3f}  white {film(ramp[-1:], k)[0].min():.3f}   skin hue moves at most {turn:4.1f} deg, light {np.abs(y[:, 0] - x[:, 0]).max():.3f}")


if __name__ == "__main__":
    main()
