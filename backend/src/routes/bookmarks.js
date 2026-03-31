const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { pool } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.id, b.vehicle_id, b.created_at,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url, v.image_url, v.year, v.color
      FROM bookmarks b
      JOIN vehicles v ON b.vehicle_id = v.id
      ORDER BY b.created_at DESC
    `);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookmarks', details: err.message });
  }
});

router.post('/', [
  body('vehicle_id').isString().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { vehicle_id } = req.body;

    const vehicle = await pool.query('SELECT id FROM vehicles WHERE id = $1', [vehicle_id]);
    if (vehicle.rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const existing = await pool.query('SELECT id FROM bookmarks WHERE vehicle_id = $1', [vehicle_id]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Vehicle already bookmarked', bookmark: existing.rows[0] });
    }

    const id = uuidv4();
    await pool.query('INSERT INTO bookmarks (id, vehicle_id) VALUES ($1, $2)', [id, vehicle_id]);

    const result = await pool.query(`
      SELECT b.id, b.vehicle_id, b.created_at,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url
      FROM bookmarks b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.id = $1
    `, [id]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create bookmark', details: err.message });
  }
});

router.delete('/:id', [
  param('id').isString().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const result = await pool.query('DELETE FROM bookmarks WHERE id = $1', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }
    res.json({ message: 'Bookmark removed successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bookmark', details: err.message });
  }
});

module.exports = router;
