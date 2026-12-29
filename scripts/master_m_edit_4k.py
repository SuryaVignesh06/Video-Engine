"""TRUE 4K (3840x2160 @ 30fps) Light-Theme Master for Mahesh Day 1 v2.

Composites:
  Z0+Z1  output/_m_edit_v2/layer_behind_4k.mp4 (pure JS/TS sunlit alabaster + motion art)
  Z2     output/_m_edit_v2/subject_4k.mp4 (native 4K daylight Mahesh) masked by RVM matte
         scaled cleanly to 3840x2160 (Lanczos + subtle edge feather)
  Z3     output/_m_edit_v2/layer_front_4k.webm (transparent VP9 yuva420p @ 3840x2160:
         stacked glass icon pills, numeric cards, 3-tier Tenglish captions, transitions, End Card)
  Z4     Subtle unified 35mm grain + strict BT.709 TV-range yuv420p H.264 4K master

Audio (48kHz stereo AAC 256k):
  Bus 1: Cleaned, compressed dialogue -> -14 LUFS
  Bus 2: User's Jersey Train Station BGM (middle cut 41.76s..84.36s, sidechain-ducked)
  Bus 3: -47 dB room tone + 22 frame-locked `pack_ayen_media` SFX cues (pills + transitions + drops!)
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from engine.sfx_library import SfxLibrary

ROOT = Path(__file__).resolve().parent.parent
WORK_V2 = ROOT / "output" / "_m_edit_v2"
WORK_V1 = ROOT / "output" / "_m_edit"
OUT_MP4 = ROOT / "output" / "Mahesh_DayOne_LightTheme_4K_16x9.mp4"

CUT_DURATION = 39.602
TOTAL_DURATION = 42.602
SR = 48000

SFX_CUES = [
    ("shield_flicker", 0.38, -19.0),
    ("shield_flicker", 0.98, -19.5),
    ("shield_flicker", 1.58, -19.5),
    ("shield_flicker", 2.18, -19.5),
    ("shield_flicker", 2.78, -19.0),
    ("sand_shift", 0.15, -15.0),
    ("storm_wall", 6.45, -13.0),
    ("ground_pulse", 6.62, -14.5),
    ("rotor_pulse", 7.80, -24.0),
    ("shield_flicker", 13.20, -13.0),
    ("ground_pulse", 15.20, -10.5),
    ("storm_wall", 16.80, -12.5),
    ("sand_shift", 20.16, -15.0),
    ("ground_pulse", 22.97, -12.0),
    ("ground_crack", 27.80, -11.5),
    ("worm_rise", 29.68, -11.0),
    ("ground_crack", 29.88, -10.0),
    ("sand_shift", 32.26, -14.0),
    ("shield_flicker", 37.10, -13.5),
    ("ground_crack", 37.14, -9.8),
    ("sand_shift", 39.60, -14.0),
    ("storm_wall", 40.00, -16.5),
]


def main() -> None:
    layer_behind = WORK_V2 / "layer_behind_4k.mp4"
    subject_4k = WORK_V2 / "subject_4k.mp4"
    cut_matte = WORK_V1 / "cut_matte.mp4"
    layer_front = WORK_V2 / "layer_front_4k.webm"
    dialogue_src = WORK_V1 / "cut_video.mkv"
    bgm_src = WORK_V1 / "jersey_middle_cut.wav"

    for p in (layer_behind, subject_4k, cut_matte, layer_front, dialogue_src, bgm_src):
        if not p.exists():
            raise FileNotFoundError(f"Missing required input: {p}")

    inputs = [
        "-i", str(layer_behind),                           # 0
        "-i", str(subject_4k),                             # 1
        "-i", str(cut_matte),                              # 2
        "-c:v", "libvpx-vp9", "-i", str(layer_front),      # 3 (explicit libvpx-vp9 preserves alpha!)
        "-i", str(dialogue_src),                           # 4
        "-i", str(bgm_src),                                # 5
    ]

    filter_parts = [
        # ---- True 4K 4-layer sandwich (strict BT.709 TV-range yuv420p) ----
        "[0:v]setpts=PTS-STARTPTS,scale=3840:2160:in_range=pc:out_range=tv,format=yuv420p[z01]",
        "[2:v]setpts=PTS-STARTPTS,scale=3840:2160:flags=lanczos,format=gray,gblur=sigma=1.6,lut=y='clip((val-18)*1.12,0,255)'[alpha]",
        "[1:v]setpts=PTS-STARTPTS,format=yuv420p[sub_yuv]",
        "[sub_yuv][alpha]alphamerge[z2]",
        f"[z01][z2]overlay=0:0:eof_action=pass:enable='lt(t,{CUT_DURATION:.3f})'[world]",
        "[3:v]setpts=PTS-STARTPTS,scale=3840:2160:flags=lanczos,format=yuva420p[z3]",
        "[world][z3]overlay=0:0:eof_action=pass[comp]",
        # Subtle fine film grain unifying daylight footage + 4K vector graphics together
        "[comp]format=yuv420p,noise=alls=2.2:allf=t+u,setrange=tv[vout]",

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
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
        "-pix_fmt", "yuv420p", "-color_range", "tv",
        "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-ar", str(SR), "-b:a", "256k",
        "-movflags", "+faststart",
        str(OUT_MP4),
    ]
    print(f"Mastering TRUE 4K Light-Theme film -> {OUT_MP4}")
    subprocess.run(cmd, check=True)
    print(f"DONE! 4K Master saved -> {OUT_MP4}")


if __name__ == "__main__":
    main()
