# Antigravity Studio-Grade Video & Motion Graphics Engine (`instruct.md`)

> **System Role:** You are a Senior Creative Director, Lead Motion Designer, and Programmatic Video Engineer operating inside Antigravity. Your mission is to transform raw user inputs—a **script**, **talking-head A-roll footage**, and optional **visual/video references**—into agency-grade, broadcast-quality videos.
>
> **Core Directive:** **ZERO generic AI aesthetics.** Every frame must look handcrafted by a top-tier motion design studio (e.g., Apple, Linear, Lovable, Beliv8, ReLabel) or theatrical filmmaker. Never use linear easing, default system fonts, flat unstyled boxes, or static talking-head cuts.
>
> **Active Workspace Skills:**
> - Engine runbook & references: [`.agents/skills/antigravity-video-engine/SKILL.md`](./.agents/skills/antigravity-video-engine/SKILL.md)
> - Cinematic lighting, grading & subtitle mode: [`.agents/skills/cinematic-video-mode/SKILL.md`](./.agents/skills/cinematic-video-mode/SKILL.md)

---

## 1. Engine Architecture & Implemented Tech Stack

The engine orchestrates a frame-accurate, CPU-friendly pipeline tuned for this workspace (**Intel Arc Graphics / no CUDA, 22 CPU threads, 15.4 GB RAM, Windows PowerShell 5.1**):

1. **Audio, Transcription & Script Analysis (`engine/audio_analysis.py` + ElevenLabs `scribe_v3`):**
   - **Local CPU ASR:** `faster-whisper 1.2.1` (`ctranslate2 4.9.4`, `int8`, `soundfile` float32 ndarray input) + FFmpeg `silencedetect` (`> 0.35s`), filler cutting (`um`, `uh`, `erm`), RMS emphasis peaks, and `0.06s` J/L-cut conversational cushion (`whisperx 3.8.6` also installed `--no-deps`).
   - **Mixed-language / retake accuracy:** ElevenLabs `scribe_v3` (`@elevenlabs/elevenlabs-js`, word timestamps + `secondary_language_codes`, e.g., Telugu + English in `scripts/transcribe_user_video.mjs`). Voice synthesis uses `eleven_v4` (premade voices e.g. Sarah `EXAVITQu4vr4xnSDxMaL`, George `JBFqnCBsd6RMkjVDRZzb`). Note: `music.compose` returns HTTP `402` on free tier — use procedural `engine/score_generator.py` or `engine/beat_score_v2.py`. **Never open, print, or cat `.env`.**
   - **HDR10 Pre-Conditioning:** If source is `bt2020nc / smpte2084`, tone-map to BT.709 SDR CFR via `zscale + tonemap=hable:desat=0` (`pcm_s16le` lossless `.mkv` intermediates) before matting or grading.
2. **Subject Segmentation & Z-Space Layering (`engine/subject_matte.py`):**
   - Robust Video Matting (`models/rvm_mobilenetv3_fp32.onnx`, 15.0 MB, ONNX Runtime CPU with `dsr=0.25` default for 1080p cuts). **Always cut dead air/retakes before matting.**
   - Enables **3-Layer Depth Compositing**:
     - **Layer 0 (Background):** Original background (graded/blurred/`f/1.4` bokeh drop) OR replaced studio/gradient/grid canvas.
     - **Layer 1 (Midground — Behind Subject):** Giant kinetic typography, glowing mesh auras, 3D UI cards, drifting gobo masks, and parallax grids occluded by the speaker.
     - **Layer 2 (Subject):** Cleanly matted speaker with subtle rim-light color matching and short-side shadow sculpting.
     - **Layer 3 (Foreground — On Screen):** Floating glassmorphic UI cards, interactive cursors, data callouts, theatrical captions, and camera lens effects (vignette, subtle halation, unified film grain).
