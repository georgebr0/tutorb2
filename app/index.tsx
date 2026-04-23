import { View, Text, Pressable, Image } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useAuthContext } from '@/hooks/use-auth-context';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function SplashScreen() {
  const { isLoggedIn, isLoading, loginAsGuest } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isLoggedIn) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isLoggedIn, router]);

  const handleGuestLogin = async () => {
    try {
      await loginAsGuest();
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Failed to login as guest:', error);
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-lg text-muted">Carregando...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="items-center justify-center p-6">
      <View className="gap-8 items-center flex-1 justify-center">
        {/* Logo */}
        <View className="items-center gap-4">
          <Text className="text-6xl">🎤</Text>
          <Text className="text-3xl font-bold text-foreground text-center">
            English B2 Tutor
          </Text>
          <Text className="text-base text-muted text-center">
            Aprenda inglês conversacional com IA
          </Text>
        </View>

        {/* Features */}
        <View className="gap-3 w-full">
          <View className="flex-row items-start gap-3">
            <Text className="text-2xl">🎯</Text>
            <View className="flex-1">
              <Text className="font-semibold text-foreground">Conversação Guiada</Text>
              <Text className="text-xs text-muted mt-1">
                Pratique com um tutor de IA especializado em B2
              </Text>
            </View>
          </View>

          <View className="flex-row items-start gap-3">
            <Text className="text-2xl">📊</Text>
            <View className="flex-1">
              <Text className="font-semibold text-foreground">Feedback Estruturado</Text>
              <Text className="text-xs text-muted mt-1">
                Receba análise detalhada de seus erros
              </Text>
            </View>
          </View>

          <View className="flex-row items-start gap-3">
            <Text className="text-2xl">📈</Text>
            <View className="flex-1">
              <Text className="font-semibold text-foreground">Progressão Clara</Text>
              <Text className="text-xs text-muted mt-1">
                Acompanhe seu desenvolvimento em tempo real
              </Text>
            </View>
          </View>
        </View>

        {/* Buttons */}
        <View className="gap-3 w-full pt-8">
          <Pressable
            onPress={handleGuestLogin}
            className="bg-primary rounded-lg py-4 items-center active:opacity-80"
          >
            <Text className="text-base font-semibold text-background">
              Começar como Convidado
            </Text>
          </Pressable>

          <Pressable className="bg-surface rounded-lg py-4 items-center border border-border active:opacity-70">
            <Text className="text-base font-semibold text-foreground">
              Fazer Login com Email
            </Text>
          </Pressable>
        </View>

        {/* Privacy Notice */}
        <Text className="text-xs text-muted text-center">
          Ao continuar, você concorda com nossa Política de Privacidade
        </Text>
      </View>
    </ScreenContainer>
  );
}
