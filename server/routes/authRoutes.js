const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  addAddress,
  removeAddress,
  toggleFavorite,
  forgotPassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/address', protect, addAddress);
router.delete('/address/:addressId', protect, removeAddress);
router.post('/favorites/:restaurantId', protect, toggleFavorite);
router.post('/forgot-password', forgotPassword);

module.exports = router;
