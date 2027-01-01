// db/index.js
// Opens the SQLite database file and makes sure every table exists.
// Every route does:  const db = require("../db");
const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

// The database is ONE file: server/data/forkcast.db (created on the first start)
const DB_FILE = path.join(__dirname, "..", process.env.DB_FILE || "data/forkcast.db");
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });

const db = new Database(DB_FILE);

// SQLite ignores FOREIGN KEY rules unless you switch them on, for every connection
db.pragma("foreign_keys = ON");

// Create the tables (the file uses IF NOT EXISTS, so this is safe on every start)
db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

// The 9 default categories (same names and ids as src/utils/categories.ts in the app)
const DEFAULT_CATEGORY_NAMES = [
  "Dairy",
  "Vegetables",
  "Fruits",
  "Meat",
  "Fish",
  "Eggs",
  "Rice and Grains",
  "Bakery",
  "Other",
];

const { n } = db.prepare("SELECT COUNT(*) AS n FROM categories WHERE user_id IS NULL").get();
if (n === 0) {
  const insert = db.prepare("INSERT INTO categories (id, name, user_id) VALUES (?, ?, NULL)");
  // A transaction: all 9 rows are saved, or none of them
  const seed = db.transaction(() => {
    DEFAULT_CATEGORY_NAMES.forEach((name, i) => insert.run(i + 1, name));
  });
  seed();
}

module.exports = db;
