# Antigravity Video & Motion Graphics Engine

Studio-grade video editing workspace powered by **JavaScript / TypeScript** (**Remotion 4 + React 19 + Tailwind CSS v4 + GSAP + Three.js**) for all motion graphics, paired with **FFmpeg 8.1**, **ElevenLabs** (`scribe_v3` / `eleven_v4`), and optional local CPU **RVM ONNX** alpha matting.

## Start here

```powershell
npm install
node scripts/film.mjs setup
```

`setup` checks Node, ffmpeg and Python and says what is missing. For a generated voice, copy `.env.example` to `.env` and add your ElevenLabs key; without one, films still render, or use your own recording.

Then open the folder in Claude Code, Codex, Antigravity or Cursor and write one line. [`AGENTS.md`](./AGENTS.md) tells any of them what to do.

| You have | Say | Behind it |
| --- | --- | --- |
| A script | "boardroom film from this script, 16:9" | `film.mjs new <name> boardroom --wide --script script.txt` |
| A clip of a person talking | "speaker-launch on my clip, reel" | `film.mjs person <name> "<clip>" --reel` |
| A clip that should look better | "make my clip cinematic with a blurred background" | `film.mjs grade <name> "<clip>" --look film-print --blur soft` |
| Both | "use my clip, and explain the process with blueprint scenes" | `speaker-launch` with `"kind": "blueprint-flow/flow"` |

The person in a clip is shown as filmed unless you ask for a colour look, light on the face or background blur. Faces are never reshaped or retouched. Words and graphics go around and behind them; pauses are trimmed; the original file is never touched.

Not in the repository: footage, licensed music (our own beds in `BGM/own/` stand in), the photo stickers of `cutout-pop` (drawn ones stand in) and sample clips of a speaker.

## Clean Workspace Layout

| Folder | Purpose |
| --- | --- |
| [`what I want to edit/`](./what%20I%20want%20to%20edit/README.md) | Drop raw footage here when you want a video edited |
| [`templates/`](./templates/INDEX.md) | 26 named JS/TS Remotion templates (`preview.png`, `template.json`, `Template.tsx`, `README.md`; the 12 kit templates also have `storyboard.png` and `preview.mp4`) |
| [`preview/`](./preview/README.md) | Side-by-side canvas preview PNG gallery of every template |
| [`SFX/`](./SFX/README.md) | Primary SFX audio library (`pack_ayen_media/` + fallback WAVs + `catalog.json`) |
| [`BGM/`](./BGM/README.md) | Drop background music songs here for indexing & auto-ducking |
| [`output/`](./output/README.md) | Final rendered edits export here (`output/<video-name>/`) |
| `src/` | Active Remotion components, design tokens, `palettes.ts`, upgraded `physics.ts`, & templates |
| `src/motion-kit/` | Shared parts of the 12 kit templates: kinetic words, counters, pen, speaker layers, scene cuts, SFX hits |
| `scripts/` | `film.mjs` (brief to finished video), `render-template.mjs`, `template-kit.mjs`, `qa_gate.mjs` (automated QA gate), `doctor.ps1` (+ `archive/` helpers) |
| `engine/` | Clips of a person (`person.py`: word timing, pause trimming, cut-out), older matting (`subject_matte.py`), audio analysis, LUT/SFX indexing, mastering |
| `assets/` / `models/` | Engine LUTs (`.cube`), mirrored SFX, and RVM ONNX model |
| `.agents/skills/` | Workspace skills: `antigravity-video-engine`, `cinematic-video-mode`, `motion-graphics`, `motion-art-graphics` |

## Quick Commands

```powershell
# Any template, from brief to finished video (see templates/INDEX.md)
node scripts/film.mjs new <name> <template> --reel
node scripts/film.mjs mockup <name>
node scripts/film.mjs render <name>

# Health check
npm run doctor

# Preview any template canvas in JavaScript/Node -> templates/<slug>/preview.png & preview/<slug>.png
node scripts/render-template.mjs founder-paper-cutout --still --frame 24

# Kit templates: contact sheet for review, or refresh mockup + storyboard + clip
node scripts/template-kit.mjs check depth-text
node scripts/template-kit.mjs build depth-text

# Render any template with custom JSON props
node scripts/render-template.mjs apple-ecosystem-ui --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4

# Open interactive Remotion Studio
npm run studio

# Typecheck TypeScript / Remotion templates
npm run typecheck

# Run automated QA gate (stream specs, loudness, empty gaps, AI-slop blue-purple check, contact sheet)
node scripts/qa_gate.mjs output/<name>/<name>.mp4

# Inspect primary SFX library
.venv\Scripts\python.exe -m engine.cli sfx-list
```

## Available Instruction Docs
- [`antigravity_video_editing_engine_instructions.md`](./antigravity_video_editing_engine_instructions.md)
- [`cinematic_lighting_editing_motion_graphics_rules copy.md`](./cinematic_lighting_editing_motion_graphics_rules%20copy.md)
