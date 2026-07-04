const Restaurant = require('../models/Restaurant');
const Review = require('../models/Review');

// @desc    Get all restaurants (with search, filter, sort, pagination)
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude from search
    const removeFields = ['select', 'sort', 'page', 'limit', 'search', 'cuisine'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach((param) => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (match) => `$${match}`);

    // Finding resource
    let dbQuery = JSON.parse(queryStr);

    // Search by name
    if (req.query.search) {
      dbQuery.name = { $regex: req.query.search, $options: 'i' };
    }

    // Filter by cuisine array
    if (req.query.cuisine) {
      const cuisines = req.query.cuisine.split(',');
      dbQuery.cuisine = { $in: cuisines };
    }

    query = Restaurant.find(dbQuery);

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt'); // Default sort by newest
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 8;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Restaurant.countDocuments(dbQuery);

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const restaurants = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    res.status(200).json({
      success: true,
      count: restaurants.length,
      pagination,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found');
    }

    // Get reviews for this restaurant
    const reviews = await Review.find({ restaurant: req.params.id })
      .populate('user', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: restaurant,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = async (req, res, next) => {
  try {
    const { name, description, cuisine, image, address, deliveryTime, minOrder } = req.body;

    const restaurant = await Restaurant.create({
      name,
      description,
      cuisine: Array.isArray(cuisine) ? cuisine : cuisine.split(','),
      image: image || '/uploads/default-restaurant.jpg',
      address,
      deliveryTime,
      minOrder,
    });

    res.status(201).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = async (req, res, next) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found');
    }

    if (req.body.cuisine && !Array.isArray(req.body.cuisine)) {
      req.body.cuisine = req.body.cuisine.split(',');
    }

    restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found');
    }

    // Delete restaurant review records too
    await Review.deleteMany({ restaurant: req.params.id });

    // Actually remove restaurant
    await Restaurant.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a review for a restaurant
// @route   POST /api/restaurants/:id/reviews
// @access  Private
const addRestaurantReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found');
    }

    // Check if user already reviewed this restaurant
    const alreadyReviewed = await Review.findOne({
      user: req.user.id,
      restaurant: req.params.id,
    });

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this restaurant');
    }

    const review = await Review.create({
      user: req.user.id,
      restaurant: req.params.id,
      rating: Number(rating),
      comment,
    });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  addRestaurantReview,
};
