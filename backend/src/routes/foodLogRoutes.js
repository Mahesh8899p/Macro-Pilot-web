const express = require('express');
const router = express.Router();
const { getLogs, createLog, deleteLog, getSummary, getDailyTotals } = require('../controllers/foodLogController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/summary', authMiddleware, getSummary);
router.get('/daily',   authMiddleware, getDailyTotals);
router.get('/', authMiddleware, getLogs);
router.post('/', authMiddleware, createLog);
router.delete('/:id', authMiddleware, deleteLog);

module.exports = router;
