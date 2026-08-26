// Point this at your deployed Render backend once you have one.
const API_BASE = window.API_BASE || "http://localhost:3001";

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

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  generateButton.disabled = true;
  setStatus("Generating… this can take 30-90 seconds.");
  resultsSection.hidden = true;
  controlImageSection.hidden = true;

  try {
    const formData = new FormData(form);
    const response = await fetch(`${API_BASE}/generate`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }

    if (data.controlImage) {
      controlImagePreview.src = data.controlImage;
      controlImageSection.hidden = false;
    }

    renderResults(data.images || []);
    setStatus(`Done — ${data.images?.length || 0} image(s) generated.`);
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Something went wrong.", true);
  } finally {
    generateButton.disabled = false;
  }
});
