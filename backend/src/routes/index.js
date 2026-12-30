const express = require('express');
const { checkHealth } = require('../db/pool');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const authRoutes = require('./authRoutes');
const readingRoutes = require('./readingRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    await checkHealth();
    return sendSuccess(res, 200, 'Service is healthy.', {
      status: 'ok',
      database: 'connected',
    });
  } catch (err) {
    return sendError(res, 503, 'Database connection failed.', {
      error: err.message,
    });
  }
});

router.use('/auth', authRoutes);
router.use('/readings', readingRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
