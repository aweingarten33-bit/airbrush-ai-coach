const Replicate = require("replicate");

// Without style words the base model drifts toward photorealism.
const STYLE_VOCAB =
  "abstract, graffiti style, high contrast, spray paint texture, emerging figure";

const MODEL =
  process.env.REPLICATE_MODEL ||
  "usamaehsan/controlnet-x-ip-adapter-realistic-vision-v5";

// Escape hatch: force specific input field names if auto-detection below
// picks the wrong ones for whatever model REPLICATE_MODEL points at, e.g.
// REPLICATE_FIELD_OVERRIDES={"controlImage":"scribble_image"}
const FIELD_OVERRIDES = process.env.REPLICATE_FIELD_OVERRIDES
  ? JSON.parse(process.env.REPLICATE_FIELD_OVERRIDES)
  : {};

// Replicate model slugs and their input schemas change over time (see
// build brief section 4), so we don't hardcode field names. Instead we
// pull the model's own OpenAPI schema and match our logical params against
// the field names it actually exposes, in priority order.
const FIELD_CANDIDATES = {
  controlImage: [
    "scribble_image",
    "canny_image",
    "control_image",
    "image",
    "input_image",
  ],
  styleImage: ["ip_adapter_image", "style_image", "reference_image", "ip_image"],
  prompt: ["prompt"],
  controlnetScale: [
    "scribble_conditioning_scale",
    "canny_conditioning_scale",
    "controlnet_conditioning_scale",
    "control_scale",
    "conditioning_scale",
    "scale",
  ],
  ipAdapterScale: [
    "ip_adapter_scale",
    "ip_adapter_weight",
    "ip_adapter_ckpt_weight",
  ],
  numOutputs: ["num_outputs", "num_images", "n_outputs", "num_samples"],
};

let replicate;
function client() {
  if (!replicate) {
    if (!process.env.REPLICATE_API_TOKEN) {
      throw new Error("REPLICATE_API_TOKEN is not set");
    }
    replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
  }
  return replicate;
}

// Vercel serverless functions time out well before a 30-90s generation
// finishes, so unlike a long-running server we can't block on the result.
// We resolve the model's current version once here (so REPLICATE_MODEL can
// stay a plain "owner/name" instead of a version hash that goes stale) and
// create the prediction without waiting — the client polls getPrediction().
let modelInfoCache = null;
async function getModelInfo() {
  if (modelInfoCache) return modelInfoCache;
  const [owner, name] = MODEL.split("/");
  const model = await client().models.get(owner, name);
  modelInfoCache = {
    versionId: model?.latest_version?.id,
    properties:
      model?.latest_version?.openapi_schema?.components?.schemas?.Input
        ?.properties || {},
  };
  return modelInfoCache;
}

function resolveField(logicalName, properties) {
  if (FIELD_OVERRIDES[logicalName]) return FIELD_OVERRIDES[logicalName];
  const candidates = FIELD_CANDIDATES[logicalName] || [];
  return candidates.find((name) => name in properties) || null;
}

function buildInput(
  { controlImageDataUri, styleImageDataUri, prompt, controlnetScale, ipAdapterScale, numOutputs },
  properties
) {
  const input = {};
  const set = (logicalName, value) => {
    if (value === undefined || value === null || value === "") return;
    const field = resolveField(logicalName, properties);
    if (!field) {
      console.warn(
        `[replicate] no input field found for "${logicalName}" on model ${MODEL}; skipping it. ` +
          `Set REPLICATE_FIELD_OVERRIDES to force one once you check the model's API tab on Replicate.`
      );
      return;
    }
    input[field] = value;
  };

  const fullPrompt = [STYLE_VOCAB, prompt].filter(Boolean).join(", ");

  set("controlImage", controlImageDataUri);
  set("prompt", fullPrompt);
  if (styleImageDataUri) {
    set("styleImage", styleImageDataUri);
    set("ipAdapterScale", Number(ipAdapterScale));
  }
  set("controlnetScale", Number(controlnetScale));
  set("numOutputs", Number(numOutputs) || 4);

  return input;
}

async function createPrediction(params) {
  const { versionId, properties } = await getModelInfo();
  if (!versionId) {
    throw new Error(`Could not resolve a version for model ${MODEL}`);
  }

  const input = buildInput(params, properties);
  if (!Object.keys(input).length) {
    throw new Error(
      `Could not map any inputs for model ${MODEL} — check REPLICATE_MODEL and REPLICATE_FIELD_OVERRIDES.`
    );
  }

  console.log(
    `[replicate] creating prediction on ${MODEL} (${versionId}) with input keys:`,
    Object.keys(input)
  );

  return client().predictions.create({ version: versionId, input });
}

async function getPrediction(id) {
  return client().predictions.get(id);
}

function normalizeOutput(output) {
  if (!output) return [];
  const items = Array.isArray(output) ? output : [output];
  return items
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item.url === "function") return String(item.url());
      if (item && item.url) return String(item.url);
      return null;
    })
    .filter(Boolean);
}

module.exports = {
  createPrediction,
  getPrediction,
  normalizeOutput,
  STYLE_VOCAB,
  MODEL,
};
