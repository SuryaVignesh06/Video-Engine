# SFX Library (`SFX/`)

All project sound effects live here (mirrored from `assets/sfx/` so existing engine tools keep working seamlessly).

- **`pack_ayen_media/`** — Primary analyzed studio SFX pack (7 MP3s: `ground_crack`, `ground_pulse`, `rotor_pulse`, `sand_shift`, `shield_flicker`, `storm_wall`, `worm_rise`).
- **`*.wav`** — 9 procedural fallback studio SFX (`ui_click`, `ui_pop`, `whoosh_soft`, `whip_pan`, `riser`, `sub_impact`, `toggle_flip`, `shutter_snap`, `data_tick`).
- **`catalog.json`** — Acoustic metrics, lead-silence trims, peak offsets, calibrated gains, HPF safety filters, and semantic aliases.

To list or match SFX from Node/CLI:
- CLI: `.venv\Scripts\python.exe -m engine.cli sfx-list`
- Match: `.venv\Scripts\python.exe -m engine.cli sfx-match whip_pan --at 3.5`