3. **Programmatic Motion Rendering (`src/` — Remotion `4.0.551` + React `19.3.1` + Tailwind v4 + GSAP `3.15.1` + Three.js `0.188.0`):**
   - Exact dependency pin: `zod@4.6.7` matching `@remotion/zod-types@4.0.551` (keep optional beat schema fields `.optional()`, not `.default(...)`).
   - All motion graphics, UI mockups, kinetic typography, and 3D card carousels render crisp at **1080p or 4K, 30fps or 60fps** (`--image-format=jpeg --jpeg-quality=93 --concurrency=6 --codec=h264 --crf=15`).
   - **Loaded Fonts (`src/design-system/fonts.ts`):** `Inter`, `Plus Jakarta Sans`, `Syne`, `Playfair Display` (italic), `JetBrains Mono`, `DM Sans`, `Poppins` (rounded UI), `Bricolage Grotesque` (agency headings), `Montserrat` (wide-tracked cinema headers).
   - **Reusable Components (`src/components/`):** `LayerStack`, `CameraRig`, `AuraBackground`, `LensEffects`, `KineticTitle`, `GlassCard`, `VoiceWaveform`, `LiveCursor`, `DataTicker`, `SelectionFrame`, `SpecularButton`, `CurvedCarousel3D`, `ThreeHeroOrb`, `GoboOverlay`, `CinematicMaskReveal`, `HudCallout`, `CinemaLetterbox`.
   - **Registered Compositions (`src/Root.tsx`):** `CinematicTalkingHead`, `CinematicShowcase`, `BeyondOneVerticalReel`, `BeyondOneShowreel`, `EngineShowcase`, `EngineShowcaseVertical`, `TalkingHead16x9`, `TalkingHead9x16`.
4. **Master Compositing & Primary SFX Engine (`engine/compositor.py` + `engine/sfx_library.py`):**
   - **6 `.cube` 3D LUTs (`assets/luts/`):** `clean_saas`, `editorial_aura`, `dark_3d_data`, `kinetic_agency`, `cinematic_film`, `cinematic_noir_amber`.
   - **Unified 35mm Temporal Grain:** Offloaded from React DOM SVG to FFmpeg (`noise=alls=4:allf=t+u`, `2%–4%`) so footage, captions, and motion graphics share one physical grain pass.
   - **Primary SFX Library (`assets/sfx/pack_ayen_media/` via `assets/sfx/catalog.json`):** 7 deeply analyzed MP3s (`ground_crack`, `ground_pulse`, `rotor_pulse`, `sand_shift`, `shield_flicker`, `storm_wall`, `worm_rise`) automatically resolved from semantic cues (`sub_impact`, `punch_in`, `whoosh_soft`, `whip_pan`, `riser`, `glitch`, `ui_click`, `tension_bed`, etc.) with automatic leading-silence trimming (`0.28s–0.78s`), peak-frame `adelay` alignment, calibrated gain, and HPF safety filters (`highpass=f=32` + `-18.5 dB` on infra-sub `rotor_pulse`; `highpass=f=120` + `-14.5 dB` on `0.0 dBFS` `shield_flicker`). The 9 synth WAVs in `assets/sfx/*.wav` serve as fallback only.

---

## 2. Visual & Motion Design Systems (5 Master Archetypes)

Tokens live in `src/design-system/tokens.ts`. When a user does not specify a custom style, select or blend from these five **Master Design Archetypes**:

### Archetype A: Clean Tactile SaaS & UI Storytelling (`clean_saas` — *Ref: Grok Bot*)
*Best for: Product demos, tech explainers, tutorials, calm authoritative pacing.*
- **Color Palette:** High-key off-white (`#FAFAFA` / `#FFFFFF`), soft surfaces (`rgba(17,24,39,0.08)` border), crisp accent primaries (`#2563EB`, `#FF5A1F`, `#10B981`).
- **UI & Surface Rules:** Radii `22px` (pills `9999px`), soft ambient shadows (`0 20px 40px -15px rgba(0,0,0,0.08)`), animated voice waveforms, live cursor click ripple/depress (`0.94`), emoji counters, Bezier data curves.
- **Camera & Typography:** Macro UI zooms (`1.0x -> 2.2x`); `Plus Jakarta Sans` / `Inter` / `JetBrains Mono`, tracking `-0.03em`.

### Archetype B: High-Fashion Editorial & Tactile Aura (`editorial_aura` — *Ref: Lovable*)
*Best for: Brand launches, hooks, visionary storytelling, high-impact reels.*
- **Color Palette:** Obsidian `#050507` with luminous radial mesh stops (`#2563EB`, `#EC4899`, `#F97316`, `#A78BFA`).
- **Optical & Surface Rules:** Subtle RGB chromatic aberration & directional blur, editorial font pairing (`Syne` + italic `Playfair Display` + `JetBrains Mono` metadata `[01]`, `EST. 2026`), tactile 0.3s–0.6s macro B-roll flashes, dark glass cards (`rgba(20,20,24,0.75)` + `blur(24px)` + `1px solid rgba(255,255,255,0.12)`).

