"""4-Layer Z-Space Sandwich + 3-Bus -14 LUFS Master for Mahesh's Day 1 Film.

Composites:
  Z0+Z1  output/_m_edit/layer_behind.mp4   (relit obsidian bokeh + JS motion art)
  Z2     output/_m_edit/subject_graded.mp4 masked by cut_matte.mp4 (RVM ONNX)
  Z3     output/_m_edit/layer_front.mov    (transparent ProRes 4444 bilingual captions + End Card)
  Z4     Unified 35mm temporal film grain + bt709 yuv420p master

Audio (48kHz stereo AAC 256k):
  Bus 1: Denoised, de-essed, compressed dialogue -> -14 LUFS
  Bus 2: User's Jersey Train Station BGM (exact middle cut 41.76s..84.36s!)
         sidechain-ducked under speech, roaring on "JUST BEGINNING!" & End Card
  Bus 3: Seamless -47 dB room tone + 16 frame-locked `pack_ayen_media` SFX cues
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.sfx_library import SfxLibrary

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "output" / "_m_edit"
OUT_MP4 = ROOT / "output" / "Mahesh_DayOne_AIStartup_1080p30.mp4"

CUT_DURATION = 39.602
TOTAL_DURATION = 42.602
SR = 48000

SFX_CUES = [
    ("sand_shift", 0.15, -14.5),
    ("ground_pulse", 1.55, -16.0),
    ("sand_shift", 6.53, -13.5),
    ("rotor_pulse", 7.40, -23.0),
    ("shield_flicker", 13.20, -14.0),
    ("ground_pulse", 15.20, -10.5),   # IMPLEMENT!
    ("storm_wall", 16.83, -12.5),     # AI Startup Dream
    ("sand_shift", 20.18, -15.0),
    ("ground_pulse", 22.97, -12.0),   # Ups & Downs
    ("ground_crack", 27.78, -11.5),   # Failures!
    ("worm_rise", 29.68, -11.5),      # Pre-drop build
    ("ground_crack", 29.88, -10.5),   # JUST BEGINNING + Jersey Train Station drop!
    ("sand_shift", 32.30, -14.5),
    ("ground_crack", 37.14, -10.0),   # SO THIS IS DAY 1!
    ("shield_flicker", 39.60, -15.0), # End card lock
    ("storm_wall", 40.00, -16.0),
]


def main() -> None:
    layer_behind = WORK / "layer_behind.mp4"
    subject_rgb = WORK / "subject_graded.mp4"
    cut_matte = WORK / "cut_matte.mp4"
    layer_front = WORK / "layer_front.webm"
    dialogue_src = WORK / "cut_video.mkv"
    bgm_src = WORK / "jersey_middle_cut.wav"

    for p in (layer_behind, subject_rgb, cut_matte, layer_front, dialogue_src, bgm_src):
        if not p.exists():
            raise FileNotFoundError(f"Missing required input: {p}")

    inputs = [
        "-i", str(layer_behind),  # 0
        "-i", str(subject_rgb),   # 1
        "-i", str(cut_matte),     # 2
        "-c:v", "libvpx-vp9", "-i", str(layer_front),   # 3 (explicit libvpx-vp9 preserves alpha!)
        "-i", str(dialogue_src),  # 4
        "-i", str(bgm_src),       # 5
    ]

    filter_parts = [
        # ---- Video 4-layer sandwich (strict BT.709 TV-range yuv420p) ----
        "[0:v]setpts=PTS-STARTPTS,scale=in_range=pc:out_range=tv,format=yuv420p[z01]",
        # Clean alpha matte edge + gentle contrast squeeze to remove any faint background haze
        "[2:v]setpts=PTS-STARTPTS,format=gray,lut=y='clip((val-16)*1.10,0,255)'[alpha]",
        "[1:v]setpts=PTS-STARTPTS,format=yuv420p[sub_yuv]",
        "[sub_yuv][alpha]alphamerge[z2]",
        # Overlay Mahesh cleanly IN FRONT of Z1 motion art, ending when End Card begins
        f"[z01][z2]overlay=0:0:eof_action=pass:enable='lt(t,{CUT_DURATION:.3f})'[world]",
        # Overlay crisp transparent JavaScript front layer (bilingual captions + End Card)
        "[3:v]setpts=PTS-STARTPTS,format=yuva420p[z3]",
        "[world][z3]overlay=0:0:eof_action=pass[comp]",
        # Unified optical finishing pass: subtle film grade + 35mm temporal grain across ALL layers
        "[comp]format=yuv420p,noise=alls=3.5:allf=t+u,eq=contrast=1.02:saturation=1.02,setrange=tv[vout]",
    ]

    # ---- Audio 3-bus theatrical mix ----
    filter_parts.extend([
        # Bus 1: Dialogue (clean, present, warm, -14 LUFS)
        f"[4:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "afftdn=nf=-24,highpass=f=80,"
        "equalizer=f=185:t=q:w=1.4:g=1.4,"
        "equalizer=f=3200:t=q:w=1.6:g=1.8,"
        "equalizer=f=6500:t=q:w=2.4:g=-2.6,"
        "acompressor=threshold=-18dB:ratio=3:attack=8:release=110:makeup=2.6,"
        "loudnorm=I=-14:TP=-1.5:LRA=8,asplit=2[vo_main][vo_sc]",

        # Bus 2: User's Jersey Train Station BGM middle cut!
        # Gentle under intro (-12dB), lifts smoothly through build, swells to hero presence on M6/End Card
        f"[5:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "volume='if(lt(t,29.5),0.26,if(lt(t,39.4),0.36,0.80))':eval=frame[bgm_shaped]",
        "[bgm_shaped][vo_sc]sidechaincompress=threshold=0.026:ratio=5:attack=38:release=380:makeup=1[bgm_ducked]",

        # Bus 3: Seamless -47 dB pink-noise room tone under jump cuts
        f"anoisesrc=c=pink:r={SR}:a=0.5:d={TOTAL_DURATION:.3f},aformat=sample_fmts=fltp:channel_layouts=stereo,"
        "lowpass=f=1500,highpass=f=90,volume=-47dB[roomtone]",
    ])

    mix_labels = ["[vo_main]", "[bgm_ducked]", "[roomtone]"]

    # Resolve all SFX through user's primary `pack_ayen_media` catalog
    lib = SfxLibrary()
    inp_idx = 6
    for i, (cue_name, at_sec, gain_db) in enumerate(SFX_CUES):
        resolved = lib.resolve(cue_name, target_time_sec=at_sec, gain_db=gain_db)
        if resolved is None:
            print(f"[warn] unmatched SFX: {cue_name}")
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
        print(f"  SFX {i+1:02d}: {cue_name} -> {resolved.id} @ {at_sec:.2f}s (delay={resolved.delay_ms}ms, gain={resolved.gain_db:.1f}dB)")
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
    print(f"Rendering final master -> {OUT_MP4}")
    subprocess.run(cmd, check=True)
    print(f"DONE! Master saved -> {OUT_MP4}")


if __name__ == "__main__":
    main()
