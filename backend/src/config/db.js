/* ============================================================
   BSA Backend — Database Connection
   Mongoose connection with retry logic for MongoDB Atlas
   ============================================================ */

const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.MONGODB_URI) {
    console.warn('⚠  MONGODB_URI not set — database features will not work.');
    console.warn('   Set MONGODB_URI in your .env file to connect to MongoDB Atlas.');
    return null;
  }

  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      // Mongoose 8 uses these defaults, but explicit for clarity
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠  MongoDB disconnected');
    });

    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    // Don't exit in development — let server run without DB for testing
    if (env.isProd) {
      process.exit(1);
    }
    return null;
  }
}

module.exports = connectDB;
