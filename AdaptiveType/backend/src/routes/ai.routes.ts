import { Router } from 'express';
import { aiController } from '../controllers/ai.controller';
import { validate } from '../middleware/validate';
import { 
  generateTextSchema,
  analyzeTypingPatternSchema,
  getAiFeedbackSchema 
} from '../validations/ai.validation';

export const aiRouter = Router();

// Generate adaptive text for typing exercises
// POST /api/ai/generate-text
// Body: { difficulty: number, topics: string[], length: number }
aiRouter.post(
  '/generate-text',
  validate(generateTextSchema),
  aiController.generateText
);

// Analyze typing patterns and provide feedback
// POST /api/ai/analyze-patterns
// Body: { sessionId: string, keystrokeData: any[] }
aiRouter.post(
  '/analyze-patterns',
  validate(analyzeTypingPatternSchema),
  aiController.analyzeTypingPatterns
);

// Get AI feedback on typing performance
// GET /api/ai/feedback?sessionId=uuid
getAiFeedbackSchema
aiRouter.get(
  '/feedback',
  validate(getAiFeedbackSchema),
  aiController.getAiFeedback
);

// Get xAI insights on typing performance
// GET /api/ai/insights?userId=uuid
aiRouter.get(
  '/insights',
  aiController.getTypingInsights
);

// Get personalized exercise recommendations
// GET /api/ai/recommendations?difficulty=1&topics=programming,essays
aiRouter.get(
  '/recommendations',
  aiController.getPersonalizedRecommendations
);
