const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getCategories,
  createCategory,
} = require('../controllers/menuController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(getMenuItems)
  .post(protect, adminOnly, createMenuItem);

router.route('/categories')
  .get(getCategories)
  .post(protect, adminOnly, createCategory);

router.route('/:id')
  .get(getMenuItemById)
  .put(protect, adminOnly, updateMenuItem)
  .delete(protect, adminOnly, deleteMenuItem);

module.exports = router;
