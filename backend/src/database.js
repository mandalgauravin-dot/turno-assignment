const { Pool } = require('pg');

const isProduction = process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/turno_vehicles',
  ssl: isProduction ? { rejectUnauthorized: false } : false,
});

async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        brand VARCHAR(100) NOT NULL,
        name VARCHAR(200) NOT NULL,
        price NUMERIC(12,2) NOT NULL,
        fuel_type VARCHAR(20) NOT NULL CHECK(fuel_type IN ('Petrol', 'Diesel', 'Electric', 'Hybrid')),
        image_url TEXT NOT NULL DEFAULT '',
        thumbnail_url TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        horsepower INTEGER DEFAULT 0,
        mileage VARCHAR(50) DEFAULT '',
        transmission VARCHAR(20) DEFAULT 'Manual',
        seating_capacity INTEGER DEFAULT 5,
        year INTEGER DEFAULT 2024,
        color VARCHAR(100) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS bookmarks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(vehicle_id)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
        customer_name VARCHAR(200) NOT NULL,
        customer_email VARCHAR(200) NOT NULL,
        customer_phone VARCHAR(20) NOT NULL,
        booking_date TIMESTAMPTZ DEFAULT NOW(),
        status VARCHAR(20) DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'cancelled', 'completed'))
      )
    `);

    await client.query('CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON vehicles(brand)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_vehicles_fuel ON vehicles(fuel_type)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_vehicles_price ON vehicles(price)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_bookmarks_vehicle ON bookmarks(vehicle_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_bookings_vehicle ON bookings(vehicle_id)');

    console.log('Database tables initialized');
  } finally {
    client.release();
  }
}

module.exports = { pool, initDatabase };
