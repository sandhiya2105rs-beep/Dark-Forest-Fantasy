const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// 1. Items / Products table
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT DEFAULT 'Truffles',
    cocoa_percent INTEGER DEFAULT 70,
    price INTEGER DEFAULT 165,
    stock INTEGER DEFAULT 25,
    image_url TEXT DEFAULT '/images/dark-truffle.jpg',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Safely add stock & image_url if migrating from older schema
try {
  db.exec(`ALTER TABLE items ADD COLUMN stock INTEGER DEFAULT 25`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE items ADD COLUMN image_url TEXT DEFAULT '/images/dark-truffle.jpg'`);
} catch {
  // Column already exists
}

// 2. Customers & Saved Addresses
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    dietary_json TEXT DEFAULT '{}',
    taste_json TEXT DEFAULT '[]',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    label TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    line1 TEXT NOT NULL,
    city TEXT NOT NULL,
    pincode TEXT NOT NULL,
    occasion TEXT DEFAULT 'Self-Care',
    is_default INTEGER DEFAULT 0,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    customer_id INTEGER,
    customer_name TEXT NOT NULL,
    is_guest INTEGER DEFAULT 0,
    recipient_name TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    city TEXT NOT NULL,
    city_temp_c INTEGER DEFAULT 28,
    cold_chain_included INTEGER DEFAULT 0,
    payment_method TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Order Confirmed',
    stage_timestamps_json TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    discount INTEGER DEFAULT 0,
    cold_pack_fee INTEGER DEFAULT 0,
    shipping_fee INTEGER DEFAULT 0,
    total INTEGER NOT NULL,
    items_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS carts (
    session_key TEXT PRIMARY KEY,
    items_json TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed 2 sample product rows if items table is empty
const countRow = db.prepare('SELECT COUNT(*) AS count FROM items').get();
if (countRow.count === 0) {
  const insert = db.prepare(
    'INSERT INTO items (title, category, cocoa_percent, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insert.run('Idukki 72% Sea Salt Truffle', 'Truffles', 72, 165, 42, '/images/dark-truffle.jpg');
  insert.run('Coorg Cardamom Velvet Truffle', 'Truffles', 58, 155, 7, '/images/hazelnut-bonbon.jpg');
}

module.exports = db;
