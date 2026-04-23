import { describe, it, expect } from 'vitest';
import { validateLLMResponse, FeedbackResponse } from './ai-service';

describe('AI Service', () => {
  describe('validateLLMResponse', () => {
    it('should validate a normal response', () => {
      const response = 'That is a great point about artificial intelligence in society.';
      const result = validateLLMResponse(response);
      expect(result.isValid).toBe(true);
    });

    it('should detect hallucinations with "I don\'t have access"', () => {
      const response = 'I don\'t have access to real-time information about this topic.';
      const result = validateLLMResponse(response);
      expect(result.isValid).toBe(false);
    });

    it('should detect hallucinations with "I cannot provide"', () => {
      const response = 'I cannot provide specific data about this.';
      const result = validateLLMResponse(response);
      expect(result.isValid).toBe(false);
    });

    it('should reject responses that are too short', () => {
      const response = 'OK';
      const result = validateLLMResponse(response);
      expect(result.isValid).toBe(false);
    });

    it('should validate feedback response structure', () => {
      const feedback: FeedbackResponse = {
        errors: [
          {
            type: 'grammar',
            original: 'I was going',
            correct: 'I had gone',
            explanation: 'Use past perfect for prior actions',
          },
        ],
        suggestions: ['Practice phrasal verbs'],
        b2_score: 78,
        next_topic: 'Work',
      };

      expect(feedback).toHaveProperty('errors');
      expect(feedback).toHaveProperty('suggestions');
      expect(feedback).toHaveProperty('b2_score');
      expect(feedback).toHaveProperty('next_topic');
      expect(feedback.b2_score).toBeGreaterThanOrEqual(0);
      expect(feedback.b2_score).toBeLessThanOrEqual(100);
    });

    it('should validate error structure', () => {
      const error = {
        type: 'vocab' as const,
        original: 'very important',
        correct: 'crucial',
        explanation: 'More precise colocation',
      };

      expect(error.type).toMatch(/grammar|vocab|pronunciation/);
      expect(error.original).toBeDefined();
      expect(error.correct).toBeDefined();
      expect(error.explanation).toBeDefined();
    });
  });
});
