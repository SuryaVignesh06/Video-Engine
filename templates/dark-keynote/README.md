# Dark Keynote (`dark-keynote`)

![Mockup](./preview.png)

A black stage. Light sweeps across metal type, rims the panels and pools under one object. Slow, close, confident.

- **You give:** a script or just the subject. The voice is made for you, or use your own recording
- **Best for:** Premium products, gadgets, cars, watches, perfume, apps and brand reveals that should feel expensive; made for 16:9
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes. `--4k` doubles the size.
- **Code:** [`src/templates/DarkKeynote.tsx`](../../src/templates/DarkKeynote.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Original design: product keynote stage
- **Say:** "dark-keynote for our new watch, 16:9"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `title` | Silver words over a line of light | Open, or a claim | - |
| `product` | The object turns on the stage in front of its own name | The reveal. Use a cut-out PNG in images | - |
| `feature` | Object on one side, words on the other. sub = small line | One feature at a time | - |
| `bento` | Lit panels of different sizes. "Name\|one line" | Everything inside | 6 |
| `number` | A dial fills as value counts | One true spec | - |
| `steps` | A line of light switches on each step | How it works | 5 |
| `lineup` | Versions side by side, one lights up. value = which, "Name\|for whom" | Sizes, plans, models | 4 |
| `quote` | Exact words somebody said, sub = who | Only with a real quote | - |
| `end` | Name in silver, glowing button | Always last | - |

**Usual order:** `title > product > feature > feature > bento > number > lineup > end`. Drop any scene that has nothing true to say, and do not use the same order every time.

## Get the best out of it

- Fewer, slower scenes: 2.8 to 4 s each.
- Use real product cut-outs (PNG, no background). The drawn slab is a stand-in.
- One glowing word per scene.

**Avoid**

- Playful or cheap offers
- Dark accent colours: they vanish on black
- Long sentences

## Fill it in

```powershell
node scripts/film.mjs new <name> dark-keynote --wide --script my-script.txt
```

`--script` splits the text into scenes with the words, spoken line and length filled in. Leave it out to start from the sample. Then edit `projects/<name>/film.json`: set `brand`, and give each scene the kind that shows its idea, with `items` and `images`.

Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Scenes from other scene-list templates work here too, for example `"kind": "dark-keynote/bento"`.
