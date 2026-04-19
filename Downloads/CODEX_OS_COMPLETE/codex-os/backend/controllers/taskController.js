const Task = require('../models/Task');
const User = require('../models/User');

// Apply discipline penalties
const applyPenalty = async (userId, missType) => {
  const user = await User.findById(userId);
  if (!user) return;

  user.missedDeadlines += 1;
  user.penaltyPoints += 5;
  user.currentStreak = 0; // Break streak

  const missed = user.missedDeadlines;

  if (missed === 1) {
    // Warning only
    console.log(`⚠️  Warning issued to user ${user.name}`);
  } else if (missed === 2) {
    // 24h lock
    user.lockStatus = {
      isLocked: true,
      lockedAt: new Date(),
      lockDuration: 24,
      lockReason: '2 missed deadlines - 24h automatic lock',
      unlockAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
    console.log(`🔒 User ${user.name} locked for 24 hours`);
  } else if (missed >= 3) {
    // Escalation
    user.escalationFlag = true;
    user.lockStatus = {
      isLocked: true,
      lockedAt: new Date(),
      lockDuration: 48,
      lockReason: '3+ missed deadlines - escalation flag raised',
      unlockAt: new Date(Date.now() + 48 * 60 * 60 * 1000)
    };
    console.log(`🚨 Escalation flag raised for user ${user.name}`);
  }

  await user.save();
};

// @route GET /api/tasks
exports.getTasks = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'CEO') {
      // CEO sees all, with optional role filter
      if (req.query.role) query.assignedRole = req.query.role;
    } else {
      // Other roles only see their own tasks
      query.assignedTo = req.user._id;
    }

    if (req.query.status) query.status = req.query.status;
    if (req.query.phase) query.phase = req.query.phase;
    if (req.query.priority) query.priority = req.query.priority;

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name role')
      .sort({ deadline: 1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/tasks/by-role/:role
exports.getTasksByRole = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignedRole: req.params.role })
      .populate('assignedTo', 'name email')
      .sort({ deadline: 1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name role');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Role isolation
    if (req.user.role !== 'CEO' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, deadline, phase, priority, resources, pointsValue, penaltyPoints, tags } = req.body;

    if (!assignedTo || !title || !description || !deadline) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const assignedUser = await User.findById(assignedTo);
    if (!assignedUser) {
      return res.status(404).json({ success: false, message: 'Assigned user not found' });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedRole: assignedUser.role,
      assignedBy: req.user._id,
      deadline: new Date(deadline),
      phase,
      priority,
      resources: resources || [],
      pointsValue: pointsValue || 10,
      penaltyPoints: penaltyPoints || 5,
      tags: tags || []
    });

    // Update user's total tasks assigned
    await User.findByIdAndUpdate(assignedTo, { $inc: { totalTasksAssigned: 1 } });

    await task.populate('assignedTo', 'name email role');
    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('assignedTo', 'name email role');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
};

// @route POST /api/tasks/:id/complete
exports.completeTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Only assigned user can complete (or CEO)
    if (req.user.role !== 'CEO' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (task.status === 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Task already completed' });
    }

    const now = new Date();
    const isOnTime = now <= new Date(task.deadline);

    task.status = 'COMPLETED';
    task.completedAt = now;
    task.isOnTime = isOnTime;
    task.isLate = !isOnTime;
    task.isMissed = false;
    task.completionNote = req.body.completionNote || '';
    task.pointsEarned = isOnTime ? task.pointsValue : Math.floor(task.pointsValue * 0.5);

    await task.save();

    // Update user stats
    const user = await User.findById(task.assignedTo);
    user.totalTasksCompleted += 1;
    user.score += task.pointsEarned;
    user.lastTaskCompletedAt = now;

    // Streak logic
    const lastCompleted = user.lastTaskCompletedAt;
    const daysSinceLast = lastCompleted
      ? Math.floor((now - lastCompleted) / (1000 * 60 * 60 * 24))
      : null;

    if (!lastCompleted || daysSinceLast <= 1) {
      user.currentStreak += 1;
      if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
      }
    } else {
      user.currentStreak = 1;
    }

    await user.save();

    res.json({
      success: true,
      task,
      pointsEarned: task.pointsEarned,
      isOnTime,
      newStreak: user.currentStreak
    });
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Decrement user's total tasks
    await User.findByIdAndUpdate(task.assignedTo, { $inc: { totalTasksAssigned: -1 } });

    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};
