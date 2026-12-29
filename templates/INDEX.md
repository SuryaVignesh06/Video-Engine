# Studio Template Library (`templates/`)

All motion graphics templates are engineered in **100% JavaScript / TypeScript** (**Remotion 4 + React 19 + Tailwind CSS + GSAP + Three.js**) with strict non-linear easing (`SPRING_UI`, `SPRING_EDITORIAL`, `SPRING_WHIP`, `EASE_OUT_EXPO`, `cinematicGlide`). Python is **not** used for motion graphics — only optionally for local RVM alpha matting or audio analysis.

Drop raw footage into [`../what I want to edit/`](../what%20I%20want%20to%20edit/), then ask:
> `Edit "what I want to edit/<clip>.mp4" using the "<template-slug>" template.`

Finished videos export to `../output/<video-name>/`. Previews live both inside each template folder and side-by-side in [`../preview/`](../preview/).

## Motion kit templates (16:9, 1920×1080 @ 30)

Twelve multi-scene templates rebuilt from reference edits. They share `src/motion-kit/`, every scene is exported on its own, and all text, numbers and footage are props.

| Template | What you see | Length | Best for | Look at it |
| --- | --- | --- | --- | --- |
| [`depth-text`](./depth-text/README.md) | Words hang in the room at different depths | 14 s, 6 scenes | Talking-head hooks where the words should feel filmed in the room | [mockup](./depth-text/preview.png) · [storyboard](./depth-text/storyboard.png) · [clip](./depth-text/preview.mp4) |
| [`founder-story`](./founder-story/README.md) | Word-speed story with prints, article and steps | 24 s, 15 scenes | Voice-over stories, business case studies, "here is how you do it" explainers | [mockup](./founder-story/preview.png) · [storyboard](./founder-story/storyboard.png) · [clip](./founder-story/preview.mp4) |
| [`podcast-glow`](./podcast-glow/README.md) | Glowing condensed titles behind the head | 16 s, 5 scenes | Podcast clips, coaching clips, fitness and education hooks | [mockup](./podcast-glow/preview.png) · [storyboard](./podcast-glow/storyboard.png) · [clip](./podcast-glow/preview.mp4) |
| [`chat-pop`](./chat-pop/README.md) | Chat bubbles, folder, map and list | 17 s, 6 scenes | Relatable stories, student and creator pain points, playful explainers | [mockup](./chat-pop/preview.png) · [storyboard](./chat-pop/storyboard.png) · [clip](./chat-pop/preview.mp4) |
| [`dark-funnel`](./dark-funnel/README.md) | Black and silver chart, orbit and funnel | 17 s, 5 scenes | Premium offers, finance, B2B sales explainers | [mockup](./dark-funnel/preview.png) · [storyboard](./dark-funnel/storyboard.png) · [clip](./dark-funnel/preview.mp4) |
| [`crimson-paper`](./crimson-paper/README.md) | Ivory and oxblood with handwriting | 18 s, 5 scenes | Personal brand intros, finance, law, education, editorial biographies | [mockup](./crimson-paper/preview.png) · [storyboard](./crimson-paper/storyboard.png) · [clip](./crimson-paper/preview.mp4) |
| [`money-card`](./money-card/README.md) | Counter card, cross and tick, hidden answers | 19 s, 6 scenes | Business coaching, creator income, marketing offers | [mockup](./money-card/preview.png) · [storyboard](./money-card/storyboard.png) · [clip](./money-card/preview.mp4) |
| [`purple-climb`](./purple-climb/README.md) | Camera rides a growth line | 19 s, 5 scenes | Growth stories, agency and freelancer journeys, before and after | [mockup](./purple-climb/preview.png) · [storyboard](./purple-climb/storyboard.png) · [clip](./purple-climb/preview.mp4) |
| [`versus-gauge`](./versus-gauge/README.md) | A or B on one dial | 17 s, 5 scenes | Comparisons, A-or-B questions, "which one wins" hooks | [mockup](./versus-gauge/preview.png) · [storyboard](./versus-gauge/storyboard.png) · [clip](./versus-gauge/preview.mp4) |
| [`big-number`](./big-number/README.md) | One huge number, then a video page | 17 s, 4 scenes | Authority intros, milestones, channel trailers | [mockup](./big-number/preview.png) · [storyboard](./big-number/storyboard.png) · [clip](./big-number/preview.mp4) |
| [`offer-blue`](./offer-blue/README.md) | Price button, ladder, loop and pyramid | 20 s, 7 scenes | Offer breakdowns, pricing lessons, coaching and course promos | [mockup](./offer-blue/preview.png) · [storyboard](./offer-blue/storyboard.png) · [clip](./offer-blue/preview.mp4) |
| [`orbit-system`](./orbit-system/README.md) | Orbits and one connected circuit | 20 s, 6 scenes | Agency and SaaS problem-to-solution explainers, process films | [mockup](./orbit-system/preview.png) · [storyboard](./orbit-system/storyboard.png) · [clip](./orbit-system/preview.mp4) |

