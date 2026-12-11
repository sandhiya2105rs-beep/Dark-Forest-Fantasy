const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 5000;
const AUTH_SECRET = process.env.AUTH_SECRET || 'cacao-atelier-dev-secret-2026';
const ADMIN_KEY = process.env.ADMIN_KEY || 'cacao-admin-2026';

app.use(cors());
app.use(express.json());

// --- Password & Token Helpers (Node built-in crypto, zero extra dependencies) ---
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = String(stored || '').split(':');
  if (!salt || !originalHash) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const origBuffer = Buffer.from(originalHash, 'hex');
  if (hashBuffer.length !== origBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, origBuffer);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 7 * 86400000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  const [data, sig] = String(token || '').split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function requireCustomer(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = verifyToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.auth = payload;
  next();
}

function requireAdmin(req, res, next) {
  const adminHeader = req.headers['x-admin-key'];
  if (adminHeader === ADMIN_KEY) return next();
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = verifyToken(token);
  if (payload && payload.role === 'admin') return next();
  return res.status(403).json({ error: 'Admin authorization required.' });
}

// --- Health ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// --- Product Management (/api/items) ---
app.get('/api/items', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM items ORDER BY id DESC').all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/items', requireAdmin, (req, res) => {
  const {
    title,
    category = 'Truffles',
    cocoa_percent = 70,
    price = 165,
    stock = 25,
    image_url = '/images/dark-truffle.jpg',
  } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'A non-empty "title" string is required.' });
  }

  try {
    const result = db
      .prepare(
        'INSERT INTO items (title, category, cocoa_percent, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .run(
        title.trim(),
        String(category),
        Number(cocoa_percent) || 70,
        Number(price) || 165,
        Math.max(0, Number(stock) ?? 25),
        String(image_url || '/images/dark-truffle.jpg')
      );
    const created = db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.put('/api/items/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID.' });
  }
  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Item not found.' });
  }

  const {
    title = existing.title,
    category = existing.category,
    cocoa_percent = existing.cocoa_percent,
    price = existing.price,
    stock = existing.stock,
    image_url = existing.image_url,
  } = req.body || {};

  try {
    db.prepare(
      'UPDATE items SET title = ?, category = ?, cocoa_percent = ?, price = ?, stock = ?, image_url = ? WHERE id = ?'
    ).run(
      String(title).trim() || existing.title,
      String(category),
      Number(cocoa_percent) || existing.cocoa_percent,
      Number(price) || existing.price,
      Math.max(0, Number(stock)),
      String(image_url || existing.image_url),
      id
    );
    const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/items/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID.' });
  }
  try {
    const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Item not found.' });
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- Customer Registration & Login ---
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone = '', password } = req.body || {};
  if (!name || !email || !password || String(password).length < 4) {
    return res.status(400).json({ error: 'Name, email, and password (min 4 chars) are required.' });
  }
  const normEmail = String(email).trim().toLowerCase();
  try {
    const exists = db.prepare('SELECT id FROM customers WHERE email = ?').get(normEmail);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = hashPassword(String(password));
    const result = db
      .prepare('INSERT INTO customers (name, email, phone, password_hash) VALUES (?, ?, ?, ?)')
      .run(String(name).trim(), normEmail, String(phone).trim(), passwordHash);

    const customer = db
      .prepare('SELECT id, name, email, phone, dietary_json, taste_json, created_at FROM customers WHERE id = ?')
      .get(result.lastInsertRowid);
    const token = signToken({ sub: customer.id, email: customer.email, role: 'customer' });
    return res.status(201).json({ token, customer, addresses: [] });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normEmail = String(email).trim().toLowerCase();
  try {
    const row = db.prepare('SELECT * FROM customers WHERE email = ?').get(normEmail);
    if (!row || !verifyPassword(String(password), row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const addresses = db.prepare('SELECT * FROM addresses WHERE customer_id = ?').all(row.id);
    const token = signToken({ sub: row.id, email: row.email, role: 'customer' });
    return res.json({
      token,
      customer: {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        dietary_json: row.dietary_json,
        taste_json: row.taste_json,
      },
      addresses,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/customers/me', requireCustomer, (req, res) => {
  const row = db
    .prepare('SELECT id, name, email, phone, dietary_json, taste_json FROM customers WHERE id = ?')
    .get(req.auth.sub);
  if (!row) return res.status(404).json({ error: 'Customer not found.' });
  const addresses = db.prepare('SELECT * FROM addresses WHERE customer_id = ?').all(row.id);
  return res.json({ customer: row, addresses });
});

app.post('/api/customers/me/addresses', requireCustomer, (req, res) => {
  const { label, recipient_name, phone = '', line1, city, pincode, occasion = 'Self-Care', is_default = 0 } = req.body || {};
  if (!label || !recipient_name || !line1 || !city || !pincode) {
    return res.status(400).json({ error: 'Missing required address fields.' });
  }
  try {
    if (is_default) {
      db.prepare('UPDATE addresses SET is_default = 0 WHERE customer_id = ?').run(req.auth.sub);
    }
    const result = db
      .prepare(
        'INSERT INTO addresses (customer_id, label, recipient_name, phone, line1, city, pincode, occasion, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(req.auth.sub, label, recipient_name, phone, line1, city, pincode, occasion, is_default ? 1 : 0);
    const created = db.prepare('SELECT * FROM addresses WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.delete('/api/customers/me/addresses/:id', requireCustomer, (req, res) => {
  const id = Number(req.params.id);
  const result = db
    .prepare('DELETE FROM addresses WHERE id = ? AND customer_id = ?')
    .run(id, req.auth.sub);
  if (result.changes === 0) return res.status(404).json({ error: 'Address not found.' });
  return res.json({ deleted: true, id });
});

// --- Persistent Cart (/api/cart/:sessionKey) ---
app.get('/api/cart/:sessionKey', (req, res) => {
  const row = db.prepare('SELECT items_json FROM carts WHERE session_key = ?').get(req.params.sessionKey);
  if (!row) return res.json({ items: [] });
  try {
    return res.json({ items: JSON.parse(row.items_json) });
  } catch {
    return res.json({ items: [] });
  }
});

app.put('/api/cart/:sessionKey', (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  db.prepare(
    'INSERT INTO carts (session_key, items_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(session_key) DO UPDATE SET items_json = excluded.items_json, updated_at = CURRENT_TIMESTAMP'
  ).run(req.params.sessionKey, JSON.stringify(items));
  res.json({ saved: true, count: items.length });
});

// --- Orders (/api/orders) ---
app.get('/api/orders', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    const formatted = rows.map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      customerName: r.customer_name,
      isGuest: Boolean(r.is_guest),
      recipientName: r.recipient_name,
      deliveryAddress: r.delivery_address,
      city: r.city,
      cityTempC: r.city_temp_c,
      coldChainIncluded: Boolean(r.cold_chain_included),
      paymentMethod: r.payment_method,
      status: r.status,
      stageTimestamps: JSON.parse(r.stage_timestamps_json || '{}'),
      subtotal: r.subtotal,
      discount: r.discount,
      coldPackFee: r.cold_pack_fee,
      shippingFee: r.shipping_fee,
      total: r.total,
      items: JSON.parse(r.items_json || '[]'),
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', (req, res) => {
  const o = req.body || {};
  if (!o.id || !o.recipientName || !o.deliveryAddress || !Array.isArray(o.items)) {
    return res.status(400).json({ error: 'Invalid order payload.' });
  }

  try {
    db.prepare(
      `INSERT INTO orders (
        id, customer_id, customer_name, is_guest, recipient_name, delivery_address,
        city, city_temp_c, cold_chain_included, payment_method, status, stage_timestamps_json,
        subtotal, discount, cold_pack_fee, shipping_fee, total, items_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      o.id,
      o.customerId || null,
      o.customerName || o.recipientName,
      o.isGuest ? 1 : 0,
      o.recipientName,
      o.deliveryAddress,
      o.city || 'Bengaluru',
      Number(o.cityTempC) || 25,
      o.coldChainIncluded ? 1 : 0,
      o.paymentMethod || 'UPI',
      o.status || 'Order Confirmed',
      JSON.stringify(o.stageTimestamps || {}),
      Number(o.subtotal) || 0,
      Number(o.discount) || 0,
      Number(o.coldPackFee) || 0,
      Number(o.shippingFee) || 0,
      Number(o.total) || 0,
      JSON.stringify(o.items)
    );
    return res.status(201).json(o);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { status, stageTimestamps } = req.body || {};
  if (!status) return res.status(400).json({ error: 'Status is required.' });
  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  db.prepare('UPDATE orders SET status = ?, stage_timestamps_json = ? WHERE id = ?').run(
    status,
    JSON.stringify(stageTimestamps || {}),
    req.params.id
  );
  return res.json({ id: req.params.id, status, stageTimestamps });
});

app.listen(PORT, () => {
  console.log(`Cacao Atelier backend running on http://localhost:${PORT}`);
});
