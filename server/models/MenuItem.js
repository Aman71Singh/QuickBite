const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Please add a menu item name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a menu item description'],
  },
  price: {
    type: Number,
    required: [true, 'Please add a menu item price'],
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    trim: true,
  },
  image: {
    type: String,
    default: '/uploads/default-food.jpg',
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  rating: {
    type: Number,
    default: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MenuItem', MenuItemSchema);
