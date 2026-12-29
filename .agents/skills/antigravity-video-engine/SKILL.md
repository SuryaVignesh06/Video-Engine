---
name: antigravity-video-engine
description: >-
  Use this skill when building, editing, storyboarding, matting, animating,
  voicing, sound-designing, or mastering videos inside the Antigravity Video &
  Motion Graphics Engine workspace (Remotion 4 + React 19 + Tailwind v4 + GSAP
  + Three.js + Python 3.12 `.venv` + RVM ONNX + FFmpeg 8.1 + ElevenLabs).
  Activate for talking-head edits, brand showreels, 16:9 or 9:16 social reels,
  reference-matched motion graphics, SFX indexing/matching, and final MP4
  mastering. For theatrical relighting, color grading audits, and cinema
  auto-captions, also read the `cinematic-video-mode` skill.
---

# Antigravity Studio-Grade Video & Motion Graphics Engine

Transform raw scripts, talking-head A-roll, website/brand briefs, and visual or
video references into studio-grade 1080p/4K videos with **zero generic AI
aesthetics** (no linear easing, no default system fonts, no flat unstyled boxes,
no static talking-head cuts).

## Quick Navigation (Progressive Disclosure)

- Archetypes, exact design tokens, fonts, physics laws, Remotion components, and
  compositions: [archetypes-and-physics.md](./references/archetypes-and-physics.md)
- `pack_ayen_media` SFX catalog (`assets/sfx/catalog.json`), ElevenLabs
  `scribe_v3`/`eleven_v4` workflows, HDR10→SDR tone-mapping, and Windows/Intel
  Arc/FFmpeg gotchas: [pipeline-sfx-and-gotchas.md](./references/pipeline-sfx-and-gotchas.md)
- Cinematic lighting, digital relighting, and cinema subtitle rules:
  [cinematic-video-mode SKILL.md](../cinematic-video-mode/SKILL.md)
- Commercial launch films, SaaS/UI demos, rhythm sheets, and punch-up craft:
  [motion-graphics SKILL.md](../motion-graphics/SKILL.md)
- Fine-art painting styles, 9 explainer grammars, 6-key palettes, and
  camera-as-punctuation rules:
  [motion-art-graphics SKILL.md](../motion-art-graphics/SKILL.md)

## Named Templates (Check First)

`templates/INDEX.md` lists 18 ready templates with mockups. When the user names
one, follow "When the User Names a Template" in
[motion-graphics SKILL.md](../motion-graphics/SKILL.md). The 12 kit templates
(`"kit": true` in `template.json`) are 16:9 and share `src/motion-kit/`.

```powershell
node scripts/render-template.mjs <slug> --still --props <file> --out output/<name>/mockup.png
node scripts/template-kit.mjs check <slug>   # contact sheet for review
node scripts/template-kit.mjs build <slug>   # refresh mockup, storyboard, preview clip
```

## Safety & Workspace Rules

- Never open, print, or `cat` `.env` (contains `ELEVENLABS_API_KEY`). Use
  `import "dotenv/config"` in Node scripts.
- Keep all project outputs under `output/`, working JSON/EDLs under
  `projects/<slug>/`, and media assets loaded by Remotion under `public/<slug>/`.
- Do not overwrite prior finished masters in `output/` unless explicitly asked.
- Always use `assets/sfx/pack_ayen_media/` resolved via
  `assets/sfx/catalog.json` and `engine/sfx_library.py` as the **primary** SFX
  library (synth WAVs in `assets/sfx/*.wav` are fallback only).

## End-to-End Execution Workflow

### 0. Health Check (First Run or After Changes)
```powershell
npm run doctor
.venv\Scripts\python.exe -m engine.cli doctor
```
Verify FFmpeg/FFprobe, Node, Python modules, `models/rvm_mobilenetv3_fp32.onnx`,
7 `pack_ayen_media` SFX files, 9 fallback WAVs, and 6 `.cube` LUTs.

### 1. Probe & Pre-Condition Input Media
1. Probe resolution, codec, color space, frame rate, duration, and loudness:
   ```powershell
   ffprobe -v error -show_entries stream=codec_type,codec_name,pix_fmt,color_primaries,color_transfer,color_space,width,height,r_frame_rate,avg_frame_rate,sample_rate,channels:format=duration,size -of default=noprint_wrappers=1 input.mp4
   ```
2. **HDR10 trap:** If `color_transfer=smpte2084` or `color_space=bt2020nc`,
   tone-map to SDR BT.709 CFR **before** matting, grading, or Remotion render
   (exact command in [pipeline-sfx-and-gotchas.md](./references/pipeline-sfx-and-gotchas.md)).
3. For reference images/videos, extract contact frames and write a **Style
   Token JSON** (colors, display/body fonts, radii/blur/glow/grain, ASL, easing,
   transitions).

### 2. Transcribe, Analyze & Cut
- **English / local CPU ASR (`faster-whisper` `int8`):**
  ```powershell
  .venv\Scripts\python.exe -m engine.cli analyze input.mp4 -o projects\<slug>\analysis.json
  .venv\Scripts\python.exe -m engine.cli cut input.mp4 projects\<slug>\analysis.json -o public\<slug>\aroll_cut.mp4 --fps 60
  ```
