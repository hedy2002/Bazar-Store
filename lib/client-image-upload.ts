const maxSourceBytes = 20 * 1024 * 1024;
const maxUploadBytes = 4 * 1024 * 1024 - 64 * 1024;
const maxImagePixels = 40_000_000;

type DecodedImage = ImageBitmap | HTMLImageElement;

function isHeic(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return file.type === "image/heic" || file.type === "image/heif" || extension === "heic" || extension === "heif";
}

function isBmp(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return file.type === "image/bmp" || extension === "bmp";
}

async function decodeBlob(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Fall back to the browser's image element decoder.
    }
  }

  const imageUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = imageUrl;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

async function decodeImage(file: File): Promise<DecodedImage> {
  try {
    return await decodeBlob(file);
  } catch (error) {
    if (!isHeic(file)) throw error;

    const converter = (await import("heic-convert/browser")).default;
    const jpeg = await converter({
      buffer: new Uint8Array(await file.arrayBuffer()),
      format: "JPEG",
      quality: 0.88,
    });
    const jpegBuffer = new ArrayBuffer(jpeg.byteLength);
    new Uint8Array(jpegBuffer).set(jpeg);
    return decodeBlob(new Blob([jpegBuffer], { type: "image/jpeg" }));
  }
}

function encodeCanvas(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("This browser could not prepare the image. Try JPEG or PNG."));
    }, type, quality);
  });
}

export async function prepareImageUpload(file: File): Promise<File> {
  if (!file.size || file.size > maxSourceBytes) {
    throw new Error("Choose a non-empty image no larger than 20 MB.");
  }
  if (file.size <= maxUploadBytes && !isBmp(file)) return file;

  let bitmap: DecodedImage;
  try {
    bitmap = await decodeImage(file);
  } catch {
    throw new Error(`${file.name}: this browser could not compress the image. Choose a smaller file or convert it to JPEG, PNG, or WebP.`);
  }

  try {
    const width = bitmap instanceof HTMLImageElement ? bitmap.naturalWidth : bitmap.width;
    const height = bitmap instanceof HTMLImageElement ? bitmap.naturalHeight : bitmap.height;
    if (width * height > maxImagePixels) {
      throw new Error(`${file.name}: images must be 40 megapixels or smaller.`);
    }

    const canvas = document.createElement("canvas");
    const attempts = [
      { dimension: 2400, quality: 0.82 },
      { dimension: 1800, quality: 0.76 },
      { dimension: 1400, quality: 0.68 },
    ];

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.dimension / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("This browser could not prepare the image.");
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const blob = await encodeCanvas(canvas, "image/webp", attempt.quality);
      if (blob.size <= maxUploadBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "product-image";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    }

    throw new Error(`${file.name}: the compressed image is still too large. Choose a smaller image.`);
  } finally {
    if ("close" in bitmap) bitmap.close();
  }
}
