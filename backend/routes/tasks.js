const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const Attempt = require('../models/Attempt');
const ProgressStat = require('../models/ProgressStat');
const aiService = require('../services/aiService');

// POST /get-task
router.post('/get-task', async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    // Get user's progress to determine difficulty
    const userProgress = await ProgressStat.findOne({ userId: session.userId });
    
    // Get recent attempts for this subject
    const recentAttempts = await Attempt.find({
      userId: session.userId,
      difficulty: session.currentDifficulty,
    }).sort({ submittedAt: -1 }).limit(5);

    // Determine difficulty based on recent performance
    let difficulty = session.currentDifficulty;
    if (recentAttempts.length >= 3) {
      const recentAccuracy = recentAttempts.filter(a => a.isCorrect).length / recentAttempts.length;
      if (recentAccuracy > 0.8 && difficulty !== 'hard') {
        difficulty = difficulty === 'easy' ? 'medium' : 'hard';
      } else if (recentAccuracy < 0.4 && difficulty !== 'easy') {
        difficulty = difficulty === 'hard' ? 'medium' : 'easy';
      }
    }

    // Update session difficulty
    session.currentDifficulty = difficulty;
    await session.save();

    // Get weak topics and recent topics for AI context
    const weakTopics = userProgress?.weakTopics.map(t => t.topic) || [];
    const recentTopics = recentAttempts.map(a => a.topic).slice(0, 3);

    // Generate AI-powered task
    let task;
    try {
      task = await aiService.generateTask(
        session.subject,
        session.level,
        difficulty,
        weakTopics,
        recentTopics
      );
    } catch (error) {
      console.error('AI task generation failed, using fallback:', error);
      task = generateTask(session.subject, session.level, difficulty);
    }

    res.json({
      success: true,
      task: {
        taskId: `task_${Date.now()}`,
        ...task,
        difficulty,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /submit-attempt
router.post('/submit-attempt', async (req, res) => {
  try {
    const {
      sessionId,
      userId,
      taskId,
      taskType,
      question,
      userAnswer,
      correctAnswer,
      timeSpent,
      hesitationTime,
      retryCount,
      difficulty,
      topic,
    } = req.body;

    const isCorrect = userAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();

    const attempt = new Attempt({
      sessionId,
      userId,
      taskId,
      taskType,
      question,
      userAnswer,
      correctAnswer,
      isCorrect,
      timeSpent,
      hesitationTime: hesitationTime || 0,
      retryCount: retryCount || 0,
      difficulty,
      topic,
    });
    await attempt.save();

    // Update progress stats
    await updateProgressStats(userId, isCorrect, timeSpent, topic, sessionId);

    // Generate AI-powered insight
    let insight;
    try {
      insight = await aiService.generateInsight(
        isCorrect,
        topic,
        difficulty,
        timeSpent,
        userAnswer,
        correctAnswer
      );
    } catch (error) {
      console.error('AI insight generation failed, using fallback:', error);
      insight = generateInsight(isCorrect, topic, difficulty);
    }

    res.json({
      success: true,
      isCorrect,
      insight,
      correctAnswer,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper function to generate tasks
function generateTask(subject, level, difficulty) {
  const tasks = {
    maths: {
      easy: {
        question: 'What is 15 + 27?',
        type: 'short_answer',
        correctAnswer: '42',
        topic: 'Arithmetic',
      },
      medium: {
        question: 'Solve for x: 2x + 5 = 15',
        type: 'short_answer',
        correctAnswer: '5',
        topic: 'Algebra',
      },
      hard: {
        question: 'Find the derivative of f(x) = x² + 3x - 2',
        type: 'short_answer',
        correctAnswer: '2x + 3',
        topic: 'Calculus',
      },
    },
    physics: {
      easy: {
        question: 'What is the unit of force?',
        type: 'mcq',
        options: ['Newton', 'Joule', 'Watt', 'Pascal'],
        correctAnswer: 'Newton',
        topic: 'Mechanics',
      },
      medium: {
        question: 'If an object travels 100m in 5 seconds, what is its velocity?',
        type: 'short_answer',
        correctAnswer: '20 m/s',
        topic: 'Kinematics',
      },
      hard: {
        question: 'Calculate the work done when a force of 10N moves an object 5m.',
        type: 'short_answer',
        correctAnswer: '50 J',
        topic: 'Work and Energy',
      },
    },
    chemistry: {
      easy: {
        question: 'What is the chemical symbol for water?',
        type: 'short_answer',
        correctAnswer: 'H2O',
        topic: 'Basics',
      },
      medium: {
        question: 'Balance the equation: H2 + O2 → ?',
        type: 'short_answer',
        correctAnswer: '2H2O',
        topic: 'Chemical Equations',
      },
      hard: {
        question: 'What is the pH of a solution with [H+] = 0.001 M?',
        type: 'short_answer',
        correctAnswer: '3',
        topic: 'Acids and Bases',
      },
    },
    coding: {
      easy: {
        question: 'What does HTML stand for?',
        type: 'mcq',
        options: [
          'HyperText Markup Language',
          'High-Level Machine Language',
          'Home Tool Markup Language',
          'Hyperlink and Text Markup Language',
        ],
        correctAnswer: 'HyperText Markup Language',
        topic: 'Web Basics',
      },
      medium: {
        question: 'What is the output of: print(2 ** 3) in Python?',
        type: 'short_answer',
        correctAnswer: '8',
        topic: 'Python Basics',
      },
      hard: {
        question: 'Write a function to reverse a string (pseudocode or explanation)',
        type: 'short_answer',
        correctAnswer: 'reverse string',
        topic: 'Algorithms',
      },
    },
  };

  const subjectTasks = tasks[subject.toLowerCase()] || tasks.maths;
  const difficultyTask = subjectTasks[difficulty] || subjectTasks.medium;

  return {
    question: difficultyTask.question,
    type: difficultyTask.type,
    options: difficultyTask.options,
    topic: difficultyTask.topic,
    correctAnswer: difficultyTask.correctAnswer,
  };
}

// Helper function to generate insights
function generateInsight(isCorrect, topic, difficulty) {
  if (isCorrect) {
    return `Great! You've mastered ${topic} at ${difficulty} level.`;
  } else {
    return `Keep practicing ${topic}. Review the concept and try again.`;
  }
}

// Helper function to update progress stats
async function updateProgressStats(userId, isCorrect, timeSpent, topic, sessionId) {
  let progress = await ProgressStat.findOne({ userId });
  
  if (!progress) {
    progress = new ProgressStat({ userId });
  }

  // Update basic stats
  progress.totalAttempts += 1;
  if (isCorrect) {
    progress.correctAttempts += 1;
  }
  progress.totalTimeSpent += timeSpent;
  progress.accuracy = (progress.correctAttempts / progress.totalAttempts) * 100;

  // Update daily time
  const today = new Date().toISOString().split('T')[0];
  const dailyTime = progress.dailyTimeSpent.get(today) || 0;
  progress.dailyTimeSpent.set(today, dailyTime + timeSpent);

  // Update streak
  const lastDate = progress.lastActiveDate;
  if (lastDate === today) {
    // Already counted today
  } else if (lastDate && isConsecutiveDay(lastDate, today)) {
    progress.streak += 1;
  } else {
    progress.streak = 1;
  }
  progress.lastActiveDate = today;

  // Update overall score (weighted average)
  progress.overallScore = progress.accuracy * 0.7 + Math.min(progress.streak * 2, 30);

  // Update weak topics
  const topicIndex = progress.weakTopics.findIndex(t => t.topic === topic);
  if (topicIndex >= 0) {
    const topicStat = progress.weakTopics[topicIndex];
    topicStat.attempts += 1;
    if (!isCorrect) {
      topicStat.accuracy = (topicStat.accuracy * (topicStat.attempts - 1)) / topicStat.attempts;
    } else {
      topicStat.accuracy = ((topicStat.accuracy * (topicStat.attempts - 1)) + 100) / topicStat.attempts;
    }
  } else {
    progress.weakTopics.push({
      topic,
      subject: 'general',
      accuracy: isCorrect ? 100 : 0,
      attempts: 1,
    });
  }

  // Keep only top 5 weak topics
  progress.weakTopics.sort((a, b) => a.accuracy - b.accuracy);
  progress.weakTopics = progress.weakTopics.slice(0, 5);

  progress.updatedAt = new Date();
  await progress.save();
}

function isConsecutiveDay(lastDate, today) {
  const last = new Date(lastDate);
  const current = new Date(today);
  const diffTime = Math.abs(current - last);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

module.exports = router;
