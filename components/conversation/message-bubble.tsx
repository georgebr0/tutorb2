import { Text, View } from 'react-native';
import { cn } from '@/lib/utils';

export interface MessageBubbleProps {
  role: 'user' | 'tutor';
  text: string;
  timestamp?: string;
}

export function MessageBubble({ role, text, timestamp }: MessageBubbleProps) {
  const isUser = role === 'user';

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View
      className={cn(
        'flex-row mb-4',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <View
        className={cn(
          'max-w-xs px-4 py-3 rounded-2xl',
          isUser
            ? 'bg-primary rounded-br-none'
            : 'bg-surface rounded-bl-none'
        )}
      >
        <Text
          className={cn(
            'text-base leading-relaxed',
            isUser ? 'text-background' : 'text-foreground'
          )}
        >
          {text}
        </Text>
        {timestamp && (
          <Text
            className={cn(
              'text-xs mt-1',
              isUser ? 'text-background opacity-70' : 'text-muted'
            )}
          >
            {formatTime(timestamp)}
          </Text>
        )}
      </View>
    </View>
  );
}
