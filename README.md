# User Authentication System

A simple and clean User Authentication System built with Node.js, Express, JWT, and MongoDB. This project focuses on secure user registration, login, and protected route access using JSON Web Tokens.

## 🏗️ Architecture Overview

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │    │   Express API   │    │   MongoDB       │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   JWT Tokens    │
                       │   (Security)    │
                       └─────────────────┘
```

### Project Structure

```
user-auth-system/
├── config/
│   └── database.js          # MongoDB connection configuration
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── models/
│   └── User.js              # User schema and model
├── routes/
│   └── auth.js              # Authentication routes
├── server.js                # Main server file
├── package.json             # Dependencies and scripts
├── env.example              # Environment variables template
└── README.md                # This documentation
```

## 🚀 Features

- **User Registration**: Create new user accounts with email validation
- **User Login**: Secure authentication with JWT tokens
- **Password Security**: Bcrypt hashing with salt rounds
- **Protected Routes**: JWT-based route protection
- **Role-based Access**: Admin and user role authorization
- **Profile Management**: Update user profile information
- **Input Validation**: Request validation using express-validator
- **Error Handling**: Comprehensive error handling and logging
- **CORS Support**: Cross-origin resource sharing configuration
- **Health Checks**: API health monitoring endpoints

## 🛠️ Technologies Used

- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT (jsonwebtoken)**: JSON Web Token implementation
- **Bcryptjs**: Password hashing library
- **Express-validator**: Input validation middleware
- **CORS**: Cross-origin resource sharing
- **Dotenv**: Environment variable management

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd user-auth-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory and copy the contents from `env.example`:

```bash
cp env.example .env
```

Update the `.env` file with your configuration:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/user_auth_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# For local MongoDB installation
mongod

# Or if using MongoDB as a service
sudo systemctl start mongod
```

### 5. Run the Application

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Base URL

```
http://localhost:3000/api
```

### Authentication Endpoints

#### 1. User Registration

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6789abcdef0",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2023-07-01T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 2. User Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6789abcdef0",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2023-07-01T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 3. Get Current User Profile

```http
GET /api/auth/me
Authorization: Bearer <jwt_token>
```

**Response:**

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": "64a1b2c3d4e5f6789abcdef0",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2023-07-01T10:00:00.000Z"
    }
  }
}
```

#### 4. Update User Profile

```http
PUT /api/auth/me
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

#### 5. Protected Route Example

```http
GET /api/auth/protected
Authorization: Bearer <jwt_token>
```

#### 6. Admin Route Example

```http
GET /api/auth/admin
Authorization: Bearer <jwt_token>
```

### Utility Endpoints

#### Health Check

```http
GET /api/health
```

**Response:**

```json
{
  "success": true,
  "message": "API is healthy",
  "timestamp": "2023-07-01T10:00:00.000Z",
  "services": {
    "server": "running",
    "database": "connected",
    "environment": "development"
  },
  "uptime": 3600
}
```

## 🔐 Security Features

### Password Security

- **Bcrypt Hashing**: Passwords are hashed using bcrypt with 12 salt rounds
- **Password Validation**: Minimum 6 characters required
- **No Password Exposure**: Passwords are excluded from API responses

### JWT Security

- **Token Expiration**: Configurable token expiration (default: 7 days)
- **Secret Key**: Uses environment variable for JWT secret
- **Token Validation**: Comprehensive token verification middleware

### Input Validation

- **Email Validation**: Proper email format validation
- **Input Sanitization**: Trim whitespace and normalize inputs
- **Length Validation**: Name and password length restrictions

### Error Handling

- **No Information Leakage**: Generic error messages in production
- **Detailed Logging**: Comprehensive error logging for debugging
- **Graceful Degradation**: Proper error responses without crashes

## 📁 File Details

### `server.js`

- **Purpose**: Main application entry point
- **Responsibilities**:
  - Express server setup and configuration
  - Middleware configuration (CORS, JSON parsing, logging)
  - Route mounting and error handling
  - Graceful shutdown handling
  - Health check endpoints

### `config/database.js`

- **Purpose**: MongoDB connection management
- **Responsibilities**:
  - Database connection establishment
  - Connection event handling
  - Graceful connection closure
  - Error handling and logging

### `models/User.js`

- **Purpose**: User data model and schema definition
- **Responsibilities**:
  - User schema definition with validation
  - Password hashing middleware
  - Password comparison methods
  - JWT token generation
  - Static methods for user queries

### `middleware/auth.js`

- **Purpose**: Authentication and authorization middleware
- **Responsibilities**:
  - JWT token verification
  - User authentication
  - Role-based authorization
  - Optional authentication for public routes
  - Error handling for authentication failures

### `routes/auth.js`

- **Purpose**: Authentication route handlers
- **Responsibilities**:
  - User registration endpoint
  - User login endpoint
  - Profile management endpoints
  - Protected route examples
  - Input validation and error handling

## 🔄 Working Mechanism

### 1. User Registration Flow

```
Client Request → Input Validation → Check Existing User →
Hash Password → Create User → Generate JWT → Return Response
```

### 2. User Login Flow

```
Client Request → Input Validation → Find User →
Compare Password → Generate JWT → Return Response
```

### 3. Protected Route Access

```
Client Request → Extract Token → Verify JWT →
Find User → Add to Request → Continue to Route Handler
```

### 4. Password Security Flow

```
Plain Password → Generate Salt → Hash with Bcrypt →
Store in Database → Compare on Login
```

## 🧪 Testing the API

### Using cURL

#### Register a new user:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Access protected route:

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

1. Import the API endpoints into Postman
2. Set up environment variables for base URL and JWT token
3. Test the registration and login flows
4. Use the returned JWT token for protected routes

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db-url
JWT_SECRET=your-super-secure-production-secret
JWT_EXPIRE=7d
```

### Deployment Checklist

- [ ] Set up production MongoDB instance
- [ ] Configure environment variables
- [ ] Set up process manager (PM2)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up SSL certificates
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed information
3. Include error logs and steps to reproduce

## 🔮 Future Enhancements

- [ ] Email verification system
- [ ] Password reset functionality
- [ ] Two-factor authentication (2FA)
- [ ] Rate limiting for API endpoints
- [ ] User session management
- [ ] Social login integration
- [ ] API documentation with Swagger
- [ ] Unit and integration tests
- [ ] Docker containerization
- [ ] CI/CD pipeline setup

---

**Built with ❤️ using Node.js, Express, JWT, and MongoDB**
