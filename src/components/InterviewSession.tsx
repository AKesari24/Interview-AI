import React, { useState, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import { QuestionCard } from './QuestionCard';
import { AnswerInput } from './AnswerInput';
import { ProgressBar } from './ProgressBar';
import { generateFeedbackWithGemini } from '../utils/gemminiFeedbackGenerator';
import { Clock, CheckCircle } from 'lucide-react';

interface InterviewSessionProps {
  onComplete: () => void;
}

export function InterviewSession({ onComplete }: InterviewSessionProps) {
  const { state, dispatch } = useInterview();
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<{
    strengths: string[];
    weaknesses: string[];
    score: number;
    detailedFeedback: string;
  } | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const currentQuestion = state.questions[state.currentQuestionIndex];
  const isLastQuestion = state.currentQuestionIndex === state.questions.length - 1;
  const progress = ((state.currentQuestionIndex + 1) / state.questions.length) * 100;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) return;
    
    setIsLoading(true);
    
    try {
      const feedback = await generateFeedbackWithGemini(currentQuestion, currentAnswer, state.details);

    setCurrentFeedback(feedback);

    const answerData = {
      questionId: currentQuestion.id,
      response: currentAnswer,
      strengths: feedback.strengths,
      weaknesses: feedback.weaknesses,
      score: feedback.score,
    };

    dispatch({ type: 'SUBMIT_ANSWER', payload: answerData });
    setShowFeedback(true);
    } catch (error) {
      console.error('Error generating feedback:', error);
      // Handle error appropriately
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      dispatch({ type: 'COMPLETE_INTERVIEW' });
      onComplete();
    } else {
      dispatch({ type: 'NEXT_QUESTION' });
      setCurrentAnswer('');
      setShowFeedback(false);
      setCurrentFeedback(null);
    }
  };

  const [isLoading, setIsLoading] = useState(false);

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {state.details?.role} Interview
            </h1>
            <p className="text-gray-600">{state.details?.company}</p>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {formatTime(timeElapsed)}
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-1" />
              {state.currentQuestionIndex + 1} of {state.questions.length}
            </div>
          </div>
        </div>
        <ProgressBar progress={progress} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Question Panel */}
        <div className="space-y-6">
          <QuestionCard
            question={currentQuestion}
            questionNumber={state.currentQuestionIndex + 1}
            totalQuestions={state.questions.length}
          />
          
          {!showFeedback && (
            <AnswerInput
              value={currentAnswer}
              onChange={setCurrentAnswer}
              onSubmit={handleSubmitAnswer}
              disabled={!currentAnswer.trim() || isLoading}
              isLoading={isLoading}
            />
          )}
        </div>

        {/* Feedback Panel */}
        <div className="space-y-6">
          {showFeedback && currentFeedback && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Feedback & Analysis
              </h3>
              
              {/* Score */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Score</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {currentFeedback.score}/10
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentFeedback.score * 10}%` }}
                  ></div>
                </div>
              </div>

              {/* Strengths */}
              <div className="mb-4">
                <h4 className="flex items-center text-lg font-medium text-green-700 mb-2">
                  ✅ Strengths
                </h4>
                <ul className="space-y-1">
                  {currentFeedback.strengths.map((strength, index) => (
                    <li key={index} className="text-gray-700 text-sm">
                      • {strength}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Areas for Improvement */}
              <div className="mb-6">
                <h4 className="flex items-center text-lg font-medium text-amber-700 mb-2">
                  ⚠️ Areas for Improvement
                </h4>
                <ul className="space-y-1">
                  {currentFeedback.weaknesses.map((weakness, index) => (
                    <li key={index} className="text-gray-700 text-sm">
                      • {weakness}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Detailed Feedback */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  📝 Detailed Analysis
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed">{currentFeedback.detailedFeedback}</p>
              </div>

              <button
                onClick={handleNextQuestion}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
              >
                {isLastQuestion ? 'Complete Interview' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}