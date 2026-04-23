import { ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { ProgressBar } from '@/components/common/progress-bar';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useProgress } from '@/hooks/use-progress';

const SAMPLE_TOPICS = [
  { id: '1', name: 'Ética em IA', date: 'Há 2 dias', duration: '8m 32s', score: 78 },
  { id: '2', name: 'Trabalho Remoto', date: 'Há 5 dias', duration: '7m 15s', score: 82 },
  { id: '3', name: 'Mudanças Climáticas', date: 'Há 1 semana', duration: '9m 45s', score: 75 },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthContext();
  const { progress } = useProgress(user?.id || null);

  const displayName = user?.email ? user.email.split('@')[0] : 'Convidado';

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-8">
          {/* Header */}
          <View>
            <Text className="text-3xl font-bold text-foreground">
              Bem-vindo, {displayName}
            </Text>
            <Text className="text-sm text-muted mt-1">
              Vamos praticar inglês hoje?
            </Text>
          </View>

          {/* Progress Section */}
          {progress && (
            <View className="bg-surface rounded-2xl p-6 gap-4">
              <View>
                <Text className="text-lg font-semibold text-foreground mb-2">
                  Seu Progresso B2
                </Text>
                <ProgressBar
                  value={progress.averageB2Score}
                  label={`Nível ${progress.currentLevel}`}
                  color={
                    progress.averageB2Score >= 75
                      ? 'success'
                      : progress.averageB2Score >= 50
                        ? 'warning'
                        : 'error'
                  }
                />
              </View>

              <View className="flex-row justify-between pt-4 border-t border-border">
                <View>
                  <Text className="text-xs text-muted">Sessões</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {progress.totalSessions}
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">Tempo Total</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {progress.totalMinutes}m
                  </Text>
                </View>
                <View>
                  <Text className="text-xs text-muted">Score Médio</Text>
                  <Text className="text-2xl font-bold text-primary">
                    {Math.round(progress.averageB2Score)}
                  </Text>
                </View>
              </View>

              {progress.lastSessionAt && (
                <Text className="text-xs text-muted text-center pt-2">
                  Última conversa: {new Date(progress.lastSessionAt).toLocaleDateString('pt-BR')}
                </Text>
              )}
            </View>
          )}

          {/* CTA Button */}
          <Pressable
            onPress={() => router.push('/conversation')}
            className="bg-primary rounded-2xl py-4 items-center active:opacity-80"
          >
            <Text className="text-lg font-semibold text-background">
              🎤 Iniciar Conversa
            </Text>
          </Pressable>

          {/* Recent Sessions */}
          <View>
            <Text className="text-lg font-semibold text-foreground mb-3">
              Sessões Recentes
            </Text>
            <View className="gap-3">
              {SAMPLE_TOPICS.map((session) => (
                <Pressable
                  key={session.id}
                  className="bg-surface rounded-lg p-4 flex-row justify-between items-center active:opacity-70"
                >
                  <View className="flex-1">
                    <Text className="font-semibold text-foreground">{session.name}</Text>
                    <Text className="text-xs text-muted mt-1">{session.date}</Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-sm font-semibold text-primary">{session.score}</Text>
                    <Text className="text-xs text-muted">{session.duration}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
