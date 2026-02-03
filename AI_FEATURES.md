# AI-Powered Features in CORETHINK

## Overview

CORETHINK now includes comprehensive AI integration using OpenRouter API with the `openai/gpt-5.2-codex` model. All AI features are designed to enhance learning through intelligent analysis, personalized recommendations, and adaptive content generation.

## AI Service Architecture

**Location:** `backend/services/aiService.js`

The AI service provides:
- Centralized API communication with OpenRouter
- Error handling with fallback mechanisms
- Structured prompt engineering for consistent responses
- JSON parsing and validation

## AI Features Implemented

### 1. **AI-Powered Task Generation**
- **Endpoint:** `POST /api/tasks/get-task`
- **Function:** `aiService.generateTask()`
- **Features:**
  - Generates context-aware tasks based on subject, level, and difficulty
  - Considers weak topics to focus practice
  - Avoids repeating recent topics
  - Creates both MCQ and short-answer questions
  - Falls back to predefined tasks if AI fails

### 2. **Intelligent Feedback & Insights**
- **Endpoint:** `POST /api/tasks/submit-attempt`
- **Function:** `aiService.generateInsight()`
- **Features:**
  - Provides personalized feedback based on:
    - Correctness of answer
    - Time taken
    - Topic and difficulty level
    - Student's specific answer (for incorrect responses)
  - Encourages and guides without being overly verbose
  - Adapts tone based on performance

### 3. **Progress Analysis**
- **Endpoint:** `GET /api/dashboard/ai-analysis`
- **Function:** `aiService.analyzeProgress()`
- **Features:**
  - Analyzes overall performance metrics
  - Identifies top 3 strengths
  - Highlights top 3 areas needing improvement
  - Provides personalized recommendations
  - Returns structured JSON with actionable insights

### 4. **Personalized Study Plan**
- **Endpoint:** `GET /api/dashboard/study-plan`
- **Function:** `aiService.generateStudyPlan()`
- **Features:**
  - Creates 7-day personalized study plan
  - Considers:
    - Current performance level
    - Weak areas
    - Available time per day
    - Learning consistency (streak)
  - Includes daily:
    - Focus areas
    - Topics to cover
    - Time allocation
    - Specific goals

### 5. **Learning Pattern Analysis**
- **Endpoint:** `GET /api/dashboard/learning-patterns`
- **Function:** `aiService.analyzeLearningPatterns()`
- **Features:**
  - Analyzes behavioral patterns from attempts
  - Identifies:
    - Optimal study times
    - Rushing vs. careful answering patterns
    - Time distribution across difficulties
    - Retry patterns
  - Provides recommendations for improvement

### 6. **Enhanced Dashboard with AI Insights**
- **Location:** `frontend/components/Dashboard.tsx`
- **Features:**
  - AI Analysis section with:
    - Performance summary
    - Strengths and weaknesses
    - Personalized recommendations
  - Interactive 7-day study plan display
  - Learning pattern insights
  - Toggle to show/hide AI features

## API Integration Details

### OpenRouter Configuration
- **Model:** `openai/gpt-5.2-codex`
- **API Key:** Configured in `backend/services/aiService.js`
- **Base URL:** `https://openrouter.ai/api/v1/chat/completions`
- **Headers:** Includes proper authorization and referer headers

### Error Handling
- All AI functions include try-catch blocks
- Fallback mechanisms for when AI is unavailable
- Graceful degradation to non-AI features
- Console logging for debugging

## Frontend Integration

### New API Client Methods
Added to `frontend/lib/api.ts`:
- `getAIAnalysis(userId)` - Get AI progress analysis
- `getStudyPlan(userId, availableTime)` - Get personalized study plan
- `getLearningPatterns(userId)` - Get learning pattern insights

### Dashboard Enhancements
- AI-powered insights section
- Expandable/collapsible AI features
- Visual study plan cards
- Pattern analysis display
- Real-time loading states

## Data Flow

1. **Task Generation:**
   ```
   User requests task → Backend checks progress → AI generates task → Returns to user
   ```

2. **Feedback Generation:**
   ```
   User submits answer → Backend processes → AI generates insight → Returns feedback
   ```

3. **Progress Analysis:**
   ```
   Dashboard loads → Backend fetches data → AI analyzes → Returns insights
   ```

4. **Study Plan:**
   ```
   User requests plan → Backend gets progress → AI generates plan → Returns 7-day plan
   ```

## Benefits

1. **Personalization:** Every student gets tailored content and recommendations
2. **Adaptive Learning:** System adjusts based on AI analysis of performance
3. **Engagement:** Intelligent insights keep students motivated
4. **Efficiency:** Focus on weak areas identified by AI
5. **Scalability:** AI can generate unlimited unique tasks and insights

## Future Enhancements

Potential additions:
- AI-powered explanation generation for incorrect answers
- Spaced repetition algorithm with AI optimization
- Natural language queries about progress
- AI tutor for concept clarification
- Predictive analytics for exam performance

## Configuration

To update AI settings:
1. Edit `backend/services/aiService.js`
2. Modify prompts for different behavior
3. Adjust temperature for creativity vs. consistency
4. Update model if needed

## Testing

All AI features include:
- Fallback mechanisms for testing without API
- Error handling for API failures
- Validation of AI responses
- Graceful degradation
