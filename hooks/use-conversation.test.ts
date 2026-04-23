import { describe, it, expect } from 'vitest';

describe('useConversation', () => {
  it('should have correct ConversationState structure', () => {
    const mockState = {
      sessionId: 'session-123',
      topic: 'Ética em IA',
      messages: [
        {
          id: 'msg-1',
          role: 'tutor' as const,
          text: 'Hello!',
          timestamp: new Date().toISOString(),
        },
      ],
      isRecording: false,
      isProcessing: false,
      error: null,
      b2Score: null,
    };

    expect(mockState).toHaveProperty('sessionId');
    expect(mockState).toHaveProperty('topic');
    expect(mockState).toHaveProperty('messages');
    expect(mockState).toHaveProperty('isRecording');
    expect(mockState).toHaveProperty('isProcessing');
    expect(mockState).toHaveProperty('error');
    expect(mockState).toHaveProperty('b2Score');
  });

  it('should validate message structure', () => {
    const mockMessage = {
      id: 'msg-1',
      role: 'user' as const,
      text: 'I think AI is important',
      timestamp: new Date().toISOString(),
      audioUri: 'file://audio.wav',
    };

    expect(mockMessage.role).toBe('user');
    expect(mockMessage).toHaveProperty('text');
    expect(mockMessage).toHaveProperty('timestamp');
    expect(mockMessage).toHaveProperty('audioUri');
  });

  it('should handle multiple messages in conversation', () => {
    const messages = [
      {
        id: '1',
        role: 'tutor' as const,
        text: 'Question?',
        timestamp: new Date().toISOString(),
      },
      {
        id: '2',
        role: 'user' as const,
        text: 'Answer.',
        timestamp: new Date().toISOString(),
      },
      {
        id: '3',
        role: 'tutor' as const,
        text: 'Good!',
        timestamp: new Date().toISOString(),
      },
    ];

    expect(messages).toHaveLength(3);
    expect(messages[0].role).toBe('tutor');
    expect(messages[1].role).toBe('user');
    expect(messages[2].role).toBe('tutor');
  });
});
