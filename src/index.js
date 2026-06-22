import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_, res) => {
  res.json({
    message: 'CodeVector Products API',
    endpoints: {
      health: '/health',
      products: '/products?limit=20'
    }
  });
});

app.get('/health', (_, res) => res.json({ ok: true }));

app.get('/products', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '20', 10), 100);
    const category = req.query.category || null;
    const snapshot = req.query.snapshot || new Date().toISOString();
    const cursorUpdatedAt = req.query.cursor_updated_at;
    const cursorId = req.query.cursor_id;

    const params = [snapshot];
    let idx = 2;

    let where = 'WHERE updated_at <= $1';

    if (category) {
      where += ` AND category = $${idx}`;
      params.push(category);
      idx++;
    }

    if (cursorUpdatedAt && cursorId) {
      where += ` AND (updated_at, id) < ($${idx}, $${idx+1})`;
      params.push(cursorUpdatedAt, cursorId);
      idx += 2;
    }

    params.push(limit);

    const query = `
      SELECT id, name, category, price, created_at, updated_at
      FROM products
      ${where}
      ORDER BY updated_at DESC, id DESC
      LIMIT $${idx};
    `;

    const { rows } = await pool.query(query, params);

    const last = rows.at(-1);

    res.json({
      snapshot,
      products: rows,
      nextCursor: last ? {
        updated_at: last.updated_at,
        id: last.id
      } : null,
      hasMore: rows.length === limit
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on ${port}`));
