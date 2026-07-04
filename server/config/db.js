const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  try {
    let dbUrl = process.env.MONGODB_URI;

    if (!dbUrl || dbUrl.startsWith('mongodb://localhost') || dbUrl.startsWith('mongodb://127.0.0.1')) {
      try {
        // Try local MongoDB with short timeout
        const conn = await mongoose.connect(dbUrl || 'mongodb://localhost:27017/food_delivery', {
          serverSelectionTimeoutMS: 2000,
        });
        console.log(`MongoDB Connected (Local): ${conn.connection.host}`);
        return;
      } catch (err) {
        console.log('Local MongoDB not running. Spawning in-memory database server...');
        mongod = await MongoMemoryServer.create();
        dbUrl = mongod.getUri();
      }
    }

    const conn = await mongoose.connect(dbUrl);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

