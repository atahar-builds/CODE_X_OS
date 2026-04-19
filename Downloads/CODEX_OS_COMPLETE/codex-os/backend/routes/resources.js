const express = require('express');
const router = express.Router();
const { protect, ceoOnly } = require('../middleware/auth');
const Resource = require('../models/Resource');

// @route GET /api/resources — Get resources for current user's role
router.get('/', protect, async (req, res, next) => {
  try {
    let query = { isActive: true };

    if (req.user.role !== 'CEO') {
      query.targetRoles = { $in: [req.user.role, 'ALL'] };
    }

    if (req.query.stage) query.stage = req.query.stage;
    if (req.query.category) query.category = req.query.category;
    if (req.query.type) query.type = req.query.type;

    const resources = await Resource.find(query)
      .populate('addedBy', 'name')
      .sort({ stage: 1, createdAt: -1 });

    res.json({ success: true, count: resources.length, resources });
  } catch (error) {
    next(error);
  }
});

// @route POST /api/resources — CEO only: Add resource
router.post('/', protect, ceoOnly, async (req, res, next) => {
  try {
    const resource = await Resource.create({
      ...req.body,
      addedBy: req.user._id
    });
    res.status(201).json({ success: true, resource });
  } catch (error) {
    next(error);
  }
});

// @route PUT /api/resources/:id — CEO only: Update resource
router.put('/:id', protect, ceoOnly, async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (error) {
    next(error);
  }
});

// @route DELETE /api/resources/:id — CEO only
router.delete('/:id', protect, ceoOnly, async (req, res, next) => {
  try {
    await Resource.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Resource removed' });
  } catch (error) {
    next(error);
  }
});

// @route POST /api/resources/:id/view — Increment view count
router.post('/:id/view', protect, async (req, res, next) => {
  try {
    await Resource.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
