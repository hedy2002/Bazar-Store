import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import convertHeic from "heic-convert";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { canManageProducts, getRequestUser } from "@/lib/auth";

export const runtime = "nodejs";

const maxImageBytes = 4 * 1024 * 1024 - 64 * 1024;
const maxImagePixels = 40_000_000;
const maxImageDimension = 2400;
const acceptedFormats: Record<string, { extension: string; heic?: boolean; animated?: boolean }> = {
  "image/jpeg": { extension: "jpg" },
  "image/png": { extension: "png" },
  "image/webp": { extension: "webp", animated: true },
  "image/heic": { extension: "heic", heic: true },
  "image/heif": { extension: "heif", heic: true },
  "image/gif": { extension: "gif", animated: true },
  "image/avif": { extension: "avif", animated: true },
  "image/bmp": { extension: "bmp" },
  "image/tiff": { extension: "tiff" },
  "image/svg+xml": { extension: "svg" },
};
const mimeByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  gif: "image/gif",
  avif: "image/avif",
  bmp: "image/bmp",
  tif: "image/tiff",
  tiff: "image/tiff",
  svg: "image/svg+xml",
};

export async function POST(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Sign in as a store owner." }, { status: 401 });
  if (!canManageProducts(user.email)) {
    return NextResponse.json({ error: "Store owner access is required." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxImageBytes + 64 * 1024) {
    return NextResponse.json(
      { error: "The image could not be compressed to a safe upload size. Choose a smaller image." },
      { status: 413 },
    );
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Upload a valid multipart image form." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const format = acceptedFormats[file.type.toLowerCase()] ?? acceptedFormats[mimeByExtension[extension]];
  if (!format) {
    return NextResponse.json(
      { error: "Use JPEG, PNG, WebP, HEIC/HEIF, GIF, AVIF, BMP, TIFF, or SVG images." },
      { status: 400 },
    );
  }
  if (file.size === 0 || file.size > maxImageBytes) {
    return NextResponse.json(
      { error: "The image could not be compressed to a safe upload size. Choose a smaller image." },
      { status: 400 },
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Product image storage is not configured on the server." }, { status: 503 });
  }

  const bucket = process.env.PRODUCT_IMAGES_BUCKET ?? "products";
  const path = `${Date.now()}-${randomUUID()}.webp`;
  const storage = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const original = Buffer.from(await file.arrayBuffer());
  let source = original;
  try {
    if (format.heic) {
      source = Buffer.from(await convertHeic({ buffer: original, format: "JPEG", quality: 0.9 }));
    }

    const pipeline = sharp(source, {
      animated: format.animated,
      limitInputPixels: maxImagePixels,
      failOn: "error",
    });
    const metadata = await pipeline.metadata();
    if (!metadata.width || !metadata.height || metadata.width * metadata.height > maxImagePixels) {
      return NextResponse.json(
        { error: "Images must have dimensions no larger than 40 megapixels." },
        { status: 400 },
      );
    }

    const bytes = await pipeline
      .rotate()
      .resize({
        width: maxImageDimension,
        height: maxImageDimension,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 82,
        effort: 4,
        loop: metadata.loop ?? 0,
        delay: metadata.delay,
      })
      .toBuffer();

    const { error } = await storage.storage
      .from(bucket)
      .upload(path, bytes, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      console.error("Failed to upload a product image.", error);
      return NextResponse.json({ error: "Unable to upload the image." }, { status: 502 });
    }
  } catch (error) {
    console.warn("Rejected an unsupported or invalid product image.", error);
    return NextResponse.json(
      { error: "The selected image could not be decoded. Try a JPEG, PNG, or WebP image." },
      { status: 400 },
    );
  }

  const { data } = storage.storage.from(bucket).getPublicUrl(path);
  return NextResponse.json({ imageUrl: data.publicUrl }, { status: 201 });
}
