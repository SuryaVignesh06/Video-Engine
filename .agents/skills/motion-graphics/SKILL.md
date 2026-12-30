---
name: motion-graphics
description: >-
  Use this skill when designing, directing, punching up, or rendering
  commercial-grade motion graphics, product launch films, SaaS/UI demos,
  continuous camera worlds, kinetic typography reels, and beat-locked montage
  edits in JavaScript/TypeScript (Remotion 4 + React 19 + GSAP + Three.js).
  Distilled from `alchaincyf/huashu-motion` (21 launch films & 142 motion
  samples) and adapted natively to the Antigravity Video Editing Engine.
  For fine-art painting styles, explainer grammars, and anti-slideshow art
  direction, also read `motion-art-graphics`.
---

# Motion Graphics & Commercial Film Direction

Every frame must look like a **bespoke launch film** that could only belong to
*this* brand/product — never a slide deck with easing, never generic AI neon
templates. All motion graphics render in **JavaScript/TypeScript (Remotion 4 +
React 19 + GSAP + Three.js)** backed by `src/design-system/physics.ts` and
`src/design-system/palettes.ts`.

## Reference Library (Progressive Disclosure)

- Energy curves, rhythm sheets, events/bar, montage bursts, and punch-up
  diagnostics: [rhythm-and-punch-up.md](./references/rhythm-and-punch-up.md)
- Motion vocabulary (entrances, continuity devices, camera, typography,
  cursor choreography, 4-layer product-demo math):
  [techniques-and-continuity.md](./references/techniques-and-continuity.md)
- **Word-speed editing (read this for any voice-led or talking-head film):**
  the ten rules, timing table, depth-text camera, counters, seams, and sound:
  [word-speed-editing.md](./references/word-speed-editing.md)
- Source notes for the 12 kit templates (every line of text, colours, timing):
  [reference-video-notes.md](./references/reference-video-notes.md)
- Fine-art styles, 9 explainer grammars, and 6-key palettes:
  [motion-art-graphics SKILL.md](../motion-art-graphics/SKILL.md)
- Engine CLI, SFX catalog (`SFX/pack_ayen_media/`), ElevenLabs, and Windows
  gotchas: [antigravity-video-engine SKILL.md](../antigravity-video-engine/SKILL.md)

## 0. When the User Names a Template

The 26 templates are listed in `templates/INDEX.md`, and `scripts/film.mjs` takes any of them from brief to finished video (steps in `.agents/skills/video-template/SKILL.md`). If the user names one, that
is the style decision. Skip the 3 Directions Gate and do this:

1. Read `templates/<slug>/README.md` and `template.json` (scenes, motion rules,
   editable props), and look at `storyboard.png` if there is one.
2. Match the script to scenes. Drop scenes with nothing to say. Do not invent
   copy, numbers, names or logos to fill them.
3. Write `projects/<name>/props.json`. For new timing or a different scene
   order, make a composition in `src/compositions/` that imports the scene
   components. Never edit the template itself for one job.
4. Time words to the voice (`times` on `Words`), then render a mockup with
   `--still --out` before the full video.
5. Kit templates are 16:9. The scene-list templates (`speaker-launch`, `boardroom`,
   `dark-keynote`, `blueprint-flow`, `cursor-canvas`, `glass-launch`, `cutout-pop`, `pixel-story`) come in
   both sizes. For a 9:16 kit template build a new layout with the same parts. Do
   not crop or squeeze.

If no template is named, recommend the closest one in a sentence and say why.

## 1. Three Pre-Delivery Tests (In Failure Order)

1. **Is it *this* product/brand?** Real UI, real screenshots/outputs, real
   words, real logo file (never redrawn), in the brand's own colors. Cover the
   logo: could this film be about a competitor? If yes, rebuild.
2. **Does the energy have a shape?** A hook inside **3 s**, stepped build, a
   montage burst near **30%–60%** (5–8 cuts in ~5 s), an earned **stop**
   (0.5–1.6 s near silence), a peak/drop on the strongest beat, and a clean
   resolve hold (**≥ 1.5 s** on the mark). A flat energy line is a flat film.
