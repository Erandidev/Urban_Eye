const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Liveness check - verifies that the server is running
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Readiness check - verifies server and database availability
router.get('/', async (req, res) => {
  try {
    await db.query('SELECT 1');

    res.status(200).json({
      status: 'ok',
      db: 'connected',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('[Health Check] Database connection failed:', err.message);

    res.status(503).json({
      status: 'error',
      db: 'disconnected',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;