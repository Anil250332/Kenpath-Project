const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', reportController.getReports);

module.exports = router;
