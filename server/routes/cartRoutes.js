const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeItemFromCart,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getCart)
  .post(protect, addToCart)
  .put(protect, updateCartItem)
  .delete(protect, clearCart);

router.delete('/:menuItemId', protect, removeItemFromCart);

module.exports = router;
