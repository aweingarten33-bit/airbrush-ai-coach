const express = require("express");
const multer = require("multer");
const { extractEdges } = require("../lib/preprocess");
const { generate } = require("../lib/replicate");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function toDataUri(buffer, mimetype) {
  return `data:${mimetype || "image/png"};base64,${buffer.toString("base64")}`;
}

router.post(
  "/generate",
  upload.fields([
    { name: "canvasPhoto", maxCount: 1 },
    { name: "styleReference", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const canvasPhoto = req.files?.canvasPhoto?.[0];
      if (!canvasPhoto) {
        return res.status(400).json({ error: "canvasPhoto is required" });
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

      const images = await generate({
        controlImageDataUri,
        styleImageDataUri,
        prompt,
        controlnetScale,
        ipAdapterScale,
        numOutputs,
      });

      // Return the edge map too — seeing what actually fed the model is
      // most of how you learn to tune the two scale dials.
      res.json({ images, controlImage: controlImageDataUri });
    } catch (err) {
      console.error("[generate] failed:", err);
      res.status(502).json({ error: err.message || "Generation failed" });
    }
  }
);

module.exports = router;
