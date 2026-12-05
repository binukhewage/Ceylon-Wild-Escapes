import "server-only";
import { unstable_cache } from "next/cache";
import { query, parseJson } from "./db.js";

// Everything the public site reads goes through these cached functions.
// Admin saves call revalidateTag(CONTENT_TAG) so changes show immediately.
export const CONTENT_TAG = "cms-content";

function rowToItem(row) {
  return { ...(parseJson(row.data) || {}), id: row.id };
}

// The public pages expect these fields to exist; fill gaps so a half-finished
// entry from the admin can never crash a page.
const FALLBACK_IMAGE = "/images/cwc.png";
const arr = (v) => (Array.isArray(v) ? v.filter((x) => x !== "" && x != null) : v ? [v] : []);

function normalizeDestination(d) {
  const images = arr(d.images);
  const hero = d.heroimage || images[0] || FALLBACK_IMAGE;
  return {
    ...d,
    heroimage: hero,
    images: images.length ? images : [hero],
    highlights: arr(d.highlights),
    animals: arr(d.animals),
    longDescription: arr(d.longDescription),
    stats: { area: "", established: "", focus: "", ...(d.stats || {}) },
  };
}

function normalizeTour(t) {
  const images = arr(t.images);
  const hero = t.heroImage || images[0] || FALLBACK_IMAGE;
  const gallery = arr(t.galleryImages);
  return {
    ...t,
    heroImage: hero,
    images: images.length ? images : [hero],
    galleryImages: gallery.length ? gallery : undefined,
    overviewImage: t.overviewImage || undefined,
    routeimage: t.routeimage || FALLBACK_IMAGE,
    highlights: arr(t.highlights),
    inclusions: arr(t.inclusions),
    exclusions: arr(t.exclusions).length ? arr(t.exclusions) : undefined,
    destinations: arr(t.destinations).length ? arr(t.destinations) : undefined,
    parts: (t.parts || []).map((p) => ({
      ...p,
      days: (p.days || []).map((day) => ({
        ...day,
        activities: Array.isArray(day.activities) ? day.activities.filter(Boolean) : day.activities || "",
      })),
    })),
  };
}

async function _getDestinations({ includeHidden = false } = {}) {
  const rows = await query(
    `SELECT id, data, published FROM destinations ${includeHidden ? "" : "WHERE published = 1"} ORDER BY sort_order, id`
  );
  return rows.map((r) => ({ ...rowToItem(r), published: !!r.published }));
}

async function _getTours({ includeHidden = false } = {}) {
  const rows = await query(
    `SELECT id, data, published FROM tours ${includeHidden ? "" : "WHERE published = 1"} ORDER BY sort_order, id`
  );
  return rows.map((r) => ({ ...rowToItem(r), published: !!r.published }));
}

async function _getGallery({ includeHidden = false } = {}) {
  const rows = await query(
    `SELECT id, src, title, category, type, published FROM gallery_images ${includeHidden ? "" : "WHERE published = 1"} ORDER BY sort_order, id`
  );
  return rows.map((r) => ({ ...r, published: !!r.published }));
}

async function _getGalleryCategories() {
  return query("SELECT id, slug, label FROM gallery_categories ORDER BY sort_order, id");
}

const opts = { tags: [CONTENT_TAG], revalidate: 3600 };

export const getDestinations = unstable_cache(() => _getDestinations(), ["destinations"], opts);
export const getTours = unstable_cache(() => _getTours(), ["tours"], opts);
export const getGallery = unstable_cache(() => _getGallery(), ["gallery"], opts);
export const getGalleryCategories = unstable_cache(_getGalleryCategories, ["gallery-cats"], opts);

export async function getPublicDestinations() {
  return (await getDestinations()).map(normalizeDestination);
}

export async function getPublicTours() {
  return (await getTours()).map(normalizeTour);
}

export async function getDestination(id) {
  const all = await getPublicDestinations();
  return all.find((d) => String(d.id) === String(id)) || null;
}

export async function getTour(id) {
  const all = await getPublicTours();
  return all.find((t) => String(t.id) === String(id)) || null;
}

// Uncached versions for the admin screens (shows hidden items too).
export const admin = {
  destinations: () => _getDestinations({ includeHidden: true }),
  tours: () => _getTours({ includeHidden: true }),
  gallery: () => _getGallery({ includeHidden: true }),
  categories: _getGalleryCategories,
  /** Most recently edited destinations and tours, newest first. */
  async recent(limit = 5) {
    return query(
      `(SELECT id, name AS title, 'destination' AS kind, updated_at, JSON_UNQUOTE(JSON_EXTRACT(data, '$.heroimage')) AS image FROM destinations)
       UNION ALL
       (SELECT id, title, 'tour' AS kind, updated_at, JSON_UNQUOTE(JSON_EXTRACT(data, '$.heroImage')) AS image FROM tours)
       ORDER BY updated_at DESC LIMIT ?`,
      [limit]
    );
  },
  async destination(id) {
    const rows = await query("SELECT id, data, published FROM destinations WHERE id = ?", [id]);
    return rows[0] ? { ...rowToItem(rows[0]), published: !!rows[0].published } : null;
  },
  async tour(id) {
    const rows = await query("SELECT id, data, published FROM tours WHERE id = ?", [id]);
    return rows[0] ? { ...rowToItem(rows[0]), published: !!rows[0].published } : null;
  },
};