## Earlier templates

| Template Slug | Category | Format | Best For | Preview |
| --- | --- | --- | --- | --- |
| [`founder-paper-cutout`](./founder-paper-cutout/README.md) | Pure Motion Graphics Collage | `9:16` · `1080×1920@30` | Founder essays, startup breakdowns, 3-step frameworks | [preview.png](../preview/founder-paper-cutout.png) |
| [`monochrome-growth-editorial`](./monochrome-growth-editorial/README.md) | Pure Motion Graphics Manifesto | `9:16` · `1080×1920@30` | B2B growth manifestos, agency positioning, contrarian takes | [preview.png](../preview/monochrome-growth-editorial.png) |
| [`apple-ecosystem-ui`](./apple-ecosystem-ui/README.md) | Hybrid UI + Motion Graphics | `9:16` · `1080×1920@30` | SaaS/tech demos, app launches, product ecosystem reels | [preview.png](../preview/apple-ecosystem-ui.png) |
| [`creator-talking-head-hud`](./creator-talking-head-hud/README.md) | Person + Motion Graphics HUD | `9:16` · `1080×1920@30` | Creator Reels/Shorts, tutorials, comment-automation CTAs | [preview.png](../preview/creator-talking-head-hud.png) |
| [`kinetic-agency-reel`](./kinetic-agency-reel/README.md) | Pure Kinetic Motion Graphics | `9:16` · `1080×1920@60` | Fast agency showreels, 124 BPM beat-locked brand reels | [preview.png](../preview/kinetic-agency-reel.png) |
| [`diwali-zspace-cinema`](./diwali-zspace-cinema/README.md) | Person + 3-Layer Z-Space Cinema | `16:9` · `1920×1080@30` | Personal YouTube stories, emotional talking-head films | [preview.png](../preview/diwali-zspace-cinema.png) |

## Render Any Template (Pure Node.js / JS)
```powershell
# Render a canvas preview PNG into templates/<slug>/preview.png AND preview/<slug>.png
node scripts/render-template.mjs <template-slug> --still --frame 24

# Mockup with your own words, without touching the template's preview
node scripts/render-template.mjs <template-slug> --still --props templates/<slug>/props.example.json --out output/<name>/mockup.png

# Kit templates only: contact sheet, or refresh mockup + storyboard + clip
node scripts/template-kit.mjs check <template-slug>
node scripts/template-kit.mjs build <template-slug>

# Render full video with custom JSON props
node scripts/render-template.mjs <template-slug> --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Notes on Uploaded Reference Videos
- Klickpin 9-up intro wall → `chat-pop`, `dark-funnel`, `crimson-paper`, `money-card`, `purple-climb`, `versus-gauge`, `big-number`, `offer-blue`, `orbit-system`
- Klickpin founder story → `founder-story` · podcast edit → `podcast-glow` · 3D text tutorial → `depth-text`
- Full text, colours and timing: [`reference-video-notes.md`](../.agents/skills/motion-graphics/references/reference-video-notes.md)
- `ref1` → `founder-paper-cutout` (80.11s, 720×1280)
- `ref2` → `monochrome-growth-editorial` (35.63s, 640×1136)
- `ref3` & `ref4` were **byte-for-byte identical** (SHA256 `DC47864B…`, 32.41s, 720×1280) → merged cleanly into `apple-ecosystem-ui`
- `ref5` → `creator-talking-head-hud` (66.43s, 720×1280)
- Earlier Studio by ReLabel upload → `kinetic-agency-reel`
- Prior `20261108_150556.mp4` Z-space edit → `diwali-zspace-cinema`
