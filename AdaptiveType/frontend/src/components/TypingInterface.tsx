import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { callBackend } from '../utils/api';
import { calculateMetrics } from '../utils/typingMetrics';

interface TypingInterfaceProps {
  onMetricsUpdate: (metrics: TypingMetrics) => void;
  onErrorPrediction: (predictions: ErrorPrediction[]) => void;
}

interface TypingMetrics {
  wpm: number;
  accuracy: number;
  errorRate: number;
  consistency: number;
}

interface ErrorPrediction {
  position: number;
  confidence: number;
  suggestedCorrection: string;
}

interface KeystrokeData {
  key: string;
  timestamp: number;
  pressTime: number;
  releaseTime: number;
}

// Initialize typing interface with reactive state
export const TypingInterface: React.FC<TypingInterfaceProps> = ({ 
  onMetricsUpdate, 
  onErrorPrediction 
}) => {
  // Set up state for user input, passage, and metrics
  const [input, setInput] = useState<string>('');
  const [passage, setPassage] = useState<string>('');
  const [metrics, setMetrics] = useState<TypingMetrics>({
    wpm: 0,
    accuracy: 0,
    errorRate: 0,
    consistency: 0
  });
  const [startTime, setStartTime] = useState<number | null>(null);
  const [keystrokeHistory, setKeystrokeHistory] = useState<KeystrokeData[]>([]);

  // Subscribe to real-time keystroke events
  const subscribeKeystrokeEvents = useCallback(() => {
    // Set up event listeners for keydown and keyup
    // Track timing and key data for analysis
  }, []);

  // Fetch initial passage from genAiService
  const fetchInitialPassage = useCallback(async () => {
    try {
      // Call backend to get personalized passage
      const response = await callBackend('/ai/content', {
        skillLevel: 'intermediate',
        preferences: { interests: ['technology', 'science'] }
      });
      setPassage(response.passage);
    } catch (error) {
      console.error('Failed to fetch passage:', error);
      // Fallback to default passage
      setPassage('The quick brown fox jumps over the lazy dog.');
    }
  }, []);

  // Handle user keypress
  const handleKeypress = useCallback((event: React.KeyboardEvent) => {
    // Record keystroke timing and key
    const keystrokeData: KeystrokeData = {
      key: event.key,
      timestamp: Date.now(),
      pressTime: performance.now(),
      releaseTime: 0
    };

    // Send to backend for analysis
    sendKeystrokeToBackend(keystrokeData);
    
    // Update input state and calculate metrics
    updateInputState(event.key);
    const newMetrics = calculateMetrics(input, passage, startTime);
    setMetrics(newMetrics);
    onMetricsUpdate(newMetrics);
  }, [input, passage, startTime, onMetricsUpdate]);

  // Send keystroke data to backend
  const sendKeystrokeToBackend = async (keystrokeData: KeystrokeData) => {
    try {
      // Send to backend for ML analysis
      const response = await callBackend('/typing/session', keystrokeData);
      
      // Handle error predictions
      if (response.predictions) {
        onErrorPrediction(response.predictions);
      }
    } catch (error) {
      console.error('Failed to send keystroke data:', error);
    }
  };

  // Update input state
  const updateInputState = (key: string) => {
    if (key === 'Backspace') {
      setInput(prev => prev.slice(0, -1));
    } else if (key.length === 1) {
      setInput(prev => prev + key);
    }
  };

  // Display passage with highlighted errors
  const displayPassage = () => {
    return (
      <div className="text-lg leading-relaxed font-mono text-gray-700">
        {passage.split('').map((char, index) => {
          const isCorrect = index < input.length && input[index] === char;
          const isError = index < input.length && input[index] !== char;
          
          return (
            <span
              key={index}
              className={`${
                isCorrect ? 'text-green-600' : 
                isError ? 'text-red-500 bg-red-100' : 
                'text-gray-400'
              }`}
            >
              {char}
            </span>
          );
        })}
      </div>
    );
  };

  // Display real-time metrics
  const displayMetrics = () => {
    return (
      <div className="flex space-x-4 text-sm">
        <div className="bg-blue-100 px-3 py-1 rounded">
          WPM: {metrics.wpm.toFixed(1)}
        </div>
        <div className="bg-green-100 px-3 py-1 rounded">
          Accuracy: {metrics.accuracy.toFixed(1)}%
        </div>
        <div className="bg-red-100 px-3 py-1 rounded">
          Errors: {metrics.errorRate.toFixed(1)}%
        </div>
      </div>
    );
  };

  useEffect(() => {
    subscribeKeystrokeEvents();
    fetchInitialPassage();
  }, [subscribeKeystrokeEvents, fetchInitialPassage]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-6"
    >
      <div className="mb-6">
        {displayMetrics()}
      </div>
      
      <div className="mb-8 p-6 bg-white rounded-lg shadow-lg border">
        {displayPassage()}
      </div>
      
      <div className="mb-4">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeypress}
          className="w-full h-32 p-4 border rounded-lg font-mono text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Start typing here..."
          autoFocus
        />
      </div>
    </motion.div>
  );
};

export default TypingInterface;
