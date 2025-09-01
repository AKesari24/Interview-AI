import React from 'react';
import { Question } from '../context/InterviewContext';
import { MessageSquare, Tag } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionCard({ question, questionNumber, totalQuestions }: QuestionCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-gray-500">
            Question {questionNumber} of {totalQuestions}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Tag className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {question.category}
          </span>
        </div>
      </div>
      
      <div className="prose prose-lg">
        <p className="text-gray-900 text-lg leading-relaxed">
          {question.text}
        </p>
      </div>

      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Tip:</strong> Take your time to think through your answer. Consider using specific examples from your experience.
        </p>
      </div>
    </div>
  );
}