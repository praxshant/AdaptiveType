import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';
import { config } from '../config';

export const aiController = {
  async generateText(req: Request, res: Response) {
    try {
      const { difficulty = 3, topics = [], length = 200 } = req.body;
      const userId = req.user?.id;

      // Get user preferences if available
      let userPreferences = {};
      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { preferences: true },
        });
        userPreferences = user?.preferences || {};
      }

      // Call xAI API to generate text
      const response = await axios.post(
        `${config.xai.baseUrl}/generate`,
        {
          prompt: `Generate a ${length}-word text for typing practice at difficulty level ${difficulty}${topics.length ? ` about ${topics.join(', ')}` : ''}.`,
          max_tokens: 1000,
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.xai.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const generatedText = response.data.choices[0]?.text?.trim();
      
      if (!generatedText) {
        throw new Error('Failed to generate text');
      }

      // Save the generated exercise if user is authenticated
      if (userId) {
        await prisma.exercise.create({
          data: {
            title: `Generated Exercise - ${new Date().toLocaleDateString()}`,
            description: `Auto-generated exercise at difficulty ${difficulty}`,
            content: generatedText,
            difficulty,
            tags: topics,
            isPublic: false,
            createdBy: userId,
          },
        });
      }

      res.status(200).json({
        success: true,
        data: {
          text: generatedText,
          difficulty,
          length: generatedText.length,
          wordCount: generatedText.split(/\s+/).length,
        },
      });
    } catch (error) {
      logger.error('Error generating text:', error);
      
      // Fallback to a default text if the API call fails
      const fallbackText = this.getFallbackText(req.body);
      
      res.status(200).json({
        success: true,
        data: {
          text: fallbackText,
          difficulty: 2,
          length: fallbackText.length,
          wordCount: fallbackText.split(/\s+/).length,
          isFallback: true,
        },
      });
    }
  },

  async analyzeTypingPatterns(req: Request, res: Response) {
    try {
      const { sessionId, keystrokeData } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Analyze keystroke patterns locally
      const patterns = this.analyzeKeystrokePatterns(keystrokeData);
      
      // Get additional context from the session
      const session = await prisma.typingScore.findUnique({
        where: { sessionId },
      });

      // Generate AI feedback
      const feedback = await this.generateAiFeedback({
        userId,
        sessionId,
        patterns,
        sessionData: session,
      });

      // Save feedback to database
      await prisma.aiFeedback.create({
        data: {
          userId,
          sessionId,
          feedback: feedback.advice,
          type: 'typing_pattern',
          metadata: {
            patterns,
            sessionData: session,
          },
        },
      });

      res.status(200).json({
        success: true,
        data: {
          patterns,
          feedback,
        },
      });
    } catch (error) {
      logger.error('Error analyzing typing patterns:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to analyze typing patterns',
      });
    }
  },

  async getAiFeedback(req: Request, res: Response) {
    try {
      const { sessionId } = req.query;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Get feedback from database
      const feedback = await prisma.aiFeedback.findMany({
        where: { 
          userId,
          ...(sessionId ? { sessionId: sessionId as string } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      // Mark feedback as read
      if (feedback.length > 0) {
        await prisma.aiFeedback.updateMany({
          where: { 
            id: { in: feedback.filter(f => !f.isRead).map(f => f.id) },
          },
          data: { isRead: true },
        });
      }

      res.status(200).json({
        success: true,
        data: feedback,
      });
    } catch (error) {
      logger.error('Error getting AI feedback:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get AI feedback',
      });
    }
  },

  async getTypingInsights(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      // Get user's recent typing data
      const recentScores = await prisma.typingScore.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: 50,
      });

      if (recentScores.length === 0) {
        return res.status(200).json({
          success: true,
          message: 'No typing data available for insights',
          data: {},
        });
      }

      // Prepare data for xAI analysis
      const analysisData = {
        scores: recentScores.map(score => ({
          wpm: score.wpm,
          accuracy: score.accuracy,
          errorRate: score.errorRate,
          sessionLength: score.sessionLength,
          timestamp: score.timestamp,
        })),
      };

      // Call xAI API for insights
      const response = await axios.post(
        `${config.xai.baseUrl}/analyze/typing`,
        analysisData,
        {
          headers: {
            'Authorization': `Bearer ${config.xai.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const insights = response.data.insights || {};

      // Save insights for future reference
      await prisma.aiFeedback.create({
        data: {
          userId,
          feedback: JSON.stringify(insights),
          type: 'typing_insights',
          metadata: {
            analysisData,
            generatedAt: new Date(),
          },
        },
      });

      res.status(200).json({
        success: true,
        data: insights,
      });
    } catch (error) {
      logger.error('Error getting typing insights:', error);
      
      // Return basic insights if xAI is not available
      res.status(200).json({
        success: true,
        message: 'Using basic insights',
        data: this.getBasicTypingInsights(),
        isFallback: true,
      });
    }
  },

  async getPersonalizedRecommendations(req: Request, res: Response) {
    try {
      const { difficulty, topics } = req.query;
      const userId = req.user?.id;

      // Get user's recent performance if available
      let userPerformance = null;
      if (userId) {
        const recentScores = await prisma.typingScore.findMany({
          where: { userId },
          orderBy: { timestamp: 'desc' },
          take: 10,
        });

        if (recentScores.length > 0) {
          userPerformance = {
            avgWpm: recentScores.reduce((sum, s) => sum + s.wpm, 0) / recentScores.length,
            avgAccuracy: recentScores.reduce((sum, s) => sum + s.accuracy, 0) / recentScores.length,
            totalSessions: recentScores.length,
            lastSession: recentScores[0].timestamp,
          };
        }
      }

      // Prepare query for exercises
      const topicArray = typeof topics === 'string' ? topics.split(',') : [];
      const difficultyLevel = difficulty ? parseInt(difficulty as string) : undefined;

      // Find matching exercises
      const exercises = await prisma.exercise.findMany({
        where: {
          isPublic: true,
          ...(difficultyLevel && { difficulty: difficultyLevel }),
          ...(topicArray.length > 0 && {
            tags: {
              hasSome: topicArray,
            },
          }),
        },
        orderBy: { difficulty: 'asc' },
        take: 10,
      });

      // If no exercises found, get some default ones
      let recommendedExercises = exercises;
      if (exercises.length === 0) {
        recommendedExercises = await prisma.exercise.findMany({
          where: { isPublic: true },
          orderBy: { difficulty: 'asc' },
          take: 5,
        });
      }

      res.status(200).json({
        success: true,
        data: {
          recommendations: recommendedExercises,
          userPerformance,
        },
      });
    } catch (error) {
      logger.error('Error getting personalized recommendations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get personalized recommendations',
      });
    }
  },

  // Helper methods
  private analyzeKeystrokePatterns(keystrokeData: any[]) {
    if (!keystrokeData || keystrokeData.length === 0) {
      return {};
    }

    // Calculate average time between keystrokes
    const keyPressDurations = [];
    const keyDownDurations = [];
    const errors = [];
    
    for (let i = 1; i < keystrokeData.length; i++) {
      const current = keystrokeData[i];
      const previous = keystrokeData[i - 1];
      
      // Time between key up and next key down
      const timeBetween = current.keyDownTime - previous.keyUpTime;
      if (timeBetween > 0) {
        keyPressDurations.push(timeBetween);
      }
      
      // Key down duration
      const keyDownDuration = current.keyUpTime - current.keyDownTime;
      if (keyDownDuration > 0) {
        keyDownDurations.push(keyDownDuration);
      }
      
      // Track errors
      if (!current.correct) {
        errors.push({
          key: current.key,
          expected: current.expectedKey,
          position: i,
        });
      }
    }
    
    // Calculate statistics
    const avgKeyPressDuration = keyPressDurations.reduce((a, b) => a + b, 0) / keyPressDurations.length;
    const avgKeyDownDuration = keyDownDurations.reduce((a, b) => a + b, 0) / keyDownDurations.length;
    
    // Find most common errors
    const errorMap = new Map();
    errors.forEach(error => {
      const key = `${error.key}->${error.expected}`;
      errorMap.set(key, (errorMap.get(key) || 0) + 1);
    });
    
    const commonErrors = Array.from(errorMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([key, count]) => ({
        from: key.split('->')[0],
        to: key.split('->')[1],
        count,
      }));
    
    return {
      totalKeystrokes: keystrokeData.length,
      errorCount: errors.length,
      errorRate: (errors.length / keystrokeData.length) * 100,
      avgKeyPressDuration,
      avgKeyDownDuration,
      commonErrors,
      timestamp: new Date(),
    };
  },
  
  private async generateAiFeedback(params: {
    userId: string;
    sessionId: string;
    patterns: any;
    sessionData: any;
  }) {
    try {
      // Call xAI API for feedback
      const response = await axios.post(
        `${config.xai.baseUrl}/feedback/typing`,
        {
          patterns: params.patterns,
          sessionData: params.sessionData,
          userId: params.userId,
        },
        {
          headers: {
            'Authorization': `Bearer ${config.xai.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.feedback || {
        advice: 'Practice regularly to improve your typing speed and accuracy.',
        focusAreas: [],
        encouragement: 'Keep up the good work!',
      };
    } catch (error) {
      logger.error('Error generating AI feedback:', error);
      
      // Fallback feedback
      return {
        advice: 'Focus on accuracy first, then gradually increase your speed.',
        focusAreas: ['home row', 'common letter combinations'],
        encouragement: 'Consistent practice leads to improvement!',
        isFallback: true,
      };
    }
  },
  
  private getFallbackText(params: { difficulty?: number; topics?: string[]; length?: number }) {
    const { difficulty = 3, topics = [], length = 200 } = params;
    
    const paragraphs = [
      "The quick brown fox jumps over the lazy dog. This sentence contains all the letters in the English alphabet.",
      "To be or not to be, that is the question. Whether 'tis nobler in the mind to suffer the slings and arrows of outrageous fortune.",
      "In a hole in the ground there lived a hobbit. Not a nasty, dirty, wet hole, filled with the ends of worms and an oozy smell.",
      "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.",
      "Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore."
    ];
    
    // Select paragraphs based on difficulty
    const selectedParagraphs = [];
    const count = Math.min(Math.max(1, Math.floor(difficulty / 2)), paragraphs.length);
    
    for (let i = 0; i < count; i++) {
      selectedParagraphs.push(paragraphs[i % paragraphs.length]);
    }
    
    let text = selectedParagraphs.join(' ');
    
    // Trim to requested length
    if (text.length > length) {
      text = text.substring(0, length).replace(/\s+\S*$/, '');
    }
    
    return text;
  },
  
  private getBasicTypingInsights() {
    return {
      typingSpeed: {
        current: 'Average',
        trend: 'Improving',
        comparison: 'Faster than 60% of users at your level',
      },
      accuracy: {
        current: 'Good',
        trend: 'Stable',
        comparison: 'Better than 70% of users at your level',
      },
      commonMistakes: [
        { from: 'teh', to: 'the', count: 5 },
        { from: 'adn', to: 'and', count: 3 },
      ],
      recommendations: [
        'Practice the home row keys for better finger positioning',
        'Try to maintain a consistent rhythm while typing',
        'Take short breaks to avoid fatigue',
      ],
      nextMilestone: 'Aim for 60 WPM with 95% accuracy',
    };
  },
};
