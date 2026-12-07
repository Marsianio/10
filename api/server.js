import express from 'express';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dbPath = path.join(import.meta.dirname, 'guestbook.db');
const SITE = path.join(import.meta.dirname, '..');
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    author TEXT NOT NULL
               CHECK (length(author) BETWEEN 1 AND 50),
    message TEXT NOT NULL
                CHECK (length(message) BETWEEN 1 AND 300),
    approved INTEGER NOT NULL DEFAULT 0
  )
`);

const app = express();
app.set('trust proxy', 'loopback');
app.use(express.json());
app.use(allowBrowser);

function allowBrowser(req, res, next) {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Key');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!process.env.ADMIN_KEY || req.get('X-Admin-Key') !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Not allowed' });
  }
  next();
}

const listApproved = db.prepare(`
  SELECT id, author, message, created_at
  FROM messages
  WHERE approved = 1
  ORDER BY id DESC
  LIMIT 20
`);

const countApproved = db.prepare(
  'SELECT COUNT(*) AS count FROM messages WHERE approved = 1'
);

const insertMessage = db.prepare(
  'INSERT INTO messages (author, message) VALUES (?, ?)'
);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/messages', (req, res) => {
  res.json(listApproved.all());
});

app.get('/api/messages/count', (req, res) => {
  const row = countApproved.get();
  res.json({ count: row.count });
});

app.post('/api/messages', (req, res) => {
  const author = String(req.body?.author ?? '').trim();
  const message = String(req.body?.message ?? '').trim();

  if (
    author.length < 1 ||
    author.length > 50 ||
    message.length < 3 ||
    message.length > 300
  ) {
    return res.status(400).json({ error: 'Name 1–50, message 3–300 characters.' });
  }

  const result = insertMessage.run(author, message);
  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.get('/api/admin/messages', requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all());
});

app.patch('/api/admin/messages/:id/approve', requireAdmin, (req, res) => {
  db.prepare('UPDATE messages SET approved = 1 WHERE id = ?').run(Number(req.params.id));
  res.sendStatus(204);
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id));
  res.sendStatus(204);
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: `No route ${req.method} ${req.originalUrl}` });
});

app.use(express.static(SITE));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

app.listen(PORT, HOST, (err) => {
  if (err) throw err;
  console.log(`Guestbook on http://${HOST}:${PORT}`);
});
