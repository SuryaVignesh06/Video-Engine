"""Procedural studio-grade SFX pack generator (48kHz stereo WAV).

Generates crisp, tactile, broadcast-ready UI and transition SFX locked to the
engine's motion choreography so projects work out-of-the-box with zero missing
audio assets.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

from engine.config import DEFAULT_SAMPLE_RATE, SFX_DIR


def _normalize(audio: np.ndarray, peak_db: float = -3.0) -> np.ndarray:
    peak = float(np.max(np.abs(audio)))
    if peak < 1e-8:
        return audio
    target = 10.0 ** (peak_db / 20.0)
    return audio * (target / peak)


def _stereo(mono: np.ndarray, pan: float = 0.0, width_ms: float = 0.0, sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Convert mono signal to stereo with optional pan (-1..1) and subtle Haas width."""
    angle = (pan + 1.0) * (np.pi / 4.0)
    left = mono * np.cos(angle)
    right = mono * np.sin(angle)
    if width_ms > 0.0:
        shift = int(sr * (width_ms / 1000.0))
        if shift > 0 and shift < len(right):
            right = np.concatenate([np.zeros(shift, dtype=right.dtype), right[:-shift]])
    return np.stack([left, right], axis=-1).astype(np.float32)


def _bandpass(x: np.ndarray, low_hz: float, high_hz: float, sr: int = DEFAULT_SAMPLE_RATE, order: int = 3) -> np.ndarray:
    nyq = sr / 2.0
    low = max(20.0, low_hz) / nyq
    high = min(nyq * 0.95, high_hz) / nyq
    sos = signal.butter(order, [low, high], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def _highpass(x: np.ndarray, cutoff_hz: float, sr: int = DEFAULT_SAMPLE_RATE, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, cutoff_hz / (sr / 2.0), btype="highpass", output="sos")
    return signal.sosfilt(sos, x)


def _lowpass(x: np.ndarray, cutoff_hz: float, sr: int = DEFAULT_SAMPLE_RATE, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, cutoff_hz / (sr / 2.0), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def synth_ui_click(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Crisp tactile mouse/button click (Apple/Linear style)."""
    dur = 0.055
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    rng = np.random.default_rng(101)
    # Short resonant transient + tight mechanical body
    body = np.sin(2 * np.pi * (1850 * np.exp(-t * 90) + 420) * t) * np.exp(-t * 140)
    tick = _highpass(rng.standard_normal(len(t)), 2800, sr) * np.exp(-t * 280)
    tail = np.sin(2 * np.pi * 680 * t) * np.exp(-t * 95) * 0.25
    mono = 0.65 * body + 0.55 * tick + tail
    return _stereo(_normalize(mono, -2.5), width_ms=0.18, sr=sr)


def synth_ui_pop(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Spring-pop notification / reaction counter bubble sound."""
    dur = 0.14
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    freq = 320 + 680 * (1.0 - np.exp(-t * 48))
    phase = 2 * np.pi * np.cumsum(freq) / sr
    env = (1.0 - np.exp(-t * 260)) * np.exp(-t * 28)
    harm = 0.22 * np.sin(phase * 2.0) * np.exp(-t * 45)
    mono = (np.sin(phase) + harm) * env
    return _stereo(_normalize(mono, -3.0), width_ms=0.35, sr=sr)


def synth_toggle_flip(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Dual-transient tactile pill toggle switch click."""
    dur = 0.11
    n = int(sr * dur)
    out = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(202)
    # Initial latch click + settle snap 34ms later
    for offset_s, f0, amp in ((0.0, 1200.0, 0.7), (0.034, 1750.0, 1.0)):
        idx = int(offset_s * sr)
        length = n - idx
        t = np.linspace(0, length / sr, length, endpoint=False)
        body = np.sin(2 * np.pi * f0 * np.exp(-t * 55) * t) * np.exp(-t * 165)
        snap = _bandpass(rng.standard_normal(length), 2000, 7500, sr) * np.exp(-t * 260)
        out[idx:] += amp * (0.65 * body + 0.45 * snap)
    return _stereo(_normalize(out, -3.0), width_ms=0.25, sr=sr)


def synth_whoosh_soft(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Airy silk whoosh for smooth card entrances and macro zooms."""
    dur = 0.42
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(303)
    noise = rng.standard_normal(n)
    # Sweep bandpass in overlapping chunks for smooth spectral glide
    env = np.sin(np.pi * (t / dur)) ** 1.75
    low_band = _bandpass(noise, 180, 900, sr) * np.linspace(1.0, 0.25, n)
    mid_band = _bandpass(noise, 650, 2600, sr) * np.sin(np.pi * (t / dur))
    air_band = _bandpass(noise, 2200, 7200, sr) * np.linspace(0.15, 0.9, n)
    mono = (0.55 * low_band + 0.75 * mid_band + 0.4 * air_band) * env
    # Subtle L→R pan motion
    pan_curve = np.linspace(-0.35, 0.35, n)
    angle = (pan_curve + 1.0) * (np.pi / 4.0)
    stereo = np.stack([mono * np.cos(angle), mono * np.sin(angle)], axis=-1)
    return _normalize(stereo, -3.0).astype(np.float32)


def synth_whip_pan(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Tight, high-velocity whip-pan transition whoosh (Archetype D)."""
    dur = 0.24
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    noise = rng.standard_normal(n)
    env = np.exp(-((t - 0.09) / 0.055) ** 2)
    body = _bandpass(noise, 300, 4800, sr, order=4) * env
    punch = np.sin(2 * np.pi * (210 * np.exp(-t * 18) + 65) * t) * np.exp(-t * 22) * 0.4
    mono = body + punch
    pan_curve = np.linspace(-0.7, 0.7, n)
    angle = (pan_curve + 1.0) * (np.pi / 4.0)
    stereo = np.stack([mono * np.cos(angle), mono * np.sin(angle)], axis=-1)
    return _normalize(stereo, -2.5).astype(np.float32)


def synth_sub_impact(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Deep cinematic sub-bass impact for chapter titles and hero reveals."""
    dur = 0.95
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(505)
    freq = 128 * np.exp(-t * 11.0) + 38.0
    phase = 2 * np.pi * np.cumsum(freq) / sr
    sub = np.sin(phase) * np.exp(-t * 3.8)
    hit = _lowpass(rng.standard_normal(n), 320, sr) * np.exp(-t * 26.0) * 0.45
    sheen = _bandpass(rng.standard_normal(n), 1500, 4800, sr) * np.exp(-t * 18.0) * 0.12
    attack = 1.0 - np.exp(-t * 500)
    mono = (sub + hit + sheen) * attack
    mono = np.tanh(mono * 1.45)  # Gentle harmonic warmth
    return _stereo(_normalize(mono, -2.0), width_ms=0.8, sr=sr)


def synth_riser(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """1.2s harmonic + filtered noise tension riser leading into a drop."""
    dur = 1.2
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    u = t / dur
    rng = np.random.default_rng(606)
    noise = _bandpass(rng.standard_normal(n), 350, 6200, sr)
    tone_f = 110.0 * (2.0 ** (u * 2.4))
    phase = 2 * np.pi * np.cumsum(tone_f) / sr
    tone = 0.35 * np.sin(phase) + 0.15 * np.sin(phase * 1.5)
    env = (u ** 2.6) * (1.0 - np.exp(-(dur - t) * 140))
    mono = (0.7 * noise + tone) * env
    return _stereo(_normalize(mono, -3.5), width_ms=1.4, sr=sr)


def synth_data_tick(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Ultra-short muted tick for live rolling number tickers."""
    dur = 0.028
    t = np.linspace(0, dur, int(sr * dur), endpoint=False)
    mono = np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 240)
    return _stereo(_normalize(mono, -6.0), width_ms=0.1, sr=sr)


def synth_shutter_snap(sr: int = DEFAULT_SAMPLE_RATE) -> np.ndarray:
    """Fast editorial camera/flash snap for kinetic word-wall cuts."""
    dur = 0.09
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(707)
    n1 = _bandpass(rng.standard_normal(n), 900, 6500, sr) * np.exp(-t * 110)
    n2 = np.sin(2 * np.pi * 240 * np.exp(-t * 32) * t) * np.exp(-t * 65) * 0.55
    mono = n1 + n2
    return _stereo(_normalize(mono, -2.5), width_ms=0.3, sr=sr)


SFX_REGISTRY = {
    "ui_click": synth_ui_click,
    "ui_pop": synth_ui_pop,
    "toggle_flip": synth_toggle_flip,
    "whoosh_soft": synth_whoosh_soft,
    "whip_pan": synth_whip_pan,
    "sub_impact": synth_sub_impact,
    "riser": synth_riser,
    "data_tick": synth_data_tick,
    "shutter_snap": synth_shutter_snap,
}


def generate_sfx_pack(out_dir: Path = SFX_DIR, sr: int = DEFAULT_SAMPLE_RATE) -> list[Path]:
    """Generate all studio SFX WAV files into out_dir."""
    out_dir.mkdir(parents=True, exist_ok=True)
    written: list[Path] = []
    for name, fn in SFX_REGISTRY.items():
        path = out_dir / f"{name}.wav"
        data = fn(sr=sr)
        sf.write(str(path), data, sr, subtype="PCM_24")
        written.append(path)
    return written
