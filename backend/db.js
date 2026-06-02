const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const createTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'student' CHECK (role IN ('student', 'admin')),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      color VARCHAR(20) DEFAULT '#4F46E5'
    );

    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      date DATE NOT NULL,
      time VARCHAR(20),
      location VARCHAR(200),
      capacity INT DEFAULT 100,
      poster_url VARCHAR(500),
      category_id INT REFERENCES categories(id) ON DELETE SET NULL,
      created_by INT REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      event_id INT REFERENCES events(id) ON DELETE CASCADE,
      registered_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, event_id)
    );
  `);

  // Seed default categories
  await pool.query(`
    INSERT INTO categories (name, color) VALUES
      ('Academic',    '#4F46E5'),
      ('Sports',      '#059669'),
      ('Cultural',    '#D97706'),
      ('Career',      '#0284C7'),
      ('Social',      '#DB2777')
    ON CONFLICT DO NOTHING;
  `);

  console.log('✅  Tables ready');
};

module.exports = { pool, createTables };
