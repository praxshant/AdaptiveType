import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { validate } from '../middleware/validate';
import { createUserSchema, updateUserSchema } from '../validations/user.validation';

export const userRouter = Router();

// Create a new user
userRouter.post('/', validate(createUserSchema), userController.createUser);

// Get user profile
userRouter.get('/:userId', userController.getUser);

// Update user profile
userRouter.put('/:userId', validate(updateUserSchema), userController.updateUser);

// Delete user
userRouter.delete('/:userId', userController.deleteUser);

// Get user preferences
userRouter.get('/:userId/preferences', userController.getUserPreferences);

// Update user preferences
userRouter.put('/:userId/preferences', userController.updateUserPreferences);
