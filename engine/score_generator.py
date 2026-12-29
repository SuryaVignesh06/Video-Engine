"""Generate a warm minimalist Apple-style branding agency instrumental bed (48kHz stereo WAV).

Strictly clean, modern, subtle: warm Rhodes-like filtered minor-9th pad progression,
soft muted sub pulse at 112 BPM, gentle filtered brush percussion that opens in the
middle act and resolves to a lush airy chord at the end card.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal


def _lowpass(x: np.ndarray, cutoff: float, sr: int, order: int = 3) -> np.ndarray:
    sos = signal.butter(order, cutoff / (sr / 2.0), btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def _highpass(x: np.ndarray, cutoff: float, sr: int, order: int = 2) -> np.ndarray:
    sos = signal.butter(order, cutoff / (sr / 2.0), btype="highpass", output="sos")
    return signal.sosfilt(sos, x)


def build_agency_score(duration_sec: float, out_path: Path, sr: int = 48000, bpm: float = 112.0) -> Path:
    n = int(round(duration_sec * sr))
    t = np.linspace(0.0, duration_sec, n, endpoint=False)
    rng = np.random.default_rng(2026)

    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0

    # Sleek modern editorial progression: Fm9 -> Dbmaj7 -> Eb6 -> Cm7
    chords = [
        [174.61, 207.65, 261.63, 311.13, 392.00],  # Fm9
        [138.59, 174.61, 207.65, 261.63, 329.63],  # Dbmaj7
        [155.56, 196.00, 233.08, 261.63, 311.13],  # Eb6
        [130.81, 155.56, 196.00, 233.08, 293.66],  # Cm7
    ]
    roots = [43.65, 34.65, 38.89, 32.70]  # Deep warm sub roots (F1, Db1, Eb1, C1)

    pad_l = np.zeros(n, dtype=np.float64)
    pad_r = np.zeros(n, dtype=np.float64)
    sub = np.zeros(n, dtype=np.float64)

    # Chord pads with gentle analog detune & wide stereo placement
    total_bars = int(np.ceil(duration_sec / bar_sec))
    for bar in range(total_bars):
        c_idx = bar % len(chords)
        s0 = int(bar * bar_sec * sr)
        s1 = min(n, int((bar + 1) * bar_sec * sr))
        if s0 >= n:
            break
        lt = np.linspace(0.0, (s1 - s0) / sr, s1 - s0, endpoint=False)
        env = np.minimum(1.0, lt / 0.35) * np.minimum(1.0, np.maximum(0.0, ((s1 - s0) / sr) - lt) / 0.45)
        for j, f in enumerate(chords[c_idx]):
            w_l = np.sin(2 * np.pi * (f * 0.997) * lt) + 0.35 * np.sin(2 * np.pi * (f * 1.999) * lt)
            w_r = np.sin(2 * np.pi * (f * 1.003) * lt) + 0.35 * np.sin(2 * np.pi * (f * 2.001) * lt)
            pan = (j / max(1, len(chords[c_idx]) - 1)) * 0.7 + 0.15
            pad_l[s0:s1] += w_l * env * (1.0 - pan * 0.45) * 0.08
            pad_r[s0:s1] += w_r * env * (0.55 + pan * 0.45) * 0.08

        # Soft pulsing sidechain bass note on every beat
        rf = roots[c_idx]
        pulse_env = 0.25 + 0.75 * np.exp(-((lt % beat_sec) * 4.5))
        sub[s0:s1] += (np.sin(2 * np.pi * rf * lt) + 0.25 * np.sin(2 * np.pi * rf * 2 * lt)) * env * pulse_env * 0.28

    # Warm evolving low-pass filter on pads
    pad_l = _lowpass(pad_l, 1100.0, sr)
    pad_r = _lowpass(pad_r, 1100.0, sr)
    sub = _lowpass(sub, 160.0, sr)

    # Crisp muted kick pulse + soft hat groove (fades in after intro, fades out before end card)
    drums = np.zeros(n, dtype=np.float64)
    hats = np.zeros(n, dtype=np.float64)
    kick_len = int(0.18 * sr)
    kt = np.linspace(0, 0.18, kick_len, endpoint=False)
    kick_wave = np.sin(2 * np.pi * np.cumsum(115 * np.exp(-kt * 26) + 46) / sr) * np.exp(-kt * 19) * 0.32

    hat_len = int(0.055 * sr)
    ht = np.linspace(0, 0.055, hat_len, endpoint=False)
    hat_noise = _highpass(rng.standard_normal(hat_len), 6800.0, sr) * np.exp(-ht * 78) * 0.075

    total_beats = int(duration_sec / beat_sec)
    for b in range(total_beats):
        bt = b * beat_sec
        # Bring groove in from ~2.5s until last ~3.5s
        if bt < 2.1 or bt > duration_sec - 3.6:
            continue
        idx = int(bt * sr)
        end_k = min(n, idx + kick_len)
        drums[idx:end_k] += kick_wave[: end_k - idx]

        # Off-beat silky shaker/hat
        h_idx = int((bt + beat_sec * 0.5) * sr)
        if h_idx < n:
            end_h = min(n, h_idx + hat_len)
            hats[h_idx:end_h] += hat_noise[: end_h - h_idx]

    # Subtle airy shimmer sparkle chord every 2 bars in the upper octave
    shimmer_l = np.zeros(n, dtype=np.float64)
    shimmer_r = np.zeros(n, dtype=np.float64)
    arp_notes = [523.25, 622.25, 698.46, 783.99, 932.33, 783.99, 622.25, 523.25]
    eighth = beat_sec * 0.5
    for e_idx in range(int(duration_sec / eighth)):
        et = e_idx * eighth
        if et < 4.5 or et > duration_sec - 4.0:
            continue
        s0 = int(et * sr)
        alen = int(min(0.45, duration_sec - et) * sr)
        if alen <= 0:
            continue
        lt = np.linspace(0, alen / sr, alen, endpoint=False)
        nf = arp_notes[e_idx % len(arp_notes)]
        pluck = np.sin(2 * np.pi * nf * lt) * np.exp(-lt * 8.5) * 0.032
        if e_idx % 2 == 0:
            shimmer_l[s0 : s0 + alen] += pluck
            shimmer_r[s0 : s0 + alen] += pluck * 0.4
        else:
            shimmer_r[s0 : s0 + alen] += pluck
            shimmer_l[s0 : s0 + alen] += pluck * 0.4

    # Global energy arc: soft intro, lift in middle, clean fade-out tail
    master_env = np.minimum(1.0, t / 1.2) * np.minimum(1.0, np.maximum(0.0, (duration_sec - t) / 2.4))
    left = (pad_l + sub + drums + hats * 0.85 + shimmer_l) * master_env
    right = (pad_r + sub + drums + hats * 1.0 + shimmer_r) * master_env
    stereo = np.stack([left, right], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo = stereo * (0.72 / peak)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_path), stereo.astype(np.float32), sr, subtype="PCM_24")
    return out_path


if __name__ == "__main__":
    import sys

    dur = float(sys.argv[1]) if len(sys.argv) > 1 else 36.0
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("public/beyond-one/audio/score_bed.wav")
    p = build_agency_score(dur, out)
    print(f"Generated score bed ({dur:.2f}s) -> {p}")
