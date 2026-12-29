# Orbit System (`orbit-system`)

![Mockup](./preview.png)

Calm slate blue with a steady subtitle. Separate services orbit one team, a claim is crossed out and corrected, then one connected circuit replaces it all.

- **Best for:** Agency and SaaS problem-to-solution explainers, process films
- **Format:** 16:9, 1920x1080, 30 fps, 20 s
- **Code:** [`src/templates/OrbitSystem.tsx`](../../src/templates/OrbitSystem.tsx) (reference copy: [`Template.tsx`](./Template.tsx))
- **Watch it:** [`preview.mp4`](./preview.mp4)
- **Studied from:** Klickpin 9-up wall of VSL/YouTube intros, cell 9 (slate blue, German) (35.6s, 24fps, music only)

## Use it

> Edit "what I want to edit/<clip>.mp4" using the "orbit-system" template.

```powershell
# mockup with your own words (does not touch the template's own preview)
node scripts/render-template.mjs orbit-system --still --props templates/orbit-system/props.example.json --out output/orbit-system/mockup.png

# full video
node scripts/render-template.mjs orbit-system --render --props projects/<slug>/props.json --out output/<name>/<name>.mp4
```

## Scenes

![Storyboard](./storyboard.png)

| # | Scene | Time | What happens |
| --- | --- | --- | --- |
| 1 | `trend` | 0-2.8 s | Glass panel stands behind the speaker with a falling red line |
| 2 | `orbit` | 2.8-7.9 s | Services join their orbits, camera dives to the centre |
| 3 | `cards` | 7.9-11.1 s | Three glass cards push each other along the lower third |
| 4 | `not` | 11.1-12.9 s | Crossed-out claim with selection handles |
| 5 | `but` | 12.9-14.6 s | The correction, same place, same size |
| 6 | `circuit` | 14.6-20 s | Dots become a gear, wires run from the first stop to the last |

Every scene is an exported component, so scenes from different templates can be mixed in one film.

## Motion rules

- The subtitle never moves. It carries the full sentence so the graphics can stay short.
- Inner orbits are faster than outer ones. All turn the same way.
- Not and but share one layout. Only the icon and the last two words change.
- New cards enter on the right and push older ones left.
- Wires draw first, pulses run after, camera follows the pulse.

**Avoid:** More than three planets; red outside the falling line; moving the subtitle for a graphic.

## Look

| Role | Value |
| --- | --- |
| field | `#131638 to #454867` |
| nodes | `#FFFFFF to #C9CEF5` |
| falling line | `#FF3448` |
| subtitle | `rgba(12,14,30,.72)` |

**Type:** InterTight 500-700

## Editable props

| Prop | What it takes |
| --- | --- |
| `speaker` | footage slot |
| `subs` | 6 subtitle lines |
| `trend` | 1 word |
| `planets` | 3 labels |
| `core` | small + big |
| `cards` | 3 lines |
| `not` | line, *framed part* |
| `but` | line, *framed part* |
| `from` | small + big |
| `to` | small + big |
| `sfx` | `true` or `false` |

Only send the props you change. A nested object replaces the default object, so send it whole. Working example: [`props.example.json`](./props.example.json).

**Your footage:** put the clip and its alpha version in `public/<slug>/` and pass
`"speaker": { "bg": "<slug>/clip.mp4", "fg": "<slug>/clip_alpha.webm", "startSec": 0, "faceX": 0.5 }`. `faceX` is where the face sits, from 0 (left) to 1 (right). With `"fg": ""` the clip still plays, but nothing can go behind the head.

Names, numbers and claims in the preview are placeholders. Replace them with real ones.
