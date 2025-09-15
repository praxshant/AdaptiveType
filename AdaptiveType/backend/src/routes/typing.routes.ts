import { Router } from 'express';
import { typingController } from '../controllers/typing.controller';
import { validate } from '../middleware/validate';
import { 
  recordKeystrokeSchema, 
  saveTypingSessionSchema,
  getTypingSessionsSchema 
} from '../validations/typing.validation';

export const typingRouter = Router();

// Record a single keystroke
// POST /api/typing/keystroke
// Body: { key: string, keyCode: number, keyDownTime: number, keyUpTime: number, correct: boolean, sessionId?: string }
typingRouter.post(
  '/keystroke', 
  validate(recordKeystrokeSchema), 
  typingController.recordKeystroke
);

// Save typing session results
// POST /api/typing/session
// Body: { wpm: number, accuracy: number, errorRate: number, sessionLength: number, textLength: number, sessionId?: string }
typingRouter.post(
  '/session', 
  validate(saveTypingSessionSchema), 
  typingController.saveTypingSession
);

// Get user's typing history
// GET /api/typing/history?limit=10&offset=0
typingRouter.get(
  '/history', 
  validate(getTypingSessionsSchema), 
  typingController.getTypingHistory
);

// Get typing statistics
// GET /api/typing/stats
typingRouter.get(
  '/stats', 
  typingController.getTypingStats
);

// Get recommended exercises based on performance
// GET /api/typing/recommendations
typingRouter.get(
  '/recommendations',
  typingController.getRecommendations
);
