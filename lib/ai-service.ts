/**
 * AI Service - Integração com OpenAI (STT, LLM) e ElevenLabs (TTS)
 * Implementa retry logic, timeout handling e tratamento de erros
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

const OPENAI_BASE_URL = 'https://api.openai.com/v1';
const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

// Configurações de retry e timeout
const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelayMs: 1000,
  backoffMultiplier: 2,
};

const TIMEOUT_CONFIG = {
  stt: 5000, // 5s
  llm: 8000, // 8s
  tts: 5000, // 5s
};

interface RetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  backoffMultiplier?: number;
}

/**
 * Executa uma função com retry logic e timeout
 */
async function withRetryAndTimeout<T>(
  fn: () => Promise<T>,
  timeoutMs: number,
  options: RetryOptions = {}
): Promise<T> {
  const { maxRetries = RETRY_CONFIG.maxRetries, initialDelayMs = RETRY_CONFIG.initialDelayMs, backoffMultiplier = RETRY_CONFIG.backoffMultiplier } = options;

  let lastError: Error | null = null;
  let delayMs = initialDelayMs;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), timeoutMs)
        ),
      ]);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= backoffMultiplier;
      }
    }
  }

  throw lastError || new Error('Failed after retries');
}

/**
 * Speech-to-Text usando OpenAI Whisper
 */
export async function transcribeAudio(audioFile: Blob): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const formData = new FormData();
  formData.append('file', audioFile, 'audio.wav');
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  return withRetryAndTimeout(
    async () => {
      const response = await fetch(`${OPENAI_BASE_URL}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`STT failed: ${response.statusText}`);
      }

      const data = (await response.json()) as { text: string };
      return data.text;
    },
    TIMEOUT_CONFIG.stt
  );
}

export interface FeedbackResponse {
  errors: Array<{
    type: 'grammar' | 'vocab' | 'pronunciation';
    original: string;
    correct: string;
    explanation: string;
  }>;
  suggestions: string[];
  b2_score: number;
  next_topic: string;
}

/**
 * Language Model usando OpenAI GPT-4o-mini
 */
export async function generateTutorResponse(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  systemPrompt: string
): Promise<{ response: string; isFeedback: boolean; feedback?: FeedbackResponse }> {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...conversationHistory,
    { role: 'user' as const, content: userMessage },
  ];

  return withRetryAndTimeout(
    async () => {
      const response = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          temperature: 0.7,
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        throw new Error(`LLM failed: ${response.statusText}`);
      }

      const data = (await response.json()) as {
        choices: Array<{ message: { content: string } }>;
      };
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('Empty response from LLM');
      }

      // Try to parse as JSON feedback (for end-of-session)
      try {
        const feedback = JSON.parse(content) as FeedbackResponse;
        return {
          response: content,
          isFeedback: true,
          feedback,
        };
      } catch {
        // Not JSON, regular response
        return {
          response: content,
          isFeedback: false,
        };
      }
    },
    TIMEOUT_CONFIG.llm
  );
}

/**
 * Text-to-Speech usando ElevenLabs
 */
export async function synthesizeSpeech(text: string, voiceId: string = 'EXAVITQu4vr4xnSDxMaL'): Promise<ArrayBuffer> {
  if (!ELEVENLABS_API_KEY) {
    throw new Error('ELEVENLABS_API_KEY not configured');
  }

  return withRetryAndTimeout(
    async () => {
      const response = await fetch(`${ELEVENLABS_BASE_URL}/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`TTS failed: ${response.statusText}`);
      }

      return response.arrayBuffer();
    },
    TIMEOUT_CONFIG.tts
  );
}

/**
 * Valida se a resposta do LLM é uma alucinação
 */
export function validateLLMResponse(response: string): { isValid: boolean; reason?: string } {
  // Verificações básicas contra alucinações
  const hallucinations = [
    /I don't have access to/i,
    /I cannot provide/i,
    /I'm not able to/i,
    /I don't know/i,
  ];

  for (const pattern of hallucinations) {
    if (pattern.test(response)) {
      return {
        isValid: false,
        reason: 'Possible hallucination detected',
      };
    }
  }

  // Verificar comprimento mínimo
  if (response.trim().length < 10) {
    return {
      isValid: false,
      reason: 'Response too short',
    };
  }

  return { isValid: true };
}
