# Reviews feature - Backend and DB changes

This app now expects these API endpoints:
- GET /api/reviews → returns [{ id, name, rating, message, createdAt }]
- POST /api/reviews → body { name?, rating(1-5), message }
- DELETE /admin/reviews/:id → admin-only

Below are DB schemas and minimal SQL for common databases.

---
## PostgreSQL
```sql
-- Table
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  name TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful index
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews (created_at DESC);

-- Queries your routes will likely use
-- GET /api/reviews
--  SELECT id, name, rating, message, created_at AS "createdAt"
--  FROM reviews
--  ORDER BY created_at DESC;

-- POST /api/reviews
--  INSERT INTO reviews (name, rating, message)
--  VALUES ($1, $2, $3)
--  RETURNING id, name, rating, message, created_at AS "createdAt";

-- DELETE /admin/reviews/:id
--  DELETE FROM reviews WHERE id = $1;
```

## MySQL / MariaDB
```sql
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name TEXT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX idx_reviews_created_at ON reviews (created_at);
```

## SQLite
```sql
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews (created_at DESC);
```

---
## MongoDB (Mongoose example)
```js
const ReviewSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  message: { type: String, required: true, trim: true }
}, { timestamps: { createdAt: 'createdAt', updatedAt: false } });

// GET: Review.find({}, null, { sort: { createdAt: -1 } }).lean();
// POST: new Review({ name, rating, message }).save();
// DELETE: Review.findByIdAndDelete(id);
```

---
## Notes
- Ensure your auth middleware protects DELETE /admin/reviews/:id.
- The frontend expects the property names exactly as: id, name, rating, message, createdAt.
- Consider basic validation (message length, rating range) and spam protection (rate limiting / captcha) on POST /api/reviews.
