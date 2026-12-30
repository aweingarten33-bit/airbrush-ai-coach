# Recording the podcast voices

Maya, David and Rose are recorded ahead of time with [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) (Apache-2.0), one MP3 per page in `public/voice`.
If a script in `src/content/scripts.ts` or an episode in `src/content/studio.ts` changes, its old recording is ignored and the words are spoken live until it is recorded again:

1. `pip install kokoro-onnx`, and download `onnx/model.onnx`, `voices/af_heart.bin`, `voices/am_michael.bin` and `voices/bf_emma.bin` from the model page into one folder. `ffmpeg` must be installed.
2. `bunx vitest run --config tools/export.config.ts --root .`
3. `python tools/record-voices.py <that folder>`, then copy `tools/part-0.json` over `src/content/recordings.json`.

Only changed scripts are recorded. Delete MP3s that `recordings.json` no longer names.
