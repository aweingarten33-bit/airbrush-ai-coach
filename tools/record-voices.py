"""Records every podcast script with Kokoro-82M (Apache-2.0). See record-voices.md."""
import json, os, re, subprocess, sys
import numpy as np, onnxruntime as ort
from kokoro_onnx.tokenizer import Tokenizer

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
models = sys.argv[1]  # folder with model.onnx, and a .bin file for each voice below
part, parts = (int(x) for x in (sys.argv[2:4] or (0, 1)))
VOICE = {"Maya": "af_heart", "David": "am_michael", "Rose": "bf_emma"}
RATE = 24000

# Said the way a doctor or a neighbour would say them.
SOUNDS = {
    "mesothelioma": "mˌɛzəθˌiːliˈoʊmə", "pleural": "plˈʊɹəl", "pleura": "plˈʊɹə",
    "peritoneal": "pˌɛɹɪtənˈiːəl", "peritoneum": "pˌɛɹɪtənˈiːəm", "biopsy": "bˈaɪɑːpsi",
    "ingham": "ˈɪŋəm", "epithelioid": "ˌɛpɪθˈiːliˌɔɪd",
}
TENS = {1: "ten", 2: "twenty", 7: "seventy", 8: "eighty", 9: "ninety"}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()

def year(m):
    n = int(m[1]); a, b = divmod(n, 100)
    if m[2]:
        return f"{'nineteen' if a == 19 else 'twenty'} {TENS[b // 10][:-1]}ies"
    small = ONES[b] if b < 20 else TENS[b // 10] + (f" {ONES[b % 10]}" if b % 10 else "")
    return f"{ONES[a] if a < 20 else 'twenty'} {'oh ' if b < 10 else ''}{small}"

def say(tok, text, lang):
    text = re.sub(r"\b((?:19|20)\d\d)(s?)\b", year, text)
    out = []
    for piece in re.split(r"\b(" + "|".join(SOUNDS) + r")\b", text, flags=re.I):
        if piece.lower() in SOUNDS: out.append(SOUNDS[piece.lower()])
        elif piece.strip():
            lead = " " if piece[0] == " " else ""
            tail = " " if piece[-1] == " " else ""
            out.append(lead + tok.phonemize(piece, lang).strip() + tail)
        else: out.append(piece)
    return "".join(out)

tok = Tokenizer()
opts = ort.SessionOptions(); opts.intra_op_num_threads = max(1, os.cpu_count() // parts)
net = ort.InferenceSession(os.path.join(models, "model.onnx"), opts)
style = {k: np.fromfile(os.path.join(models, v + ".bin"), dtype=np.float32).reshape(-1, 1, 256) for k, v in VOICE.items()}
jobs = json.load(open(os.path.join(root, "tools/scripts.json")))
book_path = os.path.join(root, "src/content/recordings.json")
have = json.load(open(book_path))
done = {}
for n, job in enumerate(jobs):
    if n % parts != part: continue
    old = have.get(job["key"])
    if old and old["words"] == job["words"] and os.path.exists(root + "/public" + old["file"]):
        done[job["key"]] = old; continue
    audio, starts, at, last = [], [], 0, None
    for line in job["lines"]:
        # A breath between lines, a little longer when the other person answers.
        gap = 0 if last is None else (0.42 if last != line["speaker"] else 0.3)
        audio.append(np.zeros(int(gap * RATE), dtype=np.float32)); at += len(audio[-1])
        starts.append(round(at / RATE, 2)); last = line["speaker"]
        ids = tok.tokenize(say(tok, line["text"], "en-gb" if VOICE[line["speaker"]][0] == "b" else "en-us"))
        assert len(ids) < 510, line["text"]
        wave = net.run(None, {"input_ids": np.array([[0, *ids, 0]], dtype=np.int64), "style": style[line["speaker"]][len(ids)], "speed": np.array([0.96], dtype=np.float32)})[0].reshape(-1)
        loud = np.flatnonzero(np.abs(wave) > 0.004)
        wave = wave[max(0, loud[0] - 1200): loud[-1] + 2400]
        audio.append(wave); at += len(wave)
    file = f"/voice/{re.sub(r'[^a-z0-9]+', '-', job['key'].lower()).strip('-')}-{job['words']}.mp3"
    pcm = (np.clip(np.concatenate(audio), -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "24000", "-b:a", "56k", root + "/public" + file], input=pcm, check=True)
    done[job["key"]] = {"file": file, "starts": starts, "seconds": round(at / RATE, 1), "words": job["words"]}
    print(job["key"], done[job["key"]]["seconds"], flush=True)
json.dump(done, open(os.path.join(root, f"tools/part-{part}.json"), "w"))
