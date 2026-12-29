"""Stage 2: Subject Segmentation & Z-Space Layering (Robust Video Matting ONNX).

Generates a temporally coherent grayscale alpha matte MP4 (plus optional WebM/ProRes
RGBA foreground cutout) using RVM MobileNetV3 on CPU via ONNX Runtime, enabling
true 3-layer depth compositing (Layer 1 graphics behind speaker's head/shoulders).
"""

from __future__ import annotations

import subprocess
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

from engine.config import RVM_MODEL_PATH


def _compute_auto_downsample(width: int, height: int) -> float:
    """Official RVM guidance: keep internal resolution near ~512px short side."""
    short = min(width, height)
    if short <= 512:
        return 1.0
    ratio = 512.0 / float(short)
    return float(np.clip(ratio, 0.125, 0.5))


def _refine_alpha(alpha: np.ndarray, edge_feather: int = 3) -> np.ndarray:
    """Remove micro-halo speckles and lightly feather silhouette edges."""
    a = np.clip(alpha, 0.0, 1.0)
    # Soft S-curve cleanup to eliminate background ghost haze
    a = np.clip((a - 0.08) / (0.92 - 0.08), 0.0, 1.0)
    a_u8 = (a * 255.0).astype(np.uint8)
    if edge_feather > 1:
        k = edge_feather if edge_feather % 2 == 1 else edge_feather + 1
        a_u8 = cv2.GaussianBlur(a_u8, (k, k), 0)
    return a_u8


def generate_alpha_matte(
    input_video: Path,
    output_matte: Path,
    output_rgba: Path | None = None,
    model_path: Path = RVM_MODEL_PATH,
    downsample_ratio: float | None = None,
    edge_feather: int = 3,
    max_frames: int | None = None,
) -> dict[str, object]:
    """Run recurrent Robust Video Matting ONNX inference frame-by-frame."""
    if not model_path.exists():
        raise FileNotFoundError(
            f"RVM ONNX model missing at {model_path}. Run `ag-video download-model` or setup script."
        )

    cap = cv2.VideoCapture(str(input_video))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {input_video}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    ratio = downsample_ratio if downsample_ratio is not None else _compute_auto_downsample(width, height)
    dsr = np.array([ratio], dtype=np.float32)

    sess_options = ort.SessionOptions()
    sess_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    session = ort.InferenceSession(
        str(model_path),
        sess_options=sess_options,
        providers=["CPUExecutionProvider"],
    )

    # Recurrent hidden states initialized to 0 (dynamic shape)
    rec = [np.zeros((1, 1, 1, 1), dtype=np.float32) for _ in range(4)]

    output_matte.parent.mkdir(parents=True, exist_ok=True)
    matte_cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "gray",
        "-s",
        f"{width}x{height}",
        "-r",
        f"{fps:.6f}",
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "14",
        "-pix_fmt",
        "yuv420p",
        str(output_matte),
    ]
    matte_log = output_matte.with_suffix(".ffmpeg.log")
    matte_err_fh = matte_log.open("wb")
    matte_proc = subprocess.Popen(matte_cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=matte_err_fh)

    rgba_proc = None
    rgba_log = None
    rgba_err_fh = None
    if output_rgba is not None:
        output_rgba.parent.mkdir(parents=True, exist_ok=True)
        rgba_cmd = [
            "ffmpeg",
            "-y",
            "-f",
            "rawvideo",
            "-vcodec",
            "rawvideo",
            "-pix_fmt",
            "rgba",
            "-s",
            f"{width}x{height}",
            "-r",
            f"{fps:.6f}",
            "-i",
            "-",
            "-c:v",
            "libvpx-vp9",
            "-pix_fmt",
            "yuva420p",
            "-b:v",
            "0",
            "-crf",
            "24",
            "-auto-alt-ref",
            "0",
            str(output_rgba),
        ]
        rgba_log = output_rgba.with_suffix(".ffmpeg.log")
        rgba_err_fh = rgba_log.open("wb")
        rgba_proc = subprocess.Popen(rgba_cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=rgba_err_fh)

    processed = 0
    try:
        while True:
            ok, frame_bgr = cap.read()
            if not ok:
                break
            if max_frames is not None and processed >= max_frames:
                break

            frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            src = (frame_rgb.astype(np.float32) / 255.0).transpose(2, 0, 1)[None, ...]

            fgr, pha, r1o, r2o, r3o, r4o = session.run(
                None,
                {
                    "src": src,
                    "r1i": rec[0],
                    "r2i": rec[1],
                    "r3i": rec[2],
                    "r4i": rec[3],
                    "downsample_ratio": dsr,
                },
            )
            rec = [r1o, r2o, r3o, r4o]

            alpha_u8 = _refine_alpha(pha[0, 0], edge_feather=edge_feather)
            assert matte_proc.stdin is not None
            matte_proc.stdin.write(alpha_u8.tobytes())

            if rgba_proc is not None and rgba_proc.stdin is not None:
                fgr_rgb = np.clip(fgr[0].transpose(1, 2, 0) * 255.0, 0, 255).astype(np.uint8)
                rgba = np.dstack([fgr_rgb, alpha_u8])
                rgba_proc.stdin.write(rgba.tobytes())

            processed += 1
    finally:
        cap.release()
        if matte_proc.stdin:
            matte_proc.stdin.close()
        matte_rc = matte_proc.wait()
        matte_err_fh.close()
        matte_err = matte_log.read_text(encoding="utf-8", errors="ignore") if matte_log.exists() else ""
        matte_log.unlink(missing_ok=True)
        if matte_rc != 0:
            raise RuntimeError(f"FFmpeg matte encode failed ({matte_rc}): {matte_err[-800:]}")

        if rgba_proc is not None:
            if rgba_proc.stdin:
                rgba_proc.stdin.close()
            rgba_rc = rgba_proc.wait()
            if rgba_err_fh:
                rgba_err_fh.close()
            rgba_err = rgba_log.read_text(encoding="utf-8", errors="ignore") if rgba_log and rgba_log.exists() else ""
            if rgba_log:
                rgba_log.unlink(missing_ok=True)
            if rgba_rc != 0:
                raise RuntimeError(f"FFmpeg RGBA encode failed ({rgba_rc}): {rgba_err[-800:]}")

    return {
        "input": str(input_video.resolve()),
        "matte": str(output_matte.resolve()),
        "rgba": str(output_rgba.resolve()) if output_rgba else None,
        "frames_processed": processed,
        "total_frames_reported": total_frames,
        "fps": fps,
        "width": width,
        "height": height,
        "downsample_ratio": round(ratio, 3),
    }
