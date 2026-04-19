const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Resource title required'],
    trim: true,
    maxlength: [200, 'Title too long']
  },
  url: {
    type: String,
    required: [true, 'URL required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description too long']
  },
  type: {
    type: String,
    enum: ['DOCS', 'VIDEO', 'GITHUB', 'ARTICLE', 'TOOL', 'OTHER'],
    default: 'DOCS'
  },
  // Role visibility
  targetRoles: [{
    type: String,
    enum: ['CEO', 'AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER', 'ALL']
  }],
  // SLM → LLM stage categorization
  stage: {
    type: String,
    enum: ['FOUNDATION', 'WEEK_1', 'WEEK_2', 'WEEK_3', 'WEEK_4', 'PHASE_1', 'PHASE_2', 'PHASE_3', 'PHASE_4', 'ADVANCED'],
    default: 'FOUNDATION'
  },
  category: {
    type: String,
    enum: ['PYTHON', 'PYTORCH', 'TRANSFORMERS', 'FINE_TUNING', 'DATA', 'DEPLOYMENT', 'INFRASTRUCTURE', 'EVALUATION', 'GENERAL'],
    default: 'GENERAL'
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: { type: Boolean, default: true },
  viewCount: { type: Number, default: 0 },
  estimatedTime: { type: String }, // e.g. "2 hours", "3 days"
  difficulty: {
    type: String,
    enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'],
    default: 'BEGINNER'
  },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Resource', resourceSchema);
