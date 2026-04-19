const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { customAlphabet } = require('nanoid');
const User = require('../models/User');

// Generate private key: format CXOS-XXXX-XXXX-XXXX
const generatePrivateKey = () => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const nanoid = customAlphabet(alphabet, 4);
  return `CXOS-${nanoid()}-${nanoid()}-${nanoid()}`;
};

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const sendTokenResponse = (user, statusCode, res, privateKey = null) => {
  const token = signToken(user._id);

  const responseData = {
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      penaltyPoints: user.penaltyPoints,
      lockStatus: user.lockStatus,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      score: user.score,
      escalationFlag: user.escalationFlag,
      totalTasksCompleted: user.totalTasksCompleted,
      totalTasksAssigned: user.totalTasksAssigned,
      progressPercentage: user.progressPercentage,
      missionMode: user.missionMode
    }
  };

  // Only send private key on initial registration
  if (privateKey) {
    responseData.privateKey = privateKey;
    responseData.message = '⚠️ SAVE THIS PRIVATE KEY. It will NEVER be shown again.';
  }

  res.status(statusCode).json(responseData);
};

// @route POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    // Check if email exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Generate private key
    const privateKey = generatePrivateKey();
    const privateKeyHash = await bcrypt.hash(privateKey, 12);

    const user = await User.create({
      name,
      email,
      password,
      role,
      privateKey: privateKey.slice(0, 5) + '***', // Store partial for display only
      privateKeyHash
    });

    sendTokenResponse(user, 201, res, privateKey);
  } catch (error) {
    next(error);
  }
};

// @route POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password, privateKey } = req.body;

    if (!email || !password || !privateKey) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and private key are required'
      });
    }

    // Find user with sensitive fields
    const user = await User.findOne({ email })
      .select('+password +privateKeyHash');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password
    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check private key
    const keyMatch = await user.comparePrivateKey(privateKey);
    if (!keyMatch) {
      return res.status(401).json({ success: false, message: 'Invalid private key' });
    }

    // Auto-release lock if time has passed
    const lockReleased = user.checkAndReleaseLock();
    if (lockReleased) await user.save();

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check and release lock
    const lockReleased = user.checkAndReleaseLock();
    if (lockReleased) await user.save();

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        penaltyPoints: user.penaltyPoints,
        missedDeadlines: user.missedDeadlines,
        lockStatus: user.lockStatus,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        score: user.score,
        escalationFlag: user.escalationFlag,
        totalTasksCompleted: user.totalTasksCompleted,
        totalTasksAssigned: user.totalTasksAssigned,
        progressPercentage: user.progressPercentage,
        missionMode: user.missionMode,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/auth/refresh
exports.refreshToken = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @route POST /api/auth/logout
exports.logout = async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};
