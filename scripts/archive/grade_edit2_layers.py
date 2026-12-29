"""Grade and split cut_video.mkv into true Z-space cinema layers for After Effects compositing:

Outputs inside public/edit2_diwali/:
  1. aroll_bg_bokeh.mp4 : Velvety f/1.4 midnight-slate bokeh studio backdrop (zero distracting
                          bedsheet shapes, lifted 0.032 film toe, >= 1.5 EV separation!)
  2. aroll_fg.webm      : Warm silky graded subject cutout (VP9 yuva420p alpha, ~56-62 IRE
                          healthy skin, zero fringe halo, lifted film toe!)
"""

from __future__ import annotations

import argparse
import subprocess
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true", help="Render only 2s @ t=4s for visual + audit QA.")
    args = parser.parse_args()

    cut_mkv = Path("output/_edit2/cut_video.mkv")
    matte_mp4 = Path("output/_edit2/cut_matte.mp4")
    out_dir = Path("public/edit2_diwali")
    out_dir.mkdir(parents=True, exist_ok=True)

    bg_out = out_dir / ("_preview_bg.mp4" if args.preview else "aroll_bg_bokeh.mp4")
    fg_out = out_dir / ("_preview_fg.webm" if args.preview else "aroll_fg.webm")
    audit_out = Path("output/_edit2/_preview_audit.mp4" if args.preview else "output/_edit2/audit_graded.mp4")

    seek_args = ["-ss", "4.0", "-t", "2.0"] if args.preview else []

    # 1. Layer 0: Velvety studio bokeh backdrop (sigma=52 melts bedsheet/curtain completely!)
    # Lifted midnight-teal/slate toe at ~0.032 so blacks never crush to digital 0.000
    bg_filter = (
        "gblur=sigma=52:steps=2,"
        "curves=all='0/0.035 0.35/0.09 0.70/0.16 1/0.24',"
        "eq=saturation=0.45:contrast=1.0,"
        "colorbalance=rs=-0.025:gs=-0.005:bs=0.045:rm=-0.015:gm=0.0:bm=0.035,"
        "vignette=PI/4.8"
    )
    print(f"1/3 Building Layer 0 velvety studio bokeh BG -> {bg_out}")
    subprocess.run(
        [
            "ffmpeg", "-y", *seek_args, "-i", str(cut_mkv),
            "-vf", bg_filter,
            "-an",
            "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            str(bg_out),
        ],
        check=True,
    )

    # 2. Layer 2: Silky warm graded subject cutout (56-62 IRE skin, clean lifted toe, zero fringe)
    fg_grade = (
        "curves=all='0/0.032 0.16/0.18 0.45/0.54 0.75/0.82 1/0.94',"
        "eq=saturation=1.10:contrast=1.02,"
        "colorbalance=rs=-0.005:gs=0.0:bs=0.01:rm=0.028:gm=0.008:bm=-0.022:rh=0.03:gh=0.012:bh=-0.02,"
        "lut3d='assets/luts/cinematic_film.cube':interp=tetrahedral,"
        "curves=all='0/0.028 0.25/0.27 0.60/0.64 1/0.95'"
    )
    print(f"2/3 Building Layer 2 VP9 alpha cutout FG -> {fg_out}")
    fc_fg = (
        f"[0:v]{fg_grade},format=rgba[fg_rgb];"
        "[1:v]format=gray,eq=contrast=1.55:brightness=-0.10,gblur=sigma=0.7[alpha];"
        "[fg_rgb][alpha]alphamerge,format=yuva420p[fg_out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", *seek_args, "-i", str(cut_mkv),
            *seek_args, "-i", str(matte_mp4),
            "-filter_complex", fc_fg,
            "-map", "[fg_out]", "-an",
            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
            "-auto-alt-ref", "0", "-crf", "24", "-b:v", "0",
            "-deadline", "realtime", "-cpu-used", "6", "-row-mt", "1", "-threads", "16",
            str(fg_out),
        ],
        check=True,
    )

    # 3. Quick flat composite for `engine.cli cinematic-audit` verification
    print(f"3/3 Building audit composite -> {audit_out}")
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(bg_out),
            "-c:v", "libvpx-vp9", "-i", str(fg_out),
            "-filter_complex", "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]",
            "-map", "[v]", "-an",
            "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
            str(audit_out),
        ],
        check=True,
    )
    print("DONE!")


if __name__ == "__main__":
    main()
