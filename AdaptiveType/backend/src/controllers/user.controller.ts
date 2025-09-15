import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { prisma } from '../utils/prisma';

export const userController = {
  async createUser(req: Request, res: Response) {
    try {
      const { email, name, preferences } = req.body;
      
      const user = await prisma.user.create({
        data: {
          email,
          name,
          preferences: preferences || {},
        },
      });

      logger.info(`User created: ${user.id}`);
      
      res.status(201).json({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Error creating user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create user',
      });
    }
  },

  async getUser(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          preferences: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Error fetching user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user',
      });
    }
  },

  async updateUser(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const { name, email } = req.body;
      
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          name,
          email,
        },
      });

      logger.info(`User updated: ${userId}`);
      
      res.status(200).json({
        success: true,
        data: updatedUser,
      });
    } catch (error) {
      logger.error('Error updating user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user',
      });
    }
  },

  async deleteUser(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      
      await prisma.user.delete({
        where: { id: userId },
      });

      logger.info(`User deleted: ${userId}`);
      
      res.status(204).send();
    } catch (error) {
      logger.error('Error deleting user:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete user',
      });
    }
  },

  async getUserPreferences(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          preferences: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: user.preferences,
      });
    } catch (error) {
      logger.error('Error fetching user preferences:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch user preferences',
      });
    }
  },

  async updateUserPreferences(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const preferences = req.body;
      
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          preferences,
        },
        select: {
          preferences: true,
        },
      });

      logger.info(`User preferences updated: ${userId}`);
      
      res.status(200).json({
        success: true,
        data: updatedUser.preferences,
      });
    } catch (error) {
      logger.error('Error updating user preferences:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user preferences',
      });
    }
  },
};
