import dotenv from 'dotenv';
import { pool } from '../src/db.js';
dotenv.config();

const sql = `
CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

TRUNCATE TABLE products RESTART IDENTITY;

INSERT INTO products (name, category, price, created_at, updated_at)
SELECT
  'Product ' || gs,
  (ARRAY['Electronics','Books','Clothing','Home','Sports','Beauty'])[floor(random()*6)+1],
  round((random()*1000)::numeric, 2),
  NOW() - (random()* interval '365 days'),
  NOW() - (random()* interval '30 days')
FROM generate_series(1, 200000) gs;

CREATE INDEX IF NOT EXISTS idx_products_updated
ON products (updated_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_products_category_updated
ON products (category, updated_at DESC, id DESC);
`;

try {
  await pool.query(sql);
  console.log('Seeded 200,000 products successfully.');
} catch (e) {
  console.error(e);
} finally {
  await pool.end();
}
