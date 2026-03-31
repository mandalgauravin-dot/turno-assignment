const express = require('express');
const { body, param, validationResult } = require('express-validator');
const db = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// GET /api/bookings
router.get('/', (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT bk.id, bk.vehicle_id, bk.customer_name, bk.customer_email, bk.customer_phone,
             bk.booking_date, bk.status,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url, v.image_url, v.year, v.color
      FROM bookings bk
      JOIN vehicles v ON bk.vehicle_id = v.id
      ORDER BY bk.booking_date DESC
    `).all();

    res.json({ data: bookings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings', details: err.message });
  }
});

// POST /api/bookings
router.post('/', [
  body('vehicle_id').isString().notEmpty(),
  body('customer_name').isString().notEmpty().trim(),
  body('customer_email').isEmail(),
  body('customer_phone').isString().notEmpty().trim(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { vehicle_id, customer_name, customer_email, customer_phone } = req.body;

    const vehicle = db.prepare('SELECT id FROM vehicles WHERE id = ?').get(vehicle_id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO bookings (id, vehicle_id, customer_name, customer_email, customer_phone)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, vehicle_id, customer_name, customer_email, customer_phone);

    const booking = db.prepare(`
      SELECT bk.id, bk.vehicle_id, bk.customer_name, bk.customer_email, bk.customer_phone,
             bk.booking_date, bk.status,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url
      FROM bookings bk
      JOIN vehicles v ON bk.vehicle_id = v.id
      WHERE bk.id = ?
    `).get(id);

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create booking', details: err.message });
  }
});

module.exports = router;
