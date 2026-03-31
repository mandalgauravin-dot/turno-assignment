const express = require('express');
const { query, param, body, validationResult } = require('express-validator');
const { pool } = require('../database');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

const ADMIN_TOKEN = 'turno-admin-secret-2024';

function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'] || req.headers.authorization?.replace('Bearer ', '');
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized. Valid admin token required.' });
  }
  next();
}

router.get('/summary', async (req, res) => {
  try {
    const brandSummary = await pool.query(`
      SELECT brand, fuel_type, COUNT(*)::int as count
      FROM vehicles
      GROUP BY brand, fuel_type
      ORDER BY brand, fuel_type
    `);

    const totalCount = await pool.query('SELECT COUNT(*)::int as count FROM vehicles');

    const brandTotals = await pool.query(`
      SELECT brand, COUNT(*)::int as count,
             ROUND(AVG(price))::numeric as avg_price,
             MIN(price)::numeric as min_price,
             MAX(price)::numeric as max_price
      FROM vehicles
      GROUP BY brand
      ORDER BY brand
    `);

    const fuelTotals = await pool.query(`
      SELECT fuel_type, COUNT(*)::int as count
      FROM vehicles
      GROUP BY fuel_type
      ORDER BY fuel_type
    `);

    const grouped = {};
    for (const row of brandSummary.rows) {
      if (!grouped[row.brand]) grouped[row.brand] = {};
      grouped[row.brand][row.fuel_type] = row.count;
    }

    res.json({
      total_vehicles: totalCount.rows[0].count,
      by_brand: brandTotals.rows,
      by_fuel_type: fuelTotals.rows,
      brand_fuel_matrix: grouped,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch summary', details: err.message });
  }
});

router.get('/', [
  query('brand').optional().isString(),
  query('fuel_type').optional().isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid']),
  query('min_price').optional().isNumeric(),
  query('max_price').optional().isNumeric(),
  query('search').optional().isString(),
  query('sort_by').optional().isIn(['price', 'name', 'brand', 'year']),
  query('sort_order').optional().isIn(['asc', 'desc']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    let where = 'WHERE 1=1';
    const params = [];
    let idx = 1;

    if (req.query.brand) {
      where += ` AND brand = $${idx++}`;
      params.push(req.query.brand);
    }
    if (req.query.fuel_type) {
      where += ` AND fuel_type = $${idx++}`;
      params.push(req.query.fuel_type);
    }
    if (req.query.min_price) {
      where += ` AND price >= $${idx++}`;
      params.push(Number(req.query.min_price));
    }
    if (req.query.max_price) {
      where += ` AND price <= $${idx++}`;
      params.push(Number(req.query.max_price));
    }
    if (req.query.search) {
      where += ` AND (name ILIKE $${idx} OR brand ILIKE $${idx} OR description ILIKE $${idx})`;
      params.push(`%${req.query.search}%`);
      idx++;
    }

    const allowedSorts = ['price', 'name', 'brand', 'year', 'created_at'];
    const sortBy = allowedSorts.includes(req.query.sort_by) ? req.query.sort_by : 'created_at';
    const sortOrder = req.query.sort_order === 'asc' ? 'ASC' : 'DESC';

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      `SELECT COUNT(*)::int as count FROM vehicles ${where}`,
      params
    );
    const totalCount = countResult.rows[0].count;

    const dataResult = await pool.query(
      `SELECT * FROM vehicles ${where} ORDER BY ${sortBy} ${sortOrder} LIMIT $${idx++} OFFSET $${idx++}`,
      [...params, limit, offset]
    );

    res.json({
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total: totalCount,
        total_pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicles', details: err.message });
  }
});

router.get('/:id', [
  param('id').isString().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const result = await pool.query('SELECT * FROM vehicles WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicle', details: err.message });
  }
});

router.post('/', adminAuth, [
  body('brand').isString().notEmpty().trim(),
  body('name').isString().notEmpty().trim(),
  body('price').isNumeric({ min: 0 }),
  body('fuel_type').isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid']),
  body('image_url').optional().isString(),
  body('thumbnail_url').optional().isString(),
  body('description').optional().isString(),
  body('horsepower').optional().isInt({ min: 0 }),
  body('mileage').optional().isString(),
  body('transmission').optional().isIn(['Manual', 'Automatic']),
  body('seating_capacity').optional().isInt({ min: 1, max: 12 }),
  body('year').optional().isInt({ min: 2000, max: 2030 }),
  body('color').optional().isString(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const id = uuidv4();
    const { brand, name, price, fuel_type, image_url, thumbnail_url, description, horsepower, mileage, transmission, seating_capacity, year, color } = req.body;

    await pool.query(`
      INSERT INTO vehicles (id, brand, name, price, fuel_type, image_url, thumbnail_url, description, horsepower, mileage, transmission, seating_capacity, year, color)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
    `, [id, brand, name, price, fuel_type, image_url || '', thumbnail_url || image_url || '', description || '', horsepower || 0, mileage || '', transmission || 'Manual', seating_capacity || 5, year || 2024, color || '']);

    const result = await pool.query('SELECT * FROM vehicles WHERE id = $1', [id]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create vehicle', details: err.message });
  }
});

module.exports = router;
