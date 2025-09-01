import React from 'react';
import { useInterview } from '../context/InterviewContext';
import { PerformanceChart } from './PerformanceChart';
import { TranscriptExport } from './TranscriptExport';
import { TrendingUp, Target, BookOpen, RotateCcw } from 'lucide-react';

interface InterviewSummaryProps {
  onRestart: () => void;
}

export function InterviewSummary({ onRestart }: InterviewSummaryProps) {
  const { state, dispatch } = useInterview();

  const averageScore = state.answers.reduce((sum, answer) => sum + answer.score, 0) / state.answers.length;
  const totalStrengths = state.answers.flatMap(answer => answer.strengths);
  const totalWeaknesses = state.answers.flatMap(answer => answer.weaknesses);

  const improvementTopics = [
    'Technical depth and specificity',
    'Behavioral question frameworks (STAR method)',
    'Company research and industry knowledge',
    'Question asking and engagement',
    'Communication clarity and structure',
  ];

  const handleRestart = () => {
    dispatch({ type: 'RESET_INTERVIEW' });
    onRestart();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Interview Complete!
        </h1>
        <p className="text-lg text-gray-600">
          Here's your comprehensive performance analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Overall Score */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Overall Score</h3>
          <div className="text-3xl font-bold text-blue-600 mb-1">
            {averageScore.toFixed(1)}/10
          </div>
          <p className="text-sm text-gray-500">
            {averageScore >= 8 ? 'Excellent' : averageScore >= 6 ? 'Good' : 'Needs Improvement'}
          </p>
        </div>

        {/* Questions Answered */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
            <Target className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Questions</h3>
          <div className="text-3xl font-bold text-green-600 mb-1">
            {state.answers.length}
          </div>
          <p className="text-sm text-gray-500">Completed</p>
        </div>

        {/* Top Score */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-4">
            <BookOpen className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Best Answer</h3>
          <div className="text-3xl font-bold text-purple-600 mb-1">
            {Math.max(...state.answers.map(a => a.score))}/10
          </div>
          <p className="text-sm text-gray-500">Highest Score</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Performance Analysis */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Performance Analysis
          </h3>
          <PerformanceChart answers={state.answers} />
        </div>

        {/* Key Strengths & Weaknesses */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Key Insights
          </h3>
          
          <div className="mb-4">
            <h4 className="text-lg font-medium text-green-700 mb-2">
              ✅ Top Strengths
            </h4>
            <ul className="space-y-1 text-sm text-gray-700">
              {[...new Set(totalStrengths)].slice(0, 4).map((strength, index) => (
                <li key={index}>• {strength}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-medium text-amber-700 mb-2">
              ⚠️ Areas to Improve
            </h4>
            <ul className="space-y-1 text-sm text-gray-700">
              {[...new Set(totalWeaknesses)].slice(0, 4).map((weakness, index) => (
                <li key={index}>• {weakness}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Transcript Export */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <TranscriptExport />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={handleRestart}
          className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center space-x-2"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Start New Interview</span>
        </button>
      </div>
    </div>
  );
}