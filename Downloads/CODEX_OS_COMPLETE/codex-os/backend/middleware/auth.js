const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized. No token.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired.' });
    }
    next(error);
  }
};

// CEO only middleware
exports.ceoOnly = (req, res, next) => {
  if (req.user.role !== 'CEO') {
    return res.status(403).json({ success: false, message: 'CEO access required.' });
  }
  next();
};

// Check if user is locked
exports.checkLocked = (req, res, next) => {
  const user = req.user;

  if (user.lockStatus.isLocked) {
    // Check if lock has expired
    if (user.lockStatus.unlockAt && new Date() >= user.lockStatus.unlockAt) {
      // Release lock async
      User.findByIdAndUpdate(user._id, {
        'lockStatus.isLocked': false,
        'lockStatus.lockedAt': null,
        'lockStatus.unlockAt': null
      }).catch(console.error);
      return next();
    }

    return res.status(423).json({
      success: false,
      message: 'Account temporarily locked.',
      lockStatus: user.lockStatus,
      unlockAt: user.lockStatus.unlockAt
    });
  }
  next();
};

// Role isolation: users can only access their own data
exports.roleIsolation = (req, res, next) => {
  // CEO can access anything
  if (req.user.role === 'CEO') return next();

  // Other roles: only their own data
  if (req.params.userId && req.params.userId !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Role isolation enforced.'
    });
  }
  next();
};
