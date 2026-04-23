# Design do English B2 Tutor MVP

## Visão Geral

O aplicativo é um tutor de inglês interativo focado na transição B1→B2 (CEFR), com conversação guiada por IA, feedback estruturado e progressão clara do usuário. A interface segue **Apple Human Interface Guidelines (HIG)** com design minimalista, orientado para **portrait (9:16)** e **uso com uma mão**.

---

## Paleta de Cores

| Token | Cor | Uso |
|-------|-----|-----|
| `primary` | `#0a7ea4` (azul profissional) | Botões de ação, indicadores de progresso |
| `background` | `#ffffff` / `#151718` (dark) | Fundo das telas |
| `surface` | `#f5f5f5` / `#1e2022` (dark) | Cards, superfícies elevadas |
| `foreground` | `#11181C` / `#ECEDEE` (dark) | Texto principal |
| `muted` | `#687076` / `#9BA1A6` (dark) | Texto secundário, hints |
| `success` | `#22C55E` | Feedback positivo, acertos |
| `warning` | `#F59E0B` | Avisos, erros de rede |
| `error` | `#EF4444` | Erros críticos |

---

## Telas Principais

### 1. **Splash / Onboarding**
- Logo do app + nome "English B2 Tutor"
- Breve descrição: "Aprenda inglês conversacional com IA"
- Botões: "Começar como Convidado" | "Fazer Login"

### 2. **Home (Tab Principal)**
- **Header:** "Bem-vindo, [Guest/User]" + ícone de perfil
- **Seção de Progresso:**
  - Barra de progresso visual (0-100%)
  - Texto: "Nível B2 - 45% de progressão"
  - Última sessão: "Última conversa: há 2 dias"
- **Botão Principal (CTA):** "Iniciar Conversa" (grande, azul, com ícone de microfone)
- **Histórico Recente:**
  - Cards com temas das últimas 3 conversas
  - Cada card mostra: tema, data, duração, score B2
  - Tap → abre detalhes/feedback

### 3. **Conversa (Conversation Screen)**
**Layout em duas zonas:**

#### Zona Superior (Transcrição + Contexto)
```
┌─────────────────────────────────────┐
│  Tema: "Ética em IA"                │
│  ─────────────────────────────────  │
│  [Tutor] "What ethical concerns..." │
│  [Você]  "I think that..."          │
│  [Tutor] "Interesting perspective..." │
└─────────────────────────────────────┘
```
- ScrollView com histórico da conversa
- Mensagens do tutor: fundo `surface`, alinhadas à esquerda
- Mensagens do usuário: fundo `primary`, alinhadas à direita, texto branco
- Timestamp discreto em cada mensagem

#### Zona Inferior (Controle de Áudio)
```
┌─────────────────────────────────────┐
│  [Microfone] Pressione para falar   │
│  ⏱️ 0:15s (contador de gravação)    │
│  ─────────────────────────────────  │
│  [🔴 Gravando] [⏹️ Parar]           │
│  ou                                 │
│  [🎤 Pronto para falar]             │
└─────────────────────────────────────┘
```
- Botão grande de microfone (tappable, com feedback visual)
- Estados:
  - **Pronto:** ícone de microfone, cor `muted`
  - **Gravando:** pulsação vermelha, contador de tempo
  - **Processando:** spinner + "Analisando sua resposta..."
  - **Reproduzindo:** ícone de speaker, progresso de áudio

#### Indicadores de Status
- Ícone de rede (verde = conectado, amarelo = lento, vermelho = erro)
- Indicador de bateria (se relevante)

### 4. **Feedback Pós-Sessão**
Exibido após o usuário finalizar a conversa (botão "Encerrar Sessão").

```
┌─────────────────────────────────────┐
│  Sessão Concluída! ✓                │
│  ─────────────────────────────────  │
│  B2 Score: 78/100                   │
│  Duração: 8 min 32s                 │
│  ─────────────────────────────────  │
│  Erros Encontrados:                 │
│  • Grammar: "I was going" → "I had" │
│    Explicação: Past perfect...      │
│  • Vocab: "very important" →        │
│    "crucial" (colocation)           │
│  ─────────────────────────────────  │
│  Sugestões:                         │
│  ✓ Trabalhe phrasal verbs           │
│  ✓ Pratique conectores avançados    │
│  ─────────────────────────────────  │
│  Próximo Tópico: "Trabalho"         │
│  ─────────────────────────────────  │
│  [Salvar Progresso] [Nova Conversa] │
└─────────────────────────────────────┘
```

