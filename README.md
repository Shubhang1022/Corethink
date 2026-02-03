# CORETHINK

AI-powered adaptive learning system for students.

## Features

- **🤖 AI-Powered Learning**: Intelligent task generation and personalized insights using GPT-5.2-Codex
- **Adaptive Learning**: System adjusts difficulty and content based on performance
- **Progress Tracking**: Comprehensive dashboard with analytics and visualizations
- **Multi-Level Support**: School, College, and Competitive exam modes
- **Behavior Analytics**: Tracks time spent, hesitation, retries, and accuracy
- **Weak Topic Identification**: Automatically identifies areas needing improvement
- **Streak Tracking**: Encourages consistent learning habits
- **AI Study Plans**: Personalized 7-day study plans based on performance
- **Learning Pattern Analysis**: AI-powered insights into learning behavior
- **Intelligent Feedback**: Context-aware feedback for every answer

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, Recharts
- **Backend**: Node.js, Express
- **Database**: MongoDB with Mongoose

## Prerequisites

- Node.js 18+ and npm
- MongoDB (local or cloud instance)

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend and backend dependencies
npm run install:all
```

Or manually:
```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Configure Environment Variables

**Backend:**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/corethink
NODE_ENV=development
```

**Frontend:**
Create `frontend/.env.local` (optional, defaults to localhost:5000):
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Start MongoDB

Make sure MongoDB is running:
```bash
# If using local MongoDB
mongod
```

Or use MongoDB Atlas (cloud) and update the connection string in `.env`.

### 4. Run Development Servers

**Terminal 1 - Backend:**
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## Project Structure

```
├── frontend/              # Next.js application
│   ├── app/              # App router pages
│   │   ├── page.tsx      # Main page with routing
│   │   ├── layout.tsx    # Root layout
│   │   └── globals.css   # Global styles
│   ├── components/       # React components
│   │   ├── Dashboard.tsx         # Main dashboard
│   │   ├── SubjectSelector.tsx    # Subject/level selection
│   │   └── LearningWorkspace.tsx  # Task workspace
│   └── lib/              # Utilities
│       └── api.ts        # API client
├── backend/              # Express API
│   ├── models/          # MongoDB models
│   │   ├── User.js
│   │   ├── Session.js
│   │   ├── Attempt.js
│   │   ├── BehaviorMetric.js
│   │   └── ProgressStat.js
│   ├── routes/          # API routes
│   │   ├── sessions.js  # Session management
│   │   ├── tasks.js     # Task generation & submission
│   │   └── dashboard.js # Dashboard data
│   └── server.js        # Entry point
└── README.md
```

## API Endpoints

### Sessions
- `POST /api/sessions/start-session` - Start a new learning session

### Tasks
- `POST /api/tasks/get-task` - Get next learning task (AI-powered)
- `POST /api/tasks/submit-attempt` - Submit answer attempt (with AI feedback)

### Dashboard
- `GET /api/dashboard/dashboard-data?userId=...` - Get dashboard metrics (includes AI analysis)
- `GET /api/dashboard/progress-report?userId=...&subject=...&days=...` - Get detailed progress report
- `GET /api/dashboard/ai-analysis?userId=...` - Get AI-powered progress analysis
- `GET /api/dashboard/study-plan?userId=...&availableTime=...` - Get personalized study plan
- `GET /api/dashboard/learning-patterns?userId=...` - Get learning pattern insights

## Key Features Implementation

### Adaptive Difficulty
- System tracks recent performance (last 5 attempts)
- Automatically adjusts difficulty based on accuracy:
  - >80% accuracy → Increase difficulty
  - <40% accuracy → Decrease difficulty

### Data Tracking
- **Time Tracking**: Records time spent per question
- **Hesitation**: Tracks time before first interaction
- **Retries**: Counts retry attempts
- **Accuracy**: Calculates overall and topic-specific accuracy

### Progress Analytics
- Overall score (weighted: 70% accuracy + 30% streak)
- Daily and weekly time spent
- Accuracy trends over time
- Weak topics identification
- Learning streak tracking

## Usage Flow

1. **Dashboard**: View overall progress, metrics, and weak areas
2. **Select Subject & Level**: Choose learning path (School/College/Competitive)
3. **Learning Workspace**: 
   - Receive adaptive tasks
   - Answer questions (MCQ or short answer)
   - Get immediate feedback
   - System tracks behavior and adjusts difficulty
4. **Progress**: Dashboard updates automatically with new data

## Development Notes

- Frontend uses TypeScript for type safety
- Backend uses ES6 modules with Express
- MongoDB models use Mongoose ODM
- All API responses follow `{ success: boolean, data/error: ... }` format
- User IDs are stored in localStorage for persistence

## AI Features

CORETHINK includes comprehensive AI integration:

- **AI Task Generation**: Creates context-aware, personalized tasks
- **Intelligent Feedback**: Provides actionable insights for each answer
- **Progress Analysis**: AI-powered analysis of strengths and weaknesses
- **Study Plans**: Generates personalized 7-day study plans
- **Pattern Analysis**: Identifies learning patterns and optimal study times

See [AI_FEATURES.md](./AI_FEATURES.md) for detailed documentation.

## Next Steps (Future Enhancements)

- Add more subjects and topics
- Implement spaced repetition algorithm
- Add social features (leaderboards, sharing)
- Mobile app version
- AI-powered concept explanations
- Natural language progress queries
