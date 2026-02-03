const mongoose = require('mongoose');

const progressStatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  overallScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  totalTimeSpent: {
    type: Number, // in seconds
    default: 0,
  },
  dailyTimeSpent: {
    type: Map,
    of: Number, // date string -> seconds
    default: {},
  },
  weeklyTimeSpent: {
    type: Map,
    of: Number, // week string -> seconds
    default: {},
  },
  accuracy: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  totalAttempts: {
    type: Number,
    default: 0,
  },
  correctAttempts: {
    type: Number,
    default: 0,
  },
  streak: {
    type: Number,
    default: 0,
  },
  lastActiveDate: {
    type: String, // YYYY-MM-DD format
  },
  weakTopics: [{
    topic: String,
    subject: String,
    accuracy: Number,
    attempts: Number,
  }],
  subjectStats: {
    type: Map,
    of: {
      accuracy: Number,
      attempts: Number,
      timeSpent: Number,
    },
    default: {},
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ProgressStat', progressStatSchema);
