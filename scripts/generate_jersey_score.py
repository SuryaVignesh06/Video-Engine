"""Original Jersey-inspired cinematic sports-drama orchestral score generator.

100% original procedural composition (zero copyrighted stems) sculpted to the
exact emotional arc of Mahesh's Day 1 AI startup film (~43.2s):
  - 0.0–13.2s  Act 1 (Intro & Nervousness): Intimate felt piano + airy Dm9 pad
  - 13.2–23.4s Act 2 ("Implement" & AI Dream): Heartbeat pulse + rising cello
  - 23.4–30.3s Act 3 ("Ups & Downs / Failures"): Stripped solo cello + tension
  - 30.3–40.1s Act 4 ("Just Beginning / Day 01"): Triumphant anthemic string/lead drop!
  - 40.1–43.2s Outro Resolve: Lingering Dmaj9 felt-piano & warm shimmer decay

Outputs stereo 48kHz PCM-24 WAV ready for sidechain ducking in the master pass.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000


def midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_note_piano(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, dur_s: float, midi: float, vel: float, pan: float = 0.0) -> None:
    """Warm felt-piano tone: soft attack, detuned dual harmonics, low-pass warmth."""
    s0 = int(start_s * SR)
    n = int(dur_s * SR)
    if s0 >= len(buf_l) or n <= 0:
        return
    n = min(n, len(buf_l) - s0)
    t = np.arange(n, dtype=np.float64) / SR
    f = midi_hz(midi)
    env = (1.0 - np.exp(-t / 0.014)) * np.exp(-t / (0.85 + (80 - midi) * 0.018))
    sig = (
        0.58 * np.sin(2 * np.pi * f * t)
        + 0.24 * np.sin(2 * np.pi * f * 2.001 * t) * np.exp(-t / 0.55)
        + 0.10 * np.sin(2 * np.pi * f * 3.003 * t) * np.exp(-t / 0.30)
        + 0.04 * np.sin(2 * np.pi * f * 4.006 * t) * np.exp(-t / 0.18)
    )
    # Tiny felt hammer thump
    hammer = np.sin(2 * np.pi * min(1400.0, f * 3.2) * t) * np.exp(-t / 0.012) * 0.06
    out = (sig + hammer) * env * vel
    gl = np.cos((pan + 1.0) * np.pi * 0.25)
    gr = np.sin((pan + 1.0) * np.pi * 0.25)
    buf_l[s0 : s0 + n] += out * gl
    buf_r[s0 : s0 + n] += out * gr


def add_note_string(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, dur_s: float, midi: float, vel: float, att: float = 0.28, rel: float = 0.45, vib_depth: float = 0.0045, pan: float = 0.0) -> None:
    """Warm bowed cello/violin ensemble voice with subtle vibrato & detuned chorus."""
    s0 = int(start_s * SR)
    n = int(dur_s * SR)
    if s0 >= len(buf_l) or n <= 0:
        return
    n = min(n, len(buf_l) - s0)
    t = np.arange(n, dtype=np.float64) / SR
    f = midi_hz(midi)
    # Smooth bow envelope
    a_env = np.clip(t / max(0.02, att), 0.0, 1.0) ** 1.35
    r_env = np.clip((dur_s - t) / max(0.05, rel), 0.0, 1.0) ** 1.4
    env = a_env * r_env
    vib = 1.0 + vib_depth * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.18) / 0.4, 0.0, 1.0)
    # Multi-voice sawtooth-ish harmonic blend softened by bow
    sig_l = np.zeros(n, dtype=np.float64)
    sig_r = np.zeros(n, dtype=np.float64)
    for det, side_l, side_r in [(-0.0032, 0.85, 0.35), (0.0, 0.65, 0.65), (0.0034, 0.35, 0.85)]:
        phase = 2 * np.pi * np.cumsum((f * (1.0 + det) * vib) / SR)
        voice = (
            0.55 * np.sin(phase)
            + 0.26 * np.sin(2 * phase)
            + 0.14 * np.sin(3 * phase)
            + 0.08 * np.sin(4 * phase)
            + 0.04 * np.sin(5 * phase)
        )
        sig_l += voice * side_l
        sig_r += voice * side_r
    gl = np.cos((pan + 1.0) * np.pi * 0.25)
    gr = np.sin((pan + 1.0) * np.pi * 0.25)
    buf_l[s0 : s0 + n] += sig_l * env * vel * gl * 0.38
    buf_r[s0 : s0 + n] += sig_r * env * vel * gr * 0.38


def add_anthem_lead(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, dur_s: float, midi: float, vel: float) -> None:
    """Soaring Jersey-inspired emotional lead (warm guitar/cello harmonic blend)."""
    s0 = int(start_s * SR)
    n = int(dur_s * SR)
    if s0 >= len(buf_l) or n <= 0:
        return
    n = min(n, len(buf_l) - s0)
    t = np.arange(n, dtype=np.float64) / SR
    f = midi_hz(midi)
    env = (1.0 - np.exp(-t / 0.055)) * np.clip((dur_s - t) / 0.24, 0.0, 1.0) ** 1.2
    vib = 1.0 + 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.14) / 0.25, 0.0, 1.0)
    ph = 2 * np.pi * np.cumsum((f * vib) / SR)
    raw = (
        0.52 * np.sin(ph)
        + 0.32 * np.sin(2 * ph)
        + 0.19 * np.sin(3 * ph)
        + 0.11 * np.sin(4 * ph)
    )
    # Warm soft-clip singing sustain (no harsh buzz)
    sung = np.tanh(raw * 1.45) * env * vel * 0.42
    buf_l[s0 : s0 + n] += sung * 0.96
    buf_r[s0 : s0 + n] += sung * 1.04


def add_kick(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, vel: float = 0.65, deep: bool = True) -> None:
    """Cinematic warm taiko / heartbeat kick drum."""
    dur = 0.42 if deep else 0.28
    s0 = int(start_s * SR)
    n = min(int(dur * SR), len(buf_l) - s0)
    if s0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float64) / SR
    f0 = 115.0 if deep else 135.0
    f1 = 42.0 if deep else 52.0
    freq = f1 + (f0 - f1) * np.exp(-t / 0.048)
    ph = 2 * np.pi * np.cumsum(freq / SR)
    body = np.sin(ph) * np.exp(-t / (0.18 if deep else 0.12))
    click = np.sin(2 * np.pi * 420.0 * t) * np.exp(-t / 0.008) * 0.18
    hit = np.tanh((body + click) * 1.2) * vel
    buf_l[s0 : s0 + n] += hit
    buf_r[s0 : s0 + n] += hit


def add_tom_shimmer(buf_l: np.ndarray, buf_r: np.ndarray, start_s: float, vel: float = 0.22, pan: float = 0.2) -> None:
    """Soft cinematic rim/shaker pulse to propel Act 4 forward."""
    dur = 0.14
    s0 = int(start_s * SR)
    n = min(int(dur * SR), len(buf_l) - s0)
    if s0 < 0 or n <= 0:
        return
    rng = np.random.default_rng(int(start_s * 1000) + 17)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n) * np.exp(-t / 0.032)
    sos = signal.butter(2, [1800 / (SR / 2), 6800 / (SR / 2)], btype="bandpass", output="sos")
    sig = signal.sosfilt(sos, noise) * vel
    gl = np.cos((pan + 1.0) * np.pi * 0.25)
    gr = np.sin((pan + 1.0) * np.pi * 0.25)
    buf_l[s0 : s0 + n] += sig * gl
    buf_r[s0 : s0 + n] += sig * gr


def schroeder_reverb(l_in: np.ndarray, r_in: np.ndarray, wet: float = 0.34) -> tuple[np.ndarray, np.ndarray]:
    """Lush concert-hall stereo tail via parallel feedback comb delays."""
    delays_ms = [29.7, 37.1, 41.1, 43.7, 53.3, 67.1]
    l_wet = np.zeros_like(l_in)
    r_wet = np.zeros_like(r_in)
    for i, dms in enumerate(delays_ms):
        d = int(dms * SR / 1000)
        gain = 0.68 - i * 0.025
        # Fast FIR multi-tap approximation (vectorized, super fast & lush)
        src = l_in if i % 2 == 0 else r_in
        acc = np.zeros_like(src)
        for tap in range(1, 7):
            shift = d * tap
            if shift < len(src):
                acc[shift:] += src[:-shift] * (gain ** tap)
        if i % 2 == 0:
            l_wet += acc / len(delays_ms)
            r_wet += np.roll(acc, 190) / (len(delays_ms) * 1.4)
        else:
            r_wet += acc / len(delays_ms)
            l_wet += np.roll(acc, 170) / (len(delays_ms) * 1.4)
    # Warm lowpass on reverb tail so it feels like wood & air
    sos = signal.butter(2, 4200.0 / (SR / 2), btype="lowpass", output="sos")
    l_wet = signal.sosfilt(sos, l_wet)
    r_wet = signal.sosfilt(sos, r_wet)
    return l_in * (1.0 - wet * 0.4) + l_wet * wet, r_in * (1.0 - wet * 0.4) + r_wet * wet


def build_score(total_dur: float, cues: dict[str, float], out_wav: Path) -> Path:
    n = int(round(total_dur * SR))
    piano_l = np.zeros(n, dtype=np.float64)
    piano_r = np.zeros(n, dtype=np.float64)
    str_l = np.zeros(n, dtype=np.float64)
    str_r = np.zeros(n, dtype=np.float64)
    lead_l = np.zeros(n, dtype=np.float64)
    lead_r = np.zeros(n, dtype=np.float64)
    perc_l = np.zeros(n, dtype=np.float64)
    perc_r = np.zeros(n, dtype=np.float64)

    t_m2 = cues["m2"]       # ~6.53s  (profile nervous confession)
    t_m3 = cues["m3"]       # ~13.20s (implement!)
    t_m4 = cues["m4"]       # ~16.83s (AI dream!)
    t_m5 = cues["m5"]       # ~22.97s (ups & downs / failures)
    t_m6 = cues["m6"]       # ~29.83s (just beginning -> Jersey drop!)
    t_last = cues["last"]   # ~37.10s (So this is Day 1!)
    t_end = cues["endCard"] # ~39.60s (end card resolve)

    # --- ACT 1: Felt Piano Intro & Vulnerable Confession (0 -> t_m3) ---
    # D minor 9 -> Bb maj7 -> C sus4 -> A minor 7 (intimate, nostalgic)
    act1_chords = [
        (0.0, [50, 57, 62, 64, 65]),
        (3.25, [46, 53, 57, 62, 65]),
        (t_m2, [48, 55, 60, 62, 67]),
        (t_m2 + 3.35, [45, 52, 57, 60, 64]),
    ]
    for c_start, notes in act1_chords:
        dur = 3.55
        # Soft bass pad under piano
        add_note_string(str_l, str_r, c_start, dur + 0.6, notes[0], 0.22, att=0.55, rel=0.9, vib_depth=0.002)
        add_note_string(str_l, str_r, c_start, dur + 0.6, notes[1], 0.16, att=0.65, rel=0.9, vib_depth=0.002, pan=-0.2)
        # Delicate arpeggio (Jersey opening mood)
        for j, m in enumerate(notes):
            add_note_piano(piano_l, piano_r, c_start + j * 0.44, 2.8, m + (12 if j >= 2 else 0), 0.20 + j * 0.02, pan=-0.25 + j * 0.12)
        # Gentle high repeat note
        add_note_piano(piano_l, piano_r, c_start + 2.45, 2.2, notes[-1] + 12, 0.16, pan=0.22)

    # --- ACT 2: Turning Point & AI Startup Dream (t_m3 -> t_m5) ---
    # Rising heartbeat kick + warm cello harmony (Dm -> Bb -> F -> C)
    act2_chords = [
        (t_m3, t_m4 - t_m3, [38, 50, 57, 62, 65]),
        (t_m4, 3.05, [46, 53, 58, 62, 69]),
        (t_m4 + 3.05, t_m5 - (t_m4 + 3.05), [41, 48, 53, 57, 60, 64]),
    ]
    beat2 = 60.0 / 108.0
    t_b = t_m3
    idx_b = 0
    while t_b < t_m5 - 0.15:
        add_kick(perc_l, perc_r, t_b, vel=0.38 if idx_b % 2 == 0 else 0.22, deep=True)
        if idx_b % 2 == 1 and t_b > t_m4:
            add_tom_shimmer(perc_l, perc_r, t_b + beat2 * 0.5, vel=0.14, pan=0.3 if idx_b % 4 == 1 else -0.3)
        t_b += beat2
        idx_b += 1
    for c_start, c_dur, notes in act2_chords:
        add_note_string(str_l, str_r, c_start, c_dur + 0.5, notes[0], 0.34, att=0.28, rel=0.65)
        add_note_string(str_l, str_r, c_start, c_dur + 0.5, notes[1], 0.26, att=0.32, rel=0.65, pan=-0.28)
        add_note_string(str_l, str_r, c_start, c_dur + 0.5, notes[2], 0.22, att=0.35, rel=0.65, pan=0.28)
        for step in range(max(2, int(c_dur / 0.52))):
            nm = notes[2 + (step % (len(notes) - 2))] + (12 if step % 3 == 2 else 0)
            add_note_piano(piano_l, piano_r, c_start + step * 0.52, 2.1, nm, 0.26, pan=-0.2 + (step % 3) * 0.2)

    # --- ACT 3: Emotional Raw Valley ("Ups & Downs / Failures") (t_m5 -> t_m6) ---
    # Beat disappears; solo mournful cello + fragile piano tension chords (Gm -> Dm -> Bb -> A7sus4)
    act3_span = t_m6 - t_m5
    c_len = act3_span / 3.0
    act3_chords = [
        (t_m5, [43, 55, 58, 62]),
        (t_m5 + c_len, [46, 53, 58, 62]),
        (t_m5 + c_len * 2.0, [45, 52, 57, 61]),
    ]
    for k, (cs, notes) in enumerate(act3_chords):
        add_note_string(str_l, str_r, cs, c_len + 0.55, notes[0], 0.30, att=0.42, rel=0.75)
        add_note_piano(piano_l, piano_r, cs + 0.05, 3.0, notes[1], 0.22, pan=-0.15)
        add_note_piano(piano_l, piano_r, cs + 0.55, 2.6, notes[2] + 12, 0.18, pan=0.18)
        add_note_piano(piano_l, piano_r, cs + 1.25, 2.4, notes[3] + 12, 0.17, pan=-0.12)
    # Expressive solo cello line leading straight up to the drop!
    cello_line = [
        (t_m5 + 0.15, 2.1, 62),
        (t_m5 + 2.25, 1.5, 58),
        (t_m5 + 3.75, 1.4, 57),
        (t_m5 + 5.15, 1.75, 61),  # leading tone tension!
    ]
    for cs, cd, cm in cello_line:
        add_note_string(lead_l, lead_r, cs, cd, cm, 0.44, att=0.22, rel=0.35, vib_depth=0.0055, pan=-0.08)

    # Tiny rising pre-drop heartbeat before Act 4!
    add_kick(perc_l, perc_r, t_m6 - 0.52, vel=0.34, deep=True)
    add_kick(perc_l, perc_r, t_m6 - 0.24, vel=0.52, deep=True)

    # --- ACT 4: THE JERSEY SUNRISE DROP ("Just Beginning!" -> "Day 01!") ---
    # Triumphant F major -> C -> Dm -> Bb -> lifts to RADIANT D MAJOR on "DAY 01"!
    drop_chords = [
        (t_m6, 1.82, [41, 53, 57, 60, 65, 69]),          # F major soar!
        (t_m6 + 1.82, 1.82, [48, 55, 60, 64, 67, 72]),   # C major
        (t_m6 + 3.64, 1.82, [38, 50, 57, 62, 65, 69]),   # Dm anthemic
        (t_m6 + 5.46, t_last - (t_m6 + 5.46), [46, 53, 58, 62, 65, 70]),  # Bb major lift!
        (t_last, t_end - t_last, [38, 50, 57, 62, 66, 69, 74]),           # D MAJOR DAY 01!!
        (t_end, total_dur - t_end, [38, 50, 57, 62, 66, 69, 74, 78]),     # Dmaj9 shimmer resolve!
    ]
    for idx_c, (cs, cd, notes) in enumerate(drop_chords):
        is_resolve = idx_c == len(drop_chords) - 1
        rel = 2.6 if is_resolve else 0.55
        vol_mul = 0.72 if is_resolve else 1.0
        add_note_string(str_l, str_r, cs, cd + (1.2 if is_resolve else 0.35), notes[0], 0.52 * vol_mul, att=0.08, rel=rel)
        add_note_string(str_l, str_r, cs, cd + (1.2 if is_resolve else 0.35), notes[1], 0.36 * vol_mul, att=0.10, rel=rel, pan=-0.35)
        add_note_string(str_l, str_r, cs, cd + (1.2 if is_resolve else 0.35), notes[2], 0.34 * vol_mul, att=0.12, rel=rel, pan=0.35)
        add_note_string(str_l, str_r, cs, cd + (1.2 if is_resolve else 0.35), notes[3], 0.32 * vol_mul, att=0.14, rel=rel, pan=-0.18)
        add_note_string(str_l, str_r, cs, cd + (1.2 if is_resolve else 0.35), notes[4], 0.28 * vol_mul, att=0.16, rel=rel, pan=0.18)
        # Bright driving piano chords on downbeats
        for j, m in enumerate(notes[:5]):
            add_note_piano(piano_l, piano_r, cs + j * 0.025, min(cd + 1.4, 3.6), m + 12, (0.28 if is_resolve else 0.32), pan=-0.3 + j * 0.15)

    # Soaring Jersey-inspired anthem melody!
    anthem = [
        (t_m6 + 0.00, 0.90, 72),
        (t_m6 + 0.90, 0.45, 74),
        (t_m6 + 1.35, 0.45, 76),
        (t_m6 + 1.82, 1.35, 79),
        (t_m6 + 3.17, 0.45, 76),
        (t_m6 + 3.64, 1.25, 77),
        (t_m6 + 4.89, 0.55, 74),
        (t_m6 + 5.46, 1.05, 74),
        (t_m6 + 6.51, 0.72, 76),
        (t_last, 1.85, 78),        # F#5 radiant major lift on "So, this is Day 1!"
        (t_last + 1.85, 1.35, 81), # A5 soaring peak!
        (t_end + 0.15, 2.8, 74),   # D5 home resolve!
    ]
    for ms, md, mm in anthem:
        add_anthem_lead(lead_l, lead_r, ms, md, mm, 0.54 if mm >= 78 else 0.46)

    # Anthemic warm cinematic drums across Act 4 (until end card!)
    beat4 = 60.0 / 118.0
    tb = t_m6
    bi = 0
    while tb < t_end - 0.1:
        is_down = bi % 2 == 0
        add_kick(perc_l, perc_r, tb, vel=0.68 if is_down else 0.42, deep=True)
        add_tom_shimmer(perc_l, perc_r, tb + beat4 * 0.5, vel=0.22, pan=0.4 if bi % 2 == 0 else -0.4)
        if bi % 4 == 2:
            add_tom_shimmer(perc_l, perc_r, tb, vel=0.30, pan=0.0)
        tb += beat4
        bi += 1
    # Final resonant boom on end card entry
    add_kick(perc_l, perc_r, t_end, vel=0.58, deep=True)
    # Soft final felt-piano sparkle note on resolve
    add_note_piano(piano_l, piano_r, t_end + 0.85, 2.8, 86, 0.18, pan=0.12)

    # Filter & blend stems warmly
    sos_p = signal.butter(3, 2800.0 / (SR / 2), btype="lowpass", output="sos")
    piano_l, piano_r = signal.sosfilt(sos_p, piano_l), signal.sosfilt(sos_p, piano_r)

    sos_s = signal.butter(3, 3400.0 / (SR / 2), btype="lowpass", output="sos")
    str_l, str_r = signal.sosfilt(sos_s, str_l), signal.sosfilt(sos_s, str_r)

    sos_l = signal.butter(3, 3800.0 / (SR / 2), btype="lowpass", output="sos")
    lead_l, lead_r = signal.sosfilt(sos_l, lead_l), signal.sosfilt(sos_l, lead_r)

    mix_l = piano_l * 0.95 + str_l * 0.82 + lead_l * 0.72
    mix_r = piano_r * 0.95 + str_r * 0.82 + lead_r * 0.72
    # Hall reverb on melodic instruments; keep kick tight & punchy!
    rev_l, rev_r = schroeder_reverb(mix_l, mix_r, wet=0.34)
    out_l = rev_l + perc_l * 0.78
    out_r = rev_r + perc_r * 0.78

    # Smooth start & natural tail decay
    t = np.arange(n, dtype=np.float64) / SR
    env_master = np.minimum(1.0, t / 0.65) * np.minimum(1.0, np.maximum(0.0, (total_dur - t) / 1.55))
    stereo = np.stack([out_l * env_master, out_r * env_master], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo *= 0.82 / peak
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), stereo.astype(np.float32), SR, subtype="PCM_24")
    print(f"Jersey-inspired score saved -> {out_wav} ({total_dur:.2f}s, peak={peak:.3f})")
    return out_wav


if __name__ == "__main__":
    meta_path = Path("output/_m_edit/cut_meta.json")
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    segs = {s["id"]: s for s in meta["segments"]}
    end_card_start = float(meta["totalDuration"])
    cues = {
        "m2": float(segs["2"]["timelineStart"]),
        "m3": float(segs["M3"]["timelineStart"]),
        "m4": float(segs["M4"]["timelineStart"]),
        "m5": float(segs["M5"]["timelineStart"]),
        "m6": float(segs["M6"]["timelineStart"]),
        "last": float(segs["Last"]["timelineStart"]),
        "endCard": end_card_start,
    }
    build_score(end_card_start + 3.2, cues, Path("output/_m_edit/jersey_score.wav"))
