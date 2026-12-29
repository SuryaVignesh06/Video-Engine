"""Procedural 3D .cube LUT generator tailored to the 4 Master Design Archetypes.

Produces broadcast-ready 33x33x33 3D LUTs for FFmpeg's `lut3d` filter so A-roll
talking-head footage shares exact color harmony with Remotion graphics layers.
"""

from __future__ import annotations

from collections.abc import Callable
from pathlib import Path

import numpy as np

from engine.config import LUTS_DIR

LUT_SIZE = 33


def _smooth_s_curve(x: np.ndarray, contrast: float) -> np.ndarray:
    """Gentle filmic S-curve centered at 0.5."""
    shifted = np.clip(x, 0.0, 1.0)
    return np.clip(0.5 + (shifted - 0.5) * contrast - 0.035 * np.sin(2 * np.pi * shifted), 0.0, 1.0)


def _saturation(rgb: np.ndarray, amount: float) -> np.ndarray:
    luma = (0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2])[..., None]
    return np.clip(luma + (rgb - luma) * amount, 0.0, 1.0)


def _grade_clean_saas(rgb: np.ndarray) -> np.ndarray:
    """High-key crisp neutral look with lifted clean shadows & cool slate midtones."""
    out = _smooth_s_curve(rgb, 1.06)
    out = out * 0.96 + 0.025  # Gentle clean lift
    luma = (0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2])
    shadow_mask = np.clip(1.0 - luma * 1.6, 0.0, 1.0)
    out[..., 2] += 0.018 * shadow_mask  # Subtle cool slate shadow
    out = _saturation(out, 1.04)
    return np.clip(out, 0.0, 1.0)


def _grade_editorial_aura(rgb: np.ndarray) -> np.ndarray:
    """Deep obsidian blacks, warm luminous skin highlights, cobalt/magenta shadow kiss."""
    out = np.power(np.clip(rgb, 0.0, 1.0), 1.07)
    out = _smooth_s_curve(out, 1.15)
    luma = (0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2])
    sh = np.clip(1.0 - luma * 1.8, 0.0, 1.0)
    hi = np.clip((luma - 0.45) * 1.6, 0.0, 1.0)
    out[..., 0] += 0.025 * hi - 0.010 * sh
    out[..., 1] += 0.005 * hi - 0.015 * sh
    out[..., 2] += 0.042 * sh - 0.008 * hi
    out = _saturation(out, 1.08)
    return np.clip(out, 0.0, 1.0)


def _grade_dark_3d_data(rgb: np.ndarray) -> np.ndarray:
    """Midnight indigo shadows with crisp cool-cyan highlight separation."""
    out = _smooth_s_curve(rgb, 1.12)
    luma = (0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2])
    sh = np.clip(1.0 - luma * 1.7, 0.0, 1.0)
    hi = np.clip((luma - 0.5) * 1.8, 0.0, 1.0)
    out[..., 0] += 0.015 * sh - 0.008 * hi
    out[..., 1] -= 0.012 * sh
    out[..., 2] += 0.048 * sh + 0.016 * hi
    out = _saturation(out, 1.05)
    return np.clip(out, 0.0, 1.0)


def _grade_kinetic_agency(rgb: np.ndarray) -> np.ndarray:
    """Punchy high-contrast editorial look built for vibrant showreel cuts."""
    out = _smooth_s_curve(rgb, 1.20)
    out = _saturation(out, 1.16)
    luma = (0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2])
    hi = np.clip((luma - 0.55) * 1.8, 0.0, 1.0)
    out[..., 0] += 0.018 * hi
    out[..., 2] += 0.012 * (1.0 - hi)
    return np.clip(out, 0.0, 1.0)


