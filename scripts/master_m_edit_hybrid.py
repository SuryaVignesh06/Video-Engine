"""Hybrid `dark-funnel` + `depth-text` Master (Real Background Video + Jersey BGM!).

Composites:
  Z0+Z1  output/_m_edit_hybrid/layer_behind.mp4 (REAL room video relit + behind-head graphics)
  Z2     output/_m_edit/subject_graded.mp4 masked by output/_m_edit/cut_matte.mp4 (RVM ONNX)
  Z3     output/_m_edit_hybrid/layer_front.webm (transparent VP9 yuva420p: depth words, counter, cards, captions, End Card)
  Z4     Unified subtle 35mm grain + strict BT.709 TV-range yuv420p H.264 1080p30 master

Audio (48kHz stereo AAC 256k):
  Bus 1: Cleaned, compressed dialogue -> -14 LUFS
  Bus 2: User's Jersey Train Station BGM middle cut (41.76s..84.36s, sidechain-ducked)
  Bus 3: -47 dB room tone + 20 frame-locked `pack_ayen_media` SFX cues aligned to EVERY beat!
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.sfx_library import SfxLibrary

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "output" / "_m_edit_hybrid"
V1 = ROOT / "output" / "_m_edit"
OUT_MP4 = ROOT / "output" / "Mahesh_DayOne_DarkFunnel_DepthText_1080p30.mp4"

CUT_DURATION = 39.602
TOTAL_DURATION = 42.602
SR = 48000

SFX_CUES = [
    ("storm_wall", 0.30, -13.0),      # whip-pan hook
    ("ground_pulse", 0.90, -13.5),    # "Mahesh" serif land
    ("ground_pulse", 2.75, -13.5),    # "20 years old" + live dot
    ("sand_shift", 4.55, -14.5),      # orbiting ring
    ("ground_crack", 6.58, -11.5),    # giant "FEAR"
    ("ground_pulse", 7.66, -15.5),    # swap -> doubts
    ("ground_pulse", 8.62, -15.5),    # swap -> judged
    ("sand_shift", 9.75, -14.0),      # dark-funnel orbit
    ("shield_flicker", 10.22, -14.5), # green live dot
    ("ground_crack", 13.28, -10.5),   # giant "FIX"
    ("sand_shift", 17.0, -13.5),      # silver funnel draw
    ("ground_pulse", 17.7, -13.5),    # funnel reveal
    ("storm_wall", 20.1, -13.0),      # funnel dive into orbs
    ("worm_rise", 23.15, -13.5),      # ridge chart light run
    ("ground_pulse", 26.55, -13.0),   # card 1: Left halfway
    ("ground_pulse", 27.18, -12.5),   # card 2: Failures
    ("ground_pulse", 27.80, -12.5),   # card 3: Money issues
    ("worm_rise", 29.68, -11.0),      # Pre-drop build into Jersey Train Station roar!
    ("ground_crack", 29.88, -10.0),   # IRIS + Jersey DROP!
    ("sand_shift", 33.7, -14.0),      # scatter words
    ("ground_crack", 37.14, -9.8),    # DAY 01!
    ("shield_flicker", 39.60, -15.0), # End card lock
]


def main() -> None:
    layer_behind = WORK / "layer_behind.mp4"
    subject_rgb = V1 / "subject_graded.mp4"
    cut_matte = V1 / "cut_matte.mp4"
    layer_front = WORK / "layer_front.webm"
    dialogue_src = V1 / "cut_video.mkv"
    bgm_src = V1 / "jersey_middle_cut.wav"

    for p in (layer_behind, subject_rgb, cut_matte, layer_front, dialogue_src, bgm_src):
        if not p.exists():
            raise FileNotFoundError(f"Missing required input: {p}")

    inputs = [
        "-i", str(layer_behind),
        "-i", str(subject_rgb),
        "-i", str(cut_matte),
        "-c:v", "libvpx-vp9", "-i", str(layer_front),
        "-i", str(dialogue_src),
        "-i", str(bgm_src),
    ]

    filter_parts = [
        # ---- Video 4-layer sandwich (strict BT.709 TV-range yuv420p) ----
        "[0:v]setpts=PTS-STARTPTS,scale=in_range=pc:out_range=tv,format=yuv420p[z01]",
        "[2:v]setpts=PTS-STARTPTS,format=gray,lut=y='clip((val-16)*1.10,0,255)'[alpha]",
        "[1:v]setpts=PTS-STARTPTS,format=yuv420p[sub_yuv]",
        "[sub_yuv][alpha]alphamerge[z2]",
        f"[z01][z2]overlay=0:0:eof_action=pass:enable='lt(t,{CUT_DURATION:.3f})'[world]",
        "[3:v]setpts=PTS-STARTPTS,format=yuva420p[z3]",
        "[world][z3]overlay=0:0:eof_action=pass[comp]",
        "[comp]format=yuv420p,noise=alls=3.2:allf=t+u,eq=contrast=1.02:saturation=1.02,setrange=tv[vout]",

        # ---- 3-Bus Theatrical Audio Mix ----
        f"[4:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "afftdn=nf=-24,highpass=f=80,"
        "equalizer=f=185:t=q:w=1.4:g=1.4,"
        "equalizer=f=3200:t=q:w=1.6:g=1.8,"
        "equalizer=f=6500:t=q:w=2.4:g=-2.6,"
        "acompressor=threshold=-18dB:ratio=3:attack=8:release=110:makeup=2.6,"
        "loudnorm=I=-14:TP=-1.5:LRA=8,asplit=2[vo_main][vo_sc]",
        f"[5:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "volume='if(lt(t,29.5),0.26,if(lt(t,39.4),0.36,0.82))':eval=frame[bgm_shaped]",
        "[bgm_shaped][vo_sc]sidechaincompress=threshold=0.026:ratio=5:attack=38:release=380:makeup=1[bgm_ducked]",
        f"anoisesrc=c=pink:r={SR}:a=0.5:d={TOTAL_DURATION:.3f},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "lowpass=f=1500,highpass=f=90,volume=-47dB[roomtone]",
    ]

    mix_labels = ["[vo_main]", "[bgm_ducked]", "[roomtone]"]

    lib = SfxLibrary()
    inp_idx = 6
    for i, (cue_name, at_sec, gain_db) in enumerate(SFX_CUES):
        resolved = lib.resolve(cue_name, target_time_sec=at_sec, gain_db=gain_db)
        if resolved is None:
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
            f"[{inp_idx}:a]{trim_clause}aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"{filt}volume={resolved.gain_db:.1f}dB,adelay={resolved.delay_ms}|{resolved.delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        inp_idx += 1

    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0,"
        f"atrim=0:{TOTAL_DURATION:.3f},asetpts=PTS-STARTPTS,"
        f"afade=t=out:st={TOTAL_DURATION - 1.15:.3f}:d=1.15,"
        "alimiter=limit=0.90[aout]"
    )

    OUT_MP4.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vout]", "-map", "[aout]",
        "-t", f"{TOTAL_DURATION:.3f}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "15",
        "-pix_fmt", "yuv420p", "-color_range", "tv",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-ar", str(SR), "-b:a", "256k",
        "-movflags", "+faststart",
        str(OUT_MP4),
    ]
    print(f"Mastering hybrid dark-funnel + depth-text film -> {OUT_MP4}")
    subprocess.run(cmd, check=True)
    print(f"DONE! Master saved -> {OUT_MP4}")


if __name__ == "__main__":
    main()
