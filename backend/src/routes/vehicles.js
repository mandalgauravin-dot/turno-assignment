const express = require('express');
const { query, param, body, validationResult } = require('express-validator');
const db = require('../database');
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

// GET /api/vehicles/summary
router.get('/summary', (req, res) => {
  try {
    const brandSummary = db.prepare(`
      SELECT brand, fuel_type, COUNT(*) as count
      FROM vehicles
      GROUP BY brand, fuel_type
      ORDER BY brand, fuel_type
    `).all();

    const totalCount = db.prepare('SELECT COUNT(*) as count FROM vehicles').get().count;
    
    const brandTotals = db.prepare(`
      SELECT brand, COUNT(*) as count, 
             ROUND(AVG(price)) as avg_price,
             MIN(price) as min_price,
             MAX(price) as max_price
      FROM vehicles
      GROUP BY brand
      ORDER BY brand
    `).all();

    const fuelTotals = db.prepare(`
      SELECT fuel_type, COUNT(*) as count
      FROM vehicles
      GROUP BY fuel_type
      ORDER BY fuel_type
    `).all();

    const grouped = {};
    for (const row of brandSummary) {
      if (!grouped[row.brand]) grouped[row.brand] = {};
      grouped[row.brand][row.fuel_type] = row.count;
    }

    res.json({
      total_vehicles: totalCount,
      by_brand: brandTotals,
      by_fuel_type: fuelTotals,
      brand_fuel_matrix: grouped
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch summary', details: err.message });
  }
});

// GET /api/vehicles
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
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    let sql = 'SELECT * FROM vehicles WHERE 1=1';
    const params = [];

    if (req.query.brand) {
      sql += ' AND brand = ?';
      params.push(req.query.brand);
    }
    if (req.query.fuel_type) {
      sql += ' AND fuel_type = ?';
      params.push(req.query.fuel_type);
    }
    if (req.query.min_price) {
      sql += ' AND price >= ?';
      params.push(Number(req.query.min_price));
    }
    if (req.query.max_price) {
      sql += ' AND price <= ?';
      params.push(Number(req.query.max_price));
    }
    if (req.query.search) {
      sql += ' AND (name LIKE ? OR brand LIKE ? OR description LIKE ?)';
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const sortBy = req.query.sort_by || 'created_at';
    const sortOrder = req.query.sort_order || 'desc';
    sql += ` ORDER BY ${sortBy} ${sortOrder}`;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as count');
    const totalCount = db.prepare(countSql).get(...params).count;

    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const vehicles = db.prepare(sql).all(...params);

    res.json({
      data: vehicles,
      pagination: {
        page,
        limit,
        total: totalCount,
        total_pages: Math.ceil(totalCount / limit),
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicles', details: err.message });
  }
});

// GET /api/vehicles/:id
router.get('/:id', [
  param('id').isString().notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicle', details: err.message });
  }
});

// POST /api/vehicles (admin)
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
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const id = uuidv4();
    const { brand, name, price, fuel_type, image_url, thumbnail_url, description, horsepower, mileage, transmission, seating_capacity, year, color } = req.body;

    db.prepare(`
      INSERT INTO vehicles (id, brand, name, price, fuel_type, image_url, thumbnail_url, description, horsepower, mileage, transmission, seating_capacity, year, color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, brand, name, price, fuel_type, image_url || '', thumbnail_url || image_url || '', description || '', horsepower || 0, mileage || '', transmission || 'Manual', seating_capacity || 5, year || 2024, color || '');

    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create vehicle', details: err.message });
  }
});

module.exports = router;
