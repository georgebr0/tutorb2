import { Pressable, Text, View } from 'react-native';
import { cn } from '@/lib/utils';

export interface ErrorBannerProps {
  message: string;
  type?: 'error' | 'warning' | 'info';
  onDismiss?: () => void;
  action?: {
    label: string;
    onPress: () => void;
  };
}

export function ErrorBanner({
  message,
  type = 'error',
  onDismiss,
  action,
}: ErrorBannerProps) {
  const bgColor = {
    error: 'bg-error',
    warning: 'bg-warning',
    info: 'bg-primary',
  }[type];

  const icon = {
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  }[type];

  return (
    <View className={cn('px-4 py-3 flex-row items-center gap-3', bgColor)}>
      <Text className="text-xl">{icon}</Text>
      <Text className="flex-1 text-sm font-medium text-background">{message}</Text>

      {action && (
        <Pressable
          onPress={action.onPress}
          className="px-3 py-1 rounded bg-background/20"
        >
          <Text className="text-xs font-semibold text-background">{action.label}</Text>
        </Pressable>
      )}

      {onDismiss && !action && (
        <Pressable onPress={onDismiss} className="p-1">
          <Text className="text-lg text-background">✕</Text>
        </Pressable>
      )}
    </View>
  );
}
