const router = require('express').Router();
const { getUsers, getUserById, deactivateUser } = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.get('/', authenticate, authorize('admin'), getUsers);
router.get('/:id', authenticate, authorize('admin'), getUserById);
router.patch('/:id/deactivate', authenticate, authorize('admin'), deactivateUser);

module.exports = router;