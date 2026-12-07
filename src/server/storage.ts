import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";

/**
 * Local-disk storage for admin uploads, served via /media/*.
 * For production on serverless hosting, replace with S3 / Cloudinary behind the same API.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MIME_BY_EXT: Record<string, string> = Object.fromEntries(
  Object.entries(ALLOWED_IMAGE_TYPES).map(([mime, ext]) => [ext, mime]),
);

function uploadRoot() {
  return path.resolve(process.cwd(), env.UPLOAD_DIR);
}

/** Check magic bytes so a renamed file cannot masquerade as an image. */
function sniffImage(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "image/png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP")
    return "image/webp";
  if (buf.toString("ascii", 4, 12) === "ftypavif") return "image/avif";
  return null;
}

export type SaveResult = { ok: true; url: string } | { ok: false; error: string };

export async function saveImage(file: File): Promise<SaveResult> {
  if (file.size === 0) return { ok: false, error: "File is empty." };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Image must be 5 MB or smaller." };

  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(buf);
  const ext = mime ? ALLOWED_IMAGE_TYPES[mime] : undefined;
  if (!mime || !ext) return { ok: false, error: "Only JPG, PNG, WebP or AVIF images are allowed." };

  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(uploadRoot(), folder);

  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buf);
  return { ok: true, url: `/media/${folder}/${name}` };
}

export async function readImage(segments: string[]) {
  const root = uploadRoot();
  const target = path.resolve(root, ...segments);
  // Block path traversal outside the upload root
  if (!target.startsWith(root + path.sep)) return null;

  const ext = path.extname(target).slice(1).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) return null;

  try {
    return { body: await readFile(target), mime };
  } catch {
    return null;
  }
}
