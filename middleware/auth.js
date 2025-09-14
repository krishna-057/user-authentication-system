/**
 * Authentication Middleware
 *
 * This file contains middleware functions for JWT authentication.
 * It includes token verification, user authentication, and
 * role-based authorization middleware.
 */

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Middleware to protect routes that require authentication
 * Verifies JWT token and adds user information to request object
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const protect = async (req, res, next) => {
  let token;

  try {
    // Check if Authorization header exists and starts with 'Bearer'
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Extract token from "Bearer TOKEN" format
      token = req.headers.authorization.split(" ")[1];
    }

    // If no token found, return unauthorized error
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    try {
      // Verify the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user by ID from token payload
      const user = await User.findById(decoded.id);

      // If user not found, return unauthorized error
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Token is valid but user no longer exists.",
        });
      }

      // Add user information to request object for use in route handlers
      req.user = user;

      // Continue to next middleware/route handler
      next();
    } catch (jwtError) {
      // Handle JWT verification errors
      if (jwtError.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token has expired. Please login again.",
        });
      } else if (jwtError.name === "JsonWebTokenError") {
        return res.status(401).json({
          success: false,
          message: "Invalid token. Please login again.",
        });
      } else {
        return res.status(401).json({
          success: false,
          message: "Token verification failed.",
        });
      }
    }
  } catch (error) {
    // Handle any unexpected errors
    console.error("Auth middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication.",
    });
  }
};

/**
 * Middleware to authorize specific roles
 * Must be used after the protect middleware
 *
 * @param {...string} roles - Roles that are allowed to access the route
 * @returns {Function} - Express middleware function
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Check if user is authenticated (should be set by protect middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated.",
      });
    }

    // Check if user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(
          " or "
        )}. Your role: ${req.user.role}`,
      });
    }

    // User has required role, continue to next middleware/route handler
    next();
  };
};

/**
 * Optional authentication middleware
 * Similar to protect but doesn't fail if no token is provided
 * Useful for routes that work for both authenticated and non-authenticated users
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const optionalAuth = async (req, res, next) => {
  let token;

  try {
    // Check if Authorization header exists and starts with 'Bearer'
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      // Extract token from "Bearer TOKEN" format
      token = req.headers.authorization.split(" ")[1];
    }

    // If no token, continue without authentication
    if (!token) {
      return next();
    }

    try {
      // Verify the JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user by ID from token payload
      const user = await User.findById(decoded.id);

      // If user found, add to request object
      if (user) {
        req.user = user;
      }

      // Continue to next middleware/route handler
      next();
    } catch (jwtError) {
      // If token is invalid, continue without authentication
      // This allows the route to work for non-authenticated users
      next();
    }
  } catch (error) {
    // Handle any unexpected errors
    console.error("Optional auth middleware error:", error);
    next();
  }
};

module.exports = {
  protect,
  authorize,
  optionalAuth,
};
