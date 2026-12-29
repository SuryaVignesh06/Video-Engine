import json
from pathlib import Path

d = json.loads(Path("projects/user_20261105/scribe_transcript.json").read_text(encoding="utf-8"))
lines = ["FULL TEXT:", d.get("text", ""), "", "TIMED WORDS:"]
for w in d.get("words", []):
    if w.get("type") != "spacing":
        lines.append(f"{w['start']:6.2f} -> {w['end']:6.2f}  [{w.get('type', '')[:4]}]  {w['text']}")
Path("projects/user_20261105/timed_words.txt").write_text("\n".join(lines), encoding="utf-8")
print(f"Wrote {len(lines)} lines")
