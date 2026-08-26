const multer = require("multer");
const { extractEdges } = require("../lib/preprocess");
const { createPrediction } = require("../lib/replicate");

// Vercel's platform request-body cap is 4.5MB total, non-configurable —
// the client compresses photos before upload, this is just a backstop.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
});

// multer is Connect/Express-style middleware; Vercel's plain Node function
// req/res are compatible, they're just not wired to run it automatically.
function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => (result instanceof Error ? reject(result) : resolve(result)));
  });
}

function toDataUri(buffer, mimetype) {
  return `data:${mimetype || "image/png"};base64,${buffer.toString("base64")}`;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    await runMiddleware(
      req,
      res,
      upload.fields([
        { name: "canvasPhoto", maxCount: 1 },
        { name: "styleReference", maxCount: 1 },
      ])
    );

    const canvasPhoto = req.files?.canvasPhoto?.[0];
    if (!canvasPhoto) {
      res.status(400).json({ error: "canvasPhoto is required" });
      return;
    }
    const styleReference = req.files?.styleReference?.[0];

    const {
      prompt = "",
      controlnetScale = 0.75,
      ipAdapterScale = 0.6,
      numOutputs = 4,
    } = req.body;

    const edgeBuffer = await extractEdges(canvasPhoto.buffer);
    const controlImageDataUri = toDataUri(edgeBuffer, "image/png");
    const styleImageDataUri = styleReference
      ? toDataUri(styleReference.buffer, styleReference.mimetype)
      : null;

    // Fire-and-poll, not fire-and-wait: a full generation (30-90s) would
    // blow past a serverless function's execution limit if we awaited it
    // here. The client polls /api/predictions/[id] for the result instead.
    const prediction = await createPrediction({
      controlImageDataUri,
      styleImageDataUri,
      prompt,
      controlnetScale,
      ipAdapterScale,
      numOutputs,
    });

    res.status(201).json({
      id: prediction.id,
      status: prediction.status,
      // Returned immediately so the UI can show what was actually fed to
      // ControlNet without waiting on generation to finish.
      controlImage: controlImageDataUri,
    });
  } catch (err) {
    console.error("[api/generate] failed:", err);
    res.status(502).json({ error: err.message || "Generation failed" });
  }
};
