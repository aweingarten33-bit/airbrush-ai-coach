const sharp = require("sharp");

// Structure-preservation input for ControlNet: a black-lines-on-white edge
// map extracted from the canvas photo via a Sobel pass. Swappable via env
// vars while tuning — scribble vs. canny responsiveness varies by model.
const MAX_DIMENSION = Number(process.env.PREPROCESS_MAX_DIMENSION) || 768;
const EDGE_THRESHOLD = Number(process.env.PREPROCESS_EDGE_THRESHOLD) || 60;

const SOBEL_X = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
const SOBEL_Y = [-1, -2, -1, 0, 0, 0, 1, 2, 1];

function sobelEdges(gray, width, height, threshold) {
  const out = Buffer.alloc(width * height, 255); // white background

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let sumX = 0;
      let sumY = 0;
      let k = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const px = gray[(y + dy) * width + (x + dx)];
          sumX += px * SOBEL_X[k];
          sumY += px * SOBEL_Y[k];
          k++;
        }
      }
      const magnitude = Math.sqrt(sumX * sumX + sumY * sumY);
      if (magnitude > threshold) {
        out[y * width + x] = 0; // edge line
      }
    }
  }

  return out;
}

async function extractEdges(inputBuffer) {
  const { data, info } = await sharp(inputBuffer)
    .rotate() // respect EXIF orientation from phone cameras
    .resize({
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .greyscale()
    .blur(1)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const edges = sobelEdges(data, info.width, info.height, EDGE_THRESHOLD);

  return sharp(edges, {
    raw: { width: info.width, height: info.height, channels: 1 },
  })
    .png()
    .toBuffer();
}

module.exports = { extractEdges };
