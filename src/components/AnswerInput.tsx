import React, { useState } from 'react';
import { Send, Mic } from 'lucide-react';

interface AnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  isLoading?: boolean;
}

export function AnswerInput({ value, onChange, onSubmit, disabled, isLoading = false }: AnswerInputProps) {
  const [isRecording, setIsRecording] = useState(false);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey && !disabled && !isLoading) {
      onSubmit();
    }
  };

  const wordCount = value.trim().split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Your Answer
      </h3>
      
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type your answer here... (Ctrl + Enter to submit)"
          rows={8}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
        />
        
        <div className="absolute bottom-3 right-3 flex items-center space-x-2">
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isRecording 
                ? 'bg-red-100 text-red-600' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            title="Voice recording (coming soon)"
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-500">
          {wordCount} words
          {wordCount < 50 && (
            <span className="text-amber-600 ml-2">
              (Consider adding more detail)
            </span>
          )}
        </div>
        
        <button
          onClick={onSubmit}
          disabled={disabled || isLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 flex items-center space-x-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>Submit Answer</span>
              <Send className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-gray-400 mt-2">
        Tip: Use Ctrl + Enter to quickly submit your answer
      </p>
    </div>
  );
}