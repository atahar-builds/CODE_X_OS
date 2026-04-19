const express = require('express');
const router = express.Router();
const { protect, ceoOnly } = require('../middleware/auth');
const User = require('../models/User');

// @route GET /api/users — CEO: List all users
router.get('/', protect, ceoOnly, async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-password -privateKeyHash -privateKey')
      .sort({ role: 1, createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
});

// @route GET /api/users/role/:role
router.get('/role/:role', protect, ceoOnly, async (req, res, next) => {
  try {
    const users = await User.find({ role: req.params.role })
      .select('-password -privateKeyHash -privateKey');
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
});

// @route PUT /api/users/:id/toggle-mission — CEO: Toggle mission mode
router.put('/:id/toggle-mission', protect, ceoOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.missionMode = !user.missionMode;
    await user.save();
    res.json({ success: true, missionMode: user.missionMode });
  } catch (error) {
    next(error);
  }
});

// @route DELETE /api/users/:id/flag — CEO: Clear escalation flag
router.delete('/:id/flag', protect, ceoOnly, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { escalationFlag: false });
    res.json({ success: true, message: 'Escalation flag cleared' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