- **Mixed-language (e.g., Telugu + English / accented speech) or retakes:**
  Prefer ElevenLabs `scribe_v3` with word timestamps + `secondary_language_codes`
  (see `scripts/transcribe_user_video.mjs` and
  [pipeline-sfx-and-gotchas.md](./references/pipeline-sfx-and-gotchas.md)).
  Listen directly to extracted audio when verifying proper nouns/retakes.
- Auto-cut silences `> 0.35s` and filler words (`um`, `uh`, `erm`) while keeping
  conversational cadence (`0.06s` J/L cushion).

### 3. Subject Alpha Matting (3-Layer Depth Compositing)
Run matting **only on the tightened cut**, never the full raw retake clip:
```powershell
.venv\Scripts\python.exe -m engine.cli matte public\<slug>\aroll_cut.mp4 -o public\<slug>\aroll_matte.mp4 --feather 5
```
Use the matte to separate Layer 0 (background), Layer 1 (behind-subject kinetic
titles/cards/auras), Layer 2 (matted speaker with subtle rim match), and Layer 3
(foreground UI cards, cursors, captions, lens effects).

### 4. Storyboard, Motion Build & Typecheck
1. Generate Style Tokens + Beat Sheet (visual reset every **2.5–4.0s**):
   ```powershell
   .venv\Scripts\python.exe -m engine.cli storyboard projects\<slug>\analysis.json -o projects\<slug> --archetype editorial_aura
   ```
   Add `--vertical` for `9:16` (`1080×1920`). Available archetypes:
   `clean_saas`, `editorial_aura`, `dark_3d_data`, `kinetic_agency`,
   `cinematic_film`.
2. Build/customize Remotion scenes in `src/compositions/` using tokens from
   `src/design-system/tokens.ts`, cohesive 6-key themes from
   `src/design-system/palettes.ts`, loaded fonts from
   `src/design-system/fonts.ts`, and strict non-linear + deterministic math
   helpers (`smooth5`, `swiftSpring`, `slamScale`, `CAMERA_TIMING`,
   `seededRandom`) from `src/design-system/physics.ts`.
3. Keep critical UI/text inside the central 80% safe zone (16:9 and 9:16).
4. Always run `npm run typecheck` (`tsc --noEmit`) before rendering.

### 5. Audio, SFX & Master Compositing
1. Resolve semantic SFX cues through the primary `pack_ayen_media` catalog:
   ```powershell
   .venv\Scripts\python.exe -m engine.cli sfx-list
   .venv\Scripts\python.exe -m engine.cli sfx-match whip_pan --at 3.5
   ```
2. Render Remotion (prefer `--image-format=jpeg --jpeg-quality=93 --concurrency=6 --codec=h264 --crf=15` for fast, crisp renders; offload heavy full-frame SVG grain to FFmpeg):
   ```powershell
   npx remotion render src/index.ts <CompositionId> output\<slug>\remotion_raw.mp4 --props="projects/<slug>/render_props.json" --image-format=jpeg --jpeg-quality=93 --concurrency=6 --codec=h264 --crf=15
   ```
3. Master pass (3D `.cube` LUT, unified temporal 35mm grain `2%–4%`, `-14 LUFS`
   dialogue normalization, BGM sidechain ducking, frame-locked SFX):
   ```powershell
   .venv\Scripts\python.exe -m engine.cli composite output\<slug>\remotion_raw.mp4 -o output\<FinalName>.mp4 --archetype editorial_aura --beat-sheet projects\<slug>\beat_sheet.json
   ```
   Add `--cinematic` for cinema mode, `--bgm <path>` for music ducking, or
   `--qsv` for Intel QuickSync encoding. For bespoke multi-layer mixes, follow
   `scripts/master_user_cinema.py` or `scripts/master_beyond_one_v2.py`.

## Mandatory QA Gate Before Delivery

1. Run the automated anti-slideshow QA gate (validates `ffprobe` stream specs,
   `ebur128` loudness/peak, empty mid-film gaps `>= 0.3s`, blue-purple AI-slop
   pixel ratio, motion cadence, and writes `qa_sheet.png` + `qa_report.json`):
   ```powershell
   node scripts/qa_gate.mjs output\<FinalName>.mp4
   ```
   Target `-14 LUFS` to `-12.5 LUFS` with true peak `<= -0.1 dBFS` (zero clip).
2. Inspect `qa_sheet.png` and 3–5 full-res frames (open, mid, punch-in/UI peak,
   end) visually with `read_file`:
   - Zero clipped/overlapping text or cropped hair/heads.
   - Clean matte edges (no green/white halo or chopped fingers).
   - Non-linear motion feel, visual cohesion matching the reference.
4. Remove large temporary intermediates (`output/_*`, scratch PNGs) once QA
   passes while preserving final MP4s, `projects/<slug>/`, and `scripts/`.
