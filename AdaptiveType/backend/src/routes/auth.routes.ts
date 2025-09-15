import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { 
  registerSchema, 
  loginSchema, 
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema
} from '../validations/auth.validation';

export const authRouter = Router();

// Register a new user
// POST /api/auth/register
// Body: { email: string, password: string, name?: string }
authRouter.post(
  '/register',
  validate(registerSchema),
  authController.register
);

// Login user
// POST /api/auth/login
// Body: { email: string, password: string }
authRouter.post(
  '/login',
  validate(loginSchema),
  authController.login
);

// Refresh access token
// POST /api/auth/refresh-token
// Body: { refreshToken: string }
authRouter.post(
  '/refresh-token',
  validate(refreshTokenSchema),
  authController.refreshToken
);

// Forgot password
// POST /api/auth/forgot-password
// Body: { email: string }
authRouter.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

// Reset password
// POST /api/auth/reset-password
// Body: { token: string, password: string }
authRouter.post(
  '/reset-password',
  validate(resetPasswordSchema),
  authController.resetPassword
);

// Logout (revoke refresh token)
// POST /api/auth/logout
// Headers: { Authorization: 'Bearer <token>' }
authRouter.post(
  '/logout',
  authController.logout
);

// Get current user
// GET /api/auth/me
// Headers: { Authorization: 'Bearer <token>' }
authRouter.get(
  '/me',
  authController.getCurrentUser
);
