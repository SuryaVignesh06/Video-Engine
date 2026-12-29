# Motion Techniques, Continuity Devices & Product-Demo Math

Distilled from `alchaincyf/huashu-motion` (`techniques.md` &
`product-demo-continuity.md`), mapped to Remotion 4 + React 19 +
`src/design-system/physics.ts`.

## 1. Timing & Easing Intent Map

| Helper (`physics.ts`) | Meaning ("What It Says") | Best Use |
| --- | --- | --- |
| `EASE_OUT_EXPO` | *Arrived with intent* | Default entrance (`0.5–0.9 s`); hit SFX lands at ~`30–40%` where travel completes |
| `swiftSpring(t, { duration, bounce })` | *Responsive, physical, alive* | `bounce: 0` smooth, `0.15` snappy UI, `0.3` playful (never bounce everything!) |
| `slamScale(t, at)` | *THIS. Stop and look.* | `1.55 → 0.94 → 1.0` crisp 3-frame drop + 2-frame rebound for hero stats/words |
| `smooth5(p)` | *Calm, authoritative, zero jerk* | Explain/derive scenes (3b1b, whiteboard, line draws) |
| `k75(p)` | *Clean rounded graphic energy* | Kurzgesagt-style vector storytelling |
| `longTail(p)` | *Fast out, silky investigative tail* | Vox paper slides, map pans, reveal pulls |
| `stepTime(frame, fps, 12)` | *Tactile handcrafted stop-motion* | Paper collage props (`12fps`) / character wobble (`24fps`) inside a smooth `60fps` camera |
| `EASE_IN_SNAP` | *Eye has already moved on* | Exits faster than entrances (`0.25–0.4 s`) |
| Linear drift (`3–6%` scale) | *Alive during a hold* | Subtle breathing/ambient drift during read holds only |

## 2. Continuity Devices (Prefer Over Weak Crossfades)

Crossfades are usually the weakest transition between scenes — pick one
motivated continuity device per seam instead:
- **Shared Element:** Button morphs into page; card flies into its slot; swap
  inner text with short mask/blur so letters never double-expose.
- **Morph:** Box dimensions/border-radius transform (`pill → loader → check`).
- **Flood & Contract:** Brand-color shape expands past the farthest corner
  (`0.3–0.35 s`), holds 1 beat, contracts into the next scene's anchor.
- **Nested Reveal:** Open on the finished output playing, pull back to show it
  inside the product/editor (once per film).
- **Match Cut:** Shape, position, or motion rhymes across cut (`circle → sun → button`).
- **Push-Through:** Zoom deep into a screen, card, or letterform counter until
  it becomes the next world.
- **Whip Pan:** `0.15–0.25 s` fast move entering the next shot already moving.
- **White/Warm Flash Cut:** 2–3 frames (`+0.4` stops) — **max twice per film**.
- **Color-Field Flip:** Hard light ↔ dark flip on the beat for a chapter break.
- **Collapse into the Mark:** Diagrams/cards converge into the final logo mark.

## 3. Typography & Material Craft

- **Mask reveal (rise from baseline):** Wrap each line in `overflow: hidden` and
  slide `translateY(110% → 0%)` with `EASE_OUT_EXPO`, staggered `30–60 ms`
  (`15–25 ms` per letter). Default premium headline entrance.
- **Blur-in:** Blur needs a reason: optical focus, speed, or a value that has
  not settled. In word-speed captions a short `6–12 px` blur that clears within
  `0.35–0.55 s` while the word rises is fine. A slow blur fade on a whole
  headline is not. See [word-speed-editing.md](./word-speed-editing.md).
- **Type-on:** Index characters by deterministic time with irregular holds
  every 2–3 chars; lock fixed line wrapping so the camera never chases wrapping.
- **Pill Highlight:** Accent rounded rect expands left→right behind `1–3` key
  words (`0.3 s`). Max 1–2 per film.
- **Text Reel / Counter:** Tabular figures (`fontVariantNumeric: 'tabular-nums'`)
  quantized to whole frames so digits never jitter or ghost under blur.
- **Light Sweep:** Single diagonal bright sheen across a logo or hero card
  (`0.6–0.9 s`) — once per film.
- **Cursor Choreography:** Move on eased curves, decelerate into target, scale
  `1.0 → 1.55` hover, depress `-15%` (`0.85–0.94`) for 3 frames on click with
  ripple; trigger UI state change on the **exact click frame**.
- **Avoid generic glow/particle spam:** Reserve bloom/glow for the final mark,
  warm halation, or motivated practical lights; give particles real meaning
  (dust motes, pixels, icons) or skip them.

## 4. Product-Demo Continuity (4-Layer Separation)

For SaaS, app, or cross-device workflow demos (*Full Overview → Macro Action →
Overview → Side-by-Side Juxtaposition → Detail Extraction → Result Card*):
1. Separate **4 independent layers:** (a) UI content & scroll, (b) device/window
   frame, (c) camera framing wrapper, (d) fixed screen-space captions/tags.
2. **Exact 2D focus framing formula** (wrapper `transformOrigin: '0 0'`):
   ```ts
   // local focus (fx, fy) -> target viewport spot (vx, vy)
   // wrapper base unscaled top-left = (bx, by), zoom scale = s
   const x = vx - bx - s * fx;
   const y = vy - by - s * fy;
   ```
3. **One primary reading zone per shot:** When showing desktop + phone side by
   side, keep the main window large enough to read and treat the secondary
   device strictly as source context (shared request bubble/avatar anchor).
4. **Separate move time from read time:** Short `0.3–0.8 s` camera move to the
   focal region, then hold steady while typing/results unfold. Never zoom in
   and out back-to-back.
