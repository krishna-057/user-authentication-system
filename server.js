/**
 * Main Server File
 *
 * This is the entry point of the User Authentication System.
 * It sets up the Express server, connects to MongoDB, configures
 * middleware, and defines routes for the application.
 */

// Load environment variables from .env file
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");

// Import route handlers
const authRoutes = require("./routes/auth");

// Create Express application
const app = express();

// Connect to MongoDB database
connectDB(process.env.MONGODB_URI);

/**
 * Middleware Configuration
 */

// Enable CORS (Cross-Origin Resource Sharing)
// This allows the API to be accessed from different domains
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? ["https://yourdomain.com"] // Replace with your production domain
        : ["http://localhost:3000", "http://localhost:3001"], // Development origins
    credentials: true, // Allow cookies and authorization headers
  })
);

// Parse JSON bodies (for API requests)
app.use(express.json({ limit: "10mb" }));

// Parse URL-encoded bodies (for form submissions)
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Serve static files from public directory
app.use(express.static("public"));

/**
 * Request Logging Middleware
 * Logs all incoming requests for debugging and monitoring
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} - ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});

/**
 * Health Check Route
 * Simple route to check if the server is running
 */
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "User Authentication System API is running!",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: "/api/auth",
      health: "/api/health",
    },
  });
});

/**
 * API Health Check Route
 * More detailed health check including database connection status
 */
app.get("/api/health", async (req, res) => {
  try {
    const mongoose = require("mongoose");
    const dbStatus = mongoose.connection.readyState;

    const healthStatus = {
      success: true,
      message: "API is healthy",
      timestamp: new Date().toISOString(),
      services: {
        server: "running",
        database: dbStatus === 1 ? "connected" : "disconnected",
        environment: process.env.NODE_ENV || "development",
      },
      uptime: process.uptime(),
    };

    res.status(200).json(healthStatus);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Health check failed",
      error: error.message,
    });
  }
});

/**
 * API Routes Configuration
 */

// Mount authentication routes
app.use("/api/auth", authRoutes);

/**
 * 404 Handler
 * Handles requests to non-existent routes
 */
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      "GET /",
      "GET /api/health",
      "POST /api/auth/register",
      "POST /api/auth/login",
      "GET /api/auth/me",
      "PUT /api/auth/me",
      "GET /api/auth/protected",
      "GET /api/auth/admin",
    ],
  });
});

/**
 * Global Error Handler
 * Catches and handles all unhandled errors in the application
 */
app.use((error, req, res, next) => {
  console.error("Global error handler:", error);

  // Default error response
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal Server Error";

  // Handle specific error types
  if (error.name === "ValidationError") {
    statusCode = 400;
    message = "Validation Error";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  } else if (error.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value";
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === "production" && statusCode === 500) {
    message = "Something went wrong!";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      error: error.message,
      stack: error.stack,
    }),
  });
});

/**
 * Server Configuration
 */

// Get port from environment variables or use default
const PORT = process.env.PORT || 3000;

// Start the server
const server = app.listen(PORT, () => {
  console.log(`
🚀 Server is running!
📍 Environment: ${process.env.NODE_ENV || "development"}
🌐 Port: ${PORT}
🔗 URL: http://localhost:${PORT}
📚 API Documentation: http://localhost:${PORT}/api/health
  `);
});

/**
 * Graceful Shutdown Handling
 * Properly closes server and database connections on termination
 */
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("✅ Process terminated");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("🛑 SIGINT received. Shutting down gracefully...");
  server.close(() => {
    console.log("✅ Process terminated");
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.error("❌ Unhandled Promise Rejection:", err.message);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err.message);
  process.exit(1);
});

module.exports = app;
