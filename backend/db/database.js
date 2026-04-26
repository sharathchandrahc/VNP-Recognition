const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        plate_number VARCHAR(20) UNIQUE NOT NULL,
        owner_name VARCHAR(100),
        house_number VARCHAR(50),
        mobile VARCHAR(20),
        vehicle_type VARCHAR(30),
        photo_url TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS scan_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        detected_plate VARCHAR(20),
        matched_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
        status VARCHAR(20) NOT NULL CHECK (status IN ('authorized', 'denied', 'error')),
        snapshot_url TEXT,
        guard_note TEXT,
        scanned_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(plate_number);
      CREATE INDEX IF NOT EXISTS idx_scan_logs_scanned_at ON scan_logs(scanned_at DESC);
    `);
    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
