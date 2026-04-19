const Task = require('../models/Task');
const User = require('../models/User');

exports.runDeadlineCheck = async () => {
  try {
    const now = new Date();

    // Find all non-completed tasks with passed deadlines
    const overdueTasksRaw = await Task.find({
      deadline: { $lt: now },
      status: { $in: ['PENDING', 'IN_PROGRESS'] }
    });

    for (const task of overdueTasksRaw) {
      task.status = 'MISSED';
      task.isMissed = true;
      task.isOnTime = false;
      await task.save();

      // Apply penalty to user
      const user = await User.findById(task.assignedTo);
      if (!user) continue;

      user.missedDeadlines += 1;
      user.penaltyPoints += task.penaltyPoints || 5;
      user.currentStreak = 0; // Break streak

      const missed = user.missedDeadlines;

      if (missed === 2 && !user.lockStatus.isLocked) {
        user.lockStatus = {
          isLocked: true,
          lockedAt: now,
          lockDuration: 24,
          lockReason: '2 missed deadlines — 24h automatic lock',
          unlockAt: new Date(now.getTime() + 24 * 60 * 60 * 1000)
        };
      } else if (missed >= 3) {
        user.escalationFlag = true;
        if (!user.lockStatus.isLocked) {
          user.lockStatus = {
            isLocked: true,
            lockedAt: now,
            lockDuration: 48,
            lockReason: '3+ missed deadlines — escalation raised',
            unlockAt: new Date(now.getTime() + 48 * 60 * 60 * 1000)
          };
        }
      }

      await user.save();
      console.log(`[CRON] Penalty applied to ${user.name} — missed: ${missed}`);
    }

    // Auto-release expired locks
    const lockedUsers = await User.find({ 'lockStatus.isLocked': true });
    for (const user of lockedUsers) {
      if (user.lockStatus.unlockAt && now >= user.lockStatus.unlockAt) {
        user.lockStatus.isLocked = false;
        user.lockStatus.lockedAt = null;
        user.lockStatus.unlockAt = null;
        await user.save();
        console.log(`[CRON] Lock auto-released for ${user.name}`);
      }
    }

    console.log(`[CRON] Deadline check complete. Processed ${overdueTasksRaw.length} overdue tasks.`);
  } catch (error) {
    console.error('[CRON] Error during deadline check:', error.message);
  }
};
