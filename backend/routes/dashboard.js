const express = require('express');
const router = express.Router();
const ProgressStat = require('../models/ProgressStat');
const Attempt = require('../models/Attempt');
const Session = require('../models/Session');
const BehaviorMetric = require('../models/BehaviorMetric');
const aiService = require('../services/aiService');

// GET /dashboard-data
router.get('/dashboard-data', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const progress = await ProgressStat.findOne({ userId });
    
    if (!progress) {
      return res.json({
        success: true,
        data: getEmptyDashboard(),
      });
    }

    // Get accuracy trend (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentAttempts = await Attempt.find({
      userId,
      submittedAt: { $gte: sevenDaysAgo },
    }).sort({ submittedAt: 1 });

    // Calculate daily accuracy
    const dailyAccuracy = {};
    recentAttempts.forEach(attempt => {
      const date = attempt.submittedAt.toISOString().split('T')[0];
      if (!dailyAccuracy[date]) {
        dailyAccuracy[date] = { correct: 0, total: 0 };
      }
      dailyAccuracy[date].total += 1;
      if (attempt.isCorrect) {
        dailyAccuracy[date].correct += 1;
      }
    });

    const accuracyData = Object.entries(dailyAccuracy).map(([date, stats]) => ({
      date,
      accuracy: (stats.correct / stats.total) * 100,
    }));

    // Get daily time spent (last 7 days)
    const dailyTime = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const time = progress.dailyTimeSpent.get(dateStr) || 0;
      dailyTime.push({
        date: dateStr,
        time: Math.round(time / 60), // convert to minutes
      });
    }

    // Get weekly time
    const weeklyTime = Array.from(progress.weeklyTimeSpent.entries()).map(([week, time]) => ({
      week,
      time: Math.round(time / 60),
    }));

    // Get recent attempts for AI analysis
    const recentAttemptsForAI = await Attempt.find({
      userId,
    }).sort({ submittedAt: -1 }).limit(5);

    // Generate AI analysis (async, don't block response)
    let aiAnalysis = null;
    try {
      aiAnalysis = await aiService.analyzeProgress(
        userId,
        {
          overallScore: progress.overallScore,
          accuracy: progress.accuracy,
          totalTimeSpent: progress.totalTimeSpent,
          streak: progress.streak,
          totalAttempts: progress.totalAttempts,
          correctAttempts: progress.correctAttempts,
          weakTopics: progress.weakTopics,
        },
        recentAttemptsForAI
      );
    } catch (error) {
      console.error('AI analysis failed:', error);
    }

    res.json({
      success: true,
      data: {
        overallScore: Math.round(progress.overallScore),
        totalTimeSpent: Math.round(progress.totalTimeSpent / 60), // minutes
        dailyTimeSpent: dailyTime,
        weeklyTimeSpent: weeklyTime,
        accuracy: Math.round(progress.accuracy),
        accuracyTrend: accuracyData,
        streak: progress.streak,
        weakTopics: progress.weakTopics,
        totalAttempts: progress.totalAttempts,
        correctAttempts: progress.correctAttempts,
        aiAnalysis: aiAnalysis,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /progress-report
router.get('/progress-report', async (req, res) => {
  try {
    const { userId, subject, days } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const daysBack = parseInt(days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const query = {
      userId,
      submittedAt: { $gte: startDate },
    };

    if (subject) {
      const sessions = await Session.find({ userId, subject });
      const sessionIds = sessions.map(s => s._id);
      query.sessionId = { $in: sessionIds };
    }

    const attempts = await Attempt.find(query).sort({ submittedAt: -1 });

    const report = {
      totalAttempts: attempts.length,
      correctAttempts: attempts.filter(a => a.isCorrect).length,
      averageTimeSpent: attempts.reduce((sum, a) => sum + a.timeSpent, 0) / attempts.length || 0,
      topics: {},
      difficultyBreakdown: {
        easy: { total: 0, correct: 0 },
        medium: { total: 0, correct: 0 },
        hard: { total: 0, correct: 0 },
      },
    };

    attempts.forEach(attempt => {
      // Topic stats
      if (!report.topics[attempt.topic]) {
        report.topics[attempt.topic] = { total: 0, correct: 0 };
      }
      report.topics[attempt.topic].total += 1;
      if (attempt.isCorrect) {
        report.topics[attempt.topic].correct += 1;
      }

      // Difficulty stats
      report.difficultyBreakdown[attempt.difficulty].total += 1;
      if (attempt.isCorrect) {
        report.difficultyBreakdown[attempt.difficulty].correct += 1;
      }
    });

    // Calculate accuracies
    Object.keys(report.topics).forEach(topic => {
      const stats = report.topics[topic];
      stats.accuracy = (stats.correct / stats.total) * 100;
    });

    Object.keys(report.difficultyBreakdown).forEach(difficulty => {
      const stats = report.difficultyBreakdown[difficulty];
      stats.accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    });

    res.json({
      success: true,
      report,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /ai-analysis
router.get('/ai-analysis', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const progress = await ProgressStat.findOne({ userId });
    if (!progress) {
      return res.json({
        success: true,
        analysis: {
          summary: 'Start learning to get AI-powered insights!',
          strengths: [],
          weaknesses: [],
          recommendation: 'Begin your learning journey to unlock personalized recommendations.',
        },
      });
    }

    const recentAttempts = await Attempt.find({ userId })
      .sort({ submittedAt: -1 })
      .limit(10);

    const analysis = await aiService.analyzeProgress(
      userId,
      {
        overallScore: progress.overallScore,
        accuracy: progress.accuracy,
        totalTimeSpent: progress.totalTimeSpent,
        streak: progress.streak,
        totalAttempts: progress.totalAttempts,
        correctAttempts: progress.correctAttempts,
        weakTopics: progress.weakTopics,
      },
      recentAttempts
    );

    res.json({
      success: true,
      analysis,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /study-plan
router.get('/study-plan', async (req, res) => {
  try {
    const { userId, availableTime } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const progress = await ProgressStat.findOne({ userId });
    if (!progress) {
      return res.json({
        success: true,
        plan: [],
      });
    }

    const timePerDay = parseInt(availableTime) || 60;
    const plan = await aiService.generateStudyPlan(userId, {
      overallScore: progress.overallScore,
      accuracy: progress.accuracy,
      streak: progress.streak,
      weakTopics: progress.weakTopics,
    }, timePerDay);

    res.json({
      success: true,
      plan,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /learning-patterns
router.get('/learning-patterns', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const attempts = await Attempt.find({ userId })
      .sort({ submittedAt: -1 })
      .limit(50);

    if (attempts.length === 0) {
      return res.json({
        success: true,
        patterns: 'Not enough data yet. Complete more tasks to get pattern analysis.',
      });
    }

    const behaviorMetrics = await BehaviorMetric.find({
      userId,
      attemptId: { $in: attempts.map(a => a._id) },
    });

    const patterns = await aiService.analyzeLearningPatterns(attempts, behaviorMetrics);

    res.json({
      success: true,
      patterns,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

function getEmptyDashboard() {
  return {
    overallScore: 0,
    totalTimeSpent: 0,
    dailyTimeSpent: [],
    weeklyTimeSpent: [],
    accuracy: 0,
    accuracyTrend: [],
    streak: 0,
    weakTopics: [],
    totalAttempts: 0,
    correctAttempts: 0,
  };
}

module.exports = router;
