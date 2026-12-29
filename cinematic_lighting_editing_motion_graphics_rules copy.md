# Cinematic Lighting, Editing & Motion Graphics Rules (`cinematic_engine_rules.md`)

> **Source Reference:** *Master Lighting in 20 Minutes* — Tomorrow's Filmmakers  
> **Engine Purpose:** Equip the Antigravity Video Editing Engine to transform standard user-submitted A-roll and scripts into **cinematic, film-grade productions** by combining physical cinematography laws with digital relighting, motivated color grading, atmospheric motion graphics, theatrical auto-captions, and 3-layer `-14 LUFS` sound design.
>
> **Active Workspace Skill:** [`.agents/skills/cinematic-video-mode/SKILL.md`](./.agents/skills/cinematic-video-mode/SKILL.md)  
> **Base Engine Doc:** [`antigravity_video_editing_engine_instructions.md`](./antigravity_video_editing_engine_instructions.md)

---

## 1. Cinematic Lighting Rules (Physical & Digital Post-Production)

When processing user footage or generating 3D/2D composited scenes, enforce these lighting laws—either pre-shoot or **digitally in post-production** (using HDR10→SDR pre-grading, RVM subject matting, power windows, bokeh blur, LUTs, and relighting shaders).

### 1.0 Pre-Grade Requirement (HDR10 Phones → SDR BT.709)
Always probe color metadata before auditing or grading. Phone 4K HDR10 (`bt2020nc / smpte2084`) footage looks flat/milky gray unless tone-mapped first:
```powershell
ffmpeg -y -i input_hdr.mp4 `
  -vf "scale=1920:1080:flags=lanczos,fps=30,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" `
  -c:v libx264 -preset fast -crf 12 -c:a pcm_s16le output\_edit\aroll_sdr_1080p30.mkv
```

### 1.1 Contrast & Shadow Architecture
1. **Shoot (and Grade) on the Shadow Side:**
   * Flat, front-lit faces look amateur. Identify the natural key light from eye catchlights; keep contrast on the shadow side (`--shadow-side left|right`).
   * *Engine Post-Rule:* Apply a directional feathered exposure gradient (Power Window) across the subject's matte to deepen the shadow side by `-0.3` to `-0.7` stops, restoring dimensional sculpting.
2. **Rembrandt Lighting Ratio:**
   * Aim for controlled highlight-to-shadow contrast (`4:1`–`8:1` for dramatic cinema; `2.2:1+` acceptable for soft documentary setups).
3. **Negative Fill (Creating Shadows, Not Just Adding Light):**
   * Cinematic imagery is defined by *where light is absent*. Never lift shadows to muddy gray.
   * *Engine Post-Rule:* Anchor black floor cleanly at **`0.02–0.05`** (lifted film toe, never crushed `0.00` digital zero) and apply subtle radial edge vignetting (`-10%` to `-20%`) mimicking physical black flags.

### 1.2 Depth, Background & Practicals
4. **Light Your Background First:**
   * Separate the subject from the background via tonal/color contrast: **bright warm subject against a darker, cooler background** (or moody silhouette against a softly lit wall).
   * *Engine Post-Rule:* Using the RVM alpha matte (Layer 2), independently drop Layer 0 (Background) by **`1.0 to 1.5 stops`** (`>= 1.0 EV` measured separation), tint cooler (`4500K–5600K` slate/teal), and optionally apply `f/1.4` bokeh blur (`--bg-blur`).
5. **Motivated Lighting & Practicals:**
   * Every light source and glowing graphic must feel motivated by a visible or implied source (window, desk lamp, screen, practical).
   * *Engine Post-Rule:* Pair warm practical/skin key tones (`2700K–3200K`) against cooler ambient/shadow tones (`4500K–5600K`).

### 1.3 Light Quality, Texture & Atmosphere
6. **Soft Light vs. Hard Light:** Soft diffused light for flattering talking-head skin; hard focused light for background slashes, rim lights, and graphic accents.
7. **Shaping, Gobos & Light Texture:** Break flat walls with drifting gobo shadows (`blinds`, `foliage`, or `slash`) at **`8%–18%`** opacity (`GoboOverlay` in Remotion or `engine.cli relight --gobo`).
8. **Haze, Halation & Highlight Roll-Off:** Apply subtle warm reddish-amber **Digital Halation & Highlight Bloom (`2%–5%`)** around bright edges/practicals. Protect skin tones at **`55–70 IRE`** with highlight clipping **`< 1.0%`**.

