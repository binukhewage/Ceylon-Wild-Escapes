import "server-only";
import mysql from "mysql2/promise";

// One pool per server process (survives hot reloads in dev).
const globalForDb = globalThis;

function createPool() {
  if (!process.env.DB_NAME || !process.env.DB_USER) {
    throw new Error(
      "Database is not configured. Set DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD."
    );
  }
  return mysql.createPool({
    // On Hostinger the app must use 127.0.0.1, not the srvXXXX.hstgr.io host.
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    waitForConnections: true,
    connectionLimit: 5,
    charset: "utf8mb4",
  });
}

export function getPool() {
  if (!globalForDb.__cwcPool) globalForDb.__cwcPool = createPool();
  return globalForDb.__cwcPool;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS gallery_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(64) NOT NULL UNIQUE,
    label VARCHAR(120) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    src VARCHAR(500) NOT NULL,
    title VARCHAR(255) NOT NULL DEFAULT '',
    category VARCHAR(64) NOT NULL DEFAULT 'other',
    type VARCHAR(16) NOT NULL DEFAULT 'color',
    sort_order INT NOT NULL DEFAULT 0,
    published TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    published TINYINT(1) NOT NULL DEFAULT 1,
    data JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS tours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    published TINYINT(1) NOT NULL DEFAULT 1,
    data JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
];

/**
 * Creates the tables if they are missing and, the first time only, copies the
 * content that used to live in src/data/*.js into them. Safe to call often.
 */
export async function ensureDb() {
  if (globalForDb.__cwcDbReady) return globalForDb.__cwcDbReady;
  globalForDb.__cwcDbReady = (async () => {
    const pool = getPool();
    for (const sql of SCHEMA) await pool.query(sql);
    const { seedIfEmpty } = await import("./seed.js");
    await seedIfEmpty(pool);
  })().catch((err) => {
    globalForDb.__cwcDbReady = null; // retry on next request
    throw err;
  });
  return globalForDb.__cwcDbReady;
}

export async function query(sql, params = []) {
  await ensureDb();
  const [rows] = await getPool().query(sql, params);
  return rows;
}

export function parseJson(value) {
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value; // mysql2 already parses JSON columns
}
