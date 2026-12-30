const express = require('express');
const readingController = require('../controllers/readingController');
const { authenticate } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', readingController.listReadings);
router.post('/', readingController.createReading);
router.put('/:id', readingController.updateReading);
router.patch('/:id', readingController.updateReading);
router.delete('/:id', readingController.deleteReading);

module.exports = router;
