'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface DashboardProps {
  userId: string;
  onStartLearning: () => void;
}

interface DashboardData {
  overallScore: number;
  totalTimeSpent: number;
  dailyTimeSpent: Array<{ date: string; time: number }>;
  weeklyTimeSpent: Array<{ week: string; time: number }>;
  accuracy: number;
  accuracyTrend: Array<{ date: string; accuracy: number }>;
  streak: number;
  weakTopics: Array<{ topic: string; subject: string; accuracy: number; attempts: number }>;
  totalAttempts: number;
  correctAttempts: number;
  aiAnalysis?: {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendation: string;
  };
}

interface StudyPlanDay {
  day: number;
  focus: string;
  topics: string[];
  time: number;
  goals: string[];
}

export default function Dashboard({ userId, onStartLearning }: DashboardProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [studyPlan, setStudyPlan] = useState<StudyPlanDay[] | null>(null);
  const [learningPatterns, setLearningPatterns] = useState<string | null>(null);
  const [showAIFeatures, setShowAIFeatures] = useState(false);

  useEffect(() => {
    if (userId) {
      loadDashboardData();
    }
  }, [userId]);

  const loadDashboardData = async () => {
    try {
      const response = await apiClient.getDashboardData(userId);
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAIFeatures = async () => {
    try {
      const [planResponse, patternsResponse] = await Promise.all([
        apiClient.getStudyPlan(userId, 60),
        apiClient.getLearningPatterns(userId),
      ]);

      if (planResponse.success) {
        setStudyPlan(planResponse.plan);
      }
      if (patternsResponse.success) {
        setLearningPatterns(patternsResponse.patterns);
      }
    } catch (error) {
      console.error('Failed to load AI features:', error);
    }
  };

  useEffect(() => {
    if (showAIFeatures && userId) {
      loadAIFeatures();
    }
  }, [showAIFeatures, userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  const dashboardData = data || {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <button
          onClick={onStartLearning}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Start Learning
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Overall Score"
          value={dashboardData.overallScore}
          unit="/100"
          color="bg-blue-500"
        />
        <MetricCard
          title="Accuracy"
          value={dashboardData.accuracy}
          unit="%"
          color="bg-green-500"
        />
        <MetricCard
          title="Time Spent"
          value={dashboardData.totalTimeSpent}
          unit="min"
          color="bg-purple-500"
        />
        <MetricCard
          title="Streak"
          value={dashboardData.streak}
          unit="days"
          color="bg-orange-500"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accuracy Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dashboardData.accuracyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="accuracy" stroke="#0ea5e9" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Time Spent */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Time Spent</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dashboardData.dailyTimeSpent}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="time" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weak Topics */}
      {dashboardData.weakTopics.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Areas to Improve</h3>
          <div className="space-y-3">
            {dashboardData.weakTopics.map((topic, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{topic.topic}</p>
                  <p className="text-sm text-gray-600">{topic.attempts} attempts</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-red-600">{Math.round(topic.accuracy)}%</p>
                  <p className="text-xs text-gray-500">accuracy</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Learning Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatItem label="Total Attempts" value={dashboardData.totalAttempts} />
          <StatItem label="Correct Answers" value={dashboardData.correctAttempts} />
          <StatItem label="Success Rate" value={`${dashboardData.totalAttempts > 0 ? Math.round((dashboardData.correctAttempts / dashboardData.totalAttempts) * 100) : 0}%`} />
          <StatItem label="Total Sessions" value={Math.ceil(dashboardData.totalAttempts / 10)} />
        </div>
      </div>

      {/* AI-Powered Features */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-lg p-6 border-2 border-purple-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <h3 className="text-xl font-bold text-gray-900">AI-Powered Insights</h3>
          </div>
          <button
            onClick={() => setShowAIFeatures(!showAIFeatures)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold"
          >
            {showAIFeatures ? 'Hide' : 'Show'} AI Features
          </button>
        </div>

        {showAIFeatures && (
          <div className="space-y-6 mt-4">
            {/* AI Analysis */}
            {dashboardData.aiAnalysis && (
              <div className="bg-white rounded-lg p-6 shadow">
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span>📊</span> Performance Analysis
                </h4>
                <p className="text-gray-700 mb-4">{dashboardData.aiAnalysis.summary}</p>
                
                {dashboardData.aiAnalysis.strengths.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-green-700 mb-2">Strengths:</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {dashboardData.aiAnalysis.strengths.map((strength, idx) => (
                        <li key={idx}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {dashboardData.aiAnalysis.weaknesses.length > 0 && (
                  <div className="mb-4">
                    <p className="font-semibold text-red-700 mb-2">Areas to Improve:</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {dashboardData.aiAnalysis.weaknesses.map((weakness, idx) => (
                        <li key={idx}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="font-semibold text-blue-900 mb-1">💡 Recommendation:</p>
                  <p className="text-gray-700">{dashboardData.aiAnalysis.recommendation}</p>
                </div>
              </div>
            )}

            {/* Study Plan */}
            {studyPlan && studyPlan.length > 0 && (
              <div className="bg-white rounded-lg p-6 shadow">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span>📅</span> Personalized 7-Day Study Plan
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {studyPlan.map((day) => (
                    <div key={day.day} className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-purple-600">Day {day.day}</span>
                        <span className="text-sm text-gray-500">{day.time} min</span>
                      </div>
                      <h5 className="font-semibold text-gray-900 mb-2">{day.focus}</h5>
                      <div className="space-y-1">
                        <p className="text-sm text-gray-600">Topics: {day.topics.join(', ')}</p>
                        <div className="mt-2">
                          <p className="text-xs font-semibold text-gray-700 mb-1">Goals:</p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {day.goals.map((goal, idx) => (
                              <li key={idx}>• {goal}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Learning Patterns */}
            {learningPatterns && (
              <div className="bg-white rounded-lg p-6 shadow">
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span>🔍</span> Learning Pattern Analysis
                </h4>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-line">{learningPatterns}</p>
                </div>
              </div>
            )}

            {!dashboardData.aiAnalysis && !studyPlan && !learningPatterns && (
              <div className="text-center py-8 text-gray-500">
                <p>Complete more tasks to unlock AI-powered insights!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ title, value, unit, color }: { title: string; value: number; unit: string; color: string }) {
  const progressWidth = Math.min(value, 100);
  
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
      <div className="flex items-baseline">
        <p className="text-3xl font-bold text-gray-900">{Math.round(value)}</p>
        <p className="text-lg text-gray-500 ml-2">{unit}</p>
      </div>
      <div className="mt-4 h-2 rounded-full bg-gray-200 overflow-hidden relative">
        {/* eslint-disable-next-line @next/next/no-inline-styles */}
        <div 
          className={`h-full ${color} rounded-full transition-all duration-300`}
          style={{ width: `${progressWidth}%` } as React.CSSProperties}
        />
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}
