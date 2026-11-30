const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'fastxadmin2026'; // เปลี่ยนรหัสนี้
const KEYS_FILE = path.join(__dirname, 'keys.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../web')));

// Load / Save keys
function loadKeys() {
  if (!fs.existsSync(KEYS_FILE)) {
    fs.writeFileSync(KEYS_FILE, JSON.stringify({ keys: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8'));
}

function saveKeys(data) {
  fs.writeFileSync(KEYS_FILE, JSON.stringify(data, null, 2));
}

function generateKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let key = 'FASTX-';
  for (let i = 0; i < 8; i++) key += chars[Math.floor(Math.random() * chars.length)];
  return key;
}

// Middleware: simple admin check
function requireAdmin(req, res, next) {
  const auth = req.headers['x-admin-key'] || req.query.admin;
  if (auth === ADMIN_PASSWORD) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

// Public: validate key (used by Android app)
app.get('/api/validate', (req, res) => {
  const { key } = req.query;
  if (!key) return res.json({ valid: false, message: 'Missing key' });

  const data = loadKeys();
  const found = data.keys.find(k => k.key === key);
  if (!found) return res.json({ valid: false, message: 'Invalid key' });

  const now = Date.now();
  if (found.expire && now > found.expire) {
    return res.json({ valid: false, message: 'Key expired' });
  }

  res.json({
    valid: true,
    message: 'OK',
    expire: found.expire,
    note: found.note || ''
  });
});

// Admin: list all keys
app.get('/api/keys', requireAdmin, (req, res) => {
  res.json(loadKeys());
});

// Admin: create key
app.post('/api/keys', requireAdmin, (req, res) => {
  const { hours, note } = req.body;
  const data = loadKeys();
  const key = generateKey();
  const expire = hours ? Date.now() + hours * 60 * 60 * 1000 : null;

  data.keys.push({
    key,
    created: Date.now(),
    expire,
    note: note || '',
    used: false
  });
  saveKeys(data);
  res.json({ success: true, key, expire });
});

// Admin: delete key
app.delete('/api/keys/:key', requireAdmin, (req, res) => {
  const data = loadKeys();
  data.keys = data.keys.filter(k => k.key !== req.params.key);
  saveKeys(data);
  res.json({ success: true });
});

// Admin: update expire / note
app.patch('/api/keys/:key', requireAdmin, (req, res) => {
  const data = loadKeys();
  const item = data.keys.find(k => k.key === req.params.key);
  if (!item) return res.status(404).json({ error: 'Not found' });

  if (req.body.hours !== undefined) {
    item.expire = Date.now() + req.body.hours * 60 * 60 * 1000;
  }
  if (req.body.note !== undefined) item.note = req.body.note;
  if (req.body.expire !== undefined) item.expire = req.body.expire;

  saveKeys(data);
  res.json({ success: true, item });
});

app.listen(PORT, () => {
  console.log(`FASTX Key Server running on port ${PORT}`);
  console.log(`Admin password: ${ADMIN_PASSWORD}`);
});
