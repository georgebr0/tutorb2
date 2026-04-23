import { describe, it, expect } from 'vitest';

describe('API Keys Configuration', () => {
  it('should have OPENAI_API_KEY in environment', () => {
    const apiKey = process.env.OPENAI_API_KEY;
    expect(apiKey).toBeDefined();
    expect(typeof apiKey).toBe('string');
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  it('should have ELEVENLABS_API_KEY in environment', () => {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    expect(apiKey).toBeDefined();
    expect(typeof apiKey).toBe('string');
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  it('should have valid OpenAI API key format', () => {
    const apiKey = process.env.OPENAI_API_KEY;
    // OpenAI keys typically start with 'sk-'
    expect(apiKey).toMatch(/^sk-/);
  });

  it('should have valid ElevenLabs API key format', () => {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    // ElevenLabs keys start with 'sk_' and contain alphanumeric characters
    expect(apiKey).toMatch(/^sk_[a-zA-Z0-9]+$/);
  });
});
