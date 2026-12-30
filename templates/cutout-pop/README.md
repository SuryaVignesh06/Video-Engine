# Cutout Pop (`cutout-pop`)

![Mockup](./preview.png)

Loud flat colour, sun rays, paper cut-outs that wobble like handled paper, giant words, and a camera that flies through the hole of an O.

- **Best for:** Studios, food, fashion, events and shops; bold promos that must stop the scroll
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes (usually 20 to 40 s). `--4k` doubles the size.
- **Code:** [`src/templates/CutoutPop.tsx`](../../src/templates/CutoutPop.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Our own film "Through the O" (65.6s, 1920x1080)
- **Say:** "cutout-pop for my cafe opening on Friday, reel"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `word` | Giant words with one cut-out in front | The hook. 2 to 4 words | 1 |
| `burst` | Words slam in, stickers fly out, sun rays turn | The high point | - |
| `dark` | Quiet grey shot, a cloud covers the product | The problem | 1 |
| `tape` | A window crossed out by caution tape that repeats items[0] | What is blocked, late or missing | 1 |
| `panels` | Coloured panels, one per item | The 2 to 4 things on offer | 4 |
| `grid` | A tilted wall of tiles under a black band of words | Range, reach, volume | - |
| `circles` | Three circles meet, one label each | Three things becoming one | 3 |
| `search` | Giant words over a search bar that types sub | Being found | - |
| `end` | Name badge, item pills, call to action, tagline, web address | Always last | 3 |

**Usual order:** `word > burst > dark or tape > panels > grid > circles or search > end`. Drop any scene that has nothing true to say.

## Get the best out of it

- 2 to 4 words per scene; size is the design.
- Change ground colour every scene: set mood to yellow, orange, green, blue, pink, red, cream or a #hex.
- Give real product photos with the background removed (PNG) in images; square works best.
- At least one quiet scene (dark or tape) so the loud ones feel loud.

- items[0] on word and dark can name a sticker: milk_plain, milk_grey, lemon, poppy, car, hibiscus, balls, wheel, statue, cards, lily, horse, cloud, eye

**Avoid**

- Full sentences
- Two scenes in a row on the same colour
- More than one dark scene in a row for a cheerful brand

## Fill it in

```powershell
node scripts/film.mjs new <name> cutout-pop --reel
```

Edit `projects/<name>/film.json`: `brand` (name, tagline, url, cta, logo, accent, accent2, ink), then `scenes`. Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`; the rest is optional. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Text size, line breaks and layout are automatic.
