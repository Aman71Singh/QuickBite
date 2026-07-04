const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  addRestaurantReview,
} = require('../controllers/restaurantController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/')
  .get(getRestaurants)
  .post(protect, adminOnly, createRestaurant);

router.route('/:id')
  .get(getRestaurantById)
  .put(protect, adminOnly, updateRestaurant)
  .delete(protect, adminOnly, deleteRestaurant);

router.post('/:id/reviews', protect, addRestaurantReview);

module.exports = router;
