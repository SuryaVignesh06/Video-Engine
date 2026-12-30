# Video editing workspace

Instructions for any AI tool that works here: Claude Code, Codex, Antigravity, Cursor, Gemini. The user makes promo films and reels, often from a phone with a very short message. A short message is a full brief: do the thinking, make the video, send it.

## First: which of these jobs is it?

| They give | You make | Start with |
| --- | --- | --- |
| **A script, or only a subject** | Motion graphics with a generated voice | `node scripts/film.mjs new <name> <template> --script <file>` |
| **A clip of a person talking** | Their clip and their voice, with graphics beside, over and behind them, and full-screen graphics between | `node scripts/film.mjs person <name> "<clip>"` |
| **A clip, only to look better** ("cinematic", "split light", "blur the background") | Their whole clip with a film LUT and a soft background, no graphics. Light on the face only when they ask for it (`--light split`) | `node scripts/film.mjs grade <name> "<clip>" --look film-print --blur soft` |
| **Both** | One film: some scenes show the person, some are full-screen graphics, some can use the generated voice | `person` first, then add scenes with `say` |

A recording of only their voice is job one with `node scripts/film.mjs voice <name> --file <recording>`.

## The path

Read `.agents/skills/video-template/SKILL.md` and follow it. In short:

1. `node scripts/film.mjs find "<their words>"` gives the template. A named template is the style decision: use its code, never design a new look.
2. Read `templates/<slug>/README.md` and look at its `storyboard.png`.
3. Write `projects/<name>/film.json` with `new` or `person`, make the draft good, then `check` and `mockup`.
4. Open the mockup image, fix what is wrong, send it, and go on to `render` without waiting.
5. Open the QA sheet, then send the MP4. (Claude Code: SendUserFile. Other tools: give the path. Films over 28 MB also get a `-phone.mp4` copy: send that one.)

Ask at most one question, and only when the subject itself is missing. Pick everything else and say what you picked.

## Always

- **Never change the person in a clip.** By default their footage is shown as filmed. Never reshape, smooth or retouch a face, body, skin or clothes, asked or not. Colour looks, light on the face and background blur (`--look`, `--light`, `--blur`) are only light and colour, and only when they ask: see `cinematic-look`. Cutting pauses, cropping to the frame and placing graphics around them is the job. The original file is only read, never overwritten.
- **To get a better video, improve the engine, not the footage:** template code, scene choice, timing, words. Raw clips may be used for tests. Ask before changing or deleting anything in `what I want to edit/`.
- Only true claims. Never invent numbers, prices, dates, quotes, clients, names or team facts. Drop the scene instead.
- Finished videos in `output/` are never overwritten (`film.mjs` adds `-v2`).
- Never open or print `.env`. Never upload the user's clip or voice anywhere: cut-out and transcription run on this computer.
- Plain words on screen, 2 to 7 per scene.
- Reply in a few short lines. The user reads on a phone.

## First run after cloning

```
npm install
node scripts/film.mjs setup
```

`setup` checks Node, ffmpeg, the Python side (only needed for clips of a person and own recordings) and the voice key, and says exactly what is missing. The voice key is `ELEVENLABS_API_KEY` in `.env` (see `.env.example`). Without it films still render, silent of speech or with the user's own recording.

## Where things are

- `templates/INDEX.md`: every template, its short names and what to say.
- `scripts/film.mjs`: setup, find, new, person, grade, look, check, voice, mockup, render, preview.
- `engine/person.py`: word timing, pause trimming and cut-out for clips of a person.
- `.agents/skills/cinematic-look/SKILL.md`: colour looks, LUTs (`assets/luts/`), split light on the face, background blur. Code in `engine/look.py`, `engine/face_light.py`, `engine/film_luts.py`, `src/motion-kit/look.tsx`.
- `src/motion-kit/film.tsx`: shared engine of the scene-list templates. `src/templates/mix.tsx`: lets one film borrow scenes from another template.
- `.agents/skills/*/SKILL.md`: deeper craft notes. Read `motion-graphics` before making a new template, and `antigravity-video-engine` before cutting long raw footage by hand.
- `BGM/catalog.json`: music with mood. `BGM/own/`: our own beds, free to use.