---

## 2. Cinematic Editing Rules (Pacing, Framing & Audio)

### 2.1 Cut Motivation & Pacing
* **Audio-First Cutting (J-Cuts & L-Cuts):** Lead new scenes with sound (`0.3s–1.0s` J-cut) or carry voice over B-roll (`L-cut`).
* **Mixed-Language / Retake Editing:** Use ElevenLabs `scribe_v3` word timestamps + `secondary_language_codes` for mixed-language footage (e.g., Telugu + English) and verify proper nouns/best retakes by ear.
* **Breathing Room & Micro-Pauses:** Preserve **`0.2s–0.5s`** pauses after key lines so visuals and score land. Cut on gestures, head turns, or matched light direction.

### 2.2 Camera Movement, Framing & Headroom Guard
* **Motivated Punch-Ins:** Clean `1.0x -> 1.10x–1.12x` settles on emphasis beats (`transformOrigin: '50% 24%'` keeps eyes on the upper-third line).
* **Subtle Organic Drift:** Use slow `1%–3%` push-in + handheld micro-sway (`0.2px–0.5px`) via `handheldMicroSway()` — zero frozen frames.
* **Aspect Ratio & Letterbox Safety Rule:** Support `2.39:1` scope bars (`CinemaLetterbox` / `--letterbox`) **only** when speaker hair has generous top headroom (`>= 14%`). On tight-framed shots (hair `< 10%` from top edge), stay in clean **`16:9`** framing with a bottom gradient scrim so hair is never cropped.

### 2.3 Theatrical 3-Layer Sound Design (`scripts/master_user_cinema.py` / `engine.cli composite --cinematic`)
1. **Dialogue:** Denoised (`afftdn=nf=-24`), `highpass=f=80`, subtle body warmth (`190 Hz`), de-essed (`6.5 kHz`), gently compressed (`3:1`), normalized to **`-14 LUFS`** (`TP=-1.5`), over a seamless **`-46` to `-47 dB` pink-noise room-tone bed**.
2. **Score:** Dynamic dark ambient cello/pad/piano drone (`-19 dB` base) sidechain-ducked smoothly (`-22` to `-26 dB`) under dialogue and swelling on transitions.
3. **Foley & Atmospheric SFX (`pack_ayen_media` Primary Catalog):** Resolve every cue via `engine/sfx_library.py` / `assets/sfx/catalog.json` (`ground_crack` for chapter hits, `ground_pulse` for punch-ins, `sand_shift` for soft sweeps, `storm_wall` for heavy transitions/whips, `worm_rise` for anticipation crests, `shield_flicker` for crisp lens clicks, `rotor_pulse` for low rumble beds with mandatory `highpass=f=32`). Final limiter `alimiter=limit=0.90`, true peak `<= -0.1 dBFS`.

---

## 3. Cinematic Motion Graphics & Cinema Auto-Caption Rules

Generic bright-white SaaS popups break cinema immersion. Every graphic and caption must live inside the same lens, black-point floor, and lighting environment as the footage.

### 3.1 Light-Reactive & Unified Lens Compositing
* **Palette Match (`cinematic_film` in `src/design-system/tokens.ts`):** Warm off-white `#F4EFE6`, smoked obsidian glass `rgba(12,12,16,0.65)` (`backdrop-filter: blur(20px)`, `1px solid rgba(244,239,230,0.10)`), tungsten amber `#D6A76C` / `#E8B87D`, cool slate `#6C8EA4`.
* **LUTs (`assets/luts/`):** `cinematic_film.cube` (warm skin / slate shadows / lifted toe) or `cinematic_noir_amber.cube` (deeper contrast / rich amber).
* **Unified Optical Finish:** Apply subtle halation (`2%–5%`) and **one unified temporal 35mm film grain pass (`noise=alls=4:allf=t+u`)** *over* footage, motion graphics, and captions together in FFmpeg (never separate heavy SVG grain in React DOM).

