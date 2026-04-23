import { Pressable, Text, View } from 'react-native';
import { cn } from '@/lib/utils';
import { useColors } from '@/hooks/use-colors';

export interface AudioButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  onPress: () => void;
  recordingTime?: number;
}

export function AudioButton({
  isRecording,
  isProcessing,
  onPress,
  recordingTime = 0,
}: AudioButtonProps) {
  const colors = useColors();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getButtonState = () => {
    if (isProcessing) return 'processing';
    if (isRecording) return 'recording';
    return 'idle';
  };

  const state = getButtonState();

  return (
    <View className="items-center gap-4">
      <Pressable
        onPress={onPress}
        disabled={isProcessing}
        className={cn(
          'w-24 h-24 rounded-full items-center justify-center',
          state === 'recording' ? 'bg-error' : 'bg-primary',
          isProcessing && 'opacity-50'
        )}
        style={({ pressed }) => [
          {
            transform: [{ scale: pressed && !isProcessing ? 0.95 : 1 }],
          },
        ]}
      >
        <Text className="text-4xl">
          {state === 'recording' ? '🎤' : state === 'processing' ? '⏳' : '🎙️'}
        </Text>
      </Pressable>

      <View className="items-center gap-2">
        {state === 'recording' && (
          <Text className="text-lg font-semibold text-foreground">
            {formatTime(recordingTime)}
          </Text>
        )}

        <Text className="text-sm text-muted text-center">
          {state === 'recording'
            ? 'Gravando sua resposta...'
            : state === 'processing'
              ? 'Analisando sua resposta...'
              : 'Pressione para falar'}
        </Text>
      </View>
    </View>
  );
}
