const axios = require('axios');

const OPENROUTER_API_KEY = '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';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-5.2-codex';

class AIService {
  async callAI(prompt, systemPrompt = null, temperature = 0.7) {
    try {
      const messages = [];
      
      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt,
        });
      }
      
      messages.push({
        role: 'user',
        content: prompt,
      });

      const response = await axios.post(
        OPENROUTER_API_URL,
        {
          model: MODEL,
          messages: messages,
          temperature: temperature,
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://corethink.learning',
            'X-Title': 'CORETHINK Learning System',
          },
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('AI Service Error:', error.response?.data || error.message);
      throw new Error('AI service unavailable');
    }
  }

  async analyzeProgress(userId, progressData, recentAttempts) {
    const systemPrompt = `You are an expert learning analytics AI. Analyze student progress data and provide concise, actionable insights. Focus on patterns, strengths, weaknesses, and recommendations. Keep responses structured and practical.`;

    const prompt = `Analyze this student's learning progress:

**Overall Stats:**
- Overall Score: ${progressData.overallScore}/100
- Accuracy: ${progressData.accuracy}%
- Total Time Spent: ${Math.round(progressData.totalTimeSpent / 60)} minutes
- Streak: ${progressData.streak} days
- Total Attempts: ${progressData.totalAttempts}
- Correct Attempts: ${progressData.correctAttempts}

**Weak Topics:**
${progressData.weakTopics.map(t => `- ${t.topic}: ${Math.round(t.accuracy)}% accuracy (${t.attempts} attempts)`).join('\n') || 'None identified yet'}

**Recent Performance (last 5 attempts):**
${recentAttempts.map(a => `- ${a.topic} (${a.difficulty}): ${a.isCorrect ? 'Correct' : 'Incorrect'} - ${Math.round(a.timeSpent)}s`).join('\n') || 'No recent attempts'}

Provide:
1. A brief performance summary (2-3 sentences)
2. Top 3 strengths
3. Top 3 areas needing improvement
4. Personalized recommendation for next learning focus

Format as JSON:
{
  "summary": "...",
  "strengths": ["...", "...", "..."],
  "weaknesses": ["...", "...", "..."],
  "recommendation": "..."
}`;

    try {
      const response = await this.callAI(prompt, systemPrompt, 0.5);
      // Try to parse JSON, fallback to text
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        // If JSON parsing fails, return structured text
      }
      return {
        summary: response.split('\n')[0] || 'Progress analysis available',
        strengths: [],
        weaknesses: [],
        recommendation: response,
      };
    } catch (error) {
      return {
        summary: 'AI analysis temporarily unavailable',
        strengths: [],
        weaknesses: [],
        recommendation: 'Continue practicing to improve your skills.',
      };
    }
  }

  async generateTask(subject, level, difficulty, weakTopics = [], recentTopics = []) {
    const systemPrompt = `You are an adaptive learning task generator. Create educational tasks that are appropriate for the student's level and difficulty. Tasks should be clear, engaging, and test understanding, not just memorization.`;

    const context = weakTopics.length > 0 
      ? `Focus on these weak areas: ${weakTopics.join(', ')}. `
      : '';
    
    const avoidRecent = recentTopics.length > 0
      ? `Avoid repeating these recent topics: ${recentTopics.join(', ')}. `
      : '';

    const prompt = `Generate a ${difficulty} difficulty ${subject} task for ${level} level students.

${context}${avoidRecent}

Requirements:
- Create a clear, specific question
- Specify the task type: "mcq" or "short_answer"
- If MCQ, provide 4 options (one correct, three plausible distractors)
- Provide the correct answer
- Identify the topic/subtopic
- Make it appropriate for ${level} level

Respond in JSON format:
{
  "question": "...",
  "type": "mcq" or "short_answer",
  "options": ["option1", "option2", "option3", "option4"] (only if type is "mcq"),
  "correctAnswer": "...",
  "topic": "..."
}`;

    try {
      const response = await this.callAI(prompt, systemPrompt, 0.8);
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const task = JSON.parse(jsonMatch[0]);
        // Validate task structure
        if (task.type === 'mcq' && (!task.options || task.options.length !== 4)) {
          throw new Error('Invalid MCQ format');
        }
        return task;
      }
      throw new Error('Invalid response format');
    } catch (error) {
      // Fallback to default task generation
      return this.getFallbackTask(subject, level, difficulty);
    }
  }

  async generateInsight(isCorrect, topic, difficulty, timeSpent, userAnswer, correctAnswer) {
    const systemPrompt = `You are a learning coach. Provide brief, encouraging, and actionable feedback. Keep insights to 2-3 sentences maximum.`;

    const prompt = `Student answered a ${difficulty} ${topic} question.

Result: ${isCorrect ? 'Correct' : 'Incorrect'}
Time taken: ${Math.round(timeSpent)} seconds
${!isCorrect ? `Student answer: ${userAnswer}\nCorrect answer: ${correctAnswer}` : ''}

Provide a brief, encouraging insight that:
${isCorrect ? '- Celebrates the success\n- Reinforces the concept' : '- Acknowledges the attempt\n- Provides a hint or explanation\n- Encourages continued practice'}`;

    try {
      const response = await this.callAI(prompt, systemPrompt, 0.7);
      return response.trim();
    } catch (error) {
      return isCorrect 
        ? `Great work! You've mastered ${topic} at ${difficulty} level.`
        : `Keep practicing ${topic}. Review the concept and try similar problems.`;
    }
  }

  async generateStudyPlan(userId, progressData, availableTime = 60) {
    const systemPrompt = `You are an expert study planner. Create personalized, realistic study plans based on student performance data.`;

    const prompt = `Create a personalized study plan for a student with:

**Current Performance:**
- Overall Score: ${progressData.overallScore}/100
- Accuracy: ${progressData.accuracy}%
- Streak: ${progressData.streak} days

**Weak Areas:**
${progressData.weakTopics.map(t => `- ${t.topic}: ${Math.round(t.accuracy)}% accuracy`).join('\n') || 'None identified'}

**Available Time:** ${availableTime} minutes per day

Generate a 7-day study plan that:
1. Focuses on weak areas
2. Maintains consistency
3. Is realistic for the time available
4. Includes variety to prevent burnout

Format as JSON array:
[
  {
    "day": 1,
    "focus": "...",
    "topics": ["..."],
    "time": ...,
    "goals": ["..."]
  },
  ...
]`;

    try {
      const response = await this.callAI(prompt, systemPrompt, 0.6);
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return this.getFallbackStudyPlan();
    } catch (error) {
      return this.getFallbackStudyPlan();
    }
  }

  async analyzeLearningPatterns(attempts, behaviorMetrics) {
    const systemPrompt = `You are a learning pattern analyst. Identify patterns in student behavior and performance.`;

    const prompt = `Analyze learning patterns from ${attempts.length} attempts:

**Performance Data:**
- Average time per question: ${Math.round(attempts.reduce((s, a) => s + a.timeSpent, 0) / attempts.length)}s
- Average accuracy: ${Math.round((attempts.filter(a => a.isCorrect).length / attempts.length) * 100)}%
- Retry rate: ${Math.round((attempts.filter(a => a.retryCount > 0).length / attempts.length) * 100)}%

**Time Patterns:**
- Questions answered quickly (<30s): ${attempts.filter(a => a.timeSpent < 30).length}
- Questions taking longer (>60s): ${attempts.filter(a => a.timeSpent > 60).length}

**Difficulty Distribution:**
- Easy: ${attempts.filter(a => a.difficulty === 'easy').length}
- Medium: ${attempts.filter(a => a.difficulty === 'medium').length}
- Hard: ${attempts.filter(a => a.difficulty === 'hard').length}

Identify:
1. Learning style patterns
2. Optimal study time recommendations
3. Areas where student rushes or takes too long
4. Suggestions for improvement

Keep response concise (3-4 bullet points).`;

    try {
      const response = await this.callAI(prompt, systemPrompt, 0.5);
      return response;
    } catch (error) {
      return 'Pattern analysis temporarily unavailable. Continue practicing to build more data.';
    }
  }

  getFallbackTask(subject, level, difficulty) {
    // Fallback to existing task generation logic
    const tasks = {
      maths: {
        easy: { question: 'What is 15 + 27?', type: 'short_answer', correctAnswer: '42', topic: 'Arithmetic' },
        medium: { question: 'Solve for x: 2x + 5 = 15', type: 'short_answer', correctAnswer: '5', topic: 'Algebra' },
        hard: { question: 'Find the derivative of f(x) = x² + 3x - 2', type: 'short_answer', correctAnswer: '2x + 3', topic: 'Calculus' },
      },
      physics: {
        easy: { question: 'What is the unit of force?', type: 'mcq', options: ['Newton', 'Joule', 'Watt', 'Pascal'], correctAnswer: 'Newton', topic: 'Mechanics' },
        medium: { question: 'If an object travels 100m in 5 seconds, what is its velocity?', type: 'short_answer', correctAnswer: '20 m/s', topic: 'Kinematics' },
        hard: { question: 'Calculate the work done when a force of 10N moves an object 5m.', type: 'short_answer', correctAnswer: '50 J', topic: 'Work and Energy' },
      },
      chemistry: {
        easy: { question: 'What is the chemical symbol for water?', type: 'short_answer', correctAnswer: 'H2O', topic: 'Basics' },
        medium: { question: 'Balance the equation: H2 + O2 → ?', type: 'short_answer', correctAnswer: '2H2O', topic: 'Chemical Equations' },
        hard: { question: 'What is the pH of a solution with [H+] = 0.001 M?', type: 'short_answer', correctAnswer: '3', topic: 'Acids and Bases' },
      },
      coding: {
        easy: { question: 'What does HTML stand for?', type: 'mcq', options: ['HyperText Markup Language', 'High-Level Machine Language', 'Home Tool Markup Language', 'Hyperlink and Text Markup Language'], correctAnswer: 'HyperText Markup Language', topic: 'Web Basics' },
        medium: { question: 'What is the output of: print(2 ** 3) in Python?', type: 'short_answer', correctAnswer: '8', topic: 'Python Basics' },
        hard: { question: 'Write a function to reverse a string (pseudocode or explanation)', type: 'short_answer', correctAnswer: 'reverse string', topic: 'Algorithms' },
      },
    };

    const subjectTasks = tasks[subject.toLowerCase()] || tasks.maths;
    return subjectTasks[difficulty] || subjectTasks.medium;
  }

  getFallbackStudyPlan() {
    return [
      { day: 1, focus: 'Weak Topics Review', topics: ['Review weak areas'], time: 30, goals: ['Complete 10 practice questions'] },
      { day: 2, focus: 'Mixed Practice', topics: ['All topics'], time: 30, goals: ['Maintain accuracy above 70%'] },
      { day: 3, focus: 'Challenge Mode', topics: ['Harder problems'], time: 30, goals: ['Attempt 5 hard questions'] },
      { day: 4, focus: 'Weak Topics Deep Dive', topics: ['Focus on lowest accuracy topics'], time: 30, goals: ['Improve weak topic accuracy'] },
      { day: 5, focus: 'Mixed Practice', topics: ['All topics'], time: 30, goals: ['Complete 15 questions'] },
      { day: 6, focus: 'Review and Consolidate', topics: ['Review mistakes'], time: 30, goals: ['Review past incorrect answers'] },
      { day: 7, focus: 'Assessment', topics: ['Full assessment'], time: 30, goals: ['Complete full practice session'] },
    ];
  }
}

module.exports = new AIService();
