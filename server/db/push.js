import { pool } from '../db.js';

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  surface VARCHAR(50) NOT NULL,
  courts INTEGER NOT NULL,
  image VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  court_id INTEGER NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(20) NOT NULL,
  duration DECIMAL(3,1) NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

async function pushSchema() {
  try {
    await pool.query(schema);

    // Seed courts if empty
    const courtsExist = await pool.query('SELECT COUNT(*) FROM courts');
    if (parseInt(courtsExist.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO courts (name, address, surface, courts, image) VALUES
        ('Riverside Tennis Club', '123 Riverside Dr, Springfield', 'Hard', 4, '🏟️'),
        ('Greenwood Courts', '456 Park Ave, Springfield', 'Clay', 3, '🌿'),
        ('City Sports Center', '789 Main St, Springfield', 'Hard', 6, '🏙️'),
        ('Sunset View Tennis', '321 Sunset Blvd, Springfield', 'Grass', 2, '🌅')
      `);
    }

    console.log('Database schema pushed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

pushSchema();