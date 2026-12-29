# Archetypes, Design Tokens, Physics & Remotion Reference

Grounded directly in `src/design-system/tokens.ts`, `fonts.ts`, `physics.ts`,
`src/components/`, and `src/Root.tsx`.

## 1. Master Design Archetypes (`ARCHETYPES`)

| Archetype ID | Best For | Background / Surface | Accents | Display / Body / Serif / Mono | LUT (`assets/luts/`) | Spring (`stiffness / damping / mass`) | Transition |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `clean_saas` | Product demos, tutorials, calm tech explainers | `#FAFAFA` / `#FFFFFF` (light) | `#2563EB`, `#FF5A1F`, `#10B981` | `Plus Jakarta Sans` / `Inter` / `Playfair Display` / `JetBrains Mono` | `clean_saas.cube` | `220 / 24 / 0.9` | `macro_zoom` |
| `editorial_aura` | Brand launches, hooks, visionary storytelling | `#050507` / `rgba(20,20,24,0.75)` | `#3B82F6`, `#EC4899`, `#F97316` | `Syne` / `Inter` / `Playfair Display` / `JetBrains Mono` | `editorial_aura.cube` | `190 / 22 / 0.95` | `aura_morph` |
| `dark_3d_data` | Analytics, e-commerce, SaaS growth stories | `#0B0719` / `rgba(22,14,48,0.78)` | `#7C3AED`, `#10B981`, `#38BDF8` | `Plus Jakarta Sans` / `Inter` / `Playfair Display` / `JetBrains Mono` | `dark_3d_data.cube` | `200 / 23 / 0.9` | `macro_zoom` |
| `kinetic_agency` | High-energy hooks, showreels, social retention | `#09090B` / `rgba(24,24,27,0.85)` | `#22C55E`, `#F97316`, `#38BDF8` | `Syne` / `Inter` / `Playfair Display` / `JetBrains Mono` | `kinetic_agency.cube` | `260 / 20 / 0.8` | `whip_pan` |
| `cinematic_film` | Film-grade talking-head, docuseries, luxury brand | `#0D0D10` / `rgba(12,12,16,0.65)` | `#D6A76C` (3000K tungsten), `#6C8EA4` (5200K slate), `#8C6D46` | `Montserrat` / `Inter` / `Playfair Display` / `JetBrains Mono` | `cinematic_film.cube` (+ `cinematic_noir_amber.cube`) | `110 / 28 / 1.2` (zero-bounce) | `aura_morph` |

## 2. Loaded Google Fonts (`src/design-system/fonts.ts`)

All loaded via `@remotion/google-fonts` (`FONT_FAMILIES`):
- `inter` (400–700) — clean UI/body sans
- `plusJakarta` (500–800) — tactile SaaS / data display
- `syne` (600–800) — editorial / agency display
- `playfair` (italic 500–700) — editorial pull-quotes & cinema subtitle translations
- `jetbrains` (400–600) — metadata tags (`[01]`, `EST. 2026`, specs)
- `dmSans` (400–800) — clean modern grotesque
- `poppins` (400–800) — rounded approachable body/UI (preferred for playful agency reels)
- `bricolage` (600–800) — bold characterful heading pairing with `poppins`
- `montserrat` (400–700) — wide-tracked uppercase cinema chapter headers

## 3. Strict Anti-AI Motion Physics (`src/design-system/physics.ts`)

1. **Zero linear easing anywhere.**
   - Entrances: `EASE_OUT_EXPO = cubic-bezier(0.16, 1, 0.3, 1)` or `studioSpring(frame, fps, delay, profile)` (`SPRING_UI`, `SPRING_EDITORIAL`, `SPRING_WHIP`).
   - Exits / whips: `EASE_IN_SNAP = cubic-bezier(0.7, 0, 0.84, 0)`.
   - Silk drift: `EASE_IN_OUT_SILK = cubic-bezier(0.65, 0, 0.35, 1)`.
   - Cinema zero-bounce settle: `CINEMATIC_DECEL = cubic-bezier(0.16, 1, 0.3, 1)` via `cinematicGlide(frame, startFrame, durationFrames = 54)` (`0.6s–1.2s`).
2. **Stagger choreography:** `staggerDelay(index, 3)` (`2–4 frames` at 60fps).
3. **Click anticipation & overshoot:** `clickScale(frame, clickFrame)` depresses `1 -> 0.94` (3 frames), rebounds `1.025`, settles `1.0`.
4. **Continuous micro-motion (zero dead frames):** `ambientDriftScale`, `sineFloat`, `handheldMicroSway` (`0.2px–0.6px`), `cinematicDriftPx` (`1–3px/sec`).
5. **Velocity blur:** `velocityBlurPx(pxPerFrame, 30)` for fast whips exceeding `40px/frame` (`180°` shutter feel).
6. **3-second visual reset:** Change visual state every `2.5–4.0s` in talking-head edits (`1.0x -> 1.12–1.15x` punch-in, Layer 1 title reveal, UI card, or B-roll).

## 4. Reusable Components (`src/components/`)

- **Depth & Layout:** `LayerStack`, `CameraRig`, `AuraBackground`, `LensEffects`
- **Typography & Reveals:** `KineticTitle`, `CinematicMaskReveal`, `SelectionFrame` (Figma-style anchors)
- **SaaS / Agency UI:** `GlassCard`, `VoiceWaveform`, `LiveCursor`, `DataTicker` (`tabular-nums`), `SpecularButton`
- **3D & WebGL:** `CurvedCarousel3D` (set `backfaceVisibility: 'hidden'` on curved cards), `ThreeHeroOrb`
- **Cinematic Film:** `GoboOverlay` (drifting blinds/foliage/slash), `HudCallout` (`1px` hairlines + smoked glass), `CinemaLetterbox` (`2.39:1` scope bars — only when speaker headroom allows)

## 5. Registered Remotion Compositions (`src/Root.tsx`)

| Composition ID | Resolution / FPS | Notes |
| --- | --- | --- |
| `CinematicTalkingHead` | `1920×1080 @ 30fps` | Relit A-roll + chapter slate + bilingual cinema captions (`render_props.json`) |
| `CinematicShowcase` | `1920×1080 @ 60fps` | Cinematic Film Mode demo |
| `BeyondOneVerticalReel` | `1080×1920 @ 60fps` | 60s 9:16 kinetic agency reel (`Bricolage` + `Poppins`) |
| `BeyondOneShowreel` | `1920×1080 @ 60fps` | 16:9 kinetic agency showreel |
| `EngineShowcase` / `EngineShowcaseVertical` | `1080p60` / `1080×1920 @ 60fps` | 4-archetype demo reel |
| `TalkingHead16x9` / `TalkingHead9x16` | `1080p60` / `1080×1920 @ 60fps` | Beat-sheet-driven talking-head templates |

## 6. Key Schemas

- `src/schemas/projectSchema.ts`: Zod 4.6.7 exact (`@remotion/zod-types@4.0.551` requires `zod@4.6.7`).
- Keep newly added optional beat fields (`audioLeadSec`, `audioTailSec`, `microPauseSec`, `goboStyle`, `letterbox`) as `.optional()` rather than `.default(...)` so `DEFAULT_BEAT_SHEET` typechecks cleanly in strict Zod 4.
