"""3-Bus Indie-Cinema Audio Master + Unified Optical 35mm Grain & Halation for Beyond One Collage Reel.

Outputs: output/BeyondOne_EditorialCollage_9x16_60fps.mp4 (1080x1920 @ 60fps, ~18 Mbps H.264, bt709)
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.sfx_library import SfxLibrary


def generate_indie_cinema_score(duration_sec: float, out_wav: Path, sr: int = 48000) -> Path:
    """Warm minimalist editorial indie-cinema score: felt piano + atmospheric cello/pad + soft 120 BPM pulse."""
    n = int(round(duration_sec * sr))
    t = np.linspace(0, duration_sec, n, endpoint=False)
    l_buf = np.zeros(n, dtype=np.float64)
    r_buf = np.zeros(n, dtype=np.float64)

    # Emotional progression evolving per scene (F minor-ish tension -> warm F major resolution)
    sections = [
        (0.0, 7.6, (73.42, 146.83, 220.00, 261.63), 0.14),   # Dm7 quiet tense hook
        (7.6, 15.3, (58.27, 116.54, 174.61, 233.08), 0.18),  # Bb rising friction
        (15.3, 19.6, (65.41, 130.81, 196.00, 261.63), 0.22), # C sus clarity turn
        (19.6, 27.8, (87.31, 174.61, 220.00, 261.63, 329.63), 0.26), # Fmaj9 confident montage
        (27.8, 33.6, (73.42, 146.83, 174.61, 220.00), 0.20), # Dm7 strip back
        (33.6, duration_sec, (87.31, 174.61, 220.00, 261.63, 349.23), 0.28), # Fmaj resolve!
    ]
    for s0_sec, s1_sec, chord, amp in sections:
        s0 = max(0, int((s0_sec - 0.6) * sr))
        s1 = min(n, int((s1_sec + 0.8) * sr))
        ln = s1 - s0
        if ln <= 0:
            continue
        lt = np.linspace(0, ln / sr, ln, endpoint=False)
        env = np.minimum(1.0, lt / 0.8) * np.minimum(1.0, np.maximum(0.0, (ln / sr - lt) / 0.9))
        for j, f in enumerate(chord):
            lfo = 1.0 + 0.0015 * np.sin(2 * np.pi * (0.25 + j * 0.06) * lt)
            wl = np.sin(2 * np.pi * f * 0.9988 * lfo * lt) + 0.18 * np.sin(2 * np.pi * f * 2 * lt)
            wr = np.sin(2 * np.pi * f * 1.0012 * lfo * lt) + 0.18 * np.sin(2 * np.pi * f * 2 * lt)
            w = 0.28 if j == 0 else (0.14 if j <= 2 else 0.08)
            l_buf[s0:s1] += wl * env * amp * w
            r_buf[s0:s1] += wr * env * amp * w

    # Soft felt piano notes at dramatic editorial moments
    piano_hits = [
        (0.2, 440.0, 0.12), (3.4, 392.0, 0.10), (7.6, 349.23, 0.12),
        (17.5, 523.25, 0.16), (19.6, 659.25, 0.14), (21.5, 587.33, 0.13),
        (23.4, 659.25, 0.14), (25.2, 783.99, 0.14), (28.0, 523.25, 0.14),
        (33.7, 523.25, 0.18), (33.75, 659.25, 0.16), (33.8, 783.99, 0.14),
    ]
    for ts, freq, p_amp in piano_hits:
        if ts >= duration_sec - 0.5:
            continue
        s0 = int(ts * sr)
        dn = int(min(3.2, duration_sec - ts) * sr)
        lt = np.linspace(0, dn / sr, dn, endpoint=False)
        env = np.minimum(1.0, lt / 0.018) * np.exp(-lt * 1.6)
        tone = (np.sin(2 * np.pi * freq * lt) + 0.22 * np.sin(2 * np.pi * freq * 2 * lt)) * env * p_amp
        l_buf[s0 : s0 + dn] += tone * 0.9
        r_buf[s0 : s0 + dn] += tone * 1.0

    # Subtle warm percussive pulse strictly inside Scene 4 (19.6 -> 27.6s @ 108 BPM)
    beat = 19.6
    while beat < 27.6:
        s0 = int(beat * sr)
        dn = int(0.18 * sr)
        if s0 + dn < n:
            lt = np.linspace(0, 0.18, dn, endpoint=False)
            kick = np.sin(2 * np.pi * (88 * np.exp(-lt * 18) + 46) * lt) * np.exp(-lt * 14) * 0.16
            l_buf[s0 : s0 + dn] += kick
            r_buf[s0 : s0 + dn] += kick
        beat += 60.0 / 108.0

    sos = signal.butter(3, 1800.0 / (sr / 2.0), btype="lowpass", output="sos")
    l_buf = signal.sosfilt(sos, l_buf)
    r_buf = signal.sosfilt(sos, r_buf)
    fade = np.minimum(1.0, t / 0.9) * np.minimum(1.0, np.maximum(0.0, (duration_sec - t) / 1.8))
    stereo = np.stack([l_buf * fade, r_buf * fade], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo *= 0.72 / peak
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), stereo.astype(np.float32), sr, subtype="PCM_24")
    return out_wav


def main() -> None:
    dur = 38.60
    sr = 48000
    video_in = Path("output/_collage_edit/remotion_raw.mp4")
    vo_in = Path("public/beyond-one-collage/voiceover.mp3")
    score_wav = Path("output/_collage_edit/indie_score.wav")
    out_mp4 = Path("output/BeyondOne_EditorialCollage_9x16_60fps.mp4")

    generate_indie_cinema_score(dur + 0.8, score_wav, sr=sr)

    inputs = ["-i", str(video_in), "-i", str(vo_in), "-i", str(score_wav)]
    # Bus 3 tactile ElevenLabs foley SFX (exact millisecond cues synced to script!)
    foley_cues = [
        ("public/beyond-one-collage/sfx_watch_tick.mp3", 0.0, -18.5, 3.5),
        ("public/beyond-one-collage/sfx_watch_tick.mp3", 7.45, -17.5, 3.5),
        ("public/beyond-one-collage/sfx_pen_stroke.mp3", 5.75, -16.5, 1.4),
        ("public/beyond-one-collage/sfx_paper_flip.mp3", 8.50, -16.0, 0.8),
        ("public/beyond-one-collage/sfx_paper_flip.mp3", 9.95, -16.0, 0.8),
        ("public/beyond-one-collage/sfx_paper_flip.mp3", 11.55, -15.5, 0.8),
        ("public/beyond-one-collage/sfx_pen_stroke.mp3", 13.00, -17.0, 1.4),
        ("public/beyond-one-collage/sfx_shutter_snap.mp3", 15.25, -14.0, 0.6),
        ("public/beyond-one-collage/sfx_paper_flip.mp3", 19.45, -16.5, 0.8),
        ("public/beyond-one-collage/sfx_paper_flip.mp3", 21.25, -16.5, 0.8),
        ("public/beyond-one-collage/sfx_shutter_snap.mp3", 23.25, -15.0, 0.6),
        ("public/beyond-one-collage/sfx_pen_stroke.mp3", 25.15, -16.5, 1.4),
        ("public/beyond-one-collage/sfx_pen_stroke.mp3", 35.05, -17.0, 1.4),
        ("public/beyond-one-collage/sfx_chime_resolve.mp3", 33.75, -14.5, 2.2),
    ]

    # Z6 unified optical finishing: subtle warm highlight halation bloom + single-pass 35mm grain
    filter_parts = [
        "[0:v]split=2[vb][vh];"
        "[vh]gblur=sigma=12,eq=brightness=-0.10:saturation=1.25,colorbalance=rh=0.14:gh=0.04:bh=-0.06[bloom];"
        "[vb][bloom]blend=all_mode=screen:all_opacity=0.11,noise=alls=4:allf=t+u[vout]",
        # Bus 1: Dialogue (-14 LUFS, HPF 80Hz, +1.5dB @ 3.2kHz presence, soft comp)
        f"[1:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "highpass=f=80,equalizer=f=3200:t=q:w=1.2:g=1.5,"
        "acompressor=threshold=-18dB:ratio=2.8:attack=10:release=120:makeup=2.2,"
        "loudnorm=I=-14:TP=-1.5:LRA=8,asplit=2[vo_main][vo_sc]",
        # Bus 2: Indie-cinema score ducked smoothly under speech (-22dB speech / swells on pauses & finale)
        f"[2:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,volume=-13dB[bgm_raw]",
        "[bgm_raw][vo_sc]sidechaincompress=threshold=0.02:ratio=7:attack=35:release=380:makeup=1[bgm_ducked]",
        # Subtle warm vinyl room tone bed
        f"anoisesrc=c=pink:r={sr}:a=0.45,aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "lowpass=f=1400,highpass=f=90,volume=-49dB[roomtone]",
    ]
    mix_labels = ["[vo_main]", "[bgm_ducked]", "[roomtone]"]

    idx = 3
    for i, (fpath, at_s, gain_db, _d) in enumerate(foley_cues):
        p = Path(fpath)
        if not p.exists():
            continue
        inputs.extend(["-i", str(p)])
        delay_ms = int(round(at_s * 1000))
        lbl = f"[fol{i}]"
        filter_parts.append(
            f"[{idx}:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"volume={gain_db:.1f}dB,adelay={delay_ms}|{delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        idx += 1

    # Also layer curated `pack_ayen_media` sub-blooms & sweeps at major beats!
    lib = SfxLibrary()
    pack_cues = [
        ("riser", 16.50, -16.0),
        ("sub_impact", 17.44, -14.0),   # 45Hz sub-bloom on "feel it"
        ("whip_pan", 21.15, -17.0),
        ("punch_in", 22.38, -16.5),     # CTA button click
        ("riser", 31.80, -16.0),
        ("sub_impact", 33.78, -13.5),   # Deep warm sub-impact on "Beyond One"
    ]
    for j, (name, at_s, gain_db) in enumerate(pack_cues):
        res = lib.resolve(name, target_time_sec=at_s, gain_db=gain_db)
        if res is None:
            continue
        inputs.extend(["-i", str(res.path)])
        lbl = f"[pk{j}]"
        trim_c = f"atrim=start={res.trim_start_sec:.4f},asetpts=PTS-STARTPTS," if res.trim_start_sec > 0.001 else ""
        filt = f"{res.recommended_filter}," if res.recommended_filter else ""
        filter_parts.append(
            f"[{idx}:a]{trim_c}aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"{filt}volume={res.gain_db:.1f}dB,adelay={res.delay_ms}|{res.delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        f"atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,"
        f"afade=t=out:st={dur - 1.1:.3f}:d=1.1,"
        "alimiter=limit=0.90[aout]"
    )

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]", "-map", "[aout]",
        "-t", f"{dur:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-b:v", "18M", "-maxrate", "22M", "-bufsize", "36M",
        "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-ar", str(sr), "-b:a", "256k",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    print(f"FINAL EDITORIAL COLLAGE MASTER READY -> {out_mp4}")


if __name__ == "__main__":
    main()
