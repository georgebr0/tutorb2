import { useEffect, useState, useCallback } from 'react';
import { useAudioRecorder, setAudioModeAsync, RecordingPresets, AudioRecorder } from 'expo-audio';
import { requestRecordingPermissionsAsync } from 'expo-audio';

export interface UseAudioRecorderOptions {
  onRecordingStart?: () => void;
  onRecordingStop?: (uri: string) => void;
  onError?: (error: Error) => void;
}

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  recordingTime: number;
  error: Error | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;
  cancelRecording: () => Promise<void>;
  audioRecorder: AudioRecorder;
}

export function useAudioRecorderHook(options: UseAudioRecorderOptions = {}): UseAudioRecorderReturn {
  const { onRecordingStart, onRecordingStop, onError } = options;
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  // Initialize audio mode on mount
  useEffect(() => {
    const initializeAudio = async () => {
      try {
        const status = await requestRecordingPermissionsAsync();
        if (!status.granted) {
          throw new Error('Microphone permission denied');
        }

        await setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: true,
        });
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        onError?.(error);
      }
    };

    initializeAudio();
  }, [onError]);

  // Track recording time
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

  const startRecording: UseAudioRecorderReturn['startRecording'] = useCallback(async () => {
    try {
      setError(null);
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
      setRecordingTime(0);
      onRecordingStart?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
    }
  }, [recorder, onRecordingStart, onError]);

  const stopRecording: UseAudioRecorderReturn['stopRecording'] = useCallback(async () => {
    try {
      setError(null);
      await recorder.stop();
      setIsRecording(false);
      const uri = recorder.uri;
      if (uri) {
        onRecordingStop?.(uri);
      }
      return uri || null;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
      return null;
    }
  }, [recorder, onRecordingStop, onError]);

  const cancelRecording: UseAudioRecorderReturn['cancelRecording'] = useCallback(async () => {
    try {
      setError(null);
      setIsRecording(false);
      setRecordingTime(0);
      // Reset recorder state
      await recorder.prepareToRecordAsync();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      onError?.(error);
    }
  }, [recorder, onError]);

  return {
    isRecording,
    recordingTime,
    error,
    startRecording,
    stopRecording,
    cancelRecording,
    audioRecorder: recorder,
  };
}
