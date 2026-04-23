import { ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { MessageBubble } from '@/components/conversation/message-bubble';
import { AudioButton } from '@/components/conversation/audio-button';;
import { ErrorBanner } from '@/components/common/error-banner';
import { useConversation } from '@/hooks/use-conversation';
import { useState, useEffect } from 'react';

const SAMPLE_MESSAGES = [
  {
    id: '1',
    role: 'tutor' as const,
    text: 'Olá! Hoje vamos discutir sobre ética em inteligência artificial. Qual é sua opinião sobre o uso de IA em decisões críticas?',
    timestamp: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: '2',
    role: 'user' as const,
    text: 'I think AI should be used carefully because it can have biases.',
    timestamp: new Date(Date.now() - 30000).toISOString(),
  },
  {
    id: '3',
    role: 'tutor' as const,
    text: 'That\'s a valid point! You could also say "AI should be employed cautiously" or "AI ought to be deployed with caution". Can you elaborate on what kinds of biases you\'re concerned about?',
    timestamp: new Date().toISOString(),
  },
];

export default function ConversationScreen() {
  const router = useRouter();
  const { state, addMessage, setRecording, setProcessing, setError } = useConversation();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const handleAudioPress = () => {
    if (isRecording) {
      setIsRecording(false);
      setRecording(false);
      setProcessing(true);
      setRecordingTime(0);

      // Simulate processing
      setTimeout(() => {
        setProcessing(false);
        addMessage('user', 'Sample user response');
        setMessages((prev) => [
          ...prev,
          {
            id: String(prev.length + 1),
            role: 'user',
            text: 'Sample user response',
            timestamp: new Date().toISOString(),
          },
        ]);
      }, 2000);
    } else {
      setIsRecording(true);
      setRecording(true);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <View className="flex-1 flex-col">
        {/* Header */}
        <View className="px-6 pt-4 pb-3 border-b border-border">
          <View className="flex-row justify-between items-center">
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground">Ética em IA</Text>
              <Text className="text-xs text-muted mt-1">Sessão ativa</Text>
            </View>
            <Pressable
              onPress={() => router.back()}
              className="p-2 active:opacity-70"
            >
              <Text className="text-lg">✕</Text>
            </Pressable>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          className="flex-1 px-6 py-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16 }}
        >
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              text={msg.text}
              timestamp={msg.timestamp}
            />
          ))}
        </ScrollView>

        {/* Error Banner */}
        {state.error && (
          <ErrorBanner
            message={state.error}
            type="warning"
            onDismiss={() => setError(null)}
          />
        )}

        {/* Audio Controls */}
        <View className="px-6 py-6 border-t border-border bg-background">
          <AudioButton
            isRecording={isRecording}
            isProcessing={state.isProcessing}
            onPress={handleAudioPress}
            recordingTime={recordingTime}
          />

          {messages.length > 2 && (
            <Pressable
              onPress={() => router.push('/feedback')}
              className="mt-6 bg-surface rounded-lg py-3 items-center active:opacity-70"
            >
              <Text className="text-sm font-semibold text-foreground">
                Encerrar Sessão
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