3. **Is any stretch a slide?** A thing sitting on a ground with a caption under
   it is a slide, however smooth the ease. Escape with one of the 5 shots in
   [rhythm-and-punch-up.md](./references/rhythm-and-punch-up.md) (Full Bleed,
   Macro, In Space, All at Once, Collision) — never the same shot twice running.

## 2. Production Workflow

1. **Collect Real Material First:** Pull the brand's real logo, site captures,
   colors, typography, and copy before designing anything (`what I want to edit/`,
   URL, or repo). Never invent grey placeholder boxes for a real interface.
2. **Energetic Default (when no style is named):**
   - **Frame 0 is the poster:** Subject already in frame — never blank, black,
     or a lone tiny dot slowly fading in.
   - Open moving immediately; first burst lands before **5 s**; stay strictly
     in the brand's palette (**avoid generic blue-purple AI gradients**, unless
     the brand or a named template uses that hue on purpose).
3. **3 Directions Gate (only when no style/template was specified):** Pitch 3
   genuinely different motion languages/compositions (not recolors), with **at
   most one** 3D/spatial-depth direction.
4. **Rhythm Sheet Before Code:** Define route (**Continuous** 0–2 cuts,
   **Montage** beat-locked cuts, or **Hybrid** spine + burst), energy (`0–10`)
   per stretch, events per bar, and the continuity chain (what carries the eye
   across every cut). Track/BPM comes **before** cuts (`SFX/`, `BGM/`).
5. **Build the Hardest Shot First:** Start from the closest template in
   `templates/` (`node scripts/render-template.mjs`) or create a Remotion
   composition under `src/compositions/` / `src/templates/`. Anchor reveals to
   exact word timestamps (`scribe_v3` / `faster-whisper`) and `OM`/engine beat
   helpers (`beatSec()`, `onBeatStart()`, `swiftSpring()`, `slamScale()`).
6. **Sound Is Half the Film:** Never deliver silent UI clicks alone. Mix
   3 buses: Dialogue (`-14 LUFS`, room tone `-47 dB`), Music (`BGM/` or
   procedural score, sidechain-ducked `-22 dB` under speech, swelling on pauses
   and finale), and Frame-Locked SFX (`SFX/pack_ayen_media/` — peak-aligned,
   max 1 primary effect per cut).
7. **Automated + Visual QA Gate:**
   - `npm run typecheck` (`0` errors).
   - Render preview stills at key beats (hook, hero, densest cut, end frame)
     and inspect with `read_file`.
   - Run **`node scripts/qa_gate.mjs output/<name>/<name>.mp4`** (checks
     resolution/FPS/bt709, `ebur128` loudness/peak, static/dead gaps,
     blue-purple AI-slop pixel ratio, and writes a contact sheet).
   - Separate 3 defect layers so you fix the right thing:
     - Looks **cheap** → fix construction, typography, materials, shadows.
     - Looks **boring** → fix shot scale, contrast, pacing, energy curve.
     - Feels **unclear** → fix focal anchor, reading window, label lock.

## 3. Core Craft Rules (Hard Constraints)

- **Change explains:** Every shot has a physical verb (*gather, split, align,
  connect, filter, reveal*). Unmotivated floating particles = noise.
- **Zero linear entrances:** Use `EASE_OUT_EXPO`, `swiftSpring()`, `slamScale()`,
  `k75`, `longTail`, or `smooth5` from `src/design-system/physics.ts`. Linear
  is ONLY for continuous drift (`3–6%` slow scale over holds), tickers, and
  rotating rings.
- **Transform-only motion:** Animate `transform` (`translate`, `scale`,
  `rotate`) and `opacity`/`clip-path` — never `left`/`top`/`width` jitter.
- **Determinism:** Seed every random value via `seededRandom(seed)` — never
  `Math.random()` or `Date.now()`.
- **Screen-space label lock:** Keep persistent tags/captions in one predictable
  screen position while the world moves behind them; never cover the hero UI.
- **Unified optical finish:** Pass the final render through one FFmpeg grain &
  halation pass (`noise=alls=4:allf=t+u`) rather than heavy DOM SVG noise.
- **Frame-safe cuts:** Quantize counting readouts to whole frames; never mix
  two shots inside one motion-blur blend window.
