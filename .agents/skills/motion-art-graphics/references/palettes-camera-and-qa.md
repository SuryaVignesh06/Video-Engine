# Cohesive Palettes, Camera Timing & Anti-Slideshow QA

Ported directly into `src/design-system/palettes.ts` and
`src/design-system/physics.ts` from `alchaincyf/huashu-art-motion`.

## 1. Eight Studio 6-Key Palettes (`PALETTES`)

Derive every secondary shade using `mixHex()`, `hexAlpha()`, and verify text
readability with `bestInkOn(bg, candidates)` (`WCAG` relative luminance!).
Never introduce stray unmotivated blue-purple hues.

| Name | `bg` | `surface` | `ink` | `sub` | `accent` | `accent2` | Ideal For |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `paper` | `#F3EDE2` | `#FBF8F2` | `#1B1A17` | `#6B655B` | `#C8402F` | `#2F5D62` | Editorial collage, Vox essays, parchment reels |
| `poster` | `#FFD23F` | `#FFF6D6` | `#111111` | `#4A4433` | `#FF5A36` | `#14213D` | Bold kinetic hooks, playful launches |
| `ink` | `#121417` | `#1E2226` | `#F2EFE8` | `#A39E93` | `#F2B33D` | `#5FB3A1` | Moody tech, dark editorial, cinema essays |
| `navy` | `#0D1B2A` | `#16293D` | `#EEF3F6` | `#8FA3B3` | `#5CC8E0` | `#F2A93B` | Flat clean engineering/data (**flat solid — no neon gradient!**) |
| `bauhaus` | `#EFE9DD` | `#FFFFFF` | `#111111` | `#555555` | `#D62828` | `#1D4E89` | Geometric agency design, manifestos |
| `snow` | `#E9EEF0` | `#FFFFFF` | `#1F2A30` | `#5E6B72` | `#D9482B` | `#3E7C8C` | Clean SaaS, medical/clarity explainers |
| `wood` | `#EDE3D1` | `#F7F1E6` | `#2B2622` | `#7A6E62` | `#C4552D` | `#3F5B4B` | Warm human stories, craft brands |
| `chalk` | `#23302B` | `#2E3D37` | `#F1EFE6` | `#A9B3AA` | `#F4D35E` | `#E87D5A` | Classroom, whiteboard, 3b1b math/logic |

## 2. Camera Timing Constants (`CAMERA_TIMING`)

| Move | Duration (s) | Role |
| --- | --- | --- |
| `push` | `0.90` | Smooth zoom-in transition (reveal detail) |
| `glide` | `0.70` | Smooth pan/re-frame to the next item |
| `pull` | `1.10` | Smooth zoom-out transition (reveal context / close act) |
| `punch` | `0.28` | Fast accent push (reveals, key numbers, reversals only!) |
| `pan` | `0.30` | Fast whip accent pan |
| `slam` | `0.17` | Impact slam (`1.55 → 0.94 → 1.0`, ~3 frames down + 2 frames rebound) |

**Rules:**
- Transition = `0.6–1.5 s` eased (`sineInOut` / `longTail` / `EASE_OUT_EXPO`).
- Accent = rationed (`≤ 1` every ~6–8 s on average in explainers).
- Never chain 3 consecutive push-ins without a pull-back, pan, or scale cut.

## 3. Unified Finishing Presets (`FINISH_PRESETS`)

| Preset | Vignette | Bloom | Grain | Contrast / Sat | Warm | Best For |
| --- | --- | --- | --- | --- | --- | --- |
| `clean` | `0` | `0` | `0` | `1.0 / 1.0` | `0` | Crisp flat UI / transparent overlays |
| `soft` | `0.20` | `0.10` | `0.035` | `1.0 / 1.0` | `0` | Most talking-head & explainer films |
| `film` | `0.34` | `0.12` | `0.070` | `1.0 / 1.0` | `0.04` | Editorial collage, narrative & cinema |
| `punch` | `0.16` | `0.08` | `0` | `1.07 / 1.10` | `0` | Launches, finance, bold agency reels |

*(Prefer applying temporal film grain inside FFmpeg `noise=alls=4:allf=t+u` once
over the complete render rather than heavy DOM `<feTurbulence>`.)*

## 4. Automated QA Gate (`node scripts/qa_gate.mjs`)

Run on **every** finished MP4 before handing it to the user:
```powershell
node scripts/qa_gate.mjs output\<name>\<name>.mp4
# If the user explicitly asked for a blue-purple palette:
node scripts/qa_gate.mjs output\<name>\<name>.mp4 --allow-blue-purple "user requested"
```
Checks:
1. Stream integrity (`ffprobe`: resolution, CFR FPS, `h264`, `yuv420p`, `bt709`, audio).
2. Loudness (`ebur128=peak=true`: flags clipping `> -0.1 dBFS` or dead silence).
3. **Empty / low-edge frames** mid-film (flags dark/flat stretches `≥ 0.3 s`).
4. **Blue-purple AI-slop pixel ratio** (warns `≥ 15%`, fails `≥ 30%` unless overridden).
5. **Contact sheet (`qa_sheet.png`)** saved for visual inspection via `read_file` against all 6 failure modes.
