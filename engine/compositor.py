"""Stage 4: Master FFmpeg Compositor, Film Grain, LUT Grading & Sound Design.

Implements:
- 3-Layer Depth Compositing (BG -> Layer 1 Graphics -> Matted Subject -> Layer 3 UI)
- Unified 3D LUT grading (.cube) tailored to the selected Design Archetype
- Subtle 35mm film grain (2%–4% opacity) + optical vignette + optional RGB shift
- Vocal loudness normalization to -14 LUFS with gentle compression + de-essing EQ
- Automatic sidechain ducking of background music (-24 dB under speech, swelling to -12 dB)
- Frame-locked SFX cue mixing (-18 dB to -12 dB) driven by BeatSheet JSON
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

from engine.config import (
    DEFAULT_FPS,
    DEFAULT_SAMPLE_RATE,
    LUTS_DIR,
    SFX_DIR,
    TARGET_LUFS,
    ArchetypeId,
)
from engine.sfx_library import SfxLibrary


def _escape_ffmpeg_path(p: Path) -> str:
    """Escape Windows drive colons and backslashes for FFmpeg filter strings."""
    return str(p.resolve()).replace("\\", "/").replace(":", "\\:")


def composite_master(
    base_video: Path,
    output_video: Path,
    archetype: ArchetypeId = "editorial_aura",
    lut_path: Path | None = None,
    grain_strength: int = 5,  # ~2.5%–3.5% subtle 35mm film grain
    vignette_angle: float = 0.38,
    chromatic_aberration_px: int = 0,
    letterbox_239: bool = False,
    halation_bloom: bool = False,
    room_tone_db: float | None = None,
    bgm_path: Path | None = None,
    bgm_duck_ratio: float = 6.0,
    beat_sheet_json: Path | None = None,
    sfx_dir: Path = SFX_DIR,
    fps: int = DEFAULT_FPS,
    use_qsv: bool = False,
) -> Path:
    """Apply unified LUT grade, optional 2.39:1 scope & halation, 35mm grain, lens FX, LUFS norm, BGM ducking, and SFX mix."""
    resolved_lut = lut_path if lut_path is not None else (LUTS_DIR / f"{archetype}.cube")

    v_chain: list[str] = [f"fps={fps}"]
    if resolved_lut.exists():
        v_chain.append(f"lut3d=file='{_escape_ffmpeg_path(resolved_lut)}'")
    if chromatic_aberration_px > 0:
        px = chromatic_aberration_px
        v_chain.append(f"rgbashift=rh={px}:bh=-{px}:edge=smear")

    inputs: list[str] = ["-i", str(base_video)]
    if halation_bloom:
        # Unified optical halation / highlight bloom across footage + graphics together
        filter_parts: list[str] = [
            f"[0:v]{','.join(v_chain)},split=2[vbase][vhi_src]",
            "[vhi_src]curves=master='0/0 0.72/0 1/1',gblur=sigma=14,colorbalance=rs=0.22:gs=0.04:bs=-0.10[vbloom]",
            "[vbase][vbloom]blend=all_mode=screen:all_opacity=0.28[vhaled]",
        ]
        post_v: list[str] = []
        if grain_strength > 0:
            post_v.append(f"noise=alls={grain_strength}:allf=t+u")
        if vignette_angle > 0:
            post_v.append(f"vignette=angle={vignette_angle:.3f}")
        if letterbox_239:
            # Exact 2.39:1 widescreen matte bars over 16:9 canvas (~12.1% top & bottom)
            post_v.append("drawbox=x=0:y=0:w=iw:h=round(ih*0.121):color=black:t=fill")
            post_v.append("drawbox=x=0:y=round(ih*0.879):w=iw:h=round(ih*0.121):color=black:t=fill")
        if post_v:
            filter_parts.append(f"[vhaled]{','.join(post_v)}[vout]")
        else:
            filter_parts.append("[vhaled]null[vout]")
    else:
        if grain_strength > 0:
            v_chain.append(f"noise=alls={grain_strength}:allf=t+u")
        if vignette_angle > 0:
            v_chain.append(f"vignette=angle={vignette_angle:.3f}")
        if letterbox_239:
            v_chain.append("drawbox=x=0:y=0:w=iw:h=round(ih*0.121):color=black:t=fill")
            v_chain.append("drawbox=x=0:y=round(ih*0.879):w=iw:h=round(ih*0.121):color=black:t=fill")
        filter_parts = [f"[0:v]{','.join(v_chain)}[vout]"]

    # Check whether base video has an audio track
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "a",
            "-show_entries",
            "stream=index",
            "-of",
            "csv=p=0",
            str(base_video),
        ],
        capture_output=True,
        text=True,
    )
    has_voice = bool(probe.stdout.strip())

    audio_mix_labels: list[str] = []
    next_input_idx = 1

    if has_voice:
        # Vocal chain: gentle high-pass, de-esser dip around 6.5kHz, compressor, loudness norm (-14 LUFS)
        filter_parts.append(
            f"[0:a]aresample={DEFAULT_SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,"
            "highpass=f=75,equalizer=f=6500:t=q:w=2.5:g=-3.0,"
            "acompressor=threshold=-18dB:ratio=3:attack=8:release=120:makeup=2,"
            f"loudnorm=I={TARGET_LUFS}:TP=-1.5:LRA=9[voice_norm]"
        )
        if bgm_path is not None and bgm_path.exists():
            # Split voice so one copy drives sidechain ducking
            filter_parts.append("[voice_norm]asplit=2[voice_main][voice_sc]")
            audio_mix_labels.append("[voice_main]")
        else:
            audio_mix_labels.append("[voice_norm]")

    if bgm_path is not None and bgm_path.exists():
        inputs.extend(["-stream_loop", "-1", "-i", str(bgm_path)])
        bgm_idx = next_input_idx
        next_input_idx += 1
        if has_voice:
            filter_parts.append(
                f"[{bgm_idx}:a]aresample={DEFAULT_SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,"
                "volume=-12dB[bgm_raw]"
            )
            filter_parts.append(
                f"[bgm_raw][voice_sc]sidechaincompress=threshold=0.025:ratio={bgm_duck_ratio:.1f}:attack=40:release=420:makeup=1[bgm_ducked]"
            )
            audio_mix_labels.append("[bgm_ducked]")
        else:
            filter_parts.append(
                f"[{bgm_idx}:a]aresample={DEFAULT_SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,"
                "volume=-12dB[bgm_ducked]"
            )
            audio_mix_labels.append("[bgm_ducked]")

    # Subtle pink-noise room tone bed so dramatic cuts never sound digitally dead
    if room_tone_db is not None:
        filter_parts.append(
            f"anoisesrc=c=pink:r={DEFAULT_SAMPLE_RATE}:a=0.5,"
            f"aformat=sample_fmts=fltp:channel_layouts=stereo,"
            f"lowpass=f=1800,highpass=f=85,volume={room_tone_db:.1f}dB[roomtone]"
        )
        audio_mix_labels.append("[roomtone]")

    # Frame-locked SFX cues from BeatSheet JSON (resolved via curated SFX catalog)
    if beat_sheet_json is not None and beat_sheet_json.exists():
        bs = json.loads(beat_sheet_json.read_text(encoding="utf-8"))
        cues: list[dict] = []
        for beat in bs.get("beats", []):
            cues.extend(beat.get("sfx", []))
        cues.extend(bs.get("sfxCues", []))
        sfx_lib = SfxLibrary()
        for i, cue in enumerate(cues):
            target_s = float(cue.get("timeSec", 0.0))
            requested_gain = cue.get("gainDb")
            cue_key = str(cue.get("name") or Path(str(cue.get("path", ""))).stem)
            resolved = sfx_lib.resolve(
                cue_key,
                target_time_sec=target_s,
                gain_db=float(requested_gain) if requested_gain is not None else None,
            )
            if resolved is not None:
                sfx_file = resolved.path
                trim_s = resolved.trim_start_sec
                delay_ms = resolved.delay_ms
                gain_db = resolved.gain_db
                extra_filter = f"{resolved.recommended_filter}," if resolved.recommended_filter else ""
            elif cue.get("path") and Path(cue["path"]).exists():
                sfx_file = Path(cue["path"])
                trim_s = 0.0
                delay_ms = max(0, int(round(target_s * 1000.0)))
                gain_db = float(requested_gain) if requested_gain is not None else -14.0
                extra_filter = ""
            else:
                wav_fallback = sfx_dir / f"{cue_key}.wav"
                if not wav_fallback.exists():
                    continue
                sfx_file = wav_fallback
                trim_s = 0.0
                delay_ms = max(0, int(round(target_s * 1000.0)))
                gain_db = float(requested_gain) if requested_gain is not None else -14.0
                extra_filter = ""

            inputs.extend(["-i", str(sfx_file)])
            in_idx = next_input_idx
            next_input_idx += 1
            lbl = f"[sfx{i}]"
            trim_clause = f"atrim=start={trim_s:.4f},asetpts=PTS-STARTPTS," if trim_s > 0.001 else ""
            filter_parts.append(
                f"[{in_idx}:a]{trim_clause}aresample={DEFAULT_SAMPLE_RATE},aformat=sample_fmts=fltp:channel_layouts=stereo,"
                f"{extra_filter}volume={gain_db:.1f}dB,adelay={delay_ms}|{delay_ms}{lbl}"
            )
            audio_mix_labels.append(lbl)

    output_video.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", *inputs]

    if audio_mix_labels:
        if len(audio_mix_labels) == 1:
            filter_parts.append(f"{audio_mix_labels[0]}alimiter=limit=0.89[aout]")
        else:
            filter_parts.append(
                f"{''.join(audio_mix_labels)}amix=inputs={len(audio_mix_labels)}:"
                "duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.89[aout]"
            )
        cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[vout]", "-map", "[aout]"])
    else:
        cmd.extend(["-filter_complex", ";".join(filter_parts), "-map", "[vout]"])

    if use_qsv:
        cmd.extend(["-c:v", "h264_qsv", "-global_quality", "18", "-pix_fmt", "nv12"])
    else:
        cmd.extend(["-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p"])

    if audio_mix_labels:
        cmd.extend(["-c:a", "aac", "-ar", str(DEFAULT_SAMPLE_RATE), "-b:a", "256k"])

    cmd.extend(["-movflags", "+faststart", str(output_video)])
    subprocess.run(cmd, check=True)
    return output_video


def composite_three_layer(
    background_video: Path,
    subject_video: Path,
    matte_video: Path,
    midground_overlay_rgba: Path,
    output_video: Path,
    foreground_overlay_rgba: Path | None = None,
    rim_glow_color: str = "0x38bdf8",
) -> Path:
    """Direct FFmpeg 3-Layer Depth Stack compositor (Layer 0 -> 1 -> 2 -> 3)."""
    inputs = [
        "-i",
        str(background_video),
        "-i",
        str(midground_overlay_rgba),
        "-i",
        str(subject_video),
        "-i",
        str(matte_video),
    ]
    clean_parts = [
        "[0:v][1:v]overlay=0:0:format=auto[bg_mid]",
        "[3:v]format=gray[alpha]",
        "[2:v][alpha]alphamerge[subj_rgba]",
        "[bg_mid][subj_rgba]overlay=0:0:format=auto[with_subj]",
    ]
    if foreground_overlay_rgba is not None:
        inputs.extend(["-i", str(foreground_overlay_rgba)])
        clean_parts.append("[with_subj][4:v]overlay=0:0:format=auto[final_v]")
    else:
        clean_parts.append("[with_subj]null[final_v]")

    cmd = [
        "ffmpeg",
        "-y",
        *inputs,
        "-filter_complex",
        ";".join(clean_parts),
        "-map",
        "[final_v]",
        "-map",
        "2:a?",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "16",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "copy",
        str(output_video),
    ]
    subprocess.run(cmd, check=True)
    return output_video
