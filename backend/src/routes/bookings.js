const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { pool } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT bk.id, bk.vehicle_id, bk.customer_name, bk.customer_email, bk.customer_phone,
             bk.booking_date, bk.status,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url, v.image_url, v.year, v.color
      FROM bookings bk
      JOIN vehicles v ON bk.vehicle_id = v.id
      ORDER BY bk.booking_date DESC
    `);
    res.json({ data: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings', details: err.message });
  }
});

router.post('/', [
  body('vehicle_id').isString().notEmpty(),
  body('customer_name').isString().notEmpty().trim(),
  body('customer_email').isEmail(),
  body('customer_phone').isString().notEmpty().trim(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { vehicle_id, customer_name, customer_email, customer_phone } = req.body;

    const vehicle = await pool.query('SELECT id FROM vehicles WHERE id = $1', [vehicle_id]);
    if (vehicle.rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const id = uuidv4();
    await pool.query(`
      INSERT INTO bookings (id, vehicle_id, customer_name, customer_email, customer_phone)
      VALUES ($1, $2, $3, $4, $5)
    `, [id, vehicle_id, customer_name, customer_email, customer_phone]);

    const result = await pool.query(`
      SELECT bk.id, bk.vehicle_id, bk.customer_name, bk.customer_email, bk.customer_phone,
             bk.booking_date, bk.status,
             v.brand, v.name, v.price, v.fuel_type, v.thumbnail_url
      FROM bookings bk
      JOIN vehicles v ON bk.vehicle_id = v.id
      WHERE bk.id = $1
    `, [id]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create booking', details: err.message });
  }
});

module.exports = router;
