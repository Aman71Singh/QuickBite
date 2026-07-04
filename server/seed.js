const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load models
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const MenuItem = require('./models/MenuItem');
const Category = require('./models/Category');
const Order = require('./models/Order');
const Review = require('./models/Review');
const Cart = require('./models/Cart');

// Load env
dotenv.config();

const seedData = async () => {
  try {
    // Connect to DB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/food_delivery');
    console.log('MongoDB Connected for Seeding...');

    // Clear old data
    await User.deleteMany();
    await Restaurant.deleteMany();
    await MenuItem.deleteMany();
    await Category.deleteMany();
    await Order.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    console.log('Data Cleared...');

    // Create categories
    const categories = await Category.insertMany([
      { name: 'Pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60' },
      { name: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60' },
      { name: 'Sushi', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop&q=60' },
      { name: 'Indian', image: 'https://images.unsplash.com/photo-1585938338392-50a59970d8ee?w=500&auto=format&fit=crop&q=60' },
      { name: 'Chinese', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&auto=format&fit=crop&q=60' },
      { name: 'Desserts', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=500&auto=format&fit=crop&q=60' },
      { name: 'Beverages', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&auto=format&fit=crop&q=60' },
    ]);
    console.log('Categories seeded successfully');

    // Create admin & standard user
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@food.com',
      password: 'password123',
      role: 'admin',
      phone: '1234567890',
      addresses: [{ street: '123 Headquarter St', city: 'Silicon Valley', state: 'CA', zip: '94025', isDefault: true }],
    });

    const standardUser = await User.create({
      name: 'Aman Sharma',
      email: 'user@food.com',
      password: 'password123',
      role: 'user',
      phone: '9876543210',
      addresses: [{ street: '456 Garden Avenue', city: 'Los Angeles', state: 'CA', zip: '90001', isDefault: true }],
    });
    console.log('Users seeded successfully');

    // Create restaurants
    const restaurants = [
      {
        name: 'The Pizza Bistro',
        description: 'Artisanal stone-baked pizzas crafted with fresh ingredients, signature house marinara, and pure Italian cheese.',
        cuisine: ['Pizza', 'Italian', 'Beverages'],
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=60',
        address: { street: '789 Broadway St', city: 'Los Angeles', zip: '90015' },
        rating: 4.6,
        numReviews: 24,
        deliveryTime: 25,
        minOrder: 15,
      },
      {
        name: 'Burger & Co.',
        description: 'Juicy, flame-grilled beef patties served on toasted brioche buns with customized special sauces and loaded fries.',
        cuisine: ['Burgers', 'Fast Food', 'Beverages'],
        image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=60',
        address: { street: '101 Sunset Blvd', city: 'Los Angeles', zip: '90028' },
        rating: 4.4,
        numReviews: 18,
        deliveryTime: 20,
        minOrder: 10,
      },
      {
        name: 'Sakura Sushi Bar',
        description: 'Traditional sashimi, rolled makis, and fresh seafood specialties prepared live by master sushi chefs.',
        cuisine: ['Sushi', 'Japanese', 'Chinese'],
        image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=600&auto=format&fit=crop&q=60',
        address: { street: '303 Little Tokyo Way', city: 'Los Angeles', zip: '90012' },
        rating: 4.8,
        numReviews: 32,
        deliveryTime: 35,
        minOrder: 25,
      },
      {
        name: 'Taj Mahal Spice',
        description: 'Rich, authentic Indian curries, tandoori rotis, and aromatic biryanis packed with traditional spices and herbs.',
        cuisine: ['Indian', 'Vegetarian'],
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=60',
        address: { street: '505 Westwood Blvd', city: 'Los Angeles', zip: '90024' },
        rating: 4.5,
        numReviews: 29,
        deliveryTime: 30,
        minOrder: 15,
      },
      {
        name: 'Golden Dragon Express',
        description: 'Quick wok-tossed noodles, kung pao chicken, and sizzling dim sums full of classic Chinese flavors.',
        cuisine: ['Chinese', 'Asian'],
        image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=60',
        address: { street: '202 China Town Ave', city: 'Los Angeles', zip: '90012' },
        rating: 4.3,
        numReviews: 15,
        deliveryTime: 25,
        minOrder: 12,
      },
      {
        name: 'The Sweet Spot',
        description: 'A dessert lover\'s paradise featuring luxury chocolate cakes, fresh ice creams, waffles, and cheesecakes.',
        cuisine: ['Desserts', 'Beverages'],
        image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&auto=format&fit=crop&q=60',
        address: { street: '404 Melrose Ave', city: 'Los Angeles', zip: '90046' },
        rating: 4.7,
        numReviews: 20,
        deliveryTime: 15,
        minOrder: 8,
      },
    ];

    const seededRestaurants = await Restaurant.insertMany(restaurants);
    console.log('Restaurants seeded successfully');

    // Create menu items
    const menuItems = [
      // Restaurant 1: The Pizza Bistro
      {
        restaurant: seededRestaurants[0]._id,
        name: 'Classic Margherita Pizza',
        description: 'Traditional thin-crust pizza loaded with premium mozzarella cheese, fresh basil leaves, and house-made tomato sauce.',
        price: 14.99,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[0]._id,
        name: 'Pepperoni Supreme',
        description: 'Loaded with double toppings of crispy beef pepperoni slices and melting mozzarella cheese on a garlic-brushed crust.',
        price: 17.99,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[0]._id,
        name: 'Garlic Bread Sticks',
        description: 'Four freshly baked breadsticks brushed with garlic butter and herbs, served with spicy marinara dipping sauce.',
        price: 5.99,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=500&auto=format&fit=crop&q=60',
      },

      // Restaurant 2: Burger & Co.
      {
        restaurant: seededRestaurants[1]._id,
        name: 'Classic Cheese Burger',
        description: 'Flame-grilled Angus beef patty topped with melted cheddar cheese, lettuce, sliced pickles, and signature house sauce.',
        price: 9.99,
        category: 'Burgers',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[1]._id,
        name: 'Double Smokehouse BBQ Burger',
        description: 'Double beef patties, crispy bacon, melted swiss cheese, battered onion rings, and a smokey BBQ glaze sauce.',
        price: 13.99,
        category: 'Burgers',
        image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[1]._id,
        name: 'Crispy Sweet Potato Fries',
        description: 'Perfectly salted sweet potato strips fried until golden brown, served with garlic aioli dip.',
        price: 4.49,
        category: 'Burgers',
        image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop&q=60',
      },

      // Restaurant 3: Sakura Sushi Bar
      {
        restaurant: seededRestaurants[2]._id,
        name: 'Signature Dragon Roll',
        description: 'Shrimp tempura and cucumber wrapped with fresh eel and sliced avocado, drizzled with sweet unagi sauce.',
        price: 15.99,
        category: 'Sushi',
        image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[2]._id,
        name: 'Salmon Sashimi Platter',
        description: 'Eight slices of premium-grade, raw fresh Norwegian salmon served chilled with soy sauce, ginger, and wasabi.',
        price: 19.99,
        category: 'Sushi',
        image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&auto=format&fit=crop&q=60',
      },

      // Restaurant 4: Taj Mahal Spice
      {
        restaurant: seededRestaurants[3]._id,
        name: 'Butter Chicken Masala',
        description: 'Tender tandoori-roasted chicken pieces cooked in a rich, buttery, spiced tomato cream curry sauce.',
        price: 14.49,
        category: 'Indian',
        image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[3]._id,
        name: 'Garlic Butter Naan',
        description: 'Tandoor-baked flatbread glazed with melted garlic butter, ideal for pairing with rich curries.',
        price: 2.99,
        category: 'Indian',
        image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=500&auto=format&fit=crop&q=60',
      },

      // Restaurant 5: Golden Dragon Express
      {
        restaurant: seededRestaurants[4]._id,
        name: 'Wok Sizzled Lo Mein',
        description: 'Soft wheat noodles stir-fried with snap peas, shredded carrots, cabbage, and chicken in a savory soy-sesame glaze.',
        price: 11.99,
        category: 'Chinese',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&auto=format&fit=crop&q=60',
      },

      // Restaurant 6: The Sweet Spot
      {
        restaurant: seededRestaurants[5]._id,
        name: 'Decadent Chocolate Fudge Cake',
        description: 'Three layers of moist chocolate cake filled and iced with smooth, premium fudge icing, served warm with vanilla ice cream.',
        price: 6.99,
        category: 'Desserts',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&auto=format&fit=crop&q=60',
      },
      {
        restaurant: seededRestaurants[5]._id,
        name: 'Fresh Strawberry Milkshake',
        description: 'Creamy premium vanilla ice cream blended with ripe, fresh local strawberries and organic milk, topped with whipped cream.',
        price: 4.99,
        category: 'Beverages',
        image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=500&auto=format&fit=crop&q=60',
      }
    ];

    await MenuItem.insertMany(menuItems);
    console.log('Menu Items seeded successfully');

    // Create some initial reviews for first restaurant
    await Review.create([
      {
        user: standardUser._id,
        restaurant: seededRestaurants[0]._id,
        rating: 5,
        comment: 'Hands down the best Margherita pizza I have ever had! Will definitely order again.',
      },
      {
        user: adminUser._id,
        restaurant: seededRestaurants[0]._id,
        rating: 4,
        comment: 'Good quality ingredients and fast delivery. The breadsticks were a bit dry but still delicious.',
      }
    ]);
    console.log('Reviews seeded successfully');

    console.log('Database Seeding Completed Successfully!');
    process.exit();
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
