import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';
import { v4 as uuidv4 } from 'uuid';

export const typingController = {
  async recordKeystroke(req: Request, res: Response) {
    try {
      const { key, keyCode, keyDownTime, keyUpTime, correct, sessionId } = req.body;
      const userId = req.user?.id; // Assuming user is authenticated and user ID is in req.user

      const keystroke = await prisma.keystroke.create({
        data: {
          userId,
          key,
          keyCode,
          keyDownTime,
          keyUpTime,
          correct,
          sessionId: sessionId || uuidv4(),
        },
      });

      res.status(201).json({
        success: true,
        data: { id: keystroke.id, sessionId: keystroke.sessionId },
      });
    } catch (error) {
      logger.error('Error recording keystroke:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to record keystroke',
      });
    }
  },

  async saveTypingSession(req: Request, res: Response) {
    try {
      const { wpm, accuracy, errorRate, sessionLength, textLength, sessionId } = req.body;
      const userId = req.user?.id;

      const score = await prisma.typingScore.create({
        data: {
          userId,
          wpm,
          accuracy,
          errorRate,
          sessionLength,
          textLength,
          sessionId: sessionId || uuidv4(),
        },
      });

      // Update user's exercise progress if session is associated with an exercise
      if (req.body.exerciseId) {
        await this.updateExerciseProgress(userId, req.body.exerciseId, {
          wpm,
          accuracy,
          completed: true,
        });
      }

      res.status(201).json({
        success: true,
        data: score,
      });
    } catch (error) {
      logger.error('Error saving typing session:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save typing session',
      });
    }
  },

  async getTypingHistory(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { limit = 10, offset = 0 } = req.query;

      const [sessions, total] = await Promise.all([
        prisma.typingScore.findMany({
          where: { userId },
          orderBy: { timestamp: 'desc' },
          take: Number(limit),
          skip: Number(offset),
        }),
        prisma.typingScore.count({ where: { userId } }),
      ]);

      res.status(200).json({
        success: true,
        data: sessions,
        meta: {
          total,
          limit: Number(limit),
          offset: Number(offset),
        },
      });
    } catch (error) {
      logger.error('Error fetching typing history:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch typing history',
      });
    }
  },

  async getTypingStats(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      // Get user's typing scores
      const scores = await prisma.typingScore.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: 100, // Last 100 sessions for stats
      });

      if (scores.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            totalSessions: 0,
            averageWpm: 0,
            averageAccuracy: 0,
            bestWpm: 0,
            bestAccuracy: 0,
            consistency: 0,
            progress: [],
          },
        });
      }

      // Calculate statistics
      const totalSessions = scores.length;
      const averageWpm = scores.reduce((sum, score) => sum + score.wpm, 0) / totalSessions;
      const averageAccuracy = scores.reduce((sum, score) => sum + score.accuracy, 0) / totalSessions;
      const bestWpm = Math.max(...scores.map(score => score.wpm));
      const bestAccuracy = Math.max(...scores.map(score => score.accuracy));
      
      // Calculate consistency (standard deviation of WPM)
      const wpmVariance = scores.reduce(
        (sum, score) => sum + Math.pow(score.wpm - averageWpm, 2),
        0
      ) / totalSessions;
      const wpmStdDev = Math.sqrt(wpmVariance);
      const consistency = Math.max(0, 100 - (wpmStdDev / averageWpm * 100));

      // Prepare progress data (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const recentScores = scores.filter(score => 
        new Date(score.timestamp) >= thirtyDaysAgo
      );
      
      const progress = recentScores.map(score => ({
        date: score.timestamp,
        wpm: score.wpm,
        accuracy: score.accuracy,
      }));

      res.status(200).json({
        success: true,
        data: {
          totalSessions,
          averageWpm: parseFloat(averageWpm.toFixed(2)),
          averageAccuracy: parseFloat(averageAccuracy.toFixed(2)),
          bestWpm: parseFloat(bestWpm.toFixed(2)),
          bestAccuracy: parseFloat(bestAccuracy.toFixed(2)),
          consistency: parseFloat(consistency.toFixed(2)),
          progress,
        },
      });
    } catch (error) {
      logger.error('Error fetching typing stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch typing statistics',
      });
    }
  },

  async getRecommendations(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      
      // Get user's recent performance
      const recentScores = await prisma.typingScore.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: 10,
      });

      if (recentScores.length === 0) {
        // Return beginner exercises for new users
        const beginnerExercises = await prisma.exercise.findMany({
          where: { difficulty: 1, isPublic: true },
          take: 5,
        });
        return res.status(200).json({
          success: true,
          data: beginnerExercises,
        });
      }

      // Calculate average performance metrics
      const avgWpm = recentScores.reduce((sum, score) => sum + score.wpm, 0) / recentScores.length;
      const avgAccuracy = recentScores.reduce((sum, score) => sum + score.accuracy, 0) / recentScores.length;
      
      // Determine difficulty level based on performance
      let difficulty = 1;
      if (avgWpm > 40 && avgAccuracy > 85) difficulty = 3;
      else if (avgWpm > 25 && avgAccuracy > 75) difficulty = 2;

      // Find exercises matching the difficulty level
      const recommendedExercises = await prisma.exercise.findMany({
        where: { 
          difficulty,
          isPublic: true,
          NOT: {
            UserExerciseProgress: {
              some: { 
                userId,
                completed: true
              }
            }
          }
        },
        take: 5,
      });

      // If no exercises found at current difficulty, try adjacent difficulties
      if (recommendedExercises.length === 0) {
        const alternativeExercises = await prisma.exercise.findMany({
          where: { 
            OR: [
              { difficulty: Math.max(1, difficulty - 1) },
              { difficulty: Math.min(5, difficulty + 1) }
            ],
            isPublic: true,
            NOT: {
              UserExerciseProgress: {
                some: { 
                  userId,
                  completed: true
                }
              }
            }
          },
          take: 5,
        });
        return res.status(200).json({
          success: true,
          data: alternativeExercises,
        });
      }

      res.status(200).json({
        success: true,
        data: recommendedExercises,
      });
    } catch (error) {
      logger.error('Error getting recommendations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get recommendations',
      });
    }
  },

  private async updateExerciseProgress(
    userId: string, 
    exerciseId: string, 
    data: { wpm: number; accuracy: number; completed: boolean }
  ) {
    try {
      const { wpm, accuracy, completed } = data;
      
      // Find existing progress
      const existingProgress = await prisma.userExerciseProgress.findUnique({
        where: { userId_exerciseId: { userId, exerciseId } },
      });

      if (existingProgress) {
        // Update existing progress
        await prisma.userExerciseProgress.update({
          where: { id: existingProgress.id },
          data: {
            completed: completed || existingProgress.completed,
            score: Math.max(existingProgress.score || 0, wpm * accuracy / 100),
            bestWpm: Math.max(existingProgress.bestWpm || 0, wpm),
            bestAccuracy: Math.max(existingProgress.bestAccuracy || 0, accuracy),
            attempts: existingProgress.attempts + 1,
            lastAttempt: new Date(),
          },
        });
      } else {
        // Create new progress
        await prisma.userExerciseProgress.create({
          data: {
            userId,
            exerciseId,
            completed,
            score: wpm * accuracy / 100,
            bestWpm: wpm,
            bestAccuracy: accuracy,
            attempts: 1,
            lastAttempt: new Date(),
          },
        });
      }
    } catch (error) {
      logger.error('Error updating exercise progress:', error);
      // Don't throw, as this is a non-critical operation
    }
  },
};
