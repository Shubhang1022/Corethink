'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/Dashboard';
import SubjectSelector from '@/components/SubjectSelector';
import LearningWorkspace from '@/components/LearningWorkspace';
import { apiClient } from '@/lib/api';

type View = 'dashboard' | 'selector' | 'workspace';

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<'school' | 'college' | 'competitive'>('school');

  useEffect(() => {
    // Initialize or get userId from localStorage
    const storedUserId = localStorage.getItem('corethink_userId');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      // Create a temporary userId
      const newUserId = `user_${Date.now()}`;
      localStorage.setItem('corethink_userId', newUserId);
      setUserId(newUserId);
    }
  }, []);

  const handleStartLearning = async (subject: string, level: 'school' | 'college' | 'competitive') => {
    if (!userId) return;

    setSelectedSubject(subject);
    setSelectedLevel(level);

    try {
      const response = await apiClient.startSession({
        userId,
        subject,
        level,
      });

      if (response.success) {
        setSessionId(response.sessionId);
        setUserId(response.userId);
        localStorage.setItem('corethink_userId', response.userId);
        setCurrentView('workspace');
      }
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSessionId(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">CORETHINK</h1>
            </div>
            <div className="flex gap-4">
              {currentView !== 'dashboard' && (
                <button
                  onClick={handleBackToDashboard}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600"
                >
                  Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && (
          <Dashboard
            userId={userId || ''}
            onStartLearning={() => setCurrentView('selector')}
          />
        )}

        {currentView === 'selector' && (
          <SubjectSelector
            onSelect={(subject, level) => handleStartLearning(subject, level)}
            onBack={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'workspace' && sessionId && userId && (
          <LearningWorkspace
            sessionId={sessionId}
            userId={userId}
            subject={selectedSubject}
            level={selectedLevel}
            onBack={handleBackToDashboard}
          />
        )}
      </div>
    </main>
  );
}
