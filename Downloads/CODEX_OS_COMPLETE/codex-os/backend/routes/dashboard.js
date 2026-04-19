const express = require('express');
const router = express.Router();
const { protect, ceoOnly } = require('../middleware/auth');
const Task = require('../models/Task');
const User = require('../models/User');
const Resource = require('../models/Resource');

// @route GET /api/dashboard/me — Personal dashboard
router.get('/me', protect, async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [tasks, resources, user] = await Promise.all([
      Task.find({ assignedTo: userId }).sort({ deadline: 1 }),
      Resource.find({
        targetRoles: { $in: [req.user.role, 'ALL'] },
        isActive: true
      }).sort({ stage: 1 }),
      User.findById(userId)
    ]);

    // Task stats
    const now = new Date();
    const stats = {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'COMPLETED').length,
      pending: tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length,
      missed: tasks.filter(t => t.status === 'MISSED' || (t.status !== 'COMPLETED' && now > t.deadline)).length,
      late: tasks.filter(t => t.status === 'COMPLETED' && t.isLate).length,
      onTime: tasks.filter(t => t.status === 'COMPLETED' && t.isOnTime).length,
    };
    stats.progressPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

    // Upcoming deadlines (next 72 hours)
    const upcoming = tasks.filter(t => {
      const diff = new Date(t.deadline) - now;
      return t.status !== 'COMPLETED' && diff > 0 && diff <= 72 * 60 * 60 * 1000;
    });

    res.json({
      success: true,
      dashboard: {
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
          score: user.score,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          penaltyPoints: user.penaltyPoints,
          lockStatus: user.lockStatus,
          escalationFlag: user.escalationFlag,
          missionMode: user.missionMode
        },
        stats,
        tasks,
        upcomingDeadlines: upcoming,
        resources,
        resourceCount: resources.length
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route GET /api/dashboard/ceo — CEO multi-panel view
router.get('/ceo', protect, ceoOnly, async (req, res, next) => {
  try {
    const roles = ['AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER'];
    const now = new Date();

    // Build panel data for each role
    const panels = await Promise.all(roles.map(async (role) => {
      const users = await User.find({ role }).select('-password -privateKeyHash -privateKey');
      const tasks = await Task.find({ assignedRole: role }).sort({ deadline: 1 });
      const resources = await Resource.find({ targetRoles: { $in: [role, 'ALL'] }, isActive: true });

      const roleStats = {
        totalUsers: users.length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'COMPLETED').length,
        missedTasks: tasks.filter(t => t.status === 'MISSED' || (t.status !== 'COMPLETED' && now > t.deadline)).length,
        lockedUsers: users.filter(u => u.lockStatus?.isLocked).length,
        escalatedUsers: users.filter(u => u.escalationFlag).length,
        totalScore: users.reduce((sum, u) => sum + u.score, 0),
        avgProgress: users.length > 0 ? Math.round(users.reduce((sum, u) => sum + u.progressPercentage, 0) / users.length) : 0
      };

      return {
        role,
        roleLabel: role.replace('_', ' '),
        users: users.map(u => ({
          id: u._id,
          name: u.name,
          email: u.email,
          score: u.score,
          currentStreak: u.currentStreak,
          penaltyPoints: u.penaltyPoints,
          lockStatus: u.lockStatus,
          escalationFlag: u.escalationFlag,
          totalTasksCompleted: u.totalTasksCompleted,
          totalTasksAssigned: u.totalTasksAssigned,
          progressPercentage: u.progressPercentage,
          missedDeadlines: u.missedDeadlines
        })),
        tasks,
        resources,
        stats: roleStats
      };
    }));

    // Global stats
    const allUsers = await User.find({ role: { $ne: 'CEO' } });
    const globalStats = {
      totalTeamMembers: allUsers.length,
      lockedMembers: allUsers.filter(u => u.lockStatus?.isLocked).length,
      escalatedMembers: allUsers.filter(u => u.escalationFlag).length,
      avgTeamScore: allUsers.length > 0 ? Math.round(allUsers.reduce((sum, u) => sum + u.score, 0) / allUsers.length) : 0
    };

    res.json({ success: true, panels, globalStats });
  } catch (error) {
    next(error);
  }
});

// @route POST /api/dashboard/ceo/unlock/:userId — CEO manual unlock
router.post('/ceo/unlock/:userId', protect, ceoOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.lockStatus = {
      isLocked: false,
      lockedAt: null,
      lockDuration: 0,
      lockReason: null,
      unlockAt: null
    };
    user.escalationFlag = false;
    await user.save();

    res.json({ success: true, message: `${user.name} has been unlocked by CEO override.` });
  } catch (error) {
    next(error);
  }
});

// @route POST /api/dashboard/ceo/mission/:userId — Toggle mission mode
router.post('/ceo/mission/:userId', protect, ceoOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.missionMode = !user.missionMode;
    if (user.missionMode) user.missionModeActivatedAt = new Date();
    await user.save();

    res.json({ success: true, missionMode: user.missionMode, message: `Mission mode ${user.missionMode ? 'activated' : 'deactivated'} for ${user.name}` });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
