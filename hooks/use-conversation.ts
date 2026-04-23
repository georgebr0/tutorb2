import { useState, useCallback } from 'react';

export interface Message {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  timestamp: string;
  audioUri?: string;
}

export interface ConversationState {
  sessionId: string | null;
  topic: string | null;
  messages: Message[];
  isRecording: boolean;
  isProcessing: boolean;
  error: string | null;
  b2Score: number | null;
}

const generateId = () => Math.random().toString(36).substring(7);

export function useConversation() {
  const [state, setState] = useState<ConversationState>({
    sessionId: null,
    topic: null,
    messages: [],
    isRecording: false,
    isProcessing: false,
    error: null,
    b2Score: null,
  });

  const startSession = useCallback((topic: string) => {
    setState((prev) => ({
      ...prev,
      sessionId: generateId(),
      topic,
      messages: [],
      error: null,
      b2Score: null,
    }));
  }, []);

  const addMessage = useCallback((role: 'user' | 'tutor', text: string, audioUri?: string) => {
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: generateId(),
          role,
          text,
          timestamp: new Date().toISOString(),
          audioUri,
        },
      ],
    }));
  }, []);

  const setRecording = useCallback((isRecording: boolean) => {
    setState((prev) => ({
      ...prev,
      isRecording,
    }));
  }, []);

  const setProcessing = useCallback((isProcessing: boolean) => {
    setState((prev) => ({
      ...prev,
      isProcessing,
    }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState((prev) => ({
      ...prev,
      error,
    }));
  }, []);

  const setB2Score = useCallback((score: number) => {
    setState((prev) => ({
      ...prev,
      b2Score: score,
    }));
  }, []);

  const endSession = useCallback(() => {
    setState((prev) => ({
      ...prev,
      sessionId: null,
      topic: null,
      messages: [],
    }));
  }, []);

  return {
    state,
    startSession,
    addMessage,
    setRecording,
    setProcessing,
    setError,
    setB2Score,
    endSession,
  };
}
