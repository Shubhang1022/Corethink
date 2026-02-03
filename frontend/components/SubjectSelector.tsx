'use client';

import { useState } from 'react';

interface SubjectSelectorProps {
  onSelect: (subject: string, level: 'school' | 'college' | 'competitive') => void;
  onBack: () => void;
}

const subjects = [
  { id: 'maths', name: 'Mathematics', icon: '📐' },
  { id: 'physics', name: 'Physics', icon: '⚛️' },
  { id: 'chemistry', name: 'Chemistry', icon: '🧪' },
  { id: 'coding', name: 'Coding', icon: '💻' },
];

const levels = [
  { id: 'school', name: 'School', description: 'High school level' },
  { id: 'college', name: 'College', description: 'Undergraduate level' },
  { id: 'competitive', name: 'Competitive', description: 'Exam preparation' },
];

export default function SubjectSelector({ onSelect, onBack }: SubjectSelectorProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<'school' | 'college' | 'competitive'>('school');

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>
        <h2 className="text-3xl font-bold text-gray-900">Choose Your Learning Path</h2>
      </div>

      {/* Level Selection */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Level</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {levels.map((level) => (
            <button
              key={level.id}
              onClick={() => setSelectedLevel(level.id as 'school' | 'college' | 'competitive')}
              className={`p-6 rounded-lg border-2 transition-all ${
                selectedLevel === level.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 bg-white hover:border-primary-300'
              }`}
            >
              <h4 className="text-lg font-semibold text-gray-900 mb-2">{level.name}</h4>
              <p className="text-sm text-gray-600">{level.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Subject Selection */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Select Subject</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {subjects.map((subject) => (
            <button
              key={subject.id}
              onClick={() => setSelectedSubject(subject.id)}
              className={`p-6 rounded-lg border-2 transition-all ${
                selectedSubject === subject.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 bg-white hover:border-primary-300'
              }`}
            >
              <div className="text-4xl mb-2">{subject.icon}</div>
              <h4 className="text-lg font-semibold text-gray-900">{subject.name}</h4>
            </button>
          ))}
        </div>
      </div>

      {/* Start Button */}
      <div className="flex justify-center">
        <button
          onClick={() => selectedSubject && onSelect(selectedSubject, selectedLevel)}
          disabled={!selectedSubject}
          className={`px-8 py-4 rounded-lg font-semibold text-lg transition-all ${
            selectedSubject
              ? 'bg-primary-600 text-white hover:bg-primary-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Start Learning
        </button>
      </div>
    </div>
  );
}
