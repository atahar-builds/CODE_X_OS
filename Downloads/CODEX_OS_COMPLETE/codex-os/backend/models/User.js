const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name too long']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email']
  },
  role: {
    type: String,
    enum: ['CEO', 'AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER'],
    required: [true, 'Role is required']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false
  },
  privateKey: {
    type: String,
    required: true,
    select: false
  },
  privateKeyHash: {
    type: String,
    required: true,
    select: false
  },
  // Discipline engine
  penaltyPoints: { type: Number, default: 0 },
  missedDeadlines: { type: Number, default: 0 },
  lockStatus: {
    isLocked: { type: Boolean, default: false },
    lockedAt: { type: Date },
    lockDuration: { type: Number, default: 0 }, // hours
    lockReason: { type: String },
    unlockAt: { type: Date }
  },
  escalationFlag: { type: Boolean, default: false },
  // Streak tracking
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastTaskCompletedAt: { type: Date },
  // Progress
  totalTasksCompleted: { type: Number, default: 0 },
  totalTasksAssigned: { type: Number, default: 0 },
  // Leaderboard
  score: { type: Number, default: 0 },
  rank: { type: Number, default: 0 },
  // Mission mode
  missionMode: { type: Boolean, default: false },
  missionModeActivatedAt: { type: Date },
  // Meta
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Compare private key
userSchema.methods.comparePrivateKey = async function(candidateKey) {
  return await bcrypt.compare(candidateKey, this.privateKeyHash);
};

// Check if lock should be auto-released
userSchema.methods.checkAndReleaseLock = function() {
  if (this.lockStatus.isLocked && this.lockStatus.unlockAt) {
    if (new Date() >= this.lockStatus.unlockAt) {
      this.lockStatus.isLocked = false;
      this.lockStatus.lockedAt = null;
      this.lockStatus.unlockAt = null;
      this.lockStatus.lockReason = null;
      return true; // lock was released
    }
  }
  return false;
};

// Get progress percentage
userSchema.virtual('progressPercentage').get(function() {
  if (this.totalTasksAssigned === 0) return 0;
  return Math.round((this.totalTasksCompleted / this.totalTasksAssigned) * 100);
});

userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
