const Cart = require('../models/Cart');
const MenuItem = require('../models/MenuItem');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id })
      .populate({
        path: 'items.menuItem',
        populate: { path: 'restaurant', select: 'name' }
      });

    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { menuItemId, quantity } = req.body;
    const qty = parseInt(quantity, 10) || 1;

    const item = await MenuItem.findById(menuItemId);
    if (!item) {
      res.status(404);
      throw new Error('Menu item not found');
    }

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
    }

    // Check if item already exists in cart
    const existingIndex = cart.items.findIndex(
      (cartItem) => cartItem.menuItem.toString() === menuItemId
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += qty;
    } else {
      cart.items.push({ menuItem: menuItemId, quantity: qty });
    }

    cart.updatedAt = new Date();
    await cart.save();

    // Populate and send
    await cart.populate({
      path: 'items.menuItem',
      populate: { path: 'restaurant', select: 'name' }
    });

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quantity of item in cart
// @route   PUT /api/cart
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { menuItemId, quantity } = req.body;
    const qty = parseInt(quantity, 10);

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const itemIndex = cart.items.findIndex(
      (cartItem) => cartItem.menuItem.toString() === menuItemId
    );

    if (itemIndex === -1) {
      res.status(404);
      throw new Error('Item not found in cart');
    }

    if (qty <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = qty;
    }

    cart.updatedAt = new Date();
    await cart.save();

    await cart.populate({
      path: 'items.menuItem',
      populate: { path: 'restaurant', select: 'name' }
    });

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:menuItemId
// @access  Private
const removeItemFromCart = async (req, res, next) => {
  try {
    const { menuItemId } = req.params;

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item.menuItem.toString() !== menuItemId
    );

    cart.updatedAt = new Date();
    await cart.save();

    await cart.populate({
      path: 'items.menuItem',
      populate: { path: 'restaurant', select: 'name' }
    });

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      cart = await Cart.create({ user: req.user.id, items: [] });
    } else {
      cart.items = [];
      cart.updatedAt = new Date();
      await cart.save();
    }

    res.status(200).json({
      success: true,
      data: cart,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeItemFromCart,
  clearCart,
};
