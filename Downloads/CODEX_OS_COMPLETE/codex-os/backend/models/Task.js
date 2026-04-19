const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title required'],
    trim: true,
    maxlength: [200, 'Title too long']
  },
  description: {
    type: String,
    required: [true, 'Task description required'],
    maxlength: [2000, 'Description too long']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedRole: {
    type: String,
    enum: ['CEO', 'AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER'],
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline required']
  },
  phase: {
    type: String,
    enum: ['WEEK_1', 'WEEK_2', 'WEEK_3', 'WEEK_4', 'PHASE_1', 'PHASE_2', 'PHASE_3', 'PHASE_4'],
    default: 'WEEK_1'
  },
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  status: {
    type: String,
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'LATE', 'MISSED'],
    default: 'PENDING'
  },
  completedAt: { type: Date },
  completionNote: { type: String, maxlength: 500 },
  // Auto-status flags
  isOnTime: { type: Boolean },
  isLate: { type: Boolean, default: false },
  isMissed: { type: Boolean, default: false },
  // Resources linked to task
  resources: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, enum: ['DOCS', 'VIDEO', 'GITHUB', 'ARTICLE', 'OTHER'], default: 'DOCS' }
  }],
  // Points system
  pointsValue: { type: Number, default: 10 },
  pointsEarned: { type: Number, default: 0 },
  // Penalty if missed
  penaltyPoints: { type: Number, default: 5 },
  tags: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Auto-update status based on deadline
taskSchema.methods.updateAutoStatus = function() {
  const now = new Date();
  if (this.status === 'COMPLETED') {
    this.isOnTime = this.completedAt <= this.deadline;
    this.isLate = !this.isOnTime;
    this.isMissed = false;
  } else if (now > this.deadline) {
    this.status = 'MISSED';
    this.isMissed = true;
    this.isLate = false;
    this.isOnTime = false;
  }
};

// Virtual: time remaining in ms
taskSchema.virtual('timeRemaining').get(function() {
  if (this.status === 'COMPLETED' || this.status === 'MISSED') return 0;
  return Math.max(0, new Date(this.deadline) - new Date());
});

taskSchema.virtual('isOverdue').get(function() {
  return new Date() > this.deadline && this.status !== 'COMPLETED';
});

taskSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Task', taskSchema);
