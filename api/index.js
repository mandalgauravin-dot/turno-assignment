const express = require('express');
const cors = require('cors');
const { pool, initDatabase } = require('../backend/src/database');
const seed = require('../backend/src/seed');

const vehiclesRouter = require('../backend/src/routes/vehicles');
const bookmarksRouter = require('../backend/src/routes/bookmarks');
const bookingsRouter = require('../backend/src/routes/bookings');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

let dbReady = false;

app.use(async (req, res, next) => {
  if (!dbReady) {
    try {
      await initDatabase();
      await seed(pool);
      dbReady = true;
    } catch (err) {
      console.error('DB init error:', err.message);
    }
  }
  next();
});

app.use('/api/vehicles', vehiclesRouter);
app.use('/api/bookmarks', bookmarksRouter);
app.use('/api/bookings', bookingsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
