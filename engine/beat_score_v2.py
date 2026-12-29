"""Generate a groovy, upbeat 124 BPM modern branding-agency pop/electronic beat (48kHz stereo WAV).

Designed to match the energetic, bouncy Studio-by-ReLabel showreel vibe:
- Tight punchy 4-on-the-floor kick + crisp layered claps/snaps on 2 & 4
- Groovy swingy hi-hats + shaker pocket
- Syncopated plucky funk-electronic bassline (F major / D minor vibe)
- Warm bright electric-piano / synth-stab chords with subtle sidechain pumping
- Planned energy breakdowns (intro build, craft break, rapid strobe drop, end resolve)
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal


def _lp(x: np.ndarray, cutoff: float, sr: int, order: int = 3) -> np.ndarray:
    return signal.sosfilt(signal.butter(order, cutoff / (sr / 2.0), btype="lowpass", output="sos"), x)


def _hp(x: np.ndarray, cutoff: float, sr: int, order: int = 2) -> np.ndarray:
    return signal.sosfilt(signal.butter(order, cutoff / (sr / 2.0), btype="highpass", output="sos"), x)


def _bp(x: np.ndarray, lo: float, hi: float, sr: int, order: int = 3) -> np.ndarray:
    return signal.sosfilt(signal.butter(order, [lo / (sr / 2.0), hi / (sr / 2.0)], btype="bandpass", output="sos"), x)


def _pluck_note(freq: float, dur_s: float, sr: int, bright: float = 0.5) -> np.ndarray:
    n = int(dur_s * sr)
    t = np.linspace(0, dur_s, n, endpoint=False)
    wave = (
        np.sin(2 * np.pi * freq * t)
        + 0.45 * bright * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14)
        + 0.22 * bright * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 24)
    )
    env = (1.0 - np.exp(-t * 420)) * np.exp(-t * 9.5)
    return wave * env


def build_groovy_beat(
    duration_sec: float = 60.0,
    out_path: Path = Path("public/beyond-one/audio-v2/groovy_beat.wav"),
    sr: int = 48000,
    bpm: float = 124.0,
    break_windows: list[tuple[float, float]] | None = None,
) -> Path:
    n = int(round(duration_sec * sr))
    t = np.linspace(0, duration_sec, n, endpoint=False)
    rng = np.random.default_rng(1242026)

    beat_s = 60.0 / bpm
    step_s = beat_s / 4.0  # 16th notes
    bar_s = beat_s * 4.0

    # Breaks for dramatic voiceover moments ("Our core reflects our craft" + final logo resolve)
    breaks = break_windows or [(25.0, 27.6), (duration_sec - 2.6, duration_sec)]

    def in_break(sec: float) -> bool:
        return any(a <= sec < b for a, b in breaks)

    # Pre-synthesize crisp drum one-shots
    kl = int(0.24 * sr)
    kt = np.linspace(0, 0.24, kl, endpoint=False)
    kick = (
        np.sin(2 * np.pi * np.cumsum(155 * np.exp(-kt * 32) + 49) / sr) * np.exp(-kt * 13.5)
        + _lp(rng.standard_normal(kl), 1900, sr) * np.exp(-kt * 95) * 0.26
    )
    kick = np.tanh(kick * 1.45) * 0.82

    cl = int(0.16 * sr)
    ct = np.linspace(0, 0.16, cl, endpoint=False)
    clap_raw = _bp(rng.standard_normal(cl), 950, 5200, sr, order=3)
    clap_env = (
        np.exp(-ct * 48)
        + 0.7 * np.exp(-np.maximum(0, ct - 0.011) * 42) * (ct >= 0.011)
        + 0.55 * np.exp(-np.maximum(0, ct - 0.021) * 26) * (ct >= 0.021)
    )
    clap = clap_raw * clap_env * 0.55 + np.sin(2 * np.pi * 195 * ct) * np.exp(-ct * 40) * 0.25

    hl = int(0.06 * sr)
    ht = np.linspace(0, 0.06, hl, endpoint=False)
    hat_closed = _hp(rng.standard_normal(hl), 7200, sr) * np.exp(-ht * 82) * 0.22
    ohl = int(0.15 * sr)
    oht = np.linspace(0, 0.15, ohl, endpoint=False)
    hat_open = _hp(rng.standard_normal(ohl), 6200, sr) * np.exp(-oht * 24) * 0.18

    # Uplifting, funky agency progression: Fmaj7 -> Dm9 -> Gm9 -> C13
    chords = [
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [146.83, 174.61, 220.00, 261.63],  # Dm9-ish
        [196.00, 233.08, 293.66, 349.23],  # Gm7
        [130.81, 196.00, 233.08, 293.66],  # C9
    ]
    # Syncopated groovy bass roots (MIDI-like octaves)
    bass_roots = [87.31, 73.42, 98.00, 65.41]  # F2, D2, G2, C2
    bass_pattern = [
        (0, 1.0, 1.0),
        (3, 0.85, 1.0),
        (6, 0.9, 1.0),
        (8, 0.78, 2.0),
        (10, 0.85, 1.5),
        (13, 0.95, 1.0),
        (14, 0.75, 2.0),
    ]
    chord_stab_steps = [0, 3, 6, 10, 14]
    melody_notes = [523.25, 659.25, 698.46, 783.99, 880.00, 783.99, 698.46, 659.25]

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    def add_mono(buf_l: np.ndarray, buf_r: np.ndarray, sample: np.ndarray, start_s: float, gain: float = 1.0, pan: float = 0.0) -> None:
        i0 = int(start_s * sr)
        if i0 >= n or i0 < 0:
            return
        i1 = min(n, i0 + len(sample))
        ang = (pan + 1.0) * (np.pi / 4.0)
        buf_l[i0:i1] += sample[: i1 - i0] * gain * np.cos(ang) * 1.414
        buf_r[i0:i1] += sample[: i1 - i0] * gain * np.sin(ang) * 1.414

    num_bars = int(np.ceil(duration_sec / bar_s))
    for bar in range(num_bars):
        b_start = bar * bar_s
        c_idx = bar % len(chords)
        # Skip heavy drums during intro bar 0 & break windows
        is_intro = b_start < 1.6
        # Full-throttle energy during strobe section (38–46s) and final run (49–54s)
        high_energy = (37.5 <= b_start <= 46.5) or (19.0 <= b_start <= 25.0) or (48.0 <= b_start <= duration_sec - 3.2)

        for step in range(16):
            st = b_start + step * step_s
            if st >= duration_sec:
                break
            brk = in_break(st)
            swing = step_s * 0.09 if step % 2 == 1 else 0.0
            ts = st + swing

            # 4-on-the-floor kick
            if step % 4 == 0 and not is_intro and not brk:
                add_mono(left, right, kick, ts, gain=0.72 if high_energy else 0.60, pan=0.0)

            # Crisp clap on 2 & 4 (steps 4 & 12)
            if step in (4, 12) and not is_intro and not brk:
                add_mono(left, right, clap, ts, gain=0.46 if high_energy else 0.36, pan=0.0)

            # Hats (closed 8ths/16ths + open off-beats!)
            if not brk and not is_intro:
                if step % 4 == 2:
                    add_mono(left, right, hat_open, ts, gain=0.34 if high_energy else 0.24, pan=0.22)
                elif step % 2 == 0 or high_energy:
                    g = 0.28 if step % 2 == 0 else 0.16
                    add_mono(left, right, hat_closed, ts, gain=g, pan=-0.18 if step % 2 == 0 else 0.25)

        # Groovy syncopated bassline
        if not brk:
            bf = bass_roots[c_idx]
            for step, vel, oct_mult in bass_pattern:
                st = b_start + step * step_s
                if st >= duration_sec:
                    continue
                if is_intro and step > 6:
                    continue
                note = _pluck_note(bf * oct_mult, 0.28, sr, bright=0.65 if high_energy else 0.42)
                add_mono(left, right, note, st, gain=0.42 * vel, pan=0.0)

        # Bright electric-piano / synth chord stabs
        for step in chord_stab_steps:
            st = b_start + step * step_s
            if st >= duration_sec:
                continue
            if brk and step != 0:
                continue
            dur_stab = 0.72 if brk else 0.28
            for j, cf in enumerate(chords[c_idx]):
                voice = _pluck_note(cf, dur_stab, sr, bright=0.55 if not brk else 0.30)
                pan = -0.5 + (j / 3.0) * 1.0
                add_mono(left, right, voice, st, gain=0.14 if not brk else 0.11, pan=pan)

        # Sparkly top-line hook pluck on high-energy bars
        if high_energy and not brk:
            for k, step in enumerate((0, 3, 6, 8, 11, 14)):
                st = b_start + step * step_s
                if st >= duration_sec:
                    continue
                mf = melody_notes[(bar * 3 + k) % len(melody_notes)]
                bell = _pluck_note(mf, 0.22, sr, bright=0.85)
                add_mono(left, right, bell, st, gain=0.085, pan=0.42 if k % 2 == 0 else -0.42)

    # Subtle gentle master lowpass + warm saturation + fade in/out
    left = _lp(left, 13500, sr, order=2)
    right = _lp(right, 13500, sr, order=2)
    fade = np.minimum(1.0, t / 0.35) * np.minimum(1.0, np.maximum(0.0, (duration_sec - t) / 1.8))
    stereo = np.tanh(np.stack([left, right], axis=-1) * 1.18) * fade[:, None]

    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo = stereo * (0.86 / peak)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), stereo.astype(np.float32), sr, subtype="PCM_24")
    return out_path


if __name__ == "__main__":
    import sys

    dur = float(sys.argv[1]) if len(sys.argv) > 1 else 60.0
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("public/beyond-one/audio-v2/groovy_beat.wav")
    p = build_groovy_beat(dur, out)
    print(f"Generated groovy 124 BPM beat ({dur:.2f}s) -> {p}")
