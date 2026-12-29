"""Engine configuration, hardware profile, and directory constants."""

from __future__ import annotations

from pathlib import Path
from typing import Literal

ROOT_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT_DIR / "models"
ASSETS_DIR = ROOT_DIR / "assets"
SFX_DIR = ASSETS_DIR / "sfx"
SFX_PACK_DIR = SFX_DIR / "pack_ayen_media"
SFX_CATALOG_PATH = SFX_DIR / "catalog.json"
LUTS_DIR = ASSETS_DIR / "luts"
PROJECTS_DIR = ROOT_DIR / "projects"
PUBLIC_DIR = ROOT_DIR / "public"
OUTPUT_DIR = ROOT_DIR / "output"

RVM_MODEL_PATH = MODELS_DIR / "rvm_mobilenetv3_fp32.onnx"

ArchetypeId = Literal[
    "clean_saas",
    "editorial_aura",
    "dark_3d_data",
    "kinetic_agency",
    "cinematic_film",
]

RESOLUTION_PRESETS: dict[str, tuple[int, int]] = {
    "1080p": (1920, 1080),
    "4k": (3840, 2160),
    "vertical_1080p": (1080, 1920),
    "vertical_4k": (2160, 3840),
}

DEFAULT_FPS = 60
DEFAULT_SAMPLE_RATE = 48000
DEFAULT_SILENCE_THRESHOLD_SEC = 0.35
DEFAULT_SILENCE_DB = -36.0
DEFAULT_CUT_PAD_SEC = 0.06  # Natural J/L-cut conversational cushion
TARGET_LUFS = -14.0
BGM_DUCK_DB = -24.0
BGM_SWELL_DB = -12.0
SFX_GAIN_MIN_DB = -18.0
SFX_GAIN_MAX_DB = -12.0

FILLER_WORDS = frozenset(
    {
        "um",
        "uh",
        "umm",
        "uhh",
        "erm",
        "ah",
        "hmm",
        "er",
    }
)


def ensure_dirs() -> None:
    """Create required workspace directories if missing."""
    for d in (MODELS_DIR, SFX_DIR, LUTS_DIR, PROJECTS_DIR, PUBLIC_DIR, OUTPUT_DIR):
        d.mkdir(parents=True, exist_ok=True)
