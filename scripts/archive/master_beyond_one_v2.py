"""Master audio + final FFmpeg pass for the 60s 9:16 Beyond One vertical reel."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


def build_master(video_in: Path, beat_sheet_path: Path, output_mp4: Path, sr: int = 48000) -> Path:
    bs = json.loads(beat_sheet_path.read_text(encoding="utf-8"))
    duration = float(bs["totalDurationSec"])
    pre_roll_ms = int(round(float(bs.get("voiceoverPreRollSec", 0.18)) * 1000))
    vo_path = Path(bs["voiceoverPath"])
    score_path = Path(bs["scorePath"])
    sfx_cues = bs.get("sfxCues", [])

    inputs: list[str] = ["-i", str(video_in), "-i", str(vo_path), "-i", str(score_path)]
    filter_parts: list[str] = [
        "[0:v]noise=alls=3:allf=t+u,vignette=angle=0.24[vout]",
        # Bright crisp female commercial vocal chain -> -14 LUFS
        f"[1:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        f"adelay={pre_roll_ms}|{pre_roll_ms},"
        "highpass=f=90,equalizer=f=3200:t=q:w=1.8:g=1.4,equalizer=f=7000:t=q:w=2.4:g=-2.5,"
        "acompressor=threshold=-17dB:ratio=3.2:attack=6:release=95:makeup=2.4,"
        "loudnorm=I=-14:TP=-1.5:LRA=7,asplit=2[vo_main][vo_sc]",
        # Groovy 124 BPM beat — clearly audible & energetic! Gentle ducking only (ratio 3.8)
        f"[2:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "volume=-8.5dB[bgm_raw]",
        "[bgm_raw][vo_sc]sidechaincompress=threshold=0.04:ratio=3.8:attack=22:release=260:makeup=1[bgm_ducked]",
    ]
    mix_labels = ["[vo_main]", "[bgm_ducked]"]

    idx = 3
    for i, cue in enumerate(sfx_cues):
        p = Path(cue["path"])
        if not p.exists():
            print(f"[warn] missing SFX: {p}")
            continue
        delay_ms = max(0, int(round(float(cue["timeSec"]) * 1000)))
        gain_db = float(cue.get("gainDb", -11.0))
        inputs.extend(["-i", str(p)])
        lbl = f"[sfx{i}]"
        filter_parts.append(
            f"[{idx}:a]aresample={sr},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"volume={gain_db:.1f}dB,adelay={delay_ms}|{delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0,"
        f"atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"afade=t=out:st={max(0.0, duration - 1.1):.3f}:d=1.1,"
        "alimiter=limit=0.92[aout]"
    )

    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        *inputs,
        "-filter_complex",
        ";".join(filter_parts),
        "-map",
        "[vout]",
        "-map",
        "[aout]",
        "-t",
        f"{duration:.3f}",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-ar",
        str(sr),
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
        str(output_mp4),
    ]
    subprocess.run(cmd, check=True)
    return output_mp4


if __name__ == "__main__":
    import sys

    v_in = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("output/beyond_one_v2_raw.mp4")
    bs_p = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("projects/beyond_one_v2/beat_sheet.json")
    out_p = Path(sys.argv[3]) if len(sys.argv) > 3 else Path("output/BeyondOne_Reel_9x16_60s.mp4")
    res = build_master(v_in, bs_p, out_p)
    print(f"FINAL 9:16 MASTER READY -> {res}")
