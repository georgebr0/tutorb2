import { ScrollView, Text, View, Pressable, Switch } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function SettingsScreen() {
  const { user, logout } = useAuthContext();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="gap-6">
          {/* Header */}
          <View>
            <Text className="text-3xl font-bold text-foreground">Configurações</Text>
          </View>

          {/* Account Section */}
          <View>
            <Text className="text-sm font-semibold text-muted mb-3">CONTA</Text>
            <View className="bg-surface rounded-lg overflow-hidden">
              <View className="px-4 py-3 border-b border-border">
                <Text className="text-xs text-muted">Tipo de Autenticação</Text>
                <Text className="text-sm font-semibold text-foreground mt-1">
                  {user?.authMethod === 'guest' ? 'Convidado' : 'Email'}
                </Text>
              </View>
              {user?.email && (
                <View className="px-4 py-3">
                  <Text className="text-xs text-muted">Email</Text>
                  <Text className="text-sm font-semibold text-foreground mt-1">
                    {user.email}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Preferences Section */}
          <View>
            <Text className="text-sm font-semibold text-muted mb-3">PREFERÊNCIAS</Text>
            <View className="bg-surface rounded-lg overflow-hidden">
              <View className="px-4 py-3 flex-row justify-between items-center border-b border-border">
                <Text className="text-sm font-semibold text-foreground">Notificações</Text>
                <Switch
                  value={notifications}
                  onValueChange={setNotifications}
                  trackColor={{ false: '#767577', true: '#81C784' }}
                />
              </View>
              <View className="px-4 py-3 flex-row justify-between items-center">
                <Text className="text-sm font-semibold text-foreground">Modo Escuro</Text>
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: '#767577', true: '#81C784' }}
                />
              </View>
            </View>
          </View>

          {/* Audio Settings */}
          <View>
            <Text className="text-sm font-semibold text-muted mb-3">ÁUDIO</Text>
            <View className="bg-surface rounded-lg overflow-hidden">
              <View className="px-4 py-3 border-b border-border">
                <Text className="text-sm font-semibold text-foreground mb-2">
                  Velocidade de Fala
                </Text>
                <View className="flex-row gap-2">
                  {['0.75x', '1.0x', '1.25x'].map((speed) => (
                    <Pressable
                      key={speed}
                      className="flex-1 py-2 rounded bg-primary/10 border border-primary items-center active:opacity-70"
                    >
                      <Text className="text-xs font-semibold text-primary">{speed}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* About Section */}
          <View>
            <Text className="text-sm font-semibold text-muted mb-3">SOBRE</Text>
            <View className="bg-surface rounded-lg overflow-hidden">
              <View className="px-4 py-3 border-b border-border">
                <Text className="text-xs text-muted">Versão</Text>
                <Text className="text-sm font-semibold text-foreground mt-1">1.0.0</Text>
              </View>
              <Pressable className="px-4 py-3 border-b border-border active:opacity-70">
                <Text className="text-sm font-semibold text-primary">Política de Privacidade</Text>
              </Pressable>
              <Pressable className="px-4 py-3 active:opacity-70">
                <Text className="text-sm font-semibold text-primary">Termos de Serviço</Text>
              </Pressable>
            </View>
          </View>

          {/* Logout */}
          {user?.authMethod === 'email' && (
            <Pressable
              onPress={handleLogout}
              className="bg-error rounded-lg py-3 items-center active:opacity-80"
            >
              <Text className="text-base font-semibold text-background">Sair</Text>
            </Pressable>
          )}

          <View className="h-4" />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
