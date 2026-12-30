"""Measures how loud each podcast recording is, 12 times a second, so the powder on the home page
can move with the voices. Run again after re-recording: python3 scripts/voice-levels.py"""
import base64
import glob
import json
import os
import subprocess

RATE = 12
SAMPLES = 8000
STEP = SAMPLES // RATE
levels = {}
for path in sorted(glob.glob("public/voice/*.mp3")):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SAMPLES), "-f", "s16le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    pcm = memoryview(raw).cast("h")
    loud = []
    for i in range(int(len(pcm) / (SAMPLES / RATE))):
        part = pcm[int(i * SAMPLES / RATE) : int(i * SAMPLES / RATE) + STEP]
        loud.append((sum(v * v for v in part) / max(1, len(part))) ** 0.5)
    top = sorted(loud)[int(len(loud) * 0.97)] or 1
    levels[os.path.basename(path)[:-4]] = base64.b64encode(
        bytes(min(255, round(255 * v / top)) for v in loud)
    ).decode()
with open("src/content/voice-levels.json", "w") as out:
    json.dump({"rate": RATE, "levels": levels}, out, indent=0)
    out.write("\n")
