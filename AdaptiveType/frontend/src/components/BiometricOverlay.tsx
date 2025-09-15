import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { callBackend } from '../utils/api';

interface BiometricOverlayProps {
  onPostureFeedback: (feedback: PostureFeedback) => void;
}

interface PostureFeedback {
  posture: 'good' | 'fair' | 'poor';
  suggestions: string[];
  confidence: number;
}

interface PostureData {
  headPosition: { x: number; y: number };
  shoulderAlignment: number;
  backAngle: number;
  eyeDistance: number;
}

// Initialize biometric overlay for posture analysis
export const BiometricOverlay: React.FC<BiometricOverlayProps> = ({ 
  onPostureFeedback 
}) => {
  // Check for webcam access
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [postureData, setPostureData] = useState<PostureData | null>(null);
  const [feedback, setFeedback] = useState<PostureFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize webcam stream if available
  const initializeWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasAccess(true);
        setIsActive(true);
      }
    } catch (error) {
      console.error('Failed to access webcam:', error);
      setHasAccess(false);
    }
  };

  // Process posture data
  const processPosture = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    
    try {
      // Capture webcam frame
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      ctx.drawImage(videoRef.current, 0, 0);

      // Convert canvas to blob for backend processing
      canvas.toBlob(async (blob) => {
        if (!blob) return;

        // Send to backend for posture analysis
        const formData = new FormData();
        formData.append('frame', blob);

        const response = await callBackend('/ai/posture', formData);
        
        setPostureData(response.postureData);
        
        // Fetch GenAI feedback with xAI insights
        const feedbackResponse = await callBackend('/ai/posture/feedback', {
          postureData: response.postureData,
          type: 'posture_analysis'
        });

        const combinedFeedback: PostureFeedback = {
          posture: feedbackResponse.posture,
          suggestions: feedbackResponse.suggestions || [],
          confidence: feedbackResponse.confidence || 0.8
        };

        setFeedback(combinedFeedback);
        onPostureFeedback(combinedFeedback);
      }, 'image/jpeg', 0.8);
    } catch (error) {
      console.error('Failed to analyze posture:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Display webcam feed with posture markers
  const displayWebcamFeed = () => {
    if (!hasAccess) {
      return (
        <div className="bg-gray-200 h-64 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">📷</div>
            <p className="text-gray-600">Webcam access required for posture analysis</p>
            <button
              onClick={initializeWebcam}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Enable Webcam
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-64 object-cover rounded-lg"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
        />
        
        {postureData && (
          <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white p-2 rounded text-xs">
            <div>Head: ({postureData.headPosition.x.toFixed(1)}, {postureData.headPosition.y.toFixed(1)})</div>
            <div>Shoulders: {postureData.shoulderAlignment.toFixed(1)}°</div>
            <div>Back: {postureData.backAngle.toFixed(1)}°</div>
          </div>
        )}
        
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center rounded-lg">
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-2"></div>
                <span>Analyzing posture...</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Show AI-generated posture feedback
  const displayFeedback = () => {
    if (!feedback) return null;

    const postureColors = {
      good: 'green',
      fair: 'yellow',
      poor: 'red'
    };

    const postureIcons = {
      good: '✅',
      fair: '⚠️',
      poor: '❌'
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 p-4 bg-white rounded-lg shadow-lg"
      >
        <div className="flex items-center mb-3">
          <span className="text-2xl mr-2">{postureIcons[feedback.posture]}</span>
          <h3 className="text-lg font-semibold text-gray-800">
            Posture Analysis
          </h3>
          <span className={`ml-auto px-2 py-1 rounded text-xs text-white bg-${postureColors[feedback.posture]}-500`}>
            {feedback.confidence.toFixed(1)}% confidence
          </span>
        </div>
        
        <div className="mb-3">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
            feedback.posture === 'good' ? 'bg-green-100 text-green-800' :
            feedback.posture === 'fair' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {feedback.posture.charAt(0).toUpperCase() + feedback.posture.slice(1)} Posture
          </span>
        </div>
        
        {feedback.suggestions.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Suggestions:</h4>
            <ul className="space-y-1">
              {feedback.suggestions.map((suggestion, index) => (
                <li key={index} className="text-sm text-gray-600 flex items-start">
                  <span className="text-blue-500 mr-2 mt-1">•</span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    );
  };

  // Start posture monitoring
  const startMonitoring = () => {
    if (!hasAccess) return;
    
    // Process posture every 5 seconds
    const interval = setInterval(processPosture, 5000);
    
    return () => clearInterval(interval);
  };

  useEffect(() => {
    if (isActive) {
      const cleanup = startMonitoring();
      return cleanup;
    }
  }, [isActive]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto p-6"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Posture Analysis 📷
        </h2>
        <p className="text-gray-600">
          Get real-time feedback on your typing posture to prevent strain and improve comfort.
        </p>
      </div>
      
      {displayWebcamFeed()}
      
      {displayFeedback()}
      
      <div className="mt-4 text-xs text-gray-500">
        💡 Tip: Position yourself so your face is clearly visible in the camera for best results.
      </div>
    </motion.div>
  );
};

export default BiometricOverlay;
