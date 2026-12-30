---
name: video-template
description: >-
  Makes a finished video from a short prompt, a script, or a clip of a person
  talking, with one of this workspace's named templates. Use whenever the user
  names a template (speaker-launch, cursor-canvas, boardroom, dark-keynote,
  blueprint-flow, glass-launch, cutout-pop, pixel-story, depth-text,
  founder-story, podcast-glow, chat-pop, dark-funnel, crimson-paper, money-card,
  purple-climb, versus-gauge, big-number, offer-blue, orbit-system,
  founder-paper-cutout, monochrome-growth-editorial, apple-ecosystem-ui,
  creator-talking-head-hud, kinetic-agency-reel, diwali-zspace-cinema) or a
  loose version of one ("the pixel one", "that glass style"), sends a script or
  a talking clip, or asks for a video, reel, promo, explainer or ad without
  naming a style.
---

# From a short message to a finished video

## 1. Pick

`node scripts/film.mjs find "<their words>"`. A line with `=>` is a named match: use it.
No match: choose by what they gave and the subject, and say which in a sentence.

**They sent a clip of a person:** `speaker-launch`.

**They only want their clip to look better** (cinematic, colour grade, LUT, split light, blur the background), no graphics: `film.mjs grade`, see the `cinematic-look` skill.

**They sent a script or a subject:**

| Subject | Template |
| --- | --- |
| Company, report, B2B, finance, real estate, "professional" | `boardroom` |
| Premium product, gadget, car, reveal, "expensive" | `dark-keynote` |
| How something works, process, training | `blueprint-flow` |
| Design, website, AI tool, agency, team on a screen | `cursor-canvas` |
| App, software, online service | `glass-launch` |
| Shop, food, fashion, event, loud promo | `cutout-pop` |
| People, origin, journey, milestone | `pixel-story` |
| Comparison, price, one big figure | `versus-gauge`, `offer-blue`, `big-number` |

**Size:** what they ask for. "Reel", "story", "short", "Instagram" is reel; "YouTube", "website", "16:9", "film", "professional" is wide. Not said: `boardroom`, `dark-keynote` and `blueprint-flow` are wide, the rest reel when the template has it. The 12 kit templates are wide only; do not crop them.

## 2. Get the facts

Use the prompt, any link they gave (read the page: name, what it does, colours, logo, call to action), files they sent, and what memory says about their brands. Put logos and pictures in `public/<name>/`. Missing a detail: leave that scene out. Missing the subject: ask one question.

## 3A. Script to motion graphics

`node scripts/film.mjs new <name> <template> [--reel|--wide|--both] [--script <file>]`

With `--script` every sentence becomes a scene with its spoken line and length. That is a draft, not the film. Make it good:

- Go through the scenes and ask what the line **shows**. A list becomes a scene with `items`, a change becomes `compare`, a process becomes `flow`, a figure becomes `number`. Change `kind` until no two neighbours look alike.
- On screen: the 2 to 7 words that matter, not the sentence. One accent word in `*stars*`: the one you would stress aloud.
- No script yet: write it as one spoken paragraph first: hook, tension, turn, proof, ask. First line is the viewer's situation, not the brand. The name arrives by a third of the way in. 6 to 9 scenes, 20 to 35 s.
- Keep their script's words. Fix only what cannot be spoken.
- Set `accent`, `accent2`, `ink` from the real brand, or keep the template's.

**Voice:** `film.mjs voice <name>`. Put one feeling tag in front of each `say` (`[hopeful]`, `[excited]`, `[whispers]`) and vary them. It uses their ElevenLabs credits, so settle the words first and use `--only 3,5` for retakes. On-screen words said in the same order land as they are spoken. Start a scene's text with the start of its line, or the screen waits empty. Their own recording instead: `voice <name> --file <recording>`.

## 3B. A clip of a person

`node scripts/film.mjs person <name> "<clip>" [--reel|--wide|--both] [--lang te] [--from 3 --to 60]`

Run it in the background: it takes about 8 to 10 minutes per minute of clip. It finds every word, trims long pauses, cuts the person out and writes a draft. The clip is only read. The person is never altered.

"Cinematic", "film look", "blur my background" in the request: add `--look film-print --blur soft`; `--light split` only when they say split light, dramatic or dark (or run `film.mjs look <name> ...` later, a few seconds of work per second of clip). Read `cinematic-look` for which look fits. Not asked: leave the clip as filmed.

Then edit `projects/<name>/film.json`:

- Read each scene's `said` and choose the kind that **shows** it. Name of a thing: `side` or `behind`. List: `chips`, `rows` or `docs`. Figure they said: `number` or `cards`. A place or audience: `globe`. Feeling: `person`, nothing but their face and captions.
- `text` uses words they really say, in order. Then each one lands on time by itself.
- **Rhythm:** a new picture every 2 to 3 s. Half person, half full screen, never three of either in a row. Face within the first 2 s and again before the end. `behind` once or twice in the whole film.
- `clip` + `sec` of one scene is the `clip` of the next. Delete a scene to cut that sentence. Move a cut by changing both.
- Wrong words or names in captions: fix them in `projects/<name>/person.json`. When the language is not English pass `--lang` and check them all.
- Long clip: pick the best 30 to 60 s with `--from` and `--to`, or delete scenes.

## 3C. Both in one film

- Full-screen scenes from other templates work inside any scene-list film: `"kind": "dark-keynote/bento"`, `"cursor-canvas/prompt"`, `"boardroom/chart"`. Take them from one other template, two at most, so the film keeps one look.
- With `clip`: the person's voice goes on under the graphics. With `say`: the generated voice speaks. Never both in one scene.
- Good shape: person opens, graphics explain (their voice continues), generated voice only for an intro, a chapter or the last call to action.

## 3D. Fixed templates (the other 18)

They keep their length and scene order. `new` writes every on-screen word and number into `film.json`: replace them all. `check` blocks any sample left. Add one to `"keep": ["..."]` only when it is true for this film. Amounts use `currency` (`₹`, `$`, `€`, or `""`). Voice lines go in `"lines": [{ "at": 0.4, "say": "..." }]`.
Six older ones have words in their code (`fixedText` in template.json): copy the source file under a new name in `src/compositions/`, change every word, register it beside the original in `src/Root.tsx`, and put its id in `"compositionId"`. Never edit the original for one film.

## 4. Check, show, render

1. `film.mjs check <name>`: fix every FIX line. `film.mjs mockup <name>`: open the image and look at every frame:
   - Is a face or an important word covered? Is anything cut at the edge?
   - Could you read it on a phone in one second?
   - Do two neighbours look the same? Is a frame half empty?
   - Is a drawn stand-in showing where they have a real picture?
2. Fix, then send the mockup with one line saying what is coming. Keep going.
3. `film.mjs render <name>` in the background (`--4k` only when asked). Open `output/<name>/qa/<size>/qa_sheet.png` and look before you call it done.
4. Send the MP4 (the `-phone.mp4` copy when there is one). Say in two or three lines what you made, anything you had to choose, and any fact they should confirm.

## 5. Changes

"Change the second line", "make it green", "faster": edit the same `film.json`, mockup, render. The new file gets `-v2`. If they correct the same thing twice, save it to memory.

A new reference video sent as a style: watch it frame by frame, then build a new template the way `templates/INDEX.md` describes under "Add a template". The look can be better every time by improving templates and scenes. The person's footage stays as filmed.
