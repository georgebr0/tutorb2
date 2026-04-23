import { Text, View } from 'react-native';
import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  showPercentage?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'error';
}

export function ProgressBar({
  value,
  label,
  showPercentage = true,
  color = 'primary',
}: ProgressBarProps) {
  const clampedValue = Math.max(0, Math.min(100, value));

  const colorClass = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error',
  }[color];

  return (
    <View className="gap-2">
      {label && (
        <View className="flex-row justify-between items-center">
          <Text className="text-sm font-semibold text-foreground">{label}</Text>
          {showPercentage && (
            <Text className="text-sm font-semibold text-primary">{clampedValue}%</Text>
          )}
        </View>
      )}

      <View className="h-2 bg-surface rounded-full overflow-hidden">
        <View
          className={cn('h-full rounded-full', colorClass)}
          style={{ width: `${clampedValue}%` }}
        />
      </View>
    </View>
  );
}
