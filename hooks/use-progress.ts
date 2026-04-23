import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProgress {
  userId: string;
  totalSessions: number;
  totalMinutes: number;
  averageB2Score: number;
  topicsPracticed: string[];
  currentLevel: 'B1' | 'B2' | 'C1';
  lastSessionAt: string | null;
  updatedAt: string;
}

const PROGRESS_STORAGE_KEY = 'user_progress';

const createDefaultProgress = (userId: string): UserProgress => ({
  userId,
  totalSessions: 0,
  totalMinutes: 0,
  averageB2Score: 0,
  topicsPracticed: [],
  currentLevel: 'B2',
  lastSessionAt: null,
  updatedAt: new Date().toISOString(),
});

export function useProgress(userId: string | null) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load progress on mount or when userId changes
  useEffect(() => {
    const loadProgress = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const stored = await AsyncStorage.getItem(`${PROGRESS_STORAGE_KEY}_${userId}`);
        if (stored) {
          setProgress(JSON.parse(stored));
        } else {
          const newProgress = createDefaultProgress(userId);
          setProgress(newProgress);
          await AsyncStorage.setItem(
            `${PROGRESS_STORAGE_KEY}_${userId}`,
            JSON.stringify(newProgress)
          );
        }
      } catch (error) {
        console.error('Failed to load progress:', error);
        if (userId) {
          setProgress(createDefaultProgress(userId));
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadProgress();
  }, [userId]);

  const updateProgress = useCallback(
    async (updates: Partial<UserProgress>) => {
      if (!userId || !progress) return;

      try {
        const updated: UserProgress = {
          ...progress,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        setProgress(updated);
        await AsyncStorage.setItem(
          `${PROGRESS_STORAGE_KEY}_${userId}`,
          JSON.stringify(updated)
        );
      } catch (error) {
        console.error('Failed to update progress:', error);
      }
    },
    [userId, progress]
  );

  const addSession = useCallback(
    async (topic: string, durationMinutes: number, b2Score: number) => {
      if (!progress) return;

      const newTotalSessions = progress.totalSessions + 1;
      const newTotalMinutes = progress.totalMinutes + durationMinutes;
      const newAverageScore =
        (progress.averageB2Score * progress.totalSessions + b2Score) / newTotalSessions;

      const topicsPracticed = progress.topicsPracticed.includes(topic)
        ? progress.topicsPracticed
        : [...progress.topicsPracticed, topic];

      await updateProgress({
        totalSessions: newTotalSessions,
        totalMinutes: newTotalMinutes,
        averageB2Score: newAverageScore,
        topicsPracticed,
        lastSessionAt: new Date().toISOString(),
      });
    },
    [progress, updateProgress]
  );

  return {
    progress,
    isLoading,
    updateProgress,
    addSession,
  };
}
