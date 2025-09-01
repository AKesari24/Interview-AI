import React from 'react';
import { Answer } from '../context/InterviewContext';

interface PerformanceChartProps {
  answers: Answer[];
}

export function PerformanceChart({ answers }: PerformanceChartProps) {
  const maxScore = 10;

  return (
    <div>
      <h4 className="text-lg font-medium text-gray-900 mb-4">Score Progression</h4>
      <div className="space-y-3">
        {answers.map((answer, index) => (
          <div key={answer.questionId} className="flex items-center space-x-3">
            <div className="text-sm font-medium text-gray-600 w-8">
              Q{index + 1}
            </div>
            <div className="flex-1 bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${
                  answer.score >= 8
                    ? 'bg-green-500'
                    : answer.score >= 6
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${(answer.score / maxScore) * 100}%` }}
              ></div>
            </div>
            <div className="text-sm font-medium text-gray-700 w-8">
              {answer.score}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-gray-500">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Excellent (8-10)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span>Good (6-7)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>Needs Work (0-5)</span>
        </div>
      </div>
    </div>
  );
}