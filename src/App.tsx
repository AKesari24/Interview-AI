import React, { useState } from 'react';
import { InterviewSetup } from './components/InterviewSetup';
import { InterviewSession } from './components/InterviewSession';
import { InterviewSummary } from './components/InterviewSummary';
import { InterviewProvider } from './context/InterviewContext';

export type InterviewStage = 'setup' | 'interview' | 'summary';

function App() {
  const [currentStage, setCurrentStage] = useState<InterviewStage>('setup');

  return (
    <InterviewProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          {currentStage === 'setup' && (
            <InterviewSetup onComplete={() => setCurrentStage('interview')} />
          )}
          {currentStage === 'interview' && (
            <InterviewSession onComplete={() => setCurrentStage('summary')} />
          )}
          {currentStage === 'summary' && (
            <InterviewSummary onRestart={() => setCurrentStage('setup')} />
          )}
        </div>
      </div>
    </InterviewProvider>
  );
}

export default App;