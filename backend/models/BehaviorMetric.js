const mongoose = require('mongoose');

const behaviorMetricSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
  },
  attemptId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Attempt',
    required: true,
  },
  metrics: {
    timeToFirstInteraction: Number,
    timeBetweenInteractions: [Number],
    answerChanges: Number,
    focusDuration: Number,
  },
  recordedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('BehaviorMetric', behaviorMetricSchema);
