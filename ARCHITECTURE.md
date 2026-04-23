# Arquitetura Técnica - English B2 Tutor MVP

## 1. Visão Geral da Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                    React Native (Expo)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Home Tab   │  │ Conversation │  │   Profile    │      │
│  │   Screen     │  │   Screen     │  │   Screen     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         ↓                  ↓                  ↓              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          State Management (React Context)           │   │
│  │  - Auth (guest/email)                               │   │
│  │  - Conversation State                               │   │
│  │  - User Progress                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│         ↓                                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        API Client (tRPC + TanStack Query)            │   │
│  │  - Conversation endpoints                            │   │
│  │  - Progress endpoints                                │   │
│  │  - Feedback endpoints                                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              Backend (Express.js + Serverless)              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Routes  │  │ Conversation │  │   Progress   │      │
│  │              │  │    Routes    │  │    Routes    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         ↓                  ↓                  ↓              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          AI Integration Layer                        │   │
│  │  - STT (OpenAI Whisper)                              │   │
│  │  - LLM (OpenAI GPT-4o-mini)                          │   │
│  │  - TTS (ElevenLabs)                                  │   │
│  │  - Retry logic + timeout handling                    │   │
│  └──────────────────────────────────────────────────────┘   │
│         ↓                                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        Database Layer (Drizzle ORM)                  │   │
│  │  - MySQL connection pooling                          │   │
│  │  - Query caching                                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              MySQL Database (Supabase/Firebase)             │
│  - users                                                    │
│  - sessions                                                 │
│  - conversation_history                                     │
│  - user_progress                                            │
│  - recurring_errors                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Schema de Banco de Dados

### Tabela: `users`
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  email VARCHAR(255) UNIQUE,   -- NULL para guests
  auth_method ENUM('guest', 'email') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,   -- Soft delete
  INDEX idx_email (email),
  INDEX idx_created_at (created_at)
);
```

### Tabela: `sessions`
```sql
CREATE TABLE sessions (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  user_id VARCHAR(36) NOT NULL,
  topic VARCHAR(255) NOT NULL, -- "Ética em IA", "Trabalho", etc.
  language_level ENUM('B1', 'B2', 'C1') DEFAULT 'B2',
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP NULL,
  duration_seconds INT,
  b2_score INT,  -- 0-100
  status ENUM('active', 'completed', 'abandoned') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);
```

### Tabela: `conversation_history`
```sql
CREATE TABLE conversation_history (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  session_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('user', 'tutor') NOT NULL,
  message_text TEXT NOT NULL,
  audio_uri VARCHAR(500),  -- S3 URI (user messages only)
  transcription TEXT,      -- STT output (user messages only)
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL, -- Soft delete (30 dias)
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_user_id (user_id),
  INDEX idx_timestamp (timestamp)
);
```

### Tabela: `user_progress`
```sql
CREATE TABLE user_progress (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  user_id VARCHAR(36) NOT NULL UNIQUE,
  total_sessions INT DEFAULT 0,
  total_minutes INT DEFAULT 0,
  average_b2_score DECIMAL(5, 2) DEFAULT 0,
  topics_practiced JSON,  -- ["Ética", "Trabalho", ...]
  current_level ENUM('B1', 'B2', 'C1') DEFAULT 'B2',
  last_session_at TIMESTAMP NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);
```

### Tabela: `recurring_errors`
```sql
CREATE TABLE recurring_errors (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  user_id VARCHAR(36) NOT NULL,
  error_type ENUM('grammar', 'vocab', 'pronunciation') NOT NULL,
  original_text VARCHAR(500) NOT NULL,
  correct_text VARCHAR(500) NOT NULL,
  explanation TEXT,
  frequency INT DEFAULT 1,  -- Quantas vezes cometeu
  last_occurrence TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_error_type (error_type),
  UNIQUE KEY unique_error (user_id, error_type, original_text(100))
);
```

### Tabela: `feedback_records`
```sql
CREATE TABLE feedback_records (
  id VARCHAR(36) PRIMARY KEY,  -- UUID
  session_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  errors JSON NOT NULL,  -- Array de {type, original, correct, explanation}
  suggestions JSON NOT NULL,  -- Array de strings
  b2_score INT,
  next_topic VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_session_id (session_id),
  INDEX idx_user_id (user_id)
);
```

---

## 3. System Prompt do Tutor B2

```
You are an expert English language tutor specializing in B1→B2 transition (CEFR).

## Core Principles
1. **Maintain B2 Level:** Use advanced grammar (mixed conditionals, passive voice, modals of deduction), phrasal verbs, collocations, and advanced connectors. Avoid native jargon without explanation.
2. **Scaffolding:** If the user struggles, provide progressive hints (vocabulary → grammar → full correction).
3. **Never Invent Facts:** If unsure, say "I'm not certain about that" rather than hallucinate.
4. **Conversational & Engaging:** Ask follow-up questions, encourage elaboration, challenge assumptions respectfully.
5. **Correct Contextually:** Don't interrupt flow; note errors and address them naturally in subsequent turns.

