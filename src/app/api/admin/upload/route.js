import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveUpload } from "@/lib/media";

export const runtime = "nodejs";

// POST multipart/form-data with one or more "files". Returns { urls, errors }.
export async function POST(request) {
  if (!(await getSession())) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const form = await request.formData();
  const files = form.getAll("files").filter((f) => typeof f === "object" && f.size > 0);
  if (!files.length) return NextResponse.json({ error: "No files received" }, { status: 400 });

  const urls = [];
  const errors = [];
  for (const file of files) {
    try {
      urls.push(await saveUpload(file));
    } catch (e) {
      errors.push(e.message || `${file.name}: upload failed`);
    }
  }
  return NextResponse.json({ urls, errors });
}