### 3.2 Typography, Behind-Subject Depth & Bilingual Cinema Captions
* **Editorial Restraint:** Wide-tracked uppercase `Montserrat` (`0.16em`) + `JetBrains Mono` metadata for chapter slates (`CinematicMaskReveal`); italic `Playfair Display` for emotional pull-quotes and subtitle translations; `HudCallout` (`1px` hairlines) for technical breakdowns.
* **Behind-the-Subject Depth (Layer 1):** Low-opacity (`15%–40%`) large typography occluded behind the speaker's silhouette with subtle DoF blur matching the background plane.
* **Theatrical Auto-Captions (`src/compositions/CinematicTalkingHead.tsx`):** Lower-center over a smooth dark bottom gradient scrim (no opaque pill boxes). Primary line in warm off-white `#F4EFE6` with active word illuminated in tungsten amber `#E8B87D`, paired with delicate italic `Playfair Display` English translation underneath for bilingual/mixed-language footage, plus a hairline gold timeline progress bar along the bottom edge.

### 3.3 Weighted Filmic Motion Physics (`src/design-system/physics.ts`)
* **Entrances:** `CINEMATIC_DECEL` (`cubic-bezier(0.16, 1, 0.3, 1)`) via `cinematicGlide()` over `0.6s–1.2s`.
* **Reveals:** Mask wipes (`CinematicMaskReveal`) + subtle blur-in (`blur(8px) -> blur(0px)`).
* **Zero Bounce:** `stiffness: 110, damping: 28, mass: 1.2` max — never elastic overshoot springs; maintain slow `1–3px/sec` continuous drift (`cinematicDriftPx()`).

---

## 4. Implemented CLI Commands & Performance Guide

```powershell
# 1. Audit raw SDR footage
.venv\Scripts\python.exe -m engine.cli cinematic-audit output\_edit\aroll_sdr_1080p30.mkv --at 1.5

# 2. Matte ONLY the tightened cut clip (dsr=0.25 CPU ONNX)
.venv\Scripts\python.exe -m engine.cli matte output\_edit\cut_video.mkv -o output\_edit\cut_matte.mp4 --feather 7

# 3. Relight & grade (two options)
# Option A — Engine CLI (adds procedural drifting gobo; best for <= 30s clips on CPU)
.venv\Scripts\python.exe -m engine.cli relight output\_edit\cut_video.mkv -o public\<slug>\aroll_cinematic.mp4 --matte output\_edit\cut_matte.mp4 --shadow-side left --gobo blinds --bg-blur 15
# Option B — Native multi-threaded FFmpeg graph (~3-4x faster for > 30s clips on CPU: bokeh + tint + LUT + halation + vignette)

# 4. Mandatory post-grade audit (verify Black Toe 0.02-0.05, Skin IRE 55-70, BG Sep >= 1.0 EV, Clip < 1.0%)
.venv\Scripts\python.exe -m engine.cli cinematic-audit public\<slug>\aroll_cinematic.mp4 --matte output\_edit\cut_matte.mp4 --at 4.0

# 5. Render Remotion + final cinematic master pass (omit --letterbox via individual flags when headroom is tight)
npx remotion render src/index.ts CinematicTalkingHead output\_edit\remotion_raw.mp4 --props="projects/<slug>/render_props.json" --image-format=jpeg --jpeg-quality=93 --concurrency=6 --codec=h264 --crf=15
.venv\Scripts\python.exe -m engine.cli composite output\_edit\remotion_raw.mp4 -o output\cine_master.mp4 --archetype cinematic_film --cinematic --beat-sheet projects\<slug>\beat_sheet.json
```

---

## 5. Antigravity Execution & QA Checklist (Cinematic Mode)

- [ ] **HDR10 Check:** Tone-mapped `smpte2084 / bt2020nc` to BT.709 SDR before matting/grading.
- [ ] **Lighting Separation (`cinematic-audit`):** `Black Toe 0.02–0.05`, `Subject IRE 55–70`, `BG Separation >= 1.0 EV`, `Highlight Clip < 1.0%`.
- [ ] **Headroom & Caption Safety:** Zero hair crop (omitted `2.39:1` bars on tight framing), legible scrim captions, zero clipping/overlap across open/mid/punch-in/end QA frames.
- [ ] **Unified Lens Pipeline:** Footage, motion graphics, and captions share the exact same color temperature, black-point floor, halation, and single FFmpeg temporal 35mm grain pass (`noise=alls=4:allf=t+u`).
- [ ] **Motivated Audio:** `-14` to `-12.5 LUFS`, true peak `<= -0.1 dBFS`, `-46/-47 dB` room tone, ducked ambient score, and `pack_ayen_media` SFX locked to visual beats.
- [ ] **Zero Generic AI Clutter:** Weighted zero-bounce mask reveals, generous negative space, and zero flashy/bouncy SaaS popups.
