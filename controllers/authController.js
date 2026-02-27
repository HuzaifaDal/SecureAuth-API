const jwt = require('jsonwebtoken');
const validator = require('validator');
const User = require('../models/User');
const logger = require('../utils/logger');

// ─── Helper: Generate JWT ────────────────────────────────────────────────────

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

// ─── @route   POST /api/auth/register ────────────────────────────────────────
// ─── @access  Public ─────────────────────────────────────────────────────────

const register = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // ── Input validation ──
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // ── Check for duplicate user ──
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      logger.warn(`Registration attempt with existing email: ${email}`);
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // ── Create user (password hashed via pre-save hook) ──
    const allowedRoles = ['user', 'admin'];
    const assignedRole = allowedRoles.includes(role) ? role : 'user';

    const newUser = await User.create({
      email: email.toLowerCase(),
      password,
      role: assignedRole,
    });

    const token = generateToken(newUser._id, newUser.role);

    logger.info(`New user registered: ${newUser.email} [role: ${newUser.role}]`);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    logger.error(`Register error: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again later.',
    });
  }
};

// ─── @route   POST /api/auth/login ───────────────────────────────────────────
// ─── @access  Public ─────────────────────────────────────────────────────────

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ── Input validation ──
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    // ── Find user (include password for comparison) ──
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      logger.warn(`Login attempt with non-existing email: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // ── Compare password ──
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      logger.warn(`Failed login attempt for user: ${email}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id, user.role);

    logger.info(`User logged in: ${user.email} [role: ${user.role}]`);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error(`Login error: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again later.',
    });
  }
};

// ─── @route   GET /api/auth/dashboard ────────────────────────────────────────
// ─── @access  Protected (requires valid JWT) ─────────────────────────────────

const dashboard = async (req, res) => {
  try {
    logger.info(`Dashboard accessed by: ${req.user.email}`);

    return res.status(200).json({
      success: true,
      message: `Welcome to your dashboard, ${req.user.email}!`,
      user: {
        id: req.user._id,
        email: req.user.email,
        role: req.user.role,
        memberSince: req.user.createdAt,
      },
    });
  } catch (error) {
    logger.error(`Dashboard error: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

module.exports = { register, login, dashboard };
