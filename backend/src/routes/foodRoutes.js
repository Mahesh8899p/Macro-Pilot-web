const express = require('express');
const router = express.Router();
const { searchFoods, saveFood } = require('../controllers/foodController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/search', authMiddleware, searchFoods);
router.post('/', authMiddleware, saveFood);

module.exports = router;
