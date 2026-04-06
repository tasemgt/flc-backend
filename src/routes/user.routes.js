const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const router = express.Router();

router.use(authenticate);

// Current user
router.get('/me', userController.getMyProfile);
router.patch('/me', userController.updateMyProfile);

// Director: view own staff
router.get('/my-staff', authorize('director'), userController.getMyStaff);

// Admin: confirm director (must be before /:id)
router.patch('/confirm-director/:agencyId', authorize('admin'), userController.confirmDirector);

// Admin + Director: view single user
router.get('/:id', authorize('admin', 'director'), userController.getUserById);

// Admin only
router.get('/', authorize('admin'), userController.getUsers);
router.post('/', authorize('admin'), userController.createUser);
router.patch('/:id', authorize('admin'), userController.updateUser);
router.delete('/:id', authorize('admin'), userController.deleteUser);

module.exports = router;