def _grade_cinematic_tungsten_teal(rgb: np.ndarray) -> np.ndarray:
    """Classic cinema warm/cool separation: 3000K warm skin, 5200K slate-teal shadows, lifted 0.03 film toe."""
    # Filmic toe lift (never crushed digital zero) + soft highlight roll-off
    x = np.clip(rgb, 0.0, 1.0)
    toe = 0.03
    out = toe + (1.0 - toe) * _smooth_s_curve(x, 1.12)
    # Soft shoulder compression above 0.78 to mimic cinema negative roll-off
    hi_mask = out > 0.78
    out[hi_mask] = 0.78 + (out[hi_mask] - 0.78) * 0.72
    luma = 0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2]
    sh = np.clip(1.0 - luma * 1.9, 0.0, 1.0)
    mid_hi = np.clip((luma - 0.38) * 1.45, 0.0, 1.0) * np.clip(1.0 - (luma - 0.85) * 3.0, 0.25, 1.0)
    # Cool slate-teal shadows
    out[..., 0] -= 0.028 * sh
    out[..., 1] += 0.006 * sh
    out[..., 2] += 0.038 * sh
    # Warm tungsten skin & practical highlights
    out[..., 0] += 0.032 * mid_hi
    out[..., 1] += 0.010 * mid_hi
    out[..., 2] -= 0.022 * mid_hi
    out = _saturation(out, 0.96)
    return np.clip(out, 0.0, 1.0)


def _grade_cinematic_noir_amber(rgb: np.ndarray) -> np.ndarray:
    """Moody 8:1 Rembrandt cinema grade: deep 0.025 toe, restrained saturation, warm amber highlights."""
    x = np.clip(rgb, 0.0, 1.0)
    toe = 0.025
    out = toe + (1.0 - toe) * np.power(_smooth_s_curve(x, 1.24), 1.06)
    luma = 0.2126 * out[..., 0] + 0.7152 * out[..., 1] + 0.0722 * out[..., 2]
    sh = np.clip(1.0 - luma * 2.0, 0.0, 1.0)
    hi = np.clip((luma - 0.45) * 1.65, 0.0, 1.0)
    out[..., 0] += 0.036 * hi - 0.016 * sh
    out[..., 1] += 0.014 * hi - 0.010 * sh
    out[..., 2] -= 0.026 * hi - 0.018 * sh
    out = _saturation(out, 0.88)
    return np.clip(out, 0.0, 1.0)


LUT_BUILDERS: dict[str, Callable[[np.ndarray], np.ndarray]] = {
    "clean_saas": _grade_clean_saas,
    "editorial_aura": _grade_editorial_aura,
    "dark_3d_data": _grade_dark_3d_data,
    "kinetic_agency": _grade_kinetic_agency,
    "cinematic_film": _grade_cinematic_tungsten_teal,
    "cinematic_noir_amber": _grade_cinematic_noir_amber,
}


def write_cube_lut(path: Path, title: str, transform: Callable[[np.ndarray], np.ndarray], size: int = LUT_SIZE) -> Path:
    """Generate and write a standard Adobe .cube 3D LUT file (R fastest)."""
    axis = np.linspace(0.0, 1.0, size, dtype=np.float64)
    b, g, r = np.meshgrid(axis, axis, axis, indexing="ij")
    grid = np.stack([r, g, b], axis=-1).reshape(-1, 3)
    graded = transform(grid)

    lines = [
        f'TITLE "{title}"',
        f"LUT_3D_SIZE {size}",
        "DOMAIN_MIN 0.0 0.0 0.0",
        "DOMAIN_MAX 1.0 1.0 1.0",
        "",
    ]
    for rv, gv, bv in graded:
        lines.append(f"{rv:.6f} {gv:.6f} {bv:.6f}")

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path


def generate_all_luts(out_dir: Path = LUTS_DIR) -> list[Path]:
    """Generate 3D LUTs for all 4 Master Design Archetypes."""
    written: list[Path] = []
    for name, fn in LUT_BUILDERS.items():
        path = out_dir / f"{name}.cube"
        written.append(write_cube_lut(path, f"Antigravity_{name}", fn))
    return written
