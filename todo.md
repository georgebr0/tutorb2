# English B2 Tutor MVP - TODO

## Phase 1: Arquitetura & Planejamento
- [x] Definir arquitetura técnica completa (diagrama Mermaid)
- [x] Criar schema de banco de dados (user_progress, conversation_history, recurring_errors)
- [x] Elaborar system prompt do tutor B2 com guardrails
- [x] Definir roadmap de 4 sprints
- [x] Selecionar provedores de IA (STT, LLM, TTS) com análise de custo/latência

## Phase 2: Scaffold & Setup
- [x] Corrigir erros TypeScript no servidor
- [ ] Configurar variáveis de ambiente (API keys, endpoints)
- [x] Implementar autenticação (guest + email opcional)
- [ ] Criar logo/branding e atualizar app.config.ts
- [ ] Configurar banco de dados (Drizzle + MySQL)

## Phase 3: Navegação & Telas Base
- [x] Implementar tab bar (Home, Conversation, Profile, Settings)
- [x] Criar tela Home com progresso e histórico
- [x] Criar tela Conversation (layout com microfone)
- [x] Criar tela Feedback pós-sessão
- [x] Criar tela Profile com estatísticas
- [x] Criar tela Settings

## Phase 4: Integração STT/TTS
- [x] Implementar gravação de áudio (expo-audio)
- [x] Integrar STT (OpenAI Whisper ou alternativa)
- [x] Integrar TTS (ElevenLabs ou alternativa)
- [x] Implementar retry logic e timeout handling
- [ ] Testar latência STT+LLM+TTS (<1.8s por turno)

## Phase 5: AI Tutor Core
- [x] Implementar chamada LLM com system prompt B2
- [x] Implementar parsing do JSON de feedback estruturado
- [x] Implementar retry logic com backoff exponencial
- [x] Implementar tratamento de alucinações
- [ ] Implementar scaffolding (dicas progressivas)

## Phase 6: Banco de Dados & Backend
- [ ] Criar tabelas (users, sessions, conversation_history, user_progress, recurring_errors)
- [ ] Implementar endpoints serverless (Supabase/Firebase)
- [ ] Implementar sincronização de progresso
- [ ] Implementar retenção de dados (30 dias)
- [ ] Testar backup e recuperação

## Phase 7: UI/UX Polish
- [ ] Implementar animações (fade-in, pulsação, transições)
- [ ] Implementar feedback de press (haptics, scale)
- [ ] Implementar tratamento de erros de rede
- [ ] Implementar loading states
- [ ] Testar dark mode

## Phase 8: Conformidade & Segurança
- [ ] Implementar consentimento de gravação de voz
- [ ] Implementar anonimização de dados
- [ ] Implementar política de retenção (30 dias)
- [ ] Testar segurança de API keys
- [ ] Documentar conformidade GDPR/LGPD

## Phase 9: Testes & QA
- [ ] Testes unitários (componentes, hooks)
- [ ] Testes de integração (STT/LLM/TTS)
- [ ] Testes de fluxo end-to-end
- [ ] Testes em iOS e Android
- [ ] Testes em web (Chrome, Safari)

## Phase 10: Documentação & Entrega
- [ ] Documentar arquitetura técnica
- [ ] Documentar system prompt e guardrails
- [ ] Criar README com instruções de setup
- [ ] Criar guia de uso para o usuário
- [ ] Preparar para deploy/publish

---

## Notas Técnicas

### Provedores de IA Recomendados
- **STT:** OpenAI Whisper API (~$0.02/min) ou alternativa open-source (Silero)
- **LLM:** OpenAI GPT-4o-mini (~$0.15/1M tokens) ou alternativa (Claude 3.5 Haiku)
- **TTS:** ElevenLabs (~$0.30/1M chars) ou Google Cloud TTS (~$16/1M chars)

### Latência Alvo
- STT: <500ms
- LLM: <800ms
- TTS: <500ms
- **Total: <1.8s por turno**

### Conformidade
- Consentimento de gravação obrigatório
- Dados anonimizados após 30 dias
- Sem PII armazenado
- GDPR/LGPD compliant

---

## Roadmap de 4 Sprints

### Sprint 1: Scaffold + Autenticação (Semana 1)
- Setup do projeto, autenticação guest/email
- Telas base (Home, Conversation, Profile)
- Banco de dados inicial

### Sprint 2: STT/TTS + AI Tutor (Semana 2)
- Integração de gravação de áudio
- Integração de STT/LLM/TTS
- System prompt do tutor B2
- Retry logic e tratamento de erros

### Sprint 3: Feedback & Progressão (Semana 3)
- Feedback estruturado pós-sessão
- Rastreamento de progresso
- Histórico de conversas
- Sugestões de próximos tópicos

### Sprint 4: Polish & Entrega (Semana 4)
- UI/UX polish (animações, feedback)
- Conformidade de privacidade
- Testes end-to-end
- Documentação e deploy