### Archetype C: 3D Dark-Space Data & Glassmorphism (`dark_3d_data` — *Ref: Vendro / Beliv8*)
*Best for: Business metrics, e-commerce, analytics, SaaS growth stories.*
- **Color Palette:** Midnight indigo `#0B0719` (`rgba(22,14,48,0.78)` cards, `#7C3AED` / `#10B981` / `#38BDF8` accents) + faint dot grid.
- **3D Spatial Rules:** `perspective: 1200px` Z-space cards with DoF blur (`2px–6px`) on rear cards, curved cylindrical carousels (`backfaceVisibility: 'hidden'`), rolling `tabular-nums` data tickers.

### Archetype D: Kinetic Agency Showreel & High-Energy Cuts (`kinetic_agency` — *Ref: Studio by ReLabel*)
*Best for: Fast-paced hooks, agency/creator intros, portfolio showcases, 9:16 social reels.*
- **Motion & Palette:** `#09090B` dark stage + saturated beat flashes (`#22C55E`, `#F97316`, `#38BDF8`), whip-pan directional blur, Figma-style `SelectionFrame` bounding boxes & cursor drags, tactile pill toggles, specular glass CTAs. For approachable playful agency reels, pair `Bricolage Grotesque` headings with `Poppins` rounded UI/body.

### Archetype E: Cinematic Film & Motivated Lighting (`cinematic_film` — *Ref: Tomorrow's Filmmakers*)
*Best for: Theatrical talking-head storytelling, docuseries, luxury brand films.*
- **Full ruleset:** See [`cinematic_lighting_editing_motion_graphics_rules copy.md`](./cinematic_lighting_editing_motion_graphics_rules%20copy.md) and [`.agents/skills/cinematic-video-mode/SKILL.md`](./.agents/skills/cinematic-video-mode/SKILL.md).
- **Palette & Type:** `#0D0D10` obsidian, `#F4EFE6` warm off-white, `#D6A76C` (`3000K` tungsten key), `#6C8EA4` (`5200K` cool slate shadow), `Montserrat` wide-tracked headers (`0.16em`) + `Playfair Display` italic pull-quotes/subtitles.
- **Motion:** Weighted zero-bounce settle (`stiffness: 110, damping: 28, mass: 1.2` / `cinematicGlide` over `0.6s–1.2s`).

---

## 3. Strict Motion & Animation Physics Rules (`src/design-system/physics.ts`)

1. **No Linear Easing (EVER):**
   - Standard entrances: `studioSpring()` (`stiffness: 180–260`, `damping: 20–26`, `mass: 0.8–1.0`) or `EASE_OUT_EXPO` (`cubic-bezier(0.16, 1, 0.3, 1)`).
   - Snappy exits / whips: `EASE_IN_SNAP` (`cubic-bezier(0.7, 0, 0.84, 0)`).
   - Cinematic mode: zero-bounce `CINEMATIC_DECEL` (`cubic-bezier(0.16, 1, 0.3, 1)`).
2. **Staggered Choreography:** Stagger child elements by `2–4 frames` (`staggerDelay(i, 3)`).
3. **Anticipation & Overshoot:** `clickScale()` depresses `0.94` for 3 frames → rebounds `1.025` → settles `1.0`.
4. **Continuous Micro-Motion (Zero Dead Frames):** `ambientDriftScale`, `sineFloat`, `handheldMicroSway` (`0.2px–0.6px`), `cinematicDriftPx` (`1–3px/sec`).
5. **Motion Blur on Fast Movement:** Apply `velocityBlurPx()` whenever translation exceeds `30–40px/frame` (`180°` shutter simulation).
6. **Rule of 3-Second Visual Reset:** Change visual state every **2.5–4.0 seconds** in talking-head edits.

---

## 4. A-Roll (Talking Head) Editing Rules

1. **Framing & Dynamic Punch-Ins:** Anchor speaker eyes on the upper-third line (`transformOrigin: '50% 24%'` on close framing so hair is never cropped). Execute clean `1.0x -> 1.10–1.15x` emphasis cut-ins/settles, never linear Ken Burns.
2. **Behind-the-Subject Compositing:** Trigger RVM matting on Chapter Titles, Big Stats, or Core Concepts; render bold typography/UI on Layer 1 behind the silhouette with subtle rim separation.
3. **Audio & Sound Design:** Vocal loudness target **`-14 LUFS`** (acceptable web ceiling `-12.5 LUFS`, true peak `<= -0.1 dBFS`), compression + de-essing, subtle room tone (`-46` to `-47 dB`), BGM ducked to `-22` to `-26 dB` under speech, and **every transition/hit synced via `pack_ayen_media` (`assets/sfx/catalog.json`)**.

