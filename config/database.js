/**
 * Database Configuration
 *
 * This file handles the MongoDB connection using Mongoose.
 * It exports a function to connect to the database and handles
 * connection events for logging and error handling.
 */

const mongoose = require("mongoose");

/**
 * Connects to MongoDB database
 * @param {string} uri - MongoDB connection URI
 */
const connectDB = async (uri) => {
  try {
    // Connect to MongoDB using the provided URI
    const conn = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Log successful connection
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MongoDB disconnected");
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("🔒 MongoDB connection closed through app termination");
      process.exit(0);
    });
  } catch (error) {
    // Log connection error and exit process
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
