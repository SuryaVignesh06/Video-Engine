"""Warm inspiring 3-layer cinema audio + unified 35mm grain master for Diwali Movie Story.

Mixes:
1. Denoised, warm-EQ'd, de-essed, compressed dialogue from cut_video.mkv -> -14 LUFS
2. Subtle -47 dB warm pink-noise room tone bed across cuts
3. Uplifting nostalgic warm analog pad + gentle felt-piano harmonic shimmer (ducked under speech)
4. All frame-locked SFX cues resolved from `assets/sfx/pack_ayen_media` catalog
5. Unified subtle 35mm temporal grain (`noise=alls=4:allf=t+u`) over footage + graphics + captions
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.sfx_library import SfxLibrary


def generate_warm_diwali_score(duration_sec: float, out_wav: Path, sr: int = 48000) -> Path:
    """Warm, hopeful, nostalgic ambient cinema pad + soft shimmering harmonic arpeggio (F maj9 -> C maj -> Dm9 -> Bb maj7)."""
    n = int(round(duration_sec * sr))
    t = np.linspace(0, duration_sec, n, endpoint=False)
    # Warm nostalgic progression (Hz)
    chords = [
        (87.31, 174.61, 220.00, 261.63, 329.63),  # Fmaj7/9
        (65.41, 130.81, 196.00, 246.94, 329.63),  # Cmaj7
        (73.42, 146.83, 174.61, 220.00, 261.63),  # Dm7
        (58.27, 116.54, 174.61, 220.00, 293.66),  # Bbmaj7
    ]
    seg_s = 6.0  # calm 6s chord swells
    l_buf = np.zeros(n, dtype=np.float64)
    r_buf = np.zeros(n, dtype=np.float64)

    num_segs = int(np.ceil(duration_sec / seg_s))
    for i in range(num_segs):
        chord = chords[i % len(chords)]
        s0 = max(0, int((i * seg_s - 0.9) * sr))
        s1 = min(n, int(((i + 1) * seg_s + 0.9) * sr))
        ln = s1 - s0
        if ln <= 0:
            continue
        lt = np.linspace(0, ln / sr, ln, endpoint=False)
        env = np.sin(np.pi * (lt / max(0.01, ln / sr))) ** 0.75
        for j, f in enumerate(chord):
            lfo = 1.0 + 0.0018 * np.sin(2 * np.pi * (0.22 + j * 0.05) * lt)
            wl = np.sin(2 * np.pi * f * 0.9985 * lfo * lt) + 0.18 * np.sin(2 * np.pi * f * 2 * lt)
            wr = np.sin(2 * np.pi * f * 1.0015 * lfo * lt) + 0.18 * np.sin(2 * np.pi * f * 2 * lt)
            amp = 0.22 if j == 0 else (0.10 if j <= 2 else 0.065)
            l_buf[s0:s1] += wl * env * amp
            r_buf[s0:s1] += wr * env * amp

    # Soft felt-piano high twinkle notes every 1.5s
    rng = np.random.default_rng(2026)
    arp_scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 1046.50]
    beat_t = 0.6
    while beat_t < duration_sec - 1.2:
        freq = float(rng.choice(arp_scale))
        s0 = int(beat_t * sr)
        dur_n = int(min(2.4, duration_sec - beat_t) * sr)
        lt = np.linspace(0, dur_n / sr, dur_n, endpoint=False)
        env = np.minimum(1.0, lt / 0.025) * np.exp(-lt * 2.1)
        tone = (np.sin(2 * np.pi * freq * lt) + 0.2 * np.sin(2 * np.pi * freq * 2 * lt)) * env * 0.055
        pan = float(rng.uniform(0.32, 0.68))
        l_buf[s0 : s0 + dur_n] += tone * (1.0 - pan)
        r_buf[s0 : s0 + dur_n] += tone * pan
        beat_t += float(rng.choice([1.5, 2.0, 2.5]))

    sos = signal.butter(3, 1450.0 / (sr / 2.0), btype="lowpass", output="sos")
    l_buf = signal.sosfilt(sos, l_buf)
    r_buf = signal.sosfilt(sos, r_buf)
    fade = np.minimum(1.0, t / 1.1) * np.minimum(1.0, np.maximum(0.0, (duration_sec - t) / 1.8))
    stereo = np.stack([l_buf * fade, r_buf * fade], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo *= 0.68 / peak
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), stereo.astype(np.float32), sr, subtype="PCM_24")
    return out_wav


def main() -> None:
    video_in = Path("output/_edit2/remotion_raw.mp4")
    patch_in = Path("output/_edit2/patch_tail.mp4")
    dialogue_src = Path("output/_edit2/cut_video.mkv")
    timeline_path = Path("projects/edit2_diwali_movie/timeline.json")
    score_wav = Path("output/_edit2/diwali_score.wav")
    out_mp4 = Path("output/DiwaliMovieNight_8YearsLater_1080p30.mp4")

    tl = json.loads(timeline_path.read_text(encoding="utf-8"))
    duration = float(tl["totalDurationSec"])
    sr = 48000
    generate_warm_diwali_score(duration + 1.2, score_wav, sr=sr)

    inputs = ["-i", str(video_in), "-i", str(dialogue_src), "-i", str(score_wav)]
    use_patch = patch_in.exists()
    if use_patch:
        inputs.extend(["-i", str(patch_in)])
        v_chain = (
            "[0:v]trim=end_frame=1941,setpts=PTS-STARTPTS[vh];"
            "[3:v]setpts=PTS-STARTPTS[vt];"
            "[vh][vt]concat=n=2:v=1:a=0,noise=alls=4:allf=t+u[vout]"
        )
        sfx_start_idx = 4
    else:
        v_chain = "[0:v]noise=alls=4:allf=t+u[vout]"
        sfx_start_idx = 3

    filter_parts = [
        # Single unified temporal 35mm film grain over footage + motion graphics + captions
        v_chain,
        # Clean dialogue chain (tames hot -10.1 LUFS / +0.2 dBFS raw source safely!)
        f"[1:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "afftdn=nf=-25,highpass=f=85,"
        "equalizer=f=185:t=q:w=1.4:g=1.3,"
        "equalizer=f=6400:t=q:w=2.4:g=-2.8,"
        "acompressor=threshold=-18dB:ratio=3:attack=8:release=115:makeup=2.0,"
        "loudnorm=I=-14:TP=-1.5:LRA=8,asplit=2[vo_main][vo_sc]",
        # Warm uplifting ambient score ducked under speech
        f"[2:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,volume=-16.5dB[bgm_raw]",
        "[bgm_raw][vo_sc]sidechaincompress=threshold=0.025:ratio=6:attack=45:release=450:makeup=1[bgm_ducked]",
        # Subtle room tone bed so cuts never go dead
        f"anoisesrc=c=pink:r={sr}:a=0.5,aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "lowpass=f=1600,highpass=f=85,volume=-47dB[roomtone]",
    ]
    mix_labels = ["[vo_main]", "[bgm_ducked]", "[roomtone]"]

    lib = SfxLibrary()
    idx = sfx_start_idx
    for i, cue in enumerate(tl.get("sfxCues", [])):
        resolved = lib.resolve(
            cue["name"],
            target_time_sec=float(cue["timeSec"]),
            gain_db=float(cue.get("gainDb", -13.0)),
        )
        if resolved is None:
            print(f"[warn] unmatched SFX: {cue['name']}")
            continue
        inputs.extend(["-i", str(resolved.path)])
        lbl = f"[sfx{i}]"
        trim_clause = (
            f"atrim=start={resolved.trim_start_sec:.4f},asetpts=PTS-STARTPTS,"
            if resolved.trim_start_sec > 0.001
            else ""
        )
        filt = f"{resolved.recommended_filter}," if resolved.recommended_filter else ""
        filter_parts.append(
            f"[{idx}:a]{trim_clause}aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"{filt}volume={resolved.gain_db:.1f}dB,adelay={resolved.delay_ms}|{resolved.delay_ms}{lbl}"
        )
        print(
            f"  SFX {i+1:02d}: {cue['name']} -> {resolved.id} "
            f"(trim={resolved.trim_start_sec}s, delay={resolved.delay_ms}ms, gain={resolved.gain_db}dB)"
        )
        mix_labels.append(lbl)
        idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        f"atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"afade=t=out:st={max(0.0, duration - 0.9):.3f}:d=0.9,"
        "alimiter=limit=0.90[aout]"
    )

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]", "-map", "[aout]",
        "-t", f"{duration:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-ar", str(sr), "-b:a", "256k",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    print(f"FINAL AFTER EFFECTS MASTER READY -> {out_mp4}")


if __name__ == "__main__":
    main()
