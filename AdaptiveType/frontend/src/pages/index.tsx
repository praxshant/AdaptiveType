import React, { useState } from 'react';
import { motion } from 'framer-motion';
import TypingInterface from '../components/TypingInterface';
import FeedbackPanel from '../components/FeedbackPanel';
import ConversationalTutor from '../components/ConversationalTutor';
import CreativeMode from '../components/CreativeMode';
import BiometricOverlay from '../components/BiometricOverlay';
import { TypingMetrics } from '../utils/typingMetrics';

interface ErrorPrediction {
  position: number;
  confidence: number;
  suggestedCorrection: string;
}

interface PostureFeedback {
  posture: 'good' | 'fair' | 'poor';
  suggestions: string[];
  confidence: number;
}

// Main entry point for frontend
export const AdaptiveTypeApp: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<'typing' | 'creative' | 'posture'>('typing');
  const [metrics, setMetrics] = useState<TypingMetrics>({
    wpm: 0,
    accuracy: 0,
    errorRate: 0,
    consistency: 0,
    averageKeyTime: 0,
    totalErrors: 0,
    totalCharacters: 0
  });
  const [errorPredictions, setErrorPredictions] = useState<ErrorPrediction[]>([]);
  const [postureFeedback, setPostureFeedback] = useState<PostureFeedback | null>(null);
  const [userPreferences] = useState({
    interests: ['technology', 'science', 'programming'],
    writingStyle: 'technical',
    genre: 'adventure'
  });

  const handleMetricsUpdate = (newMetrics: TypingMetrics) => {
    setMetrics(newMetrics);
  };

  const handleErrorPrediction = (predictions: ErrorPrediction[]) => {
    setErrorPredictions(predictions);
  };

  const handlePostureFeedback = (feedback: PostureFeedback) => {
    setPostureFeedback(feedback);
  };

  // Navigation component
  const Navigation = () => (
    <nav className="bg-white shadow-lg border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-800">
              AdaptiveType 🚀
            </h1>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={() => setCurrentMode('typing')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentMode === 'typing'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Typing Practice
            </button>
            <button
              onClick={() => setCurrentMode('creative')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentMode === 'creative'
                  ? 'bg-purple-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Creative Mode
            </button>
            <button
              onClick={() => setCurrentMode('posture')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                currentMode === 'posture'
                  ? 'bg-green-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Posture Analysis
            </button>
          </div>
        </div>
      </div>
    </nav>
  );

  // Main content area
  const MainContent = () => {
    switch (currentMode) {
      case 'typing':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
            <div className="lg:col-span-2">
              <TypingInterface
                onMetricsUpdate={handleMetricsUpdate}
                onErrorPrediction={handleErrorPrediction}
              />
            </div>
            <div className="space-y-6">
              <FeedbackPanel
                metrics={metrics}
                errorPredictions={errorPredictions}
              />
              <ConversationalTutor
                passageContext="Typing practice session"
                userMetrics={metrics}
              />
            </div>
          </div>
        );
      
      case 'creative':
        return (
          <div className="p-6">
            <CreativeMode userPreferences={userPreferences} />
          </div>
        );
      
      case 'posture':
        return (
          <div className="p-6">
            <BiometricOverlay onPostureFeedback={handlePostureFeedback} />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main>
        <MainContent />
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-gray-600">
            <p>AdaptiveType - Intelligent Typing Performance Optimizer</p>
            <p className="text-sm mt-2">
              Powered by GenAI and xAI • Built with React & TypeScript
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdaptiveTypeApp;
