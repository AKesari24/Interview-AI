import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface InterviewDetails {
  role: string;
  company: string;
  resumeText: string;
  resumeFile?: File;
  geminiApiKey: string;
}

export interface Question {
  id: string;
  text: string;
  category: string;
}

export interface Answer {
  questionId: string;
  response: string;
  strengths: string[];
  weaknesses: string[];
  score: number;
  detailedFeedback?: string;
}

export interface InterviewState {
  details: InterviewDetails | null;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Answer[];
  isComplete: boolean;
}

type InterviewAction =
  | { type: 'SET_DETAILS'; payload: InterviewDetails }
  | { type: 'SET_QUESTIONS'; payload: Question[] }
  | { type: 'SUBMIT_ANSWER'; payload: Answer }
  | { type: 'NEXT_QUESTION' }
  | { type: 'COMPLETE_INTERVIEW' }
  | { type: 'RESET_INTERVIEW' };

const initialState: InterviewState = {
  details: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  isComplete: false,
};

function interviewReducer(state: InterviewState, action: InterviewAction): InterviewState {
  switch (action.type) {
    case 'SET_DETAILS':
      return { ...state, details: action.payload };
    case 'SET_QUESTIONS':
      return { ...state, questions: action.payload };
    case 'SUBMIT_ANSWER':
      return { ...state, answers: [...state.answers, action.payload] };
    case 'NEXT_QUESTION':
      return { ...state, currentQuestionIndex: state.currentQuestionIndex + 1 };
    case 'COMPLETE_INTERVIEW':
      return { ...state, isComplete: true };
    case 'RESET_INTERVIEW':
      return initialState;
    default:
      return state;
  }
}

const InterviewContext = createContext<{
  state: InterviewState;
  dispatch: React.Dispatch<InterviewAction>;
} | null>(null);

export function InterviewProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  return (
    <InterviewContext.Provider value={{ state, dispatch }}>
      {children}
    </InterviewContext.Provider>
  );
}

export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
}