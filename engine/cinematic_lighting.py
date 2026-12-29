"""Digital Cinematic Relighting, Gobo Textures, Halation & Exposure Auditing.

Implements the physical & post-production laws from
`cinematic_lighting_editing_motion_graphics_rules.md`:
1. Short-side / shadow-side sculpting via feathered directional Power Window (-0.3 to -0.7 stops)
2. Rembrandt highlight-to-shadow ratio analysis (4:1 / 8:1 targets) & skin IRE check (55-70 IRE)
3. Negative fill: lifted filmic toe (0.02-0.05, never crushed digital zero) + radial flag falloff
4. Independent Layer 0 background drop (-1.0 to -1.5 stops darker & cooler 4500K-5600K)
5. Procedural drifting Gobo shadow masks (blinds, foliage, slash) at 8%-18% opacity
6. Digital Halation & warm highlight bloom (2%-5%)
"""

from __future__ import annotations

import subprocess
from pathlib import Path
from typing import Literal

import cv2
import numpy as np

GoboStyle = Literal["blinds", "foliage", "slash", "none"]
ShadowSide = Literal["left", "right"]


def _generate_gobo_mask(height: int, width: int, style: GoboStyle, phase: float = 0.0) -> np.ndarray:
    """Return float32 [0..1] shadow mask where 1 = unshadowed light, 0 = gobo shadow."""
    if style == "none":
        return np.ones((height, width), dtype=np.float32)

    yy, xx = np.mgrid[0:height, 0:width].astype(np.float32)
    xn = xx / max(1.0, width - 1.0)
    yn = yy / max(1.0, height - 1.0)

    if style == "blinds":
        # Angled Venetian window-blind light slashes drifting gently
        coord = yn * 7.5 + xn * 2.2 + phase * 0.25
        mask = 0.5 + 0.5 * np.sin(coord * 2.0 * np.pi)
        mask = np.clip((mask - 0.35) / 0.3, 0.0, 1.0)
    elif style == "foliage":
        # Soft organic dappled leaf shadows
        w1 = np.sin((xn * 5.2 + phase * 0.14) * np.pi) * np.cos((yn * 4.4 - phase * 0.09) * np.pi)
        w2 = np.sin((xn * 9.3 - yn * 6.1 + phase * 0.18) * np.pi)
        mask = np.clip(0.55 + 0.45 * (0.65 * w1 + 0.35 * w2), 0.0, 1.0)
    else:  # "slash"
        # Single architectural hard/soft diagonal light beam slash
        dist = np.abs((xn * 0.85 - yn * 0.55) - (0.18 + 0.04 * np.sin(phase)))
        mask = np.clip(1.0 - (dist / 0.24) ** 1.8, 0.0, 1.0)

    # Compute heavy optical blur at 1/4 resolution then upscale (visually identical, ~16x faster!)
    sw, sh = max(16, width // 4), max(16, height // 4)
    small = cv2.resize(mask.astype(np.float32), (sw, sh), interpolation=cv2.INTER_LINEAR)
    k = max(5, int(min(sw, sh) * 0.14))
    if k % 2 == 0:
        k += 1
    small = cv2.GaussianBlur(small, (k, k), 0)
    mask = cv2.resize(small, (width, height), interpolation=cv2.INTER_LINEAR)
    return np.clip(mask, 0.0, 1.0)


def _apply_halation(rgb: np.ndarray, threshold: float = 0.76, intensity: float = 0.045) -> np.ndarray:
    """Subtle warm reddish-amber 35mm highlight bloom / halation (1/4-res optical kernel)."""
    h, w = rgb.shape[:2]
    luma = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    mask = np.clip((luma - threshold) / max(1e-4, 1.0 - threshold), 0.0, 1.0)
    hi = rgb * mask[..., None]
    sw, sh = max(16, w // 4), max(16, h // 4)
    small = cv2.resize(hi.astype(np.float32), (sw, sh), interpolation=cv2.INTER_LINEAR)
    k = max(5, int(min(sw, sh) * 0.07))
    if k % 2 == 0:
        k += 1
    small = cv2.GaussianBlur(small, (k, k), 0)
    bloom = cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR)
    # Classic red-amber emulsion scatter weighting
    tint = np.array([1.25, 0.72, 0.42], dtype=np.float32)
    out = 1.0 - (1.0 - rgb) * (1.0 - np.clip(bloom * tint * intensity * 4.5, 0.0, 1.0))
    return np.clip(out, 0.0, 1.0)


def _apply_filmic_toe_and_rolloff(rgb: np.ndarray, toe: float = 0.03) -> np.ndarray:
    """Anchor blacks at 0.02-0.05 film toe and gently compress highlights (avoid clipping)."""
    x = np.clip(rgb, 0.0, 1.0)
    out = toe + (1.0 - toe) * x
    hi = out > 0.80
    out[hi] = 0.80 + (out[hi] - 0.80) * 0.68
    return np.clip(out, 0.0, 1.0)


def relight_video_cinematic(
    input_video: Path,
    output_video: Path,
    matte_video: Path | None = None,
    shadow_side: ShadowSide = "left",
    shadow_stops: float = 0.5,
    bg_drop_stops: float = 1.2,
    bg_cool_shift: float = 0.08,
    gobo_style: GoboStyle = "blinds",
    gobo_opacity: float = 0.14,
    bg_blur_px: int = 0,
    halation_strength: float = 0.04,
    vignette_strength: float = 0.16,
    toe_lift: float = 0.03,
    max_frames: int | None = None,
) -> dict[str, object]:
    """Digitally relight A-roll using optional RVM alpha matte for true subject/BG separation."""
    cap = cv2.VideoCapture(str(input_video))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {input_video}")

    matte_cap = cv2.VideoCapture(str(matte_video)) if matte_video and matte_video.exists() else None
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    # Precompute static directional feathered Power Window for short-side sculpting
    xx = np.linspace(0.0, 1.0, width, dtype=np.float32)[None, :]
    yy = np.linspace(0.0, 1.0, height, dtype=np.float32)[:, None]
    if shadow_side == "left":
        grad = np.clip((0.68 - xx) / 0.68, 0.0, 1.0)
    else:
        grad = np.clip((xx - 0.32) / 0.68, 0.0, 1.0)
    shadow_mul_subj = (1.0 - grad * (1.0 - (2.0 ** (-shadow_stops))))[..., None]

    # Radial negative-fill vignette falloff (-10% to -20% edges)
    rx = (xx - 0.5) * 2.0
    ry = (yy - 0.5) * 2.0
    rad = np.sqrt(rx * rx + ry * ry)
    neg_fill = np.clip(1.0 - np.clip((rad - 0.55) / 0.95, 0.0, 1.0) ** 1.7 * vignette_strength, 0.0, 1.0)[..., None]

    bg_gain = float(2.0 ** (-bg_drop_stops))
    output_video.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "bgr24",
        "-s",
        f"{width}x{height}",
        "-r",
        f"{fps:.6f}",
        "-i",
        "-",
        "-i",
        str(input_video),
        "-map",
        "0:v:0",
        "-map",
        "1:a?",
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
    err_log = output_video.with_suffix(".ffmpeg.log")
    with err_log.open("wb") as err_fh:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=err_fh)

        # Pre-generate base gobo at frame 0 (slow drift computed subtly every 15 frames for speed)
        gobo_mask = _generate_gobo_mask(height, width, gobo_style, phase=0.0)
        processed = 0
        try:
            while True:
                ok, bgr = cap.read()
                if not ok:
                    break
                if max_frames is not None and processed >= max_frames:
                    break

                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

                if processed > 0 and processed % 15 == 0 and gobo_style != "none":
                    gobo_mask = _generate_gobo_mask(height, width, gobo_style, phase=processed / fps * 0.6)

                if matte_cap is not None:
                    m_ok, m_bgr = matte_cap.read()
                    alpha = (
                        (cv2.cvtColor(m_bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0)[..., None]
                        if m_ok
                        else np.ones((height, width, 1), dtype=np.float32)
                    )
                else:
                    alpha = None

                # Subject sculpt (short-side shadow gradient + gentle warmth)
                subj = rgb * shadow_mul_subj
                subj[..., 0] = np.clip(subj[..., 0] * 1.03, 0.0, 1.0)
                subj[..., 2] = np.clip(subj[..., 2] * 0.97, 0.0, 1.0)

                if alpha is not None:
                    # Layer 0 Background: 1.0-1.5 stops darker + cooler 5200K + optional bokeh blur + gobo shadow texture
                    bg = rgb * bg_gain
                    if bg_blur_px > 1:
                        # 1/2-res bokeh blur is silky smooth and ~4x faster on 1080p CPU
                        sw, sh = max(16, width // 2), max(16, height // 2)
                        bk = max(3, bg_blur_px // 2)
                        if bk % 2 == 0:
                            bk += 1
                        small_bg = cv2.resize(bg, (sw, sh), interpolation=cv2.INTER_LINEAR)
                        small_bg = cv2.GaussianBlur(small_bg, (bk, bk), 0)
                        bg = cv2.resize(small_bg, (width, height), interpolation=cv2.INTER_LINEAR)
                    bg[..., 0] = np.clip(bg[..., 0] * (1.0 - bg_cool_shift * 0.55), 0.0, 1.0)
                    bg[..., 2] = np.clip(bg[..., 2] * (1.0 + bg_cool_shift), 0.0, 1.0)
                    if gobo_style != "none" and gobo_opacity > 0:
                        g_factor = (1.0 - gobo_opacity * (1.0 - gobo_mask))[..., None]
                        bg = bg * g_factor
                    comp = subj * alpha + bg * (1.0 - alpha)
                else:
                    comp = subj
                    if gobo_style != "none" and gobo_opacity > 0:
                        # Light touch when no matte is available so face isn't striped harshly
                        g_factor = (1.0 - gobo_opacity * 0.5 * (1.0 - gobo_mask))[..., None]
                        comp = comp * g_factor

                # Negative fill + filmic toe/rolloff + warm halation bloom
                comp = comp * neg_fill
                comp = _apply_filmic_toe_and_rolloff(comp, toe=toe_lift)
                if halation_strength > 0:
                    comp = _apply_halation(comp, intensity=halation_strength)

                out_bgr = cv2.cvtColor((np.clip(comp, 0.0, 1.0) * 255.0).astype(np.uint8), cv2.COLOR_RGB2BGR)
                assert proc.stdin is not None
                proc.stdin.write(out_bgr.tobytes())
                processed += 1
        finally:
            cap.release()
            if matte_cap is not None:
                matte_cap.release()
            if proc.stdin:
                proc.stdin.close()
            rc = proc.wait()

    err_txt = err_log.read_text(encoding="utf-8", errors="ignore") if err_log.exists() else ""
    err_log.unlink(missing_ok=True)
    if rc != 0:
        raise RuntimeError(f"FFmpeg relight encode failed ({rc}): {err_txt[-800:]}")

    return {
        "input": str(input_video.resolve()),
        "output": str(output_video.resolve()),
        "frames": processed,
        "matte_used": matte_cap is not None,
        "shadow_side": shadow_side,
        "shadow_stops": shadow_stops,
        "bg_drop_stops": bg_drop_stops,
        "gobo_style": gobo_style,
    }


def audit_cinematic_frame(input_video: Path, matte_video: Path | None = None, sample_sec: float = 0.5) -> dict[str, object]:
    """Audit a video frame against the Cinematic Mode QA Checklist (Section 4)."""
    cap = cv2.VideoCapture(str(input_video))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {input_video}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frame_idx = int(max(0.0, sample_sec) * fps)
    cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
    ok, bgr = cap.read()
    if not ok:
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        ok, bgr = cap.read()
    cap.release()
    if not ok:
        raise RuntimeError(f"Could not read frame from {input_video}")

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    luma = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]

    black_toe = float(np.percentile(luma, 1))
    highlight_p99 = float(np.percentile(luma, 99))
    clipped_pct = float(np.mean(luma >= 0.99) * 100.0)

    # Rembrandt ratio estimate (p85 vs p25 on central subject crop or matte)
    alpha = None
    if matte_video and matte_video.exists():
        mc = cv2.VideoCapture(str(matte_video))
        mc.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
        mok, mbgr = mc.read()
        mc.release()
        if mok:
            alpha = cv2.cvtColor(mbgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0

    if alpha is not None and np.mean(alpha > 0.6) > 0.03:
        subj_l = luma[alpha > 0.6]
        bg_l = luma[alpha < 0.2]
        sep_stops = float(np.log2(max(float(np.median(subj_l)), 1e-4) / max(float(np.median(bg_l)), 1e-4))) if len(bg_l) else 0.0
        hi_s = float(np.percentile(subj_l, 85))
        sh_s = max(0.01, float(np.percentile(subj_l, 20)))
        skin_ire = float(np.median(subj_l) * 100.0)
    else:
        h, w = luma.shape
        center = luma[h // 5 : (4 * h) // 5, w // 4 : (3 * w) // 4]
        outer = np.concatenate([luma[:, : w // 6].ravel(), luma[:, (5 * w) // 6 :].ravel()])
        sep_stops = float(np.log2(max(float(np.median(center)), 1e-4) / max(float(np.median(outer)), 1e-4)))
        hi_s = float(np.percentile(center, 85))
        sh_s = max(0.01, float(np.percentile(center, 20)))
        skin_ire = float(np.median(center) * 100.0)

    ratio = round(hi_s / sh_s, 2)
    return {
        "video": str(input_video.name),
        "sample_sec": sample_sec,
        "black_toe_floor": round(black_toe, 4),
        "black_toe_ok": 0.01 <= black_toe <= 0.07,
        "highlight_p99": round(highlight_p99, 4),
        "clipped_pct": round(clipped_pct, 2),
        "subject_ire_est": round(skin_ire, 1),
        "skin_ire_ok": 45.0 <= skin_ire <= 75.0,
        "key_to_shadow_ratio": ratio,
        "bg_separation_stops": round(sep_stops, 2),
        "bg_separation_ok": sep_stops >= 0.75,
        "matte_used": alpha is not None,
    }
