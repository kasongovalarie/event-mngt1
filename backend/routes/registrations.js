const router = require('express').Router();
const { pool } = require('../db');
const { authenticate } = require('../middleware/auth');

// POST /api/registrations/:eventId — register for event
router.post('/:eventId', authenticate, async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;

  try {
    // Check event exists and has capacity
    const eventResult = await pool.query(`
      SELECT e.capacity,
             (SELECT COUNT(*) FROM registrations WHERE event_id = e.id) AS registered_count
      FROM events e WHERE e.id = $1
    `, [eventId]);

    if (eventResult.rows.length === 0) return res.status(404).json({ error: 'Event not found' });

    const { capacity, registered_count } = eventResult.rows[0];
    if (parseInt(registered_count) >= parseInt(capacity)) {
      return res.status(400).json({ error: 'Event is fully booked' });
    }

    const result = await pool.query(
      'INSERT INTO registrations (user_id, event_id) VALUES ($1, $2) RETURNING *',
      [userId, eventId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Already registered for this event' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/registrations/:eventId — cancel registration
router.delete('/:eventId', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM registrations WHERE user_id = $1 AND event_id = $2 RETURNING id',
      [req.user.id, req.params.eventId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Registration not found' });
    res.json({ message: 'Registration cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/registrations/my — get current user's registered events
router.get('/my/events', authenticate, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, c.name AS category_name, c.color AS category_color,
             r.registered_at
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE r.user_id = $1
      ORDER BY e.date ASC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/registrations/event/:eventId — get all registrations for an event (admin only)
router.get('/event/:eventId', authenticate, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });

  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, r.registered_at
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = $1
      ORDER BY r.registered_at ASC
    `, [req.params.eventId]);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
