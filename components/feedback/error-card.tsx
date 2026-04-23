import { Text, View } from 'react-native';
import { cn } from '@/lib/utils';

export interface ErrorItem {
  type: 'grammar' | 'vocab' | 'pronunciation';
  original: string;
  correct: string;
  explanation: string;
}

export interface ErrorCardProps {
  error: ErrorItem;
}

export function ErrorCard({ error }: ErrorCardProps) {
  const typeEmoji = {
    grammar: '📝',
    vocab: '📚',
    pronunciation: '🔊',
  }[error.type];

  const typeLabel = {
    grammar: 'Gramática',
    vocab: 'Vocabulário',
    pronunciation: 'Pronúncia',
  }[error.type];

  return (
    <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
      <View className="flex-row items-center gap-2 mb-3">
        <Text className="text-lg">{typeEmoji}</Text>
        <Text className="font-semibold text-foreground">{typeLabel}</Text>
      </View>

      <View className="gap-2">
        <View>
          <Text className="text-xs text-muted mb-1">Você disse:</Text>
          <Text className="text-sm text-error font-medium">{error.original}</Text>
        </View>

        <View>
          <Text className="text-xs text-muted mb-1">Forma correta:</Text>
          <Text className="text-sm text-success font-medium">{error.correct}</Text>
        </View>

        <View className="pt-2 border-t border-border">
          <Text className="text-xs text-muted mb-1">Explicação:</Text>
          <Text className="text-sm text-foreground leading-relaxed">
            {error.explanation}
          </Text>
        </View>
      </View>
    </View>
  );
}
