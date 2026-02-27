const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const protect = async (req, res, next) => {
  let token;

  // Extract token from Authorization header
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    logger.warn(`Unauthorized access attempt from IP: ${req.ip} - No token provided`);
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (fetch fresh from DB to catch role changes)
    const currentUser = await User.findById(decoded.id).select('-password');

    if (!currentUser) {
      logger.warn(`Token valid but user not found: ${decoded.id}`);
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    req.user = currentUser;
    logger.info(`Authenticated request by user: ${currentUser.email} [${currentUser.role}]`);
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logger.warn(`Expired token used from IP: ${req.ip}`);
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please log in again.',
      });
    }

    logger.warn(`Invalid token attempt from IP: ${req.ip} - ${error.message}`);
    return res.status(401).json({
      success: false,
      message: 'Invalid token.',
    });
  }
};

// Role-based access control middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      logger.warn(
        `Forbidden access attempt by user: ${req.user.email} [role: ${req.user.role}] on ${req.originalUrl}`
      );
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
