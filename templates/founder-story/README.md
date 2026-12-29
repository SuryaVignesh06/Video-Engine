# Founder Story (`founder-story`)

![Mockup](./preview.png)

White studio wall, black flips and one violet. Photos, a newspaper page, a year on a timeline and three numbered steps, cut at word speed.

- **Best for:** Voice-over stories, business case studies, "here is how you do it" explainers
- **Format:** 16:9, 1920x1080, 30 fps, 24 s
- **Code:** [`src/templates/FounderStory.tsx`](../../src/templates/FounderStory.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Zappos founder story (49.0s, 736x414, 30fps, voice-over + music, about 40 shots, 1.2s average)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "founder-story" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs founder-story --still --props templates/founder-story/props.example.json --out output/founder-story/mockup.png

# full video
node scripts/render-template.mjs founder-story --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `open` | 0-1 s | One word per frame over a blown-up photo, white tiles shutter it away |
| 2 | `polaroid` | 1-2.1 s | Overexposed print cools down over a blurred black-and-white of itself |
| 3 | `blocked` | 2.1-3.2 s | A solid block leads each word, photo sits between the two |
| 4 | `slate` | 3.2-5 s | Black slate, one word at a time, the key word swells |
| 5 | `wall` | 5-7 s | Evidence photos pop in through their negatives around one sentence |
| 6 | `year` | 7-9 s | Year rides a hairline timeline until a print covers it |
| 7 | `flip` | 9-10.7 s | Black and white swap on every word through a box wipe |
| 8 | `ghost` | 10.7-12.1 s | 10 years later, echoed as a giant ghost word |
| 9 | `article` | 12.1-14.2 s | Headline marked stop-start like a real hand |
| 10 | `money` | 14.2-15.8 s | Counter condenses out of blur into the final figure |
| 11 | `step-1` | 15.8-18.2 s | Numeral alone, then a ribbon demotes it to a ghost and tags pop |
| 12 | `step-2` | 18.2-19.7 s | Same device, same position |
| 13 | `step-3` | 19.7-21.2 s | Same device, same position |
| 14 | `recap` | 21.2-22 s | Prints flip past in a fast stack |
| 15 | `end` | 22-24 s | Final instruction, one word at a time, over a ghost word |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Cut every 0.8-1.4s. Words inside a shot come every 0.15-0.30s.
- Change the ground (white, black, photo) at least every third shot.
- The tile shutter is a 3x3 grid. Each tile lives about 0.16s and they never all show at once.
- A redaction block sits where the word will be for 0.13s, then the word is simply there.
- Steps repeat exactly: numeral 0.5s, ribbon wipe 0.42s, numeral drops to 25% opacity.
- Negative flash: a photo may enter inverted for a few frames. Keep it to one scene.

**Avoid:** Two accent hues; leaving a full sentence on screen during fast narration; inventing a newspaper quote about a real person or company.

## Look

| Role | Value |
| --- | --- |
| accent | `#7C5BAE` |
| highlight | `#5F4598` |
| wall | `#F1F1F1` |
| ink | `#0B0B0B` |
| pill | `#222222` |

**Type:** Host Grotesk 500-600 for narration, Source Serif 4 for the article

## Editable props

| Prop | What it takes |
| --- | --- |
| `accent` | hex |
| `photos` | 8 images |
| `openWords` | spoken opening |
| `polaroid` | left and right word |
| `blocked` | left and right word |
| `slate` | line, *accent* |
| `wall` | line, *accent* |
| `year` | text |
| `flip` | one word per flip |
| `ghost` | number + two words |
| `article` | date, headline, body[] |
| `money` | number |
| `steps` | 3 x {text, tags[]} |
| `endLine` | 4 words |
| `endGhost` | 1 word |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
