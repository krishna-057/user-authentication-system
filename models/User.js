/**
 * User Model
 *
 * This file defines the User schema for MongoDB using Mongoose.
 * It includes user registration fields, password hashing, and
 * methods for password comparison and JWT token generation.
 */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/**
 * User Schema Definition
 * Defines the structure of user documents in MongoDB
 */
const userSchema = new mongoose.Schema({
  // User's full name
  name: {
    type: String,
    required: [true, "Please provide a name"],
    trim: true,
    maxlength: [50, "Name cannot be more than 50 characters"],
  },

  // User's email address (unique identifier)
  email: {
    type: String,
    required: [true, "Please provide an email"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email",
    ],
  },

  // User's password (will be hashed before saving)
  password: {
    type: String,
    required: [true, "Please provide a password"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false, // Don't include password in queries by default
  },

  // User's role (for future authorization features)
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },

  // Account creation timestamp
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Pre-save middleware to hash password before saving to database
 * This runs automatically before any save() or create() operation
 */
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified("password")) {
    return next();
  }

  try {
    // Generate salt for password hashing
    const salt = await bcrypt.genSalt(12);

    // Hash the password with the generated salt
    this.password = await bcrypt.hash(this.password, salt);

    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Instance method to compare provided password with hashed password
 * @param {string} candidatePassword - Password to compare
 * @returns {boolean} - True if passwords match, false otherwise
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    // Compare the provided password with the stored hashed password
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error("Password comparison failed");
  }
};

/**
 * Instance method to generate JWT token for user
 * @returns {string} - JWT token
 */
userSchema.methods.getSignedJwtToken = function () {
  // Create JWT payload with user ID
  const payload = {
    id: this._id,
    email: this.email,
    role: this.role,
  };

  // Sign and return the JWT token
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

/**
 * Static method to find user by email (including password field)
 * @param {string} email - User's email address
 * @returns {Object} - User document with password field included
 */
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email }).select("+password");
};

// Create and export the User model
const User = mongoose.model("User", userSchema);

module.exports = User;
