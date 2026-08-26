const POLL_INTERVAL_MS = 1500;
const MAX_POLL_ATTEMPTS = 90; // ~2.25 min ceiling before giving up

const form = document.getElementById("generate-form");
const generateButton = document.getElementById("generateButton");
const statusEl = document.getElementById("status");
const controlImageSection = document.getElementById("controlImageSection");
const controlImagePreview = document.getElementById("controlImagePreview");
const resultsSection = document.getElementById("resultsSection");
const resultsEl = document.getElementById("results");

function wireFilePreview(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) {
      preview.hidden = true;
      return;
    }
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });
}

wireFilePreview("canvasPhoto", "canvasPreview");
wireFilePreview("styleReference", "stylePreview");

function wireSliderLabel(inputId, labelId) {
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);
  input.addEventListener("input", () => {
    label.textContent = input.value;
  });
}

wireSliderLabel("controlnetScale", "controlnetScaleValue");
wireSliderLabel("ipAdapterScale", "ipAdapterScaleValue");

function setStatus(message, isError = false) {
  statusEl.hidden = !message;
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function renderResults(images) {
  resultsEl.innerHTML = "";
  images.forEach((url, i) => {
    const card = document.createElement("div");
    card.className = "result-card";
    card.innerHTML = `
      <img src="${url}" alt="generated result ${i + 1}" />
      <a href="${url}" download="target-${i + 1}.png" target="_blank" rel="noopener">Save</a>
    `;
    resultsEl.appendChild(card);
  });
  resultsSection.hidden = images.length === 0;
}

// Phone camera photos routinely run 3-8MB; Vercel's request body cap is a
// flat, non-configurable 4.5MB for the whole multipart payload. Downscale
// and re-encode client-side so uploads comfortably clear that ceiling.
async function compressImage(file, maxDimension = 1600, quality = 0.85) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

async function pollPrediction(id) {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const response = await fetch(`/api/predictions/${id}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `Poll failed (${response.status})`);
    }

    if (data.status === "succeeded") return data.images;
    if (data.status === "failed" || data.status === "canceled") {
      throw new Error(data.error || `Generation ${data.status}`);
    }

    setStatus(`Generating… (${data.status})`);
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new Error("Timed out waiting for generation to finish.");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  generateButton.disabled = true;
  setStatus("Uploading…");
  resultsSection.hidden = true;
  controlImageSection.hidden = true;

  try {
    const canvasFile = document.getElementById("canvasPhoto").files[0];
    const styleFile = document.getElementById("styleReference").files[0];
    if (!canvasFile) throw new Error("Please select a canvas photo.");

    const formData = new FormData();
    formData.append("canvasPhoto", await compressImage(canvasFile), "canvas.jpg");
    if (styleFile) {
      formData.append("styleReference", await compressImage(styleFile), "style.jpg");
    }
    formData.append("prompt", document.getElementById("prompt").value);
    formData.append("controlnetScale", document.getElementById("controlnetScale").value);
    formData.append("ipAdapterScale", document.getElementById("ipAdapterScale").value);
    formData.append("numOutputs", document.getElementById("numOutputs").value);

    const startResponse = await fetch("/api/generate", {
      method: "POST",
      body: formData,
    });
    const startData = await startResponse.json();
    if (!startResponse.ok) {
      throw new Error(startData.error || `Request failed (${startResponse.status})`);
    }

    if (startData.controlImage) {
      controlImagePreview.src = startData.controlImage;
      controlImageSection.hidden = false;
    }

    setStatus("Generating… this can take 30-90 seconds.");
    const images = await pollPrediction(startData.id);

    renderResults(images);
    setStatus(`Done — ${images.length} image(s) generated.`);
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Something went wrong.", true);
  } finally {
    generateButton.disabled = false;
  }
});
