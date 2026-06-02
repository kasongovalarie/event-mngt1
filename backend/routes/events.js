const router = require('express').Router();
const { pool } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// GET /api/events — all events (public)
router.get('/', async (req, res) => {
  const { category, search } = req.query;
  let query = `
    SELECT e.*, c.name AS category_name, c.color AS category_color,
           u.name AS organizer,
           (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count
    FROM events e
    LEFT JOIN categories c ON e.category_id = c.id
    LEFT JOIN users u ON e.created_by = u.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    params.push(category);
    query += ` AND e.category_id = $${params.length}`;
  }
  if (search) {
    params.push(`%${search}%`);
    query += ` AND (e.title ILIKE $${params.length} OR e.description ILIKE $${params.length})`;
  }

  query += ' ORDER BY e.date ASC';

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('GET EVENTS ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/events/:id — single event (public)
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, c.name AS category_name, c.color AS category_color,
             u.name AS organizer,
             (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Event not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GET EVENT ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/events — create event (admin only)
router.post('/', authenticate, requireAdmin, upload.single('poster'), async (req, res) => {
  console.log('CREATE EVENT - body:', req.body);
  console.log('CREATE EVENT - file:', req.file);

  const { title, description, date, time, location, capacity, category_id } = req.body;

  if (!title || !date) {
    return res.status(400).json({ error: 'Title and date are required' });
  }

  const posterUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const result = await pool.query(`
      INSERT INTO events (title, description, date, time, location, capacity, poster_url, category_id, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [
      title,
      description || null,
      date,
      time || null,
      location || null,
      capacity || 100,
      posterUrl,
      category_id || null,
      req.user.id,
    ]);

    console.log('EVENT CREATED:', result.rows[0].id);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('CREATE EVENT ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/events/:id — update event (admin only)
router.put('/:id', authenticate, requireAdmin, upload.single('poster'), async (req, res) => {
  console.log('UPDATE EVENT - body:', req.body);

  const { title, description, date, time, location, capacity, category_id } = req.body;
  const posterUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

  try {
    const existing = await pool.query('SELECT * FROM events WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Event not found' });

    const event = existing.rows[0];

    const result = await pool.query(`
      UPDATE events SET
        title = $1, description = $2, date = $3, time = $4,
        location = $5, capacity = $6, category_id = $7,
        poster_url = $8
      WHERE id = $9
      RETURNING *
    `, [
      title || event.title,
      description ?? event.description,
      date || event.date,
      time || event.time,
      location || event.location,
      capacity || event.capacity,
      category_id || event.category_id,
      posterUrl !== undefined ? posterUrl : event.poster_url,
      req.params.id,
    ]);

    console.log('EVENT UPDATED:', req.params.id);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('UPDATE EVENT ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/events/:id — delete event (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM events WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Event not found' });
    console.log('EVENT DELETED:', req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (err) {
    console.error('DELETE EVENT ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;