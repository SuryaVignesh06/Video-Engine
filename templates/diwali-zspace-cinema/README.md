# Z-Space Cinema Storytelling (`diwali-zspace-cinema`)

![Preview](./preview.png)

- **Category:** Person (Matted Talking-Head) + 3-Layer Z-Space Motion Graphics (`16:9` · `1920×1080 @ 30fps`)
- **Engine:** JavaScript/TypeScript (`src/compositions/DiwaliMovieStory.tsx`, local copy [`Template.tsx`](./Template.tsx))
- **Config:** [`template.json`](./template.json)
- **SFX (`../SFX/pack_ayen_media/`):** `ground_crack`, `ground_pulse`, `worm_rise`, `storm_wall`, `sand_shift`, `shield_flicker`, `rotor_pulse`

## Use This Template
> `Edit "what I want to edit/<clip>.mp4" using the "diwali-zspace-cinema" template.`

Preview command:
```powershell
node scripts/render-template.mjs diwali-zspace-cinema --still --frame 96 --props=projects/edit2_diwali_movie/render_props.json
```