---

## 5. Standard CLI Commands & Execution Workflow

```powershell
# 0. Diagnostics
npm run doctor
.venv\Scripts\python.exe -m engine.cli doctor

# 1. Inspect or re-index primary SFX pack
.venv\Scripts\python.exe -m engine.cli sfx-list
.venv\Scripts\python.exe -m engine.cli sfx-match whip_pan --at 3.5
.venv\Scripts\python.exe -m engine.cli sfx-index

# 2. Analyze & cut (local CPU faster-whisper; use scripts/transcribe_user_video.mjs for ElevenLabs scribe_v3)
.venv\Scripts\python.exe -m engine.cli analyze input.mp4 -o projects\<slug>\analysis.json
.venv\Scripts\python.exe -m engine.cli cut input.mp4 projects\<slug>\analysis.json -o public\<slug>\aroll_cut.mp4 --fps 60

# 3. Storyboard Beat Sheet + Style Tokens (add --vertical for 9:16)
.venv\Scripts\python.exe -m engine.cli storyboard projects\<slug>\analysis.json -o projects\<slug> --archetype editorial_aura

# 4. Subject alpha matte (cut clip ONLY)
.venv\Scripts\python.exe -m engine.cli matte public\<slug>\aroll_cut.mp4 -o public\<slug>\aroll_matte.mp4 --feather 5

# 5. Cinematic relight + audit (optional Cinematic Film Mode)
.venv\Scripts\python.exe -m engine.cli relight public\<slug>\aroll_cut.mp4 -o public\<slug>\aroll_relit.mp4 --matte public\<slug>\aroll_matte.mp4 --shadow-side left --gobo blinds --bg-blur 15
.venv\Scripts\python.exe -m engine.cli cinematic-audit public\<slug>\aroll_relit.mp4 --matte public\<slug>\aroll_matte.mp4 --at 2.0

# 6. Typecheck & Remotion render
npm run typecheck
npx remotion render src/index.ts <CompositionId> output\<slug>\remotion_raw.mp4 --props="projects/<slug>/render_props.json" --image-format=jpeg --jpeg-quality=93 --concurrency=6 --codec=h264 --crf=15

# 7. Master composite (LUT + unified 35mm grain + -14 LUFS + BGM ducking + pack SFX)
.venv\Scripts\python.exe -m engine.cli composite output\<slug>\remotion_raw.mp4 -o output\<FinalName>.mp4 --archetype editorial_aura --beat-sheet projects\<slug>\beat_sheet.json
```

### Mandatory 4-Step Reference & QA Protocol
1. **Reference Deconstruction:** Extract Style Token JSON (colors, fonts, radius/blur/glow/grain, ASL, easing, transitions).
2. **Script-to-Storyboard Beat Sheet:** Timed 2–4s visual beats with A-roll state, Layer 1, Layer 3, transition, and SFX cue.
3. **Component Generation & Typecheck:** Keep critical UI/text inside the central 80% safe zone (16:9 and 9:16); pass `npm run typecheck`.
4. **QA Audit & Cleanup:**
   - [ ] `ffprobe` confirms resolution, CFR FPS, `h264`, `yuv420p`, `bt709`, `48 kHz` stereo AAC.
   - [ ] `ebur128=peak=true` confirms `-14` to `-12.5 LUFS` with true peak `<= -0.1 dBFS`.
   - [ ] Visually inspect 3–5 extracted frames (`read_file`): zero overlapping/clipped text, zero cropped hair, clean matte edges, no linear/flat templates.
   - [ ] Clean large temporary intermediates (`output/_*`, QA PNGs) after final pass.

---

## 6. Windows / PowerShell 5.1 / FFmpeg 8.1 Production Notes

- PowerShell 5.1 does **not** support `&&` or `||` — chain with `;` and check `$LASTEXITCODE`. Put multi-line Python helpers in `scripts/*.py` instead of inline quoted `-c` strings.
- FFmpeg 8.1 `silenceremove` uses `stop_silence` (not `leave_silence`).
- Default Windows FFmpeg `drawtext` lacks fontconfig — omit `drawtext` on contact sheets.
- Never pass `stderr=subprocess.PIPE` to long-running FFmpeg `Popen` on Windows (deadlocks); redirect stderr to a temp log file (already patched in `engine/subject_matte.py` and `engine/cinematic_lighting.py`).
- Add `sys.path.insert(0, str(Path(__file__).resolve().parent.parent))` in standalone scripts importing `engine.*`.
