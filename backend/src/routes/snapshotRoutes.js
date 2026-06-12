const router = require('express').Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getAll, create, remove } = require('../controllers/snapshotController');

router.get('/',    authMiddleware, getAll);
router.post('/',   authMiddleware, create);
router.delete('/:id', authMiddleware, remove);

module.exports = router;
