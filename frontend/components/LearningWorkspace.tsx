'use client';

import { useState, useEffect, useRef } from 'react';
import { apiClient, Task } from '@/lib/api';

interface LearningWorkspaceProps {
  sessionId: string;
  userId: string;
  subject: string;
  level: 'school' | 'college' | 'competitive';
  onBack: () => void;
}

export default function LearningWorkspace({
  sessionId,
  userId,
  subject,
  level,
  onBack,
}: LearningWorkspaceProps) {
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [insight, setInsight] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const startTimeRef = useRef<number>(Date.now());
  const hesitationTimeRef = useRef<number>(0);
  const firstInteractionRef = useRef<boolean>(false);

  useEffect(() => {
    loadTask();
  }, [sessionId]);

  const loadTask = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiClient.getTask(sessionId);
      if (response.success) {
        setCurrentTask(response.task);
        setUserAnswer('');
        setSelectedOption('');
        setIsSubmitted(false);
        setRetryCount(0);
        startTimeRef.current = Date.now();
        hesitationTimeRef.current = 0;
        firstInteractionRef.current = false;
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    if (!firstInteractionRef.current) {
      hesitationTimeRef.current = (Date.now() - startTimeRef.current) / 1000;
      firstInteractionRef.current = true;
    }
    setUserAnswer(value);
  };

  const handleOptionSelect = (option: string) => {
    if (!firstInteractionRef.current) {
      hesitationTimeRef.current = (Date.now() - startTimeRef.current) / 1000;
      firstInteractionRef.current = true;
    }
    setSelectedOption(option);
  };

  const handleSubmit = async () => {
    if (!currentTask) return;

    const answer = currentTask.type === 'mcq' ? selectedOption : userAnswer;
    if (!answer.trim()) {
      alert('Please provide an answer');
      return;
    }

    const timeSpent = (Date.now() - startTimeRef.current) / 1000;

    try {
      const response = await apiClient.submitAttempt({
        sessionId,
        userId,
        taskId: currentTask.taskId,
        taskType: currentTask.type,
        question: currentTask.question,
        userAnswer: answer,
        correctAnswer: currentTask.correctAnswer,
        timeSpent,
        hesitationTime: hesitationTimeRef.current,
        retryCount,
        difficulty: currentTask.difficulty,
        topic: currentTask.topic,
      });

      if (response.success) {
        setIsSubmitted(true);
        setIsCorrect(response.isCorrect);
        setInsight(response.insight);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit answer');
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    setIsSubmitted(false);
    setUserAnswer('');
    setSelectedOption('');
    startTimeRef.current = Date.now();
    firstInteractionRef.current = false;
  };

  const handleNext = () => {
    loadTask();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading task...</div>
      </div>
    );
  }

  if (error && !currentTask) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={loadTask}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!currentTask) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={onBack}
            className="text-gray-600 hover:text-gray-900 mb-2"
          >
            ← Back to Dashboard
          </button>
          <h2 className="text-2xl font-bold text-gray-900">
            {subject.charAt(0).toUpperCase() + subject.slice(1)} - {level.charAt(0).toUpperCase() + level.slice(1)}
          </h2>
        </div>
        <div className="text-sm text-gray-600">
          Difficulty: <span className="font-semibold capitalize">{currentTask.difficulty}</span>
        </div>
      </div>

      {/* Task Card */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
              {currentTask.topic}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium capitalize">
              {currentTask.difficulty}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">{currentTask.question}</h3>
        </div>

        {/* Answer Input */}
        {!isSubmitted && (
          <div className="space-y-4">
            {currentTask.type === 'mcq' && currentTask.options ? (
              <div className="space-y-3">
                {currentTask.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(option)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      selectedOption === option
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <textarea
                value={userAnswer}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full p-4 border-2 border-gray-200 rounded-lg focus:border-primary-600 focus:outline-none resize-none"
                rows={4}
              />
            )}

            <div className="flex gap-4">
              <button
                onClick={handleSubmit}
                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Submit Answer
              </button>
            </div>
          </div>
        )}

        {/* Result */}
        {isSubmitted && (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-lg ${
                isCorrect ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{isCorrect ? '✓' : '✗'}</span>
                <span className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </span>
              </div>
              {!isCorrect && (
                <p className="text-sm text-gray-700 mt-2">
                  Correct answer: <span className="font-semibold">{currentTask.correctAnswer}</span>
                </p>
              )}
              <p className="text-sm text-gray-600 mt-2">{insight}</p>
            </div>

            <div className="flex gap-4">
              {!isCorrect && (
                <button
                  onClick={handleRetry}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Retry
                </button>
              )}
              <button
                onClick={handleNext}
                className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Next Task
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Progress Indicator */}
      <div className="text-center text-sm text-gray-600">
        Keep practicing to improve your skills!
      </div>
    </div>
  );
}
