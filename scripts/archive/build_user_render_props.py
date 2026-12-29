"""Build Remotion render_props.json from projects/user_20261105/timeline.json."""

import json
from pathlib import Path

tl = json.loads(Path("projects/user_20261105/timeline.json").read_text(encoding="utf-8"))
props = {
    "videoFile": "user_20261105/aroll_cinematic.mp4",
    "totalDurationSec": tl["totalDurationSec"],
    "chapterTag": "COLLEGE CHRONICLES · VOL. 01",
    "chapterTitle": "EXAM SEASON",
    "beats": tl["beats"],
}
out = Path("projects/user_20261105/render_props.json")
out.write_text(json.dumps(props, indent=2, ensure_ascii=False), encoding="utf-8")
print(f"Wrote {out} ({tl['totalDurationSec']}s, {len(tl['beats'])} beats)")
