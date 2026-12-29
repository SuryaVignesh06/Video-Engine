"""Theatrical 3-layer audio + final 35mm cinema master for 20261105_113054.mp4.

Mixes:
1. Cleaned, de-noised, de-essed, compressed dialogue from cut_video.mkv -> -14 LUFS
2. Subtle -47 dB pink-noise room tone bed (seamless jump-cuts)
3. Deep moody cinematic ambient cello/pad score (ducked under speech)
4. All 14 frame-locked SFX cues resolved from the user's `pack_ayen_media` catalog
   (peak-aligned adelay, lead-silence trim, per-asset HPF safety filters!)
5. Unified subtle 35mm temporal film grain -> final H.264 CRF 16 + 48kHz stereo AAC 256k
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


def generate_cinematic_drone(duration_sec: float, out_wav: Path, sr: int = 48000) -> Path:
    """Subtle dark A24-style warm analog drone + evolving low minor pad."""
    n = int(round(duration_sec * sr))
    t = np.linspace(0, duration_sec, n, endpoint=False)
    # Slow evolving F minor -> Db maj7 -> Eb sus -> C minor tension
    freqs = [(65.41, 130.81, 196.00, 233.08), (51.91, 103.83, 155.56, 207.65), (58.27, 116.54, 174.61, 207.65), (49.00, 98.00, 146.83, 196.00)]
    seg_s = duration_sec / len(freqs)
    l_buf = np.zeros(n, dtype=np.float64)
    r_buf = np.zeros(n, dtype=np.float64)

    for idx, chord in enumerate(freqs):
        s0 = max(0, int((idx * seg_s - 0.8) * sr))
        s1 = min(n, int(((idx + 1) * seg_s + 0.8) * sr))
        lt = np.linspace(0, (s1 - s0) / sr, s1 - s0, endpoint=False)
        env = np.sin(np.pi * (lt / max(0.01, (s1 - s0) / sr))) ** 0.7
        for j, f in enumerate(chord):
            lfo = 1.0 + 0.002 * np.sin(2 * np.pi * (0.2 + j * 0.07) * lt)
            wl = np.sin(2 * np.pi * f * 0.998 * lfo * lt) + 0.25 * np.sin(2 * np.pi * f * 2 * lt)
            wr = np.sin(2 * np.pi * f * 1.002 * lfo * lt) + 0.25 * np.sin(2 * np.pi * f * 2 * lt)
            amp = 0.22 if j == 0 else 0.11
            l_buf[s0:s1] += wl * env * amp
            r_buf[s0:s1] += wr * env * amp

    sos = signal.butter(3, 520.0 / (sr / 2.0), btype="lowpass", output="sos")
    l_buf = signal.sosfilt(sos, l_buf)
    r_buf = signal.sosfilt(sos, r_buf)
    fade = np.minimum(1.0, t / 1.4) * np.minimum(1.0, np.maximum(0.0, (duration_sec - t) / 1.6))
    stereo = np.stack([l_buf * fade, r_buf * fade], axis=-1)
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        stereo *= 0.65 / peak
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), stereo.astype(np.float32), sr, subtype="PCM_24")
    return out_wav


def main() -> None:
    video_in = Path("output/_user_edit/remotion_raw.mp4")
    dialogue_src = Path("output/_user_edit/cut_video.mkv")
    timeline_path = Path("projects/user_20261105/timeline.json")
    drone_wav = Path("output/_user_edit/cine_drone.wav")
    out_mp4 = Path("output/ExamSeason_Cinematic_1080p30.mp4")

    tl = json.loads(timeline_path.read_text(encoding="utf-8"))
    duration = float(tl["totalDurationSec"])
    sr = 48000

    generate_cinematic_drone(duration + 1.0, drone_wav, sr=sr)

    inputs = ["-i", str(video_in), "-i", str(dialogue_src), "-i", str(drone_wav)]
    filter_parts = [
        # Subtle unified 35mm temporal film grain across video + captions together
        "[0:v]noise=alls=4:allf=t+u[vout]",
        # Clean theatrical dialogue chain: denoise -> HPF -> warm body -> de-ess -> comp -> -14 LUFS
        f"[1:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "afftdn=nf=-24,highpass=f=80,"
        "equalizer=f=190:t=q:w=1.4:g=1.4,"
        "equalizer=f=6500:t=q:w=2.4:g=-2.8,"
        "acompressor=threshold=-18dB:ratio=3:attack=8:release=115:makeup=2.4,"
        "loudnorm=I=-14:TP=-1.5:LRA=8,asplit=2[vo_main][vo_sc]",
        # Subtle dark ambient cello/pad score bed ducked smoothly under dialogue
        f"[2:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,volume=-19dB[bgm_raw]",
        "[bgm_raw][vo_sc]sidechaincompress=threshold=0.025:ratio=6:attack=45:release=450:makeup=1[bgm_ducked]",
        # Seamless -47 dB warm pink-noise room tone bed
        f"anoisesrc=c=pink:r={sr}:a=0.5,aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "lowpass=f=1600,highpass=f=85,volume=-47dB[roomtone]",
    ]
    mix_labels = ["[vo_main]", "[bgm_ducked]", "[roomtone]"]

    # Resolve ALL 14 SFX cues through the user's `pack_ayen_media` catalog!
    lib = SfxLibrary()
    idx = 3
    for i, cue in enumerate(tl.get("sfxCues", [])):
        resolved = lib.resolve(cue["name"], target_time_sec=float(cue["timeSec"]), gain_db=float(cue.get("gainDb", -13.0)))
        if resolved is None:
            print(f"[warn] unmatched SFX: {cue['name']}")
            continue
        inputs.extend(["-i", str(resolved.path)])
        lbl = f"[sfx{i}]"
        trim_clause = f"atrim=start={resolved.trim_start_sec:.4f},asetpts=PTS-STARTPTS," if resolved.trim_start_sec > 0.001 else ""
        filt = f"{resolved.recommended_filter}," if resolved.recommended_filter else ""
        filter_parts.append(
            f"[{idx}:a]{trim_clause}aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"{filt}volume={resolved.gain_db:.1f}dB,adelay={resolved.delay_ms}|{resolved.delay_ms}{lbl}"
        )
        print(f"  SFX {i+1:02d}: {cue['name']} -> {resolved.id} (trim={resolved.trim_start_sec}s, delay={resolved.delay_ms}ms, gain={resolved.gain_db}dB)")
        mix_labels.append(lbl)
        idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0,"
        f"atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"afade=t=out:st={max(0.0, duration - 0.85):.3f}:d=0.85,"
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
    print(f"FINAL CINEMATIC MASTER READY -> {out_mp4}")


if __name__ == "__main__":
    main()