- **Seção de Score:** B2 Score em grande, com cor verde se > 70, amarela se 50-70, vermelha se < 50
- **Erros Estruturados:** 
  - Tipo (Grammar/Vocab/Pronunciation)
  - Original vs. Correto
  - Explicação breve
- **Sugestões:** Lista de tópicos para praticar
- **Próximo Tópico:** Sugestão do tutor para a próxima conversa
- **Botões:** "Salvar Progresso" (primário) | "Nova Conversa" (secundário)

### 5. **Perfil / Progresso**
- Gráfico de progresso (últimas 10 sessões)
- Estatísticas:
  - Total de sessões
  - Tempo total de prática
  - Score médio B2
  - Tópicos mais praticados
- Configurações:
  - Velocidade de fala (0.75x, 1.0x, 1.25x)
  - Idioma da interface (EN/PT)
  - Notificações
  - Logout (se logado)

### 6. **Configurações**
- Preferências de áudio
- Privacidade e conformidade
- Sobre o app
- Versão

---

## Fluxo de Usuário Principal

```
Splash
  ↓
[Convidado] → Home
  ↓
Clica "Iniciar Conversa"
  ↓
Conversation Screen
  ├─ Tutor inicia com pergunta
  ├─ Usuário grava resposta (STT)
  ├─ LLM processa + gera resposta
  ├─ TTS reproduz resposta
  ├─ [Loop até "Encerrar"]
  ↓
Feedback Pós-Sessão
  ├─ Exibe JSON estruturado
  ├─ Usuário revisa erros
  ↓
[Salvar Progresso] → Home
  ↓
Histórico atualizado
```

---

## Componentes Reutilizáveis

| Componente | Uso |
|------------|-----|
| `ScreenContainer` | Wrapper para todas as telas (SafeArea) |
| `MessageBubble` | Mensagens de tutor/usuário |
| `AudioButton` | Botão de microfone com estados |
| `ProgressBar` | Visualização de progresso B2 |
| `ErrorCard` | Exibição de erros estruturados |
| `LoadingSpinner` | Feedback durante processamento |
| `TabBar` | Navegação entre Home/Perfil/Configurações |

---

## Padrões de Interação

### Press Feedback
- **Botões primários:** Scale 0.97 + haptic light
- **Cards/itens:** Opacity 0.7 on press
- **Microfone:** Scale 0.95 + haptic medium (gravação iniciada)

### Animações (Subtis)
- Fade-in de mensagens (250ms)
- Pulsação do botão de microfone durante gravação
- Transição de telas (push/pop)

### Tratamento de Erros
- **Erro de rede:** Banner amarelo no topo + retry automático
- **STT falhou:** Modal com "Tente novamente" ou "Pular"
- **LLM timeout:** "Processamento lento... Aguarde"
- **Alucinação detectada:** Feedback discreto, não interrompe fluxo

---

## Conformidade de Privacidade

- **Consentimento de Gravação:** Modal no primeiro uso
  - "Vamos gravar sua voz para análise de IA. Seus dados são anonimizados após 30 dias."
  - Checkboxes: "Entendo" + "Não mostrar novamente"
- **Dados Anonimizados:** User ID é UUID, sem PII
- **Retenção:** Conversas deletadas após 30 dias automaticamente

---

## Responsividade

- **Tablets:** Mesma interface, com padding aumentado
- **Web:** Layout adaptado com mouse/teclado
- **Dark Mode:** Cores ajustadas automaticamente via `useColors()`

---

## Próximos Passos

1. Implementar telas base (Home, Conversation, Feedback)
2. Integrar STT/TTS (expo-audio, expo-speech)
3. Conectar LLM com retry/timeout
4. Implementar banco de dados (user_progress, conversation_history)
5. Polir UI/UX com animações e feedback
