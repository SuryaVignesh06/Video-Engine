"""Style Token JSON & Script-to-Storyboard Beat Sheet schema + generator.

Enforces the Rule of 3-Second Visual Reset (2.5–4.0s visual beats) and emits
JSON consumed directly by the Remotion `TalkingHead16x9` / `TalkingHead9x16`
compositions and the FFmpeg master compositor SFX mixer.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field

from engine.config import ArchetypeId


class ColorTokens(BaseModel):
    background: str
    surface: str
    textPrimary: str
    textMuted: str
    accentPrimary: str
    accentSecondary: str
    gradientStops: list[str]


class TypographyTokens(BaseModel):
    displayFont: str
    bodyFont: str
    monoFont: str
    displayWeight: int
    trackingDisplay: str
    uppercaseMeta: bool = True


class SurfaceTokens(BaseModel):
    borderRadiusCard: int
    borderRadiusPill: int = 9999
    glassBlurPx: int
    shadowStyle: str
    glowIntensity: float = Field(ge=0.0, le=1.0)
    grainOpacity: float = Field(ge=0.0, le=0.1)


class MotionTokens(BaseModel):
    averageShotLengthSec: float
    springStiffness: int
    springDamping: int
    springMass: float
    exitBezier: tuple[float, float, float, float] = (0.7, 0.0, 0.84, 0.0)
    entranceBezier: tuple[float, float, float, float] = (0.16, 1.0, 0.3, 1.0)
    transitionStyle: Literal["whip_pan", "macro_zoom", "aura_morph", "hard_beat_cut"]
    shutterMotionBlur: bool = True


class StyleTokens(BaseModel):
    archetype: ArchetypeId
    name: str
    colors: ColorTokens
    typography: TypographyTokens
    surface: SurfaceTokens
    motion: MotionTokens


ARCHETYPE_PRESETS: dict[ArchetypeId, StyleTokens] = {
    "clean_saas": StyleTokens(
        archetype="clean_saas",
        name="Clean Tactile SaaS & UI Storytelling",
        colors=ColorTokens(
            background="#FAFAFA",
            surface="#FFFFFF",
            textPrimary="#111827",
            textMuted="#6B7280",
            accentPrimary="#2563EB",
            accentSecondary="#FF5A1F",
            gradientStops=["#2563EB", "#10B981", "#FF5A1F"],
        ),
        typography=TypographyTokens(
            displayFont="Plus Jakarta Sans",
            bodyFont="Inter",
            monoFont="JetBrains Mono",
            displayWeight=800,
            trackingDisplay="-0.03em",
        ),
        surface=SurfaceTokens(
            borderRadiusCard=22,
            glassBlurPx=20,
            shadowStyle="0 20px 40px -15px rgba(0,0,0,0.08)",
            glowIntensity=0.22,
            grainOpacity=0.025,
        ),
        motion=MotionTokens(
            averageShotLengthSec=3.2,
            springStiffness=220,
            springDamping=24,
            springMass=0.9,
            transitionStyle="macro_zoom",
        ),
    ),
    "editorial_aura": StyleTokens(
        archetype="editorial_aura",
        name="High-Fashion Editorial & Tactile Aura",
        colors=ColorTokens(
            background="#050507",
            surface="rgba(20, 20, 24, 0.75)",
            textPrimary="#FAFAFA",
            textMuted="#A1A1AA",
            accentPrimary="#3B82F6",
            accentSecondary="#EC4899",
            gradientStops=["#2563EB", "#EC4899", "#F97316", "#A78BFA"],
        ),
        typography=TypographyTokens(
            displayFont="Syne",
            bodyFont="Playfair Display",
            monoFont="JetBrains Mono",
            displayWeight=800,
            trackingDisplay="-0.04em",
        ),
        surface=SurfaceTokens(
            borderRadiusCard=20,
            glassBlurPx=24,
            shadowStyle="0 28px 64px -20px rgba(0,0,0,0.7)",
            glowIntensity=0.72,
            grainOpacity=0.035,
        ),
        motion=MotionTokens(
            averageShotLengthSec=2.8,
            springStiffness=190,
            springDamping=22,
            springMass=0.95,
            transitionStyle="aura_morph",
        ),
    ),
    "dark_3d_data": StyleTokens(
        archetype="dark_3d_data",
        name="3D Dark-Space Data & Glassmorphism",
        colors=ColorTokens(
            background="#0B0719",
            surface="#160E30",
            textPrimary="#F8FAFC",
            textMuted="#94A3B8",
            accentPrimary="#7C3AED",
            accentSecondary="#10B981",
            gradientStops=["#7C3AED", "#38BDF8", "#10B981"],
        ),
        typography=TypographyTokens(
            displayFont="Plus Jakarta Sans",
            bodyFont="Inter",
            monoFont="JetBrains Mono",
            displayWeight=800,
            trackingDisplay="-0.025em",
        ),
        surface=SurfaceTokens(
            borderRadiusCard=20,
            glassBlurPx=24,
            shadowStyle="0 24px 60px -15px rgba(124,58,237,0.32)",
            glowIntensity=0.65,
            grainOpacity=0.03,
        ),
        motion=MotionTokens(
            averageShotLengthSec=3.0,
            springStiffness=200,
            springDamping=23,
            springMass=0.9,
            transitionStyle="macro_zoom",
        ),
    ),
    "cinematic_film": StyleTokens(
        archetype="cinematic_film",
        name="Cinematic Film & Motivated Lighting",
        colors=ColorTokens(
            background="#0D0D10",
            surface="rgba(12, 12, 16, 0.65)",
            textPrimary="#F4EFE6",
            textMuted="#A6A095",
            accentPrimary="#D6A76C",
            accentSecondary="#6C8EA4",
            gradientStops=["#0D0D10", "#1E2A33", "#D6A76C"],
        ),
        typography=TypographyTokens(
            displayFont="Montserrat",
            bodyFont="Playfair Display",
            monoFont="JetBrains Mono",
            displayWeight=600,
            trackingDisplay="0.16em",
        ),
        surface=SurfaceTokens(
            borderRadiusCard=8,
            glassBlurPx=20,
            shadowStyle="0 24px 60px -18px rgba(0,0,0,0.78)",
            glowIntensity=0.28,
            grainOpacity=0.032,
        ),
        motion=MotionTokens(
            averageShotLengthSec=4.0,
            springStiffness=110,
            springDamping=28,
            springMass=1.2,
            entranceBezier=(0.16, 1.0, 0.3, 1.0),
            exitBezier=(0.45, 0.0, 0.55, 1.0),
            transitionStyle="aura_morph",
            shutterMotionBlur=False,
        ),
    ),
    "kinetic_agency": StyleTokens(
        archetype="kinetic_agency",
        name="Kinetic Agency Showreel & High-Energy Cuts",
        colors=ColorTokens(
            background="#09090B",
            surface="#18181B",
            textPrimary="#FFFFFF",
            textMuted="#D4D4D8",
            accentPrimary="#22C55E",
            accentSecondary="#F97316",
            gradientStops=["#22C55E", "#F97316", "#38BDF8"],
        ),
        typography=TypographyTokens(
            displayFont="Syne",
            bodyFont="Inter",
            monoFont="JetBrains Mono",
            displayWeight=800,
            trackingDisplay="-0.04em",
        ),
        surface=SurfaceTokens(
            borderRadiusCard=16,
            glassBlurPx=18,
            shadowStyle="0 24px 50px -18px rgba(0,0,0,0.65)",
            glowIntensity=0.5,
            grainOpacity=0.032,
        ),
        motion=MotionTokens(
            averageShotLengthSec=2.5,
            springStiffness=260,
            springDamping=20,
            springMass=0.8,
            transitionStyle="whip_pan",
        ),
    ),
}


class SfxCue(BaseModel):
    name: str
    timeSec: float
    gainDb: float = Field(default=-14.0, ge=-30.0, le=-6.0)


class StoryboardBeat(BaseModel):
    id: str
    startSec: float
    endSec: float
    aRollState: Literal["full", "punch_in", "pip", "hidden"]
    zoomScale: float = 1.0
    behindSubjectTitle: str | None = None
    behindSubjectSubtitle: str | None = None
    foregroundUi: Literal["none", "glass_stat", "waveform", "cursor_cta", "caption_focus", "word_wall"] = "caption_focus"
    metricLabel: str | None = None
    metricValue: str | None = None
    captionText: str
    transition: Literal["cut", "whip_pan", "macro_zoom", "aura_morph", "mask_wipe"] = "cut"
    audioLeadSec: float = 0.0  # J-cut: lead new scene with sound (0.3s-1.0s)
    audioTailSec: float = 0.0  # L-cut: carry dialogue over next visual
    microPauseSec: float = 0.0  # Breathing room after emotional lines (0.2s-0.5s)
    goboStyle: Literal["none", "blinds", "foliage", "slash"] = "none"
    letterbox: bool = False
    sfx: list[SfxCue] = Field(default_factory=list)


class BeatSheet(BaseModel):
    projectTitle: str
    archetype: ArchetypeId
    fps: int = 60
    width: int = 1920
    height: int = 1080
    totalDurationSec: float
    aRollPath: str | None = None
    mattePath: str | None = None
    beats: list[StoryboardBeat]


def generate_beat_sheet_from_transcript(
    transcript_json: dict,
    project_title: str = "Antigravity Edit",
    archetype: ArchetypeId = "editorial_aura",
    target_beat_sec: float = 3.0,
    width: int = 1920,
    height: int = 1080,
    fps: int = 60,
) -> BeatSheet:
    """Group WhisperX/faster-whisper word timestamps into 2.5–4s visual beats."""
    words = transcript_json.get("words", [])
    duration = float(transcript_json.get("duration_sec", 0.0))
    if not words:
        raise ValueError("Transcript contains no word-level timestamps.")

    beats: list[StoryboardBeat] = []
    bucket: list[dict] = []
    beat_start = float(words[0]["start"])

    def flush(end_sec: float, idx: int) -> None:
        nonlocal bucket, beat_start
        text = " ".join(w["word"].strip() for w in bucket).strip()
        if not text:
            return
        # Cycle visual states to enforce the Rule of 3-Second Visual Reset
        pattern = idx % 4
        if pattern == 0:
            a_roll, zoom, fg, tr = "full", 1.0, "caption_focus", "aura_morph" if idx > 0 else "cut"
            behind = bucket[0]["word"].strip(".,!?;:").upper()
            sfx = (
                [SfxCue(name="ground_crack", timeSec=beat_start, gainDb=-12.0)]
                if idx == 0
                else [SfxCue(name="sand_shift", timeSec=beat_start, gainDb=-11.5)]
            )
        elif pattern == 1:
            a_roll, zoom, fg, tr = "punch_in", 1.15, "glass_stat", "cut"
            behind = None
            sfx = [SfxCue(name="ground_pulse", timeSec=beat_start + 0.02, gainDb=-11.0)]
        elif pattern == 2:
            a_roll, zoom, fg, tr = "full", 1.04, "waveform", "whip_pan"
            behind = " ".join(w["word"].strip(".,!?;:").upper() for w in bucket[:2])
            sfx = [SfxCue(name="storm_wall", timeSec=beat_start, gainDb=-11.0)]
        else:
            a_roll, zoom, fg, tr = "punch_in", 1.12, "cursor_cta", "macro_zoom"
            behind = None
            sfx = [SfxCue(name="shield_flicker", timeSec=beat_start + 0.35, gainDb=-14.5)]

        beats.append(
            StoryboardBeat(
                id=f"beat_{idx + 1:03d}",
                startSec=round(beat_start, 3),
                endSec=round(end_sec, 3),
                aRollState=a_roll,
                zoomScale=zoom,
                behindSubjectTitle=behind,
                behindSubjectSubtitle=f"[{idx + 1:02d}]",
                foregroundUi=fg,
                captionText=text,
                transition=tr,
                sfx=sfx,
            )
        )
        bucket = []

    for i, w in enumerate(words):
        bucket.append(w)
        elapsed = float(w["end"]) - beat_start
        is_sentence_end = w["word"].rstrip().endswith((".", "!", "?"))
        if (elapsed >= target_beat_sec and (is_sentence_end or elapsed >= 3.8)) or i == len(words) - 1:
            flush(float(w["end"]), len(beats))
            if i + 1 < len(words):
                beat_start = float(words[i + 1]["start"])

    total = max(duration, beats[-1].endSec if beats else 0.0)
    return BeatSheet(
        projectTitle=project_title,
        archetype=archetype,
        fps=fps,
        width=width,
        height=height,
        totalDurationSec=round(total, 3),
        beats=beats,
    )


def save_json(model: BaseModel, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(model.model_dump(), indent=2), encoding="utf-8")
    return path
