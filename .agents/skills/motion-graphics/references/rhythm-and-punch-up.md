# Rhythm Sheets, Energy Curves & Punch-Up Diagnostics

Distilled from `alchaincyf/huashu-motion` (`rhythm.md` & `punch-up.md`, measured
across 21 real tech launch films: Apple, Nothing, Google, Vercel, Linear,
Anthropic).

## 1. Choose the Route First

| Route | What Carries the Eye | Cuts | Best For |
| --- | --- | --- | --- |
| **Continuous** | One world, camera traveling across shared objects | `0–2` | Calm precise brands, mechanisms, single-UI demos |
| **Montage** | The beat — every cut lands on it, instantly readable | Many, beat-locked | Hype reels, hardware, sport, capability showcases |
| **Hybrid** *(default for tech launches)* | Continuous spine broken by 1–2 montage bursts | Bursts only | Most modern agency & SaaS launch films (`15–33 cuts/min`) |

## 2. Energy Curve Shape (0–10 Scale)

- **Hook (`≤ 3 s`):** Clear onset or first cut inside 3 seconds (14/21 measured
  films). Open on a bold visual move, question, or result — not a sleepy fade.
- **Stepped Climb (not a flat slope):** Each section adds a distinct layer you
  can name (kick enters, camera travels, cuts double).
- **Mid-Film Burst (`30%–60%`):** Densest 5 seconds — `5–8` cuts (~1 per beat),
  accelerating (`2, 2, 1, 1, 0.5, 0.5` beats/shot), framed by `1.5–4 s` shots.
- **Earned Stop (`0.5–1.6 s`):** Drop to near-silence + hold on one focal
  object/click/word before slamming the hero reveal.
- **Hero Peak:** Land the strongest visual reveal on the track's drop/downbeat.
- **Resolve (`≥ 1.5 s`):** Settle calmly on the logo/mark with music ringing.

### Events Per Bar (4 Beats)

| Stretch | Events / Bar | Typical Move / Shot Length |
| --- | --- | --- |
| Hook | `2–4` | `0.25–0.5 s` sharp moves |
| Build | `2–4` rising | `1–2` beats per move |
| Stop | `0–1` | Hold `1–2` beats |
| Peak / Montage | `4–8` | `0.5–1` beat per shot (enter already moving!) |
| Resolve / Mark | `1–2` | Hold `≥ 1.5 s` on the mark |

**Fixed anti-boredom rule:** No stretch longer than **~2 bars** without a new
visual or sonic event (outside an intentional stop).

## 3. Contrast Schedule (Change ≥ 2 Levers Per Section Boundary)

At every section boundary, switch at least **two** (at the drop, switch all):
1. **Shot scale:** Extreme close-up (`2×` macro) ↔ wide system view
2. **Speed:** `0.25 s` snap moves vs `1.1–2.0 s` deliberate glides
3. **Ease family:** `EASE_OUT_EXPO` / `slamScale` (tech) vs `swiftSpring` (physical)
4. **Camera:** Still ↔ traveling ↔ whip pan
5. **Density:** One hero object ↔ `3×3` grid of nine
6. **Ground / color flip:** Light parchment/paper ↔ dark obsidian/brand field
7. **Music texture:** Half-time ↔ full beat ↔ stop ↔ drop (change *arrangement*, not tempo!)

Optimal tempo range measured across top films: **`89–130 BPM` (median `105 BPM`)**.
Speed comes from cut density and hat subdivision, not frantically high BPM.

## 4. Montage Burst Rules

- Build from **real material** (real UI screens, portfolio cards, metrics).
- Lock **one spine** through the burst (shared center anchor, dot, or grid cell)
  so fast cuts read as *one* confident idea rather than visual noise.
- Every shot enters **already moving** (`scale: 1.12 -> 1.0` across the cut).
- Three proven fast-cut grammars:
  1. **Locked anchor, changing world** (fixed pill/title, backgrounds whip behind).
  2. **Step cut on one framing** (`12mm → 200mm` or `v1 → v2 → v3` label steps).
  3. **Spec-label slam** (`4K60`, `18 Mbps`, `3× faster` slammed on the beat).

## 5. Punch-Up Workflow (Making a Correct-but-Flat Film 10× Better)

A correct, flat film is **never** fixed by softening eases or adding one more
SFX. Keep the approved idea, copy, claims, palette, and real assets — rebuild
the **shots**, **camera**, **cuts**, and **score**.

### Five Ways to Escape a "Slide"
If a stretch looks like *one object sitting on a ground with a caption below*:
1. **Full Bleed:** Material fills `100%` of frame; edits wipe edge-to-edge.
2. **Macro:** Cut straight to the detail changing (`≥ 33%` of frame, 10% grid
   coordinates mapped accurately — zero spot-the-difference wide shots!).
3. **In Space:** Perspective row/stack/wall (`perspective: 1200px`), camera
   stepping past lit items only.
4. **All at Once:** Burst out of one item into a full `3×3` wall, then pull the
   winner forward.
5. **Collision:** Two elements meet in frame and resolve into one on the beat
   with a subtle flash/impact.

### Punch-Up Diagnosis Table
- Motion energy flat/low across timeline → rebuild shots & add burst/contrast.
- Identical contact-sheet tiles → break layout monotony (never repeat same shot).
- Sparse audio gaps under busy visuals → add arrangement layers (ostinato, hats,
  clap/sub-drop at drop — keep beat pulse alive in the build!).
- Frame-0 empty → make frame 0 a full-confidence poster frame.
