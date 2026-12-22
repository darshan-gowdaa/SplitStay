const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_RAW_BYTES = 10 * 1024 * 1024;
const MAX_OUT_BYTES = 500_000;
const MAX_WIDTH = 1200;

function formatKb(bytes) {
  return bytes < 1024 ? bytes + " B" : Math.round(bytes / 1024) + " KB";
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Invalid or corrupted image"));
    img.src = src;
  });
}

/**
 * Compress a paid UPI screenshot client-side into WebP/JPEG <= 500 KB so
 * mobile screenshots upload fast and stay lean in MongoDB.
 */
export async function compressScreenshot(file) {
  if (!file) throw new Error("Choose an image file");
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Use a PNG, JPEG, or WebP screenshot");
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error("Image must be under 10 MB");
  }
  const srcUrl = await readAsDataUrl(file);
  const img = await loadImage(srcUrl);
  const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable for image compression");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  for (const [mime, qualities] of [
    ["image/webp", [0.8, 0.65, 0.5]],
    ["image/jpeg", [0.8, 0.65, 0.5]],
  ]) {
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL(mime, q);
      if (!dataUrl.startsWith("data:" + mime + ";base64,")) continue;
      const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
      const bytes = Math.floor((base64.length * 3) / 4);
      if (bytes <= MAX_OUT_BYTES) {
        return {
          mimeType: mime,
          base64,
          dataUrl,
          sizeBytes: bytes,
          sizeLabel: formatKb(bytes),
        };
      }
    }
  }
  throw new Error("Screenshot is still too large after compression. Crop it and try again.");
}
