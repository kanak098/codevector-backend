# CodeVector Product Backend

## Why this approach?

- Uses **PostgreSQL** for indexing and tuple comparison.
- Uses **cursor-based pagination** instead of OFFSET/LIMIT.
- Uses a **snapshot timestamp** to ensure users never see duplicates or miss products while data changes.

## Setup

```bash
npm install
cp .env.example .env
# add DATABASE_URL
npm run seed
npm run dev
```

## API

### Get products

```http
GET /products?limit=20&category=Books
```

First response returns:

```json
{
  "snapshot": "2026-06-22T12:00:00Z",
  "nextCursor": {
    "updated_at": "...",
    "id": 123
  }
}
```

Next page:

```http
GET /products?limit=20&category=Books&snapshot=...&cursor_updated_at=...&cursor_id=123
```

Products are ordered by:

```sql
ORDER BY updated_at DESC, id DESC
```

Indexes:

```sql
(category, updated_at DESC, id DESC)
(updated_at DESC, id DESC)
```
