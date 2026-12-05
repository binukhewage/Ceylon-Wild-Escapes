import "server-only";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";

// Uploaded images live OUTSIDE the app folder so redeploys never delete them.
// On Hostinger set UPLOAD_DIR to an absolute path, e.g. /home/u123456789/cwc-uploads
export function uploadDir() {
  return path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
}

export const MEDIA_PREFIX = "/media/";
const MAX_WIDTH = 2400;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"]);
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function slugify(name) {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image"
  );
}

/** Resizes to max 2400px wide, converts to WebP, saves, returns its public URL. */
export async function saveUpload(file) {
  if (!ALLOWED.has(file.type)) throw new Error(`${file.name}: only JPG, PNG, WebP, AVIF or HEIC images`);
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name}: larger than 25 MB`);

  const sharp = (await import("sharp")).default;
  const input = Buffer.from(await file.arrayBuffer());
  const output = await sharp(input)
    .rotate() // respect camera orientation
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const filename = `${slugify(file.name)}-${crypto.randomBytes(4).toString("hex")}.webp`;
  const dir = path.join(uploadDir(), sub);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), output);
  return `${MEDIA_PREFIX}${sub}/${filename}`;
}

/** Maps a /media/... URL to a file path inside uploadDir, or null if it escapes it. */
export function mediaUrlToPath(url) {
  if (!url?.startsWith(MEDIA_PREFIX)) return null;
  const rel = decodeURIComponent(url.slice(MEDIA_PREFIX.length));
  const base = uploadDir();
  const full = path.resolve(base, rel);
  if (!full.startsWith(base + path.sep)) return null;
  return full;
}

export async function deleteMediaFile(url) {
  const p = mediaUrlToPath(url);
  if (!p) return;
  await fs.unlink(p).catch(() => {});
}

/** Every uploaded image, newest first. */
export async function listMedia() {
  const base = uploadDir();
  const out = [];
  async function walk(dir) {
    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) await walk(full);
      else if (/\.(webp|jpe?g|png|avif)$/i.test(e.name)) {
        const stat = await fs.stat(full);
        out.push({
          url: MEDIA_PREFIX + path.relative(base, full).split(path.sep).join("/"),
          mtime: stat.mtimeMs,
        });
      }
    }
  }
  await walk(base);
  return out.sort((a, b) => b.mtime - a.mtime).map((m) => m.url);
}
