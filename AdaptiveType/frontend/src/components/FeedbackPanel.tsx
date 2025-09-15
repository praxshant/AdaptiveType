import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { callBackend, callXaiApi } from '../utils/api';

interface FeedbackPanelProps {
  metrics: TypingMetrics;
  errorPredictions: ErrorPrediction[];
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

interface AiFeedback {
  tips: string[];
  insights: string[];
  humor: string;
  suggestions: string[];
}

// Initialize feedback panel with performance data
export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({ 
  metrics, 
  errorPredictions 
}) => {
  // Fetch real-time metrics from backend
  const [feedback, setFeedback] = useState<AiFeedback>({
    tips: [],
    insights: [],
    humor: '',
    suggestions: []
  });
  const [isLoading, setIsLoading] = useState(false);

  // Subscribe to AI feedback updates
  const subscribeAiFeedback = useEffect(() => {
    // Set up real-time feedback subscription
    // Listen for updates from GenAI and xAI services
  }, []);

  // Process AI feedback
  const processFeedback = async () => {
    setIsLoading(true);
    try {
      // Fetch GenAI coaching tips
      const genAiResponse = await callBackend('/ai/feedback', {
        metrics,
        errorPredictions,
        type: 'coaching'
      });

      // Fetch xAI reasoning insights
      const xAiResponse = await callXaiApi('/reasoning/insights', {
        metrics,
        context: 'typing_performance_analysis'
      });

      // Combine and format for display
      const combinedFeedback: AiFeedback = {
        tips: genAiResponse.tips || [],
        insights: xAiResponse.insights || [],
        humor: genAiResponse.humor || '',
        suggestions: genAiResponse.suggestions || []
      };

      setFeedback(combinedFeedback);
    } catch (error) {
      console.error('Failed to fetch AI feedback:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Display metrics (WPM, accuracy, error rate)
  const displayMetrics = () => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-lg text-center"
        >
          <div className="text-2xl font-bold">{metrics.wpm.toFixed(1)}</div>
          <div className="text-sm opacity-90">WPM</div>
        </motion.div>
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-lg text-center"
        >
          <div className="text-2xl font-bold">{metrics.accuracy.toFixed(1)}%</div>
          <div className="text-sm opacity-90">Accuracy</div>
        </motion.div>
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-lg text-center"
        >
          <div className="text-2xl font-bold">{metrics.errorRate.toFixed(1)}%</div>
          <div className="text-sm opacity-90">Error Rate</div>
        </motion.div>
        
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-lg text-center"
        >
          <div className="text-2xl font-bold">{metrics.consistency.toFixed(1)}%</div>
          <div className="text-sm opacity-90">Consistency</div>
        </motion.div>
      </div>
    );
  };

  // Show AI-generated tips with humor
  const displayTips = () => {
    return (
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          🤖 AI Coaching Tips
        </h3>
        {feedback.tips.map((tip, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-3 rounded-r-lg"
          >
            <p className="text-gray-700">{tip}</p>
          </motion.div>
        ))}
      </div>
    );
  };

  // Show xAI insights with educational context
  const displayInsights = () => {
    return (
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          🧠 xAI Insights
        </h3>
        {feedback.insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-purple-50 border-l-4 border-purple-400 p-4 mb-3 rounded-r-lg"
          >
            <p className="text-gray-700">{insight}</p>
          </motion.div>
        ))}
      </div>
    );
  };

  // Display humor section
  const displayHumor = () => {
    if (!feedback.humor) return null;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6"
      >
        <div className="flex items-center mb-2">
          <span className="text-2xl mr-2">😄</span>
          <h3 className="text-lg font-semibold text-gray-800">AI Humor</h3>
        </div>
        <p className="text-gray-700 italic">"{feedback.humor}"</p>
      </motion.div>
    );
  };

  // Display suggestions
  const displaySuggestions = () => {
    if (feedback.suggestions.length === 0) return null;
    
    return (
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          💡 Suggestions
        </h3>
        <ul className="space-y-2">
          {feedback.suggestions.map((suggestion, index) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start"
            >
              <span className="text-green-500 mr-2 mt-1">•</span>
              <span className="text-gray-700">{suggestion}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  };

  useEffect(() => {
    subscribeAiFeedback;
    processFeedback();
  }, [metrics, errorPredictions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-lg p-6"
    >
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Performance Feedback
      </h2>
      
      {displayMetrics()}
      
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-gray-600">Analyzing your performance...</span>
        </div>
      ) : (
        <>
          {displayHumor()}
          {displayTips()}
          {displayInsights()}
          {displaySuggestions()}
        </>
      )}
    </motion.div>
  );
};

export default FeedbackPanel;
