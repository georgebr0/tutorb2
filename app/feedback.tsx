import { ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { ErrorCard } from '@/components/feedback/error-card';

const SAMPLE_FEEDBACK = {
  errors: [
    {
      type: 'grammar' as const,
      original: 'I was going to the store',
      correct: 'I had gone to the store',
      explanation: 'Use past perfect for actions completed before another past action.',
    },
    {
      type: 'vocab' as const,
      original: 'very important',
      correct: 'crucial',
      explanation: 'Colocation: "crucial" is more precise than "very important" in formal contexts.',
    },
  ],
  suggestions: ['Pratique phrasal verbs com "put"', 'Trabalhe conectores avançados como "whereas"'],
  b2_score: 78,
  next_topic: 'Trabalho Remoto',
};

export default function FeedbackScreen() {
  const router = useRouter();

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-success';
    if (score >= 50) return 'text-warning';
    return 'text-error';
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View className="items-center">
            <Text className="text-4xl mb-2">✓</Text>
            <Text className="text-2xl font-bold text-foreground">Sessão Concluída!</Text>
          </View>

          {/* Score */}
          <View className="bg-surface rounded-2xl p-6 items-center gap-2">
            <Text className="text-sm text-muted">B2 Score</Text>
            <Text className={`text-5xl font-bold ${getScoreColor(SAMPLE_FEEDBACK.b2_score)}`}>
              {SAMPLE_FEEDBACK.b2_score}
            </Text>
            <Text className="text-xs text-muted mt-2">
              Duração: 8 min 32s
            </Text>
          </View>

          {/* Errors */}
          {SAMPLE_FEEDBACK.errors.length > 0 && (
            <View>
              <Text className="text-lg font-semibold text-foreground mb-3">
                Erros Encontrados
              </Text>
              {SAMPLE_FEEDBACK.errors.map((error, idx) => (
                <ErrorCard key={idx} error={error} />
              ))}
            </View>
          )}

          {/* Suggestions */}
          {SAMPLE_FEEDBACK.suggestions.length > 0 && (
            <View>
              <Text className="text-lg font-semibold text-foreground mb-3">
                Sugestões para Melhorar
              </Text>
              {SAMPLE_FEEDBACK.suggestions.map((suggestion, idx) => (
                <View key={idx} className="flex-row items-start gap-3 mb-2">
                  <Text className="text-lg">✓</Text>
                  <Text className="flex-1 text-sm text-foreground leading-relaxed">
                    {suggestion}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Next Topic */}
          <View className="bg-primary/10 rounded-lg p-4 border border-primary">
            <Text className="text-xs text-muted mb-1">Próximo Tópico Sugerido</Text>
            <Text className="text-lg font-semibold text-primary">
              {SAMPLE_FEEDBACK.next_topic}
            </Text>
          </View>

          {/* Actions */}
          <View className="gap-3 pt-4">
            <Pressable
              onPress={() => router.push('/(tabs)')}
              className="bg-primary rounded-lg py-4 items-center active:opacity-80"
            >
              <Text className="text-base font-semibold text-background">
                Salvar Progresso
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(tabs)/conversation')}
              className="bg-surface rounded-lg py-4 items-center border border-border active:opacity-70"
            >
              <Text className="text-base font-semibold text-foreground">
                Nova Conversa
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
