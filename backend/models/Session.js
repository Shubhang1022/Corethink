const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    enum: ['school', 'college', 'competitive'],
    required: true,
  },
  examMode: {
    type: String,
    default: null,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  endedAt: {
    type: Date,
  },
  currentDifficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active',
  },
});

module.exports = mongoose.model('Session', sessionSchema);
