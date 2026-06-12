const jwt = require('jsonwebtoken');
const { User } = require('../models');

// ─────────────────────────────────────────────────────────────────────────────
// protect middleware
// Verifies the Bearer JWT from the Authorization header.
// If valid, attaches the decoded user payload to req.user.
// If invalid or missing, returns 401 immediately.
// ─────────────────────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  // JWT must be sent as:  Authorization: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  try {
    // Decode and verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm the user still exists in the database
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'name', 'email', 'password_changed_at'],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // Reject tokens issued before a password change
    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        success: false,
        message: 'Password was recently changed. Please log in again.',
      });
    }

    req.user = user; // attach to request for downstream controllers
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

module.exports = protect;
