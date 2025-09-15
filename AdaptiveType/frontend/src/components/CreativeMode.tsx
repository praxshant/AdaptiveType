import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { callBackend } from '../utils/api';

interface CreativeModeProps {
  userPreferences: UserPreferences;
}

interface UserPreferences {
  interests: string[];
  writingStyle: string;
  genre: string;
}

interface StorySegment {
  id: string;
  content: string;
  author: 'user' | 'ai';
  timestamp: Date;
}

// Initialize creative mode for story co-creation
export const CreativeMode: React.FC<CreativeModeProps> = ({ userPreferences }) => {
  // Set up state for user input and AI-generated story
  const [userInput, setUserInput] = useState<string>('');
  const [story, setStory] = useState<StorySegment[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [storySeed, setStorySeed] = useState<string>('');

  // Fetch initial story seed from genAiService
  const fetchInitialStorySeed = async () => {
    try {
      const response = await callBackend('/ai/creative/seed', {
        preferences: userPreferences,
        genre: userPreferences.genre || 'adventure'
      });
      setStorySeed(response.seed);
      
      const initialSegment: StorySegment = {
        id: 'seed',
        content: response.seed,
        author: 'ai',
        timestamp: new Date()
      };
      setStory([initialSegment]);
    } catch (error) {
      console.error('Failed to fetch story seed:', error);
      // Fallback seed
      setStorySeed('Once upon a time, in a world where typing was magic...');
    }
  };

  // Handle user typing input
  const handleInput = async (text: string) => {
    setUserInput(text);
    
    // Send input to genAiService for story continuation
    if (text.length > 10) {
      setIsGenerating(true);
      try {
        const continuation = await callBackend('/ai/creative/continue', {
          userInput: text,
          story: story.map(segment => segment.content).join(' '),
          preferences: userPreferences
        });
        
        // Update story and fetch suggestions
        const userSegment: StorySegment = {
          id: Date.now().toString(),
          content: text,
          author: 'user',
          timestamp: new Date()
        };
        
        const aiSegment: StorySegment = {
          id: (Date.now() + 1).toString(),
          content: continuation.continuation,
          author: 'ai',
          timestamp: new Date()
        };
        
        setStory(prev => [...prev, userSegment, aiSegment]);
        setUserInput('');
        
        // Get new suggestions
        const newSuggestions = await callBackend('/ai/creative/suggestions', {
          currentStory: [...story, userSegment, aiSegment].map(s => s.content).join(' '),
          preferences: userPreferences
        });
        setSuggestions(newSuggestions.suggestions || []);
      } catch (error) {
        console.error('Failed to continue story:', error);
      } finally {
        setIsGenerating(false);
      }
    }
  };

  // Display current story with user contributions highlighted
  const displayStory = () => {
    return (
      <div className="bg-gray-50 p-6 rounded-lg max-h-96 overflow-y-auto">
        {story.map((segment, index) => (
          <motion.div
            key={segment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`mb-4 ${
              segment.author === 'user' 
                ? 'bg-blue-100 border-l-4 border-blue-400' 
                : 'bg-white border-l-4 border-gray-300'
            } p-4 rounded-r-lg`}
          >
            <div className="flex items-center mb-2">
              <span className="text-sm font-semibold text-gray-600">
                {segment.author === 'user' ? 'You' : 'AI'} • 
                {segment.timestamp.toLocaleTimeString()}
              </span>
            </div>
            <p className="text-gray-800 leading-relaxed">{segment.content}</p>
          </motion.div>
        ))}
        
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border-l-4 border-purple-400 p-4 rounded-r-lg"
          >
            <div className="flex items-center">
              <div className="flex space-x-1 mr-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <span className="text-sm text-gray-600">AI is crafting the next part...</span>
            </div>
          </motion.div>
        )}
      </div>
    );
  };

  // Show AI-generated suggestions for next sentence
  const displaySuggestions = () => {
    if (suggestions.length === 0) return null;
    
    return (
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          💡 AI Suggestions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {suggestions.map((suggestion, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleInput(suggestion)}
              className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg text-left hover:shadow-md transition-shadow"
            >
              <p className="text-sm text-gray-700">{suggestion}</p>
            </motion.button>
          ))}
        </div>
      </div>
    );
  };

  // Provide input field for user typing
  const displayInputField = () => {
    return (
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Continue the story:
        </label>
        <textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your next sentence or paragraph here..."
          className="w-full h-24 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
          disabled={isGenerating}
        />
        <div className="mt-2 text-xs text-gray-500">
          {userInput.length}/1000 characters • 
          {userInput.length > 10 ? ' Press Enter to continue' : ' Type at least 10 characters to continue'}
        </div>
      </div>
    );
  };

  // Reset story
  const resetStory = async () => {
    setStory([]);
    setUserInput('');
    setSuggestions([]);
    await fetchInitialStorySeed();
  };

  useEffect(() => {
    fetchInitialStorySeed();
  }, [userPreferences]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Creative Mode 🎨
          </h2>
          <p className="text-gray-600">
            Co-create stories with AI! Type your part and watch the story unfold.
          </p>
        </div>
        <button
          onClick={resetStory}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          New Story
        </button>
      </div>
      
      {displayStory()}
      
      {displayInputField()}
      
      {displaySuggestions()}
    </motion.div>
  );
};

export default CreativeMode;
