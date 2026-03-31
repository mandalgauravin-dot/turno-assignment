const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'store.db');

const fs = require('fs');
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    fuel_type TEXT NOT NULL CHECK(fuel_type IN ('Petrol', 'Diesel', 'Electric', 'Hybrid')),
    image_url TEXT NOT NULL DEFAULT '',
    thumbnail_url TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    horsepower INTEGER DEFAULT 0,
    mileage TEXT DEFAULT '',
    transmission TEXT DEFAULT 'Manual',
    seating_capacity INTEGER DEFAULT 5,
    year INTEGER DEFAULT 2024,
    color TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    booking_date TEXT DEFAULT (datetime('now')),
    status TEXT DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'cancelled', 'completed')),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON vehicles(brand);
  CREATE INDEX IF NOT EXISTS idx_vehicles_fuel ON vehicles(fuel_type);
  CREATE INDEX IF NOT EXISTS idx_vehicles_price ON vehicles(price);
  CREATE INDEX IF NOT EXISTS idx_bookmarks_vehicle ON bookmarks(vehicle_id);
  CREATE INDEX IF NOT EXISTS idx_bookings_vehicle ON bookings(vehicle_id);
`);

module.exports = db;
