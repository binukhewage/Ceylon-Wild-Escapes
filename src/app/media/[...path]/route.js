import fs from "node:fs/promises";
import { mediaUrlToPath } from "@/lib/media";

export const runtime = "nodejs";

const TYPES = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
};

// Serves uploaded images from UPLOAD_DIR. File names are unique, so cache forever.
export async function GET(_req, { params }) {
  const { path: parts } = await params;
  const file = mediaUrlToPath("/media/" + parts.map(encodeURIComponent).join("/"));
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(file);
    const ext = file.split(".").pop().toLowerCase();
    return new Response(data, {
      headers: {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
