import { Router } from 'express';
import { userRouter } from './user.routes';
import { typingRouter } from './typing.routes';
import { aiRouter } from './ai.routes';

export const apiRouter = Router();

// Health check route
apiRouter.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// API routes
apiRouter.use('/users', userRouter);
apiRouter.use('/typing', typingRouter);
apiRouter.use('/ai', aiRouter);

// 404 for undefined API routes
apiRouter.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.originalUrl}`,
  });
});
