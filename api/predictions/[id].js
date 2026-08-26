const { getPrediction, normalizeOutput } = require("../../lib/replicate");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { id } = req.query;
  if (!id) {
    res.status(400).json({ error: "Missing prediction id" });
    return;
  }

  try {
    const prediction = await getPrediction(id);
    res.status(200).json({
      id: prediction.id,
      status: prediction.status,
      images:
        prediction.status === "succeeded"
          ? normalizeOutput(prediction.output)
          : [],
      error: prediction.error || null,
    });
  } catch (err) {
    console.error("[api/predictions/[id]] failed:", err);
    res.status(502).json({ error: err.message || "Failed to fetch prediction" });
  }
};
