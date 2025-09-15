import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { callXaiApi } from '../utils/api';

interface ConversationalTutorProps {
  passageContext: string;
  userMetrics: TypingMetrics;
}

interface TypingMetrics {
  wpm: number;
  accuracy: number;
  errorRate: number;
  consistency: number;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  context?: string;
}

// Initialize conversational tutor with Grok-like interface
export const ConversationalTutor: React.FC<ConversationalTutorProps> = ({
  passageContext,
  userMetrics
}) => {
  // Set up chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userQuery, setUserQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Connect to xAI API for real-time chat
  const connectXaiApi = useEffect(() => {
    // Initialize xAI connection
    // Set up real-time communication
  }, []);

  // Handle user query
  const handleQuery = async (query: string) => {
    if (!query.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setUserQuery('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Send query to xAI service
      const response = await callXaiApi('/chat/query', {
        query,
        passageContext,
        userMetrics,
        conversationHistory: messages.slice(-5) // Last 5 messages for context
      });

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response.response,
        timestamp: new Date(),
        context: response.context
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Failed to get AI response:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: "I'm having trouble connecting right now. Let me try to help you with some general typing tips instead!",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Display message history
  const displayMessages = () => {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
                {message.context && (
                  <p className="text-xs opacity-50 mt-1 italic">
                    Context: {message.context}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
    );
  };

  // Show input field for user queries
  const displayInputField = () => {
    return (
      <div className="border-t border-gray-200 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleQuery(userQuery);
          }}
          className="flex space-x-2"
        >
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Ask me anything about typing, or just chat! 🤖"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !userQuery.trim()}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </form>
        
        <div className="mt-2 text-xs text-gray-500">
          💡 Try asking: "How can I improve my typing speed?" or "What's causing my errors?"
        </div>
      </div>
    );
  };

  // Quick action buttons
  const displayQuickActions = () => {
    const quickActions = [
      "How can I improve my typing speed?",
      "What's causing my errors?",
      "Give me a typing tip",
      "Explain my performance"
    ];

    return (
      <div className="p-4 border-b border-gray-200">
        <p className="text-sm text-gray-600 mb-2">Quick questions:</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => handleQuery(action)}
              disabled={isLoading}
              className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 disabled:opacity-50 transition-colors"
            >
              {action}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white rounded-lg shadow-lg h-96 flex flex-col"
    >
      <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white p-4 rounded-t-lg">
        <div className="flex items-center">
          <span className="text-2xl mr-2">🧠</span>
          <div>
            <h3 className="text-lg font-semibold">xAI Typing Tutor</h3>
            <p className="text-sm opacity-90">Ask me anything about your typing performance!</p>
          </div>
        </div>
      </div>
      
      {displayQuickActions()}
      
      {displayMessages()}
      
      {displayInputField()}
    </motion.div>
  );
};

export default ConversationalTutor;
