# Glass Launch (`glass-launch`)

![Mockup](./preview.png)

White space, warm light, glass tiles with a glowing rim, floating cards, and one cursor that does the acting. Words blur in warm and settle to ink.

- **Best for:** App, SaaS, AI tool or service launches; anything that should feel premium, calm and clear
- **Sizes:** wide 1920x1080 and reel 1080x1920, 30 fps. Length follows the scenes (usually 20 to 40 s). `--4k` doubles the size.
- **Code:** [`src/templates/GlassLaunch.tsx`](../../src/templates/GlassLaunch.tsx), shared engine [`src/motion-kit/film.tsx`](../../src/motion-kit/film.tsx)
- **Studied from:** Klickpin SaaS launch film with glass tiles and an acting cursor (85.6s, 736x414, 30fps)
- **Say:** "glass-launch reel for my booking app Slotly, slotly.in"

## Scenes

| Wide | Reel |
| --- | --- |
| ![Storyboard](./storyboard.png) | ![Reel storyboard](./storyboard-reel.png) |

| kind | What you see | Use it for | Most items |
| --- | --- | --- | --- |
| `words` | One line in the middle, cards of items drifting round it | Open on the world or the problem. Items become the cards | 9 |
| `list` | A glass panel shuffles while one pill at a time clicks through items | Name 3 to 5 pains or features, 1 to 3 words each | 6 |
| `alerts` | Warning cards pile up with a shake | The cost of the problem | 6 |
| `reveal` | The logo tile flies in and lands | The turn. Say the name here | - |
| `grid` | A wall of rounded tiles that breathes | Everything it covers | 9 |
| `phone` | A tilted phone, the cursor presses, items tick off. sub = button label | The product in use | 5 |
| `prompt` | A question types itself (sub), then items arrive as answers | AI, search or support products | 4 |
| `number` | value counts up with prefix and suffix while cards fly past | One true figure | 9 |
| `end` | Logo, name, tagline, web address clicked by the cursor | Always last | - |

**Usual order:** `words > list or alerts > reveal > grid or prompt > phone > number > end`. Drop any scene that has nothing true to say.

## Get the best out of it

- One idea per scene, 2 to 7 words.
- One accent word per line, the word you would stress out loud.
- The problem takes at most a third of the film; the reveal lands before 10 s.
- Real screenshots in images beat drawn cards every time.
- Skip number unless there is a true figure.

**Avoid**

- More than 9 scenes under 30 s
- Dark or neon accents: pick a warm or clear mid-tone
- A prompt scene for a business that has nothing to ask

## Fill it in

```powershell
node scripts/film.mjs new <name> glass-launch --reel
```

Edit `projects/<name>/film.json`: `brand` (name, tagline, url, cta, logo, accent, accent2, ink), then `scenes`. Each scene has `kind`, `text` (with `*stars*` round the accent word) and `sec`; the rest is optional. `say` is the spoken line: `film.mjs voice` records it, sets `sec` and lands each word when it is spoken. Text size, line breaks and layout are automatic.
