import { ScrollView, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { ProgressBar } from '@/components/common/progress-bar';
import { useProgress } from '@/hooks/use-progress';
import { useAuthContext } from '@/hooks/use-auth-context';

export default function ProfileScreen() {
  const { user } = useAuthContext();
  const { progress } = useProgress(user?.id || null);

  const displayName = user?.email ? user.email.split('@')[0] : 'Convidado';

  return (
    <ScreenContainer className="p-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View>
            <Text className="text-3xl font-bold text-foreground">Seu Perfil</Text>
            <Text className="text-sm text-muted mt-1">{displayName}</Text>
          </View>

          {/* Level Progress */}
          {progress && (
            <>
              <View className="bg-surface rounded-2xl p-6 gap-4">
                <View>
                  <Text className="text-lg font-semibold text-foreground mb-3">
                    Progresso B2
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
              </View>

              {/* Statistics */}
              <View className="gap-3">
                <Text className="text-lg font-semibold text-foreground">Estatísticas</Text>

                <View className="bg-surface rounded-lg p-4 flex-row justify-between">
                  <View>
                    <Text className="text-xs text-muted mb-1">Sessões Totais</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {progress.totalSessions}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-xs text-muted mb-1">Tempo Total</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {progress.totalMinutes}m
                    </Text>
                  </View>
                </View>

                <View className="bg-surface rounded-lg p-4">
                  <Text className="text-xs text-muted mb-2">Score Médio</Text>
                  <Text className="text-3xl font-bold text-primary">
                    {Math.round(progress.averageB2Score)}
                  </Text>
                </View>

                {progress.lastSessionAt && (
                  <View className="bg-surface rounded-lg p-4">
                    <Text className="text-xs text-muted mb-1">Última Sessão</Text>
                    <Text className="text-sm text-foreground">
                      {new Date(progress.lastSessionAt).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                )}
              </View>

              {/* Topics Practiced */}
              {progress.topicsPracticed.length > 0 && (
                <View>
                  <Text className="text-lg font-semibold text-foreground mb-3">
                    Tópicos Praticados
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {progress.topicsPracticed.map((topic, idx) => (
                      <View
                        key={idx}
                        className="bg-primary/10 rounded-full px-4 py-2 border border-primary"
                      >
                        <Text className="text-xs font-semibold text-primary">{topic}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
