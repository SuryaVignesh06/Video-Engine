"""Our own music beds, free to share with the repository. python scripts/make_beds.py -> BGM/own/*.mp3"""
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import synth_kit as K  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / "BGM" / "own"
# chords as midi notes, one per bar; the last bar leads back to the first
BEDS = {
    "calm": dict(bpm=92, bars=24, chords=[[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], cut=1500, drums="soft", lead=[76, 72, 74, 71], step=2),
    "drive": dict(bpm=122, bars=32, chords=[[57, 60, 64, 69], [53, 57, 60, 65], [60, 64, 67, 72], [55, 59, 62, 67]], cut=2300, drums="full", lead=[81, 79, 76, 74], step=1),
    "deep": dict(bpm=78, bars=20, chords=[[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], cut=1000, drums="heart", lead=[74, 77, 76, 72], step=4),
}


def make(name: str) -> str:
    b = BEDS[name]
    beat = 60 / b["bpm"]
    bar = beat * 4
    dur = b["bars"] * bar
    n = int((dur + 4) * K.SR)
    dry, air = np.zeros((n, 2)), np.zeros((n, 2))
    kick, clap, hat, heart = K.kick(), K.clap(), K.hat(), K.heart()
    for i in range(b["bars"]):
        t = i * bar
        ch = b["chords"][i % 4]
        rise = min(1.0, 0.55 + i / 8 * 0.45)
        K.add(air, K.pad(ch, bar + 1.2, b["cut"] * (0.75 + 0.25 * rise), a=0.5, r=1.1), t, 0.55)
        root = ch[0] - 12 if ch[0] > 50 else ch[0]
        busy = i >= 4
        if b["drums"] == "full":
            for q in range(8):
                K.add(dry, K.bass(root - (0 if q % 4 else 12), beat * 0.42), t + q * beat / 2, 0.26 if busy else 0.14)
            for q in range(4):
                if busy:
                    K.add(dry, kick, t + q * beat, 0.5)
                    K.add(dry, hat, t + (q + 0.5) * beat, 0.09, 0.3)
                if busy and q % 2:
                    K.add(dry, clap, t + q * beat, 0.16)
        else:
            K.add(dry, K.bass(root - 12, bar * 0.9), t, 0.24)
            if b["drums"] == "soft" and busy:
                K.add(dry, kick, t, 0.3)
                K.add(dry, kick, t + 2.5 * beat, 0.2)
                for q in range(4):
                    K.add(dry, hat, t + (q + 0.5) * beat, 0.05, -0.3 if q % 2 else 0.3)
            if b["drums"] == "heart":
                K.add(dry, heart, t, 0.3)
        # a quiet broken chord, then a sparse top line from bar 8
        for q in range(8):
            K.add(air, K.pluck(ch[[0, 2, 1, 3, 2, 3, 1, 2][q]] + 12, 0.7), t + q * beat / 2, 0.13 * rise, (-1) ** q * 0.4)
        if i >= 8 and i % b["step"] == 0:
            K.add(air, K.bell(b["lead"][(i // b["step"]) % 4]), t + beat * (0 if i % 2 else 1), 0.09, 0.15)
    mix = dry + air * 0.8 + K.wet(air, K.HALL) * 0.45
    # the tail is folded onto the start, so the bed loops without a seam
    end = int(dur * K.SR)
    tail = mix[end:]
    mix = mix[:end]
    mix[: len(tail)] += tail
    mix = np.tanh(mix / np.abs(mix).max() * 1.25) * 0.8
    raw = mix.astype(np.float32).tobytes()
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(K.SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "160k", str(OUT / f"{name}.mp3")], input=raw, check=True)
    return f"{name}: {dur:.0f} s"


if __name__ == "__main__":
    with ProcessPoolExecutor(3) as pool:
        for line in pool.map(make, BEDS):
            print(line)
