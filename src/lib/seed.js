import "server-only";
import seedDestinations from "../data/destinations.js";
import { tours as seedTours } from "../data/tours.js";
import { seedGalleryItems, seedGalleryCategories } from "../data/gallery.js";

// Only fills a table when it is completely empty, so edits made in the admin
// are never overwritten.
async function isEmpty(pool, table) {
  const [rows] = await pool.query(`SELECT COUNT(*) AS n FROM ${table}`);
  return Number(rows[0].n) === 0;
}

export async function seedIfEmpty(pool) {
  if (await isEmpty(pool, "gallery_categories")) {
    // "all" and "bnw" (Monochrome) are built-in filters, not real categories.
    const real = seedGalleryCategories.filter((c) => !["all", "bnw"].includes(c.id));
    for (const [i, c] of real.entries()) {
      await pool.query(
        "INSERT INTO gallery_categories (slug, label, sort_order) VALUES (?, ?, ?)",
        [c.id, c.label, i]
      );
    }
  }

  if (await isEmpty(pool, "gallery_images")) {
    for (const [i, g] of seedGalleryItems.entries()) {
      await pool.query(
        "INSERT INTO gallery_images (src, title, category, type, sort_order) VALUES (?, ?, ?, ?, ?)",
        [g.src, g.title || "", g.category, g.type || "color", i]
      );
    }
  }

  if (await isEmpty(pool, "destinations")) {
    for (const [i, d] of seedDestinations.entries()) {
      const { id, ...data } = d;
      await pool.query(
        "INSERT INTO destinations (id, name, sort_order, data) VALUES (?, ?, ?, ?)",
        [id, d.name, i, JSON.stringify(data)]
      );
    }
  }

  if (await isEmpty(pool, "tours")) {
    for (const [i, t] of seedTours.entries()) {
      const { id, ...data } = t;
      await pool.query(
        "INSERT INTO tours (id, title, sort_order, data) VALUES (?, ?, ?, ?)",
        [id, t.title, i, JSON.stringify(data)]
      );
    }
  }
}
