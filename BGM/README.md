# Background Music (`BGM/`)

Drop your background music songs (`.mp3`, `.wav`, `.m4a`, `.flac`) into this folder.

When you drop songs in, tell Antigravity:
> `Analyze and index all songs in BGM/`

The engine will measure BPM, LUFS, mood/energy curve, vocal presence, and ideal loop points, updating [`catalog.json`](./catalog.json) so every template automatically picks the best matching song and sidechain-ducks it cleanly (`-22 dB` to `-26 dB`) under dialogue.
