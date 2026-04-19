const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route GET /api/leaderboard
router.get('/', protect, async (req, res, next) => {
  try {
    const users = await User.find({ role: { $ne: 'CEO' }, isActive: true })
      .select('name role score currentStreak longestStreak totalTasksCompleted missedDeadlines penaltyPoints escalationFlag')
      .sort({ score: -1, currentStreak: -1 });

    const leaderboard = users.map((user, idx) => ({
      rank: idx + 1,
      id: user._id,
      name: user.name,
      role: user.role,
      score: user.score,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      totalTasksCompleted: user.totalTasksCompleted,
      missedDeadlines: user.missedDeadlines,
      penaltyPoints: user.penaltyPoints,
      escalationFlag: user.escalationFlag,
      isCurrentUser: user._id.toString() === req.user._id.toString()
    }));

    res.json({ success: true, leaderboard });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
