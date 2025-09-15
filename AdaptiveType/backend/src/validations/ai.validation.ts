import { z } from 'zod';

export const generateTextSchema = z.object({
  body: z.object({
    difficulty: z.number().min(1).max(5).default(3),
    topics: z.array(z.string()).default([]),
    length: z.number().min(50).max(1000).default(200),
  }),
});

export const analyzeTypingPatternSchema = z.object({
  body: z.object({
    sessionId: z.string().uuid('Invalid session ID format'),
    keystrokeData: z.array(z.any()).min(1, 'Keystroke data is required'),
  }),
});

export const getAiFeedbackSchema = z.object({
  query: z.object({
    sessionId: z.string().uuid('Invalid session ID format').optional(),
    limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
    offset: z.string().regex(/^\d+$/, 'Offset must be a number').optional(),
  }),
});

export const getRecommendationsSchema = z.object({
  query: z.object({
    difficulty: z.string().regex(/^[1-5]$/, 'Difficulty must be between 1 and 5').optional(),
    topics: z.string().optional(), // Comma-separated list of topics
  }),
});

// Export types for TypeScript
export type GenerateTextInput = z.infer<typeof generateTextSchema>['body'];
export type AnalyzeTypingPatternInput = z.infer<typeof analyzeTypingPatternSchema>['body'];
export type GetAiFeedbackInput = z.infer<typeof getAiFeedbackSchema>['query'];
export type GetRecommendationsInput = z.infer<typeof getRecommendationsSchema>['query'];
