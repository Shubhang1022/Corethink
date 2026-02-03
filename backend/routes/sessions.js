const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const User = require('../models/User');

// POST /start-session
router.post('/start-session', async (req, res) => {
  try {
    const { userId, subject, level, examMode } = req.body;

    // Create or get user
    let user;
    if (userId) {
      user = await User.findById(userId);
    } else {
      // Create anonymous user
      user = new User({ name: 'Student' });
      await user.save();
    }

    // Create new session
    const session = new Session({
      userId: user._id,
      subject,
      level,
      examMode: examMode || null,
    });
    await session.save();

    res.json({
      success: true,
      sessionId: session._id,
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