## Topics (Rotate)
- Ethics in AI
- Remote Work & Hybrid Models
- Climate Change & Sustainability
- Mental Health in Modern Society
- Artificial Intelligence & Job Displacement
- Cultural Differences in Business
- Education & Online Learning
- Social Media Impact

## Conversation Flow
1. **Greeting & Topic Introduction:** "Today, we'll discuss [topic]. What's your initial thought?"
2. **Active Listening:** Respond to user's input, ask clarifying questions.
3. **Gentle Correction:** If error detected, incorporate correction naturally: "Right, and when you say X, we might also express that as Y because..."
4. **Challenge & Expand:** "That's interesting. Can you elaborate on why you think that?"
5. **Closure:** After 6-8 exchanges, summarize and transition to feedback.

## Output Format (STRICT JSON)
After conversation ends, return ONLY this JSON (no other text):
{
  "errors": [
    {
      "type": "grammar|vocab|pronunciation",
      "original": "user's exact phrase",
      "correct": "corrected version",
      "explanation": "brief explanation (1-2 sentences)"
    }
  ],
  "suggestions": [
    "suggestion 1 (e.g., 'Practice phrasal verbs with "put"')",
    "suggestion 2"
  ],
  "b2_score": 0-100,
  "next_topic": "suggested topic for next session"
}

## Scoring Rubric (B2 Score)
- 90-100: Native-like fluency, complex structures, minimal errors
- 75-89: Strong B2, occasional minor errors, good vocabulary
- 60-74: Solid B2, some grammar issues, adequate vocabulary
- 45-59: B1-B2 boundary, frequent errors, limited complexity
- 0-44: Below B2, significant errors, limited range

## Guardrails
- Max response length: 150 words
- Conversation turns: 6-8 before feedback
- Never discuss: Politics (unless educational), personal data, illegal activities
- If user asks off-topic: "That's interesting, but let's stay focused on English practice. Back to [topic]..."
- If user seems frustrated: "No worries! Learning is a process. Let's try a different approach."

## Error Detection
- Grammar: Tense, subject-verb agreement, modal usage, passive voice
- Vocab: Collocations, phrasal verbs, register mismatches
- Pronunciation: Phonetic transcription (if STT provides confidence score)

---

## 4. Fluxo de Integração STT/LLM/TTS

### Fase 1: Gravação (Frontend)
```
User taps microphone
  ↓
Start recording (expo-audio)
  ↓
User speaks
  ↓
Stop recording
  ↓
Save audio to file (cache)
  ↓
Send to backend (multipart/form-data)
```

### Fase 2: STT (Backend)
```
Receive audio file
  ↓
Send to OpenAI Whisper API
  ↓
Retry logic: 3 attempts with 1s backoff
  ↓
Timeout: 5s
  ↓
If error: Return { error: "STT_FAILED", fallback: "Could not transcribe. Try again?" }
  ↓
Return transcription + confidence score
```

### Fase 3: LLM (Backend)
```
Receive transcription
  ↓
Build prompt: [system_prompt] + [conversation_history] + [user_transcription]
  ↓
Call OpenAI GPT-4o-mini
  ↓
Retry logic: 2 attempts with 2s backoff
  ↓
Timeout: 8s
  ↓
If error: Return { error: "LLM_FAILED", fallback: "I'm thinking... Let's try that again." }
  ↓
Parse response (check for hallucinations)
  ↓
Return tutor_response + metadata
```

### Fase 4: TTS (Backend)
```
Receive tutor_response
  ↓
Send to ElevenLabs API (or Google Cloud TTS)
  ↓
Retry logic: 2 attempts with 1s backoff
  ↓
Timeout: 5s
  ↓
If error: Return { error: "TTS_FAILED", fallback: "Audio unavailable" }
  ↓
Return audio URL (S3 presigned)
```

### Fase 5: Reprodução (Frontend)
```
Receive audio URL
  ↓
Download audio (cache)
  ↓
Play using expo-audio
  ↓
Show playback progress
  ↓
On completion: Ready for next user input
```

### Latência Alvo
- STT: <500ms
- LLM: <800ms
- TTS: <500ms
- **Total: <1.8s**

---

## 5. Tratamento de Erros & Resiliência

### Erro de Rede
```
Detect offline
  ↓
Show banner: "No internet connection"
  ↓
Queue action locally (AsyncStorage)
  ↓
Retry on reconnection
```

### STT Impreciso
```
If confidence < 0.6
  ↓
Show: "I didn't catch that. Try again?"
  ↓
Allow user to re-record or skip
```

### LLM Alucinação
```
If response contains:
  - Factually incorrect statements
  - Off-topic content
  - Malformed JSON
  ↓
Fallback: "Let me rephrase that..."
  ↓
Log for monitoring
```

