# Depth Text (`depth-text`)

![Mockup](./preview.png)

Warm, dark room. Cream glowing words hang at different distances from the lens, some behind the head, and go soft when they leave the focal plane.

- **Best for:** Talking-head hooks where the words should feel filmed in the room
- **Format:** 16:9, 1920x1080, 30 fps, 14 s
- **Code:** [`src/templates/DepthText.tsx`](../../src/templates/DepthText.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** joshua.esca 3D-text tutorial (94.2s, 720x540, 30fps)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "depth-text" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs depth-text --still --props templates/depth-text/props.example.json --out output/depth-text/mockup.png

# full video
node scripts/render-template.mjs depth-text --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `hook` | 0-2.2 s | Whip-pan settles on the face, three words land at three depths, first one behind the head |
| 2 | `ring` | 2.2-5.2 s | A sentence orbits the speaker, each word turned to follow the ring, camera backs away |
| 3 | `big-1` | 5.2-6.9 s | One giant word behind the head, the thought finishes on the chest |
| 4 | `big-2` | 6.9-9.2 s | Giant NO stays locked while the italic word under it swaps on the beat |
| 5 | `iris` | 9.2-11.2 s | Room closes to a soft circle, words invert what they cross |
| 6 | `scatter` | 11.2-14 s | Closing sentence spread around the body, focus racks to the last word |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- Words are born close to the lens (35% of their final distance) and fly back to their mark in 0.55s on the camera-pull curve (0.08, 0.82, 0.17, 1).
- Leave 0.14-0.17s between words. Match real word times when there is a voice-over.
- Blur is distance from focus, never decoration: blur = aperture x |depth - focus| / depth.
- Camera never stops: 35mm-equivalent lens, fast start, long tail, then a slow drift.
- One word per shot goes behind the head. It must still be readable with the head in front.
- Swaps keep the big word perfectly still. Only the small word changes, 0.95s each.

**Avoid:** More than nine words in the ring; two accent words in one sentence; blur on a word the viewer still has to read.

## Look

| Role | Value |
| --- | --- |
| words | `#FFF6E6` |
| halo | `rgba(255,214,150,.55)` |
| grade | `warmNight: background about 1.5 stops under the face` |
| iris | `violetNight inside a black iris` |

**Type:** InterTight 700 at -0.05em, one Instrument Serif italic word per sentence at 1.2-1.6x size

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot: bg clip, fg alpha clip, startSec, faceX |
| `hook` | three words |
| `ring` | 5-9 words |
| `bigOne` | 2-5 letters |
| `bigOneLine` | short line, *accent* |
| `bigTwo` | 2-4 letters |
| `bigTwoSwaps` | words that replace each other |
| `iris` | up to 6 words, third is the big one |
| `outro` | up to 8 words |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
