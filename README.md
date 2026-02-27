# 🔐 SecureAuth-API

> A production-grade RESTful Authentication API built with Node.js, Express, MongoDB, bcrypt, and JWT — following modern security best practices.

---

## 📖 Project Overview

SecureAuth-API provides a complete, secure authentication backend out of the box. It handles user registration, login with hashed passwords, and protected routes guarded by JSON Web Tokens. The codebase is cleanly modular and ready to extend into any larger application.

---

## ✨ Features

- User Registration with validation and duplicate detection
- Secure Login returning a signed JWT
- Protected Dashboard route (Bearer token required)
- Role-based payload in JWT (`user` / `admin`)
- Centralized request and error logging
- Health check endpoint
- Graceful shutdown handling

---

## 🛡️ Security Features

| Feature | Implementation |
|---|---|
| Password Hashing | bcrypt with 10 salt rounds |
| Token Authentication | JWT (1-hour expiry, signed with env secret) |
| Secure HTTP Headers | helmet() middleware |
| Input Validation | validator.js (email + password length) |
| Payload Size Limit | 10kb body limit |
| Duplicate User Protection | MongoDB unique index on email |
| Sensitive Data Removal | Password stripped from all API responses |
| Logging | winston (console + rotating file logs) |

---

## 📁 Folder Structure

```
SecureAuth-API/
│
├── config/
│   └── db.js               # MongoDB connection
│
├── controllers/
│   └── authController.js   # Business logic for auth routes
│
├── middleware/
│   └── authMiddleware.js   # JWT protect + role authorize
│
├── models/
│   └── User.js             # Mongoose User schema
│
├── routes/
│   └── authRoutes.js       # Route definitions
│
├── utils/
│   └── logger.js           # Winston logger setup
│
├── logs/
│   └── security.log        # Auto-generated log file
│
├── .env                    # Environment variables (not committed)
├── .env.example            # Example env file
├── .gitignore
├── server.js               # Entry point
├── package.json
└── README.md
```

---

## ⚙️ Installation Guide

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/SecureAuth-API.git
cd SecureAuth-API

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your actual values

# 4. Start the server
npm start

# For development with auto-reload:
npm run dev
```

---

## 🔑 Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/secureauth
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_min_32_chars
```

| Variable | Description | Required |
|---|---|---|
| `PORT` | Port the server listens on | Yes |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret for signing JWT tokens (min 32 chars) | Yes |

> ⚠️ **Never commit your `.env` file to version control.**

---

## 🚀 API Usage Examples

### Base URL
```
http://localhost:5000/api/auth
```

---

### POST `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "securepassword123",
  "role": "user"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "665abc123...",
    "email": "jane@example.com",
    "role": "user"
  }
}
```

**Error Responses:**
- `400` — Invalid email or password too short
- `409` — Email already registered

---

### POST `/api/auth/login`

Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "email": "jane@example.com",
  "password": "securepassword123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "665abc123...",
    "email": "jane@example.com",
    "role": "user"
  }
}
```

**Error Responses:**
- `400` — Missing fields or invalid email format
- `401` — Invalid email or password

---

### GET `/api/auth/dashboard`

Protected route — requires a valid Bearer token.

**Request Header:**
```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Welcome to your dashboard, jane@example.com!",
  "user": {
    "id": "665abc123...",
    "email": "jane@example.com",
    "role": "user",
    "memberSince": "2024-06-01T10:00:00.000Z"
  }
}
```

**Error Responses:**
- `401` — No token, invalid token, or expired token
- `403` — Insufficient role permissions

---

### GET `/health`

Check if the server is running.

**Response (200):**
```json
{
  "success": true,
  "message": "SecureAuth-API is running.",
  "environment": "development",
  "timestamp": "2024-06-01T10:00:00.000Z"
}
```

---

## 📬 Postman Examples

### 1. Register User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "mypassword123"
}
```

### 2. Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "mypassword123"
}
```

### 3. Access Dashboard (copy token from login response)
```
GET http://localhost:5000/api/auth/dashboard
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🔮 Future Improvements

- [ ] Refresh token rotation
- [ ] Email verification on registration
- [ ] Password reset via email
- [ ] Rate limiting (express-rate-limit)
- [ ] Two-factor authentication (2FA)
- [ ] Swagger / OpenAPI documentation
- [ ] Docker + Docker Compose setup
- [ ] Unit and integration tests (Jest + Supertest)
- [ ] MongoDB Atlas cloud deployment guide

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

> Built with ❤️ as a production-ready authentication starter kit.
