const express = require('express');
const { body, param, validationResult } = require('express-validator');
const db = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// GET /api/bookmarks
router.get('/', (req, res) => {
  try {
    const bookmarks = db.prepare(`
      SELECT b.id, b.vehicle_id, b.created_at,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url, v.image_url, v.year, v.color
      FROM bookmarks b
      JOIN vehicles v ON b.vehicle_id = v.id
      ORDER BY b.created_at DESC
    `).all();

    res.json({ data: bookmarks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookmarks', details: err.message });
  }
});

// POST /api/bookmarks
router.post('/', [
  body('vehicle_id').isString().notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { vehicle_id } = req.body;

    const vehicle = db.prepare('SELECT id FROM vehicles WHERE id = ?').get(vehicle_id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const existing = db.prepare('SELECT id FROM bookmarks WHERE vehicle_id = ?').get(vehicle_id);
    if (existing) {
      return res.status(409).json({ error: 'Vehicle already bookmarked', bookmark: existing });
    }

    const id = uuidv4();
    db.prepare('INSERT INTO bookmarks (id, vehicle_id) VALUES (?, ?)').run(id, vehicle_id);

    const bookmark = db.prepare(`
      SELECT b.id, b.vehicle_id, b.created_at,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url
      FROM bookmarks b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.id = ?
    `).get(id);

    res.status(201).json(bookmark);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create bookmark', details: err.message });
  }
});

// DELETE /api/bookmarks/:id
router.delete('/:id', [
  param('id').isString().notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const result = db.prepare('DELETE FROM bookmarks WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json({ message: 'Bookmark removed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bookmark', details: err.message });
  }
});

module.exports = router;
