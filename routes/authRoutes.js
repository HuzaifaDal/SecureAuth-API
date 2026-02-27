const express = require('express');
const router = express.Router();
const { register, login, dashboard } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Authenticate user and return JWT
// @access  Public
router.post('/login', login);

// @route   GET /api/auth/dashboard
// @desc    Protected dashboard — requires valid Bearer token
// @access  Private
router.get('/dashboard', protect, dashboard);

module.exports = router;
