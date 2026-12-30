# Pixel Story (`pixel-story`)

![Mockup](./preview.png)

Pixel-art people build, fail, sit in the rain, run and launch a rocket, under crisp modern type.

- **Best for:** Origin stories, team stories, milestones, anniversaries; anything with people and feeling
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes (usually 20 to 40 s). `--4k` doubles the size.
- **Code:** [`src/templates/PixelStory.tsx`](../../src/templates/PixelStory.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Our own film "The Fourth Rocket" (70.6s, 1920x1080)
- **Say:** "pixel-story about how the three of us started our studio"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `crew` | The crew walks in and waves, on white | Who it is about | - |
| `work` | Desks over a city at dusk or night | The effort | - |
| `build` | The crew builds a rocket until it is done | Making the thing | - |
| `crash` | The rocket goes up, turns and explodes | A real setback | - |
| `rain` | The crew sits in the rain, one stands up | Doubt, then a decision | - |
| `run` | The crew runs through the hills; items are flags | Trying again, progress | 5 |
| `launch` | Lift-off, the camera climbs with the rocket, confetti | The win | - |
| `number` | A big solid digit over a cheering crew | Years, people, customers: one true figure | - |
| `end` | Logo, name, tagline, web address, cheering crew | Always last | - |

**Usual order:** `crew > work > build > crash > rain > run > launch > number > end`. Drop any scene that has nothing true to say.

## Get the best out of it

- Set crew (1 to 5) to the real number of people.
- mood changes the sky: day, dusk, night, dawn, storm.
- Failure needs a true story behind it. With no setback, go crew > work > build > launch > end.
- Let rain be slow (3 s or more) and the launch come straight after hope.

**Avoid**

- Invented failures, dates or team sizes
- Telling a feature list with it: use glass-launch
- More than 7 words over a picture

## Fill it in

```powershell
node scripts/film.mjs new <name> pixel-story --reel
```

Edit `projects/<name>/film.json`: `brand` (name, tagline, url, cta, logo, accent, accent2, ink), then `scenes`. Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`; the rest is optional. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Text size, line breaks and layout are automatic.