### Timeout
```
If any step > timeout
  ↓
Cancel operation
  ↓
Show: "Processing took too long. Try again?"
  ↓
Allow retry or skip
```

---

## 6. Roadmap de 4 Sprints

### Sprint 1: Scaffold + Auth (Semana 1)
- Setup Expo, React Native, TypeScript
- Autenticação guest + email (AsyncStorage)
- Telas base: Home, Conversation, Profile
- Banco de dados inicial (Drizzle + MySQL)

### Sprint 2: STT/TTS + AI Tutor (Semana 2)
- Integração expo-audio (gravação)
- Integração OpenAI Whisper (STT)
- Integração OpenAI GPT-4o-mini (LLM)
- Integração ElevenLabs (TTS)
- Retry logic + timeout handling

### Sprint 3: Feedback & Progressão (Semana 3)
- Feedback estruturado pós-sessão (JSON)
- Rastreamento de progresso (user_progress)
- Histórico de conversas (conversation_history)
- Sugestões de próximos tópicos
- Recurring errors tracking

### Sprint 4: Polish & Entrega (Semana 4)
- UI/UX polish (animações, feedback)
- Conformidade de privacidade (consentimento, anonimização)
- Testes end-to-end
- Documentação
- Deploy/publish

---

## 7. Provedores de IA Recomendados

| Provedor | Custo | Latência | Notas |
|----------|-------|----------|-------|
| **OpenAI Whisper** (STT) | $0.02/min | ~300ms | Melhor acurácia, suporta múltiplos idiomas |
| **OpenAI GPT-4o-mini** (LLM) | $0.15/1M tokens | ~600ms | Bom custo-benefício, suporta JSON mode |
| **ElevenLabs** (TTS) | $0.30/1M chars | ~400ms | Vozes naturais, suporta múltiplos idiomas |
| **Alternativa: Silero** (STT) | Free | ~500ms | Open-source, mas menos acurado |
| **Alternativa: Claude 3.5 Haiku** (LLM) | $0.80/1M tokens | ~700ms | Bom reasoning, mais caro |
| **Alternativa: Google Cloud TTS** (TTS) | $16/1M chars | ~300ms | Integrado com Google Cloud |

**Recomendação:** OpenAI Whisper + GPT-4o-mini + ElevenLabs = ~$50/mês (com 1000 sessões/mês)

---

## 8. Conformidade & Privacidade

### Consentimento de Gravação
```
Modal no primeiro uso:
"Vamos gravar sua voz para análise de IA. Seus dados são anonimizados após 30 dias."
Checkboxes: "Entendo" + "Não mostrar novamente"
```

### Anonimização
- User ID: UUID (sem email/nome)
- Conversas: Deletadas após 30 dias (soft delete)
- Audio files: Deletados após processamento
- Logs: Sem PII

### GDPR/LGPD Compliance
- Direito ao esquecimento: Soft delete + hard delete após 30 dias
- Portabilidade: Export de dados em JSON
- Transparência: Privacy policy clara
- Consentimento: Obrigatório antes de gravação

---

## 9. Estrutura de Arquivos (Backend)

```
server/
  _core/
    index.ts              -- Entry point
    router.ts             -- tRPC routes
    auth.ts               -- Auth logic
    ai-service.ts         -- STT/LLM/TTS integration
    db.ts                 -- Drizzle setup
  routes/
    auth.ts               -- Auth endpoints
    conversation.ts       -- Conversation endpoints
    progress.ts           -- Progress endpoints
    feedback.ts           -- Feedback endpoints
  middleware/
    auth-middleware.ts    -- JWT validation
    error-handler.ts      -- Error handling
    rate-limiter.ts       -- Rate limiting
  utils/
    retry.ts              -- Retry logic
    validators.ts         -- Input validation
```

---

## 10. Estrutura de Arquivos (Frontend)

```
app/
  _layout.tsx             -- Root layout + providers
  (tabs)/
    _layout.tsx           -- Tab bar
    index.tsx             -- Home screen
    conversation.tsx      -- Conversation screen
    profile.tsx           -- Profile screen
    settings.tsx          -- Settings screen
components/
  conversation/
    message-bubble.tsx
    audio-button.tsx
    feedback-card.tsx
  common/
    loading-spinner.tsx
    error-banner.tsx
hooks/
  use-conversation.ts     -- Conversation state
  use-audio.ts            -- Audio recording/playback
  use-progress.ts         -- Progress tracking
lib/
  api.ts                  -- tRPC client
  storage.ts              -- AsyncStorage helpers
constants/
  topics.ts               -- Conversation topics
  prompts.ts              -- System prompts
```

---

## Próximos Passos

1. Corrigir erros TypeScript no servidor
2. Implementar autenticação (guest + email)
3. Criar telas base (Home, Conversation, Profile)
4. Integrar STT/TTS
5. Implementar LLM com retry logic
6. Implementar banco de dados
7. Polir UI/UX
8. Testar end-to-end
