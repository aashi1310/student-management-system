/**
 * config/db.js
 * ─────────────────────────────────────────────────────────
 * MongoDB connection using Mongoose.
 * Attempts to connect to the specified MONGO_URI.
 * Falls back to an in-memory MongoDB instance if the URI is missing,
 * or if a local connection (localhost/127.0.0.1) fails to connect,
 * ensuring the application runs out-of-the-box.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI || '';
    let isMemoryServer = false;
    let conn;

    // If a connection string is provided (and is not the placeholder), try connecting
    if (uri && !uri.includes('<cluster-url>')) {
      try {
        console.log(`Attempting to connect to MongoDB: ${uri.replace(/:([^@]+)@/, ':****@')}`);
        conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 5000, // 5 seconds timeout for quick check
          socketTimeoutMS: 45000,
        });
      } catch (err) {
        // If it's a local connection attempt, fallback to in-memory server
        if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
          console.warn(`Local MongoDB connection failed (${err.message}). Falling back to in-memory MongoDB Server...`);
        } else {
          // If it's a non-local URI (e.g. Atlas cluster), rethrow to fail fast on production
          throw err;
        }
      }
    }

    // Fallback to in-memory MongoDB Server if not connected
    if (!conn) {
      console.log('No active MongoDB connection. Starting in-memory MongoDB Server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      isMemoryServer = true;

      conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
    }

    console.log(
      `MongoDB Connected Successfully - Host: ${conn.connection.host} ${isMemoryServer ? '(In-Memory)' : ''}`
    );
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
