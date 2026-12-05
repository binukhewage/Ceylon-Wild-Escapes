"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidateTag, revalidatePath } from "next/cache";
import { query } from "@/lib/db";
import { CONTENT_TAG } from "@/lib/content";
import {
  requireAdmin,
  checkCredentials,
  isRateLimited,
  recordFailedLogin,
  clearFailedLogins,
} from "@/lib/auth";
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/session";
import { listMedia, deleteMediaFile, MEDIA_PREFIX } from "@/lib/media";

function refresh() {
  revalidateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

// ---------------- Auth ----------------

export async function login(_prev, formData) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (isRateLimited(ip)) return { error: "Too many attempts. Try again in 15 minutes." };

  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  if (!checkCredentials(email, password)) {
    recordFailedLogin(ip);
    return { error: "Wrong email or password." };
  }
  clearFailedLogins(ip);
  const store = await cookies();
  store.set(SESSION_COOKIE, await createSessionToken(email.trim().toLowerCase()), sessionCookieOptions);
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------------- Media ----------------

export async function getMediaLibrary() {
  await requireAdmin();
  return listMedia();
}

/** Deletes an uploaded file only when nothing in the site uses it any more. */
async function deleteFileIfUnused(url) {
  if (!url?.startsWith(MEDIA_PREFIX)) return;
  const like = `%${url}%`;
  const [g, d, t] = await Promise.all([
    query("SELECT COUNT(*) n FROM gallery_images WHERE src = ?", [url]),
    query("SELECT COUNT(*) n FROM destinations WHERE CAST(data AS CHAR) LIKE ?", [like]),
    query("SELECT COUNT(*) n FROM tours WHERE CAST(data AS CHAR) LIKE ?", [like]),
  ]);
  if (Number(g[0].n) + Number(d[0].n) + Number(t[0].n) === 0) await deleteMediaFile(url);
}

// ---------------- Gallery ----------------

const str = (v, max = 255) => String(v ?? "").trim().slice(0, max);
const imgType = (v) => (v === "bnw" ? "bnw" : "color");

export async function addGalleryImages(urls, { category, type, title }) {
  await requireAdmin();
  const clean = (Array.isArray(urls) ? urls : []).filter(
    (u) => typeof u === "string" && (u.startsWith(MEDIA_PREFIX) || u.startsWith("/images/"))
  );
  if (!clean.length) return;
  // New photos go to the top of the gallery.
  await query("UPDATE gallery_images SET sort_order = sort_order + ?", [clean.length]);
  for (const [i, src] of clean.entries()) {
    await query(
      "INSERT INTO gallery_images (src, title, category, type, sort_order) VALUES (?, ?, ?, ?, ?)",
      [src, str(title), str(category, 64) || "other", imgType(type), i]
    );
  }
  refresh();
}

export async function updateGalleryImage(id, fields) {
  await requireAdmin();
  await query(
    "UPDATE gallery_images SET title = ?, category = ?, type = ?, published = ? WHERE id = ?",
    [str(fields.title), str(fields.category, 64), imgType(fields.type), fields.published ? 1 : 0, Number(id)]
  );
  refresh();
}

export async function deleteGalleryImage(id) {
  await requireAdmin();
  const rows = await query("SELECT src FROM gallery_images WHERE id = ?", [Number(id)]);
  await query("DELETE FROM gallery_images WHERE id = ?", [Number(id)]);
  if (rows[0]) await deleteFileIfUnused(rows[0].src);
  refresh();
}

async function reorder(table, ids) {
  await requireAdmin();
  const allowed = { gallery_images: 1, gallery_categories: 1, destinations: 1, tours: 1 };
  if (!allowed[table]) throw new Error("Bad table");
  for (const [i, id] of ids.entries()) {
    await query(`UPDATE ${table} SET sort_order = ? WHERE id = ?`, [i, Number(id)]);
  }
  refresh();
}

export async function reorderGallery(ids) {
  return reorder("gallery_images", ids);
}

export async function saveCategory({ id, slug, label }) {
  await requireAdmin();
  const cleanLabel = str(label, 120);
  if (!cleanLabel) return { error: "Category name is required" };
  if (id) {
    await query("UPDATE gallery_categories SET label = ? WHERE id = ?", [cleanLabel, Number(id)]);
  } else {
    const newSlug =
      str(slug, 64) ||
      cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    if (!newSlug || ["all", "bnw"].includes(newSlug)) return { error: "Please choose a different name" };
    const exists = await query("SELECT id FROM gallery_categories WHERE slug = ?", [newSlug]);
    if (exists.length) return { error: "A category with that name already exists" };
    const max = await query("SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM gallery_categories");
    await query("INSERT INTO gallery_categories (slug, label, sort_order) VALUES (?, ?, ?)", [
      newSlug,
      cleanLabel,
      max[0].n,
    ]);
  }
  refresh();
}

export async function deleteCategory(id) {
  await requireAdmin();
  const rows = await query("SELECT slug FROM gallery_categories WHERE id = ?", [Number(id)]);
  if (!rows[0]) return;
  const used = await query("SELECT COUNT(*) n FROM gallery_images WHERE category = ?", [rows[0].slug]);
  if (Number(used[0].n) > 0) {
    return { error: `Move or delete the ${used[0].n} photo(s) in this category first` };
  }
  await query("DELETE FROM gallery_categories WHERE id = ?", [Number(id)]);
  refresh();
}

export async function reorderCategories(ids) {
  return reorder("gallery_categories", ids);
}

// ---------------- Destinations & Tours ----------------

function cleanData(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid data");
  const { id, published, ...rest } = data;
  const json = JSON.stringify(rest);
  if (json.length > 500_000) throw new Error("Content is too large");
  return json;
}

async function saveItem(table, nameCol, nameField, id, data) {
  await requireAdmin();
  const json = cleanData(data);
  const name = str(data[nameField]) || "Untitled";
  const published = data.published === false ? 0 : 1;
  let newId = Number(id) || null;
  if (newId) {
    await query(`UPDATE ${table} SET ${nameCol} = ?, data = ?, published = ? WHERE id = ?`, [
      name,
      json,
      published,
      newId,
    ]);
  } else {
    const max = await query(`SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM ${table}`);
    const res = await query(
      `INSERT INTO ${table} (${nameCol}, data, published, sort_order) VALUES (?, ?, ?, ?)`,
      [name, json, published, max[0].n]
    );
    newId = res.insertId;
  }
  refresh();
  return newId;
}

async function deleteItem(table, id) {
  await requireAdmin();
  await query(`DELETE FROM ${table} WHERE id = ?`, [Number(id)]);
  refresh();
}

export async function saveDestination(id, data) {
  return saveItem("destinations", "name", "name", id, data);
}
export async function deleteDestination(id) {
  return deleteItem("destinations", id);
}
export async function reorderDestinations(ids) {
  return reorder("destinations", ids);
}

export async function saveTour(id, data) {
  return saveItem("tours", "title", "title", id, data);
}
export async function deleteTour(id) {
  return deleteItem("tours", id);
}
export async function reorderTours(ids) {
  return reorder("tours", ids);
}
