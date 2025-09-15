import { z } from 'zod';

export const recordKeystrokeSchema = z.object({
  body: z.object({
    key: z.string().min(1, 'Key is required'),
    keyCode: z.number().int().min(0, 'Key code must be a positive integer'),
    keyDownTime: z.number().int().min(0, 'Key down time must be a positive integer'),
    keyUpTime: z.number().int().min(0, 'Key up time must be a positive integer'),
    correct: z.boolean(),
    sessionId: z.string().uuid('Invalid session ID format').optional(),
  }),
});

export const saveTypingSessionSchema = z.object({
  body: z.object({
    wpm: z.number().min(0, 'WPM must be a positive number'),
    accuracy: z.number().min(0).max(100, 'Accuracy must be between 0 and 100'),
    errorRate: z.number().min(0, 'Error rate must be a positive number'),
    sessionLength: z.number().int().min(1, 'Session length must be at least 1 second'),
    textLength: z.number().int().min(1, 'Text length must be at least 1 character'),
    sessionId: z.string().uuid('Invalid session ID format').optional(),
    exerciseId: z.string().uuid('Invalid exercise ID format').optional(),
  }),
});

export const getTypingSessionsSchema = z.object({
  query: z.object({
    limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
    offset: z.string().regex(/^\d+$/, 'Offset must be a number').optional(),
  }),
});

// Export types for TypeScript
export type RecordKeystrokeInput = z.infer<typeof recordKeystrokeSchema>['body'];
export type SaveTypingSessionInput = z.infer<typeof saveTypingSessionSchema>['body'];
export type GetTypingSessionsInput = z.infer<typeof getTypingSessionsSchema>['query'];
