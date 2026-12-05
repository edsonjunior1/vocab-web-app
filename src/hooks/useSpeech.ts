import { useCallback, useEffect, useState } from 'react';

export interface UseSpeechResult {
  isSupported: boolean;
  speakingId: string | null;
  speak: (text: string, id: string) => void;
  stop: () => void;
}

export function useSpeech(): UseSpeechResult {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, id: string) => {
      if (!isSupported) return;

      if (speakingId === id && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const englishVoice =
        voices.find((voice) => voice.lang === 'en-US') ??
        voices.find((voice) => voice.lang.startsWith('en'));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      utterance.onend = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };
      utterance.onerror = () => {
        setSpeakingId((current) => (current === id ? null : current));
      };

      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, speakingId],
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    speakingId,
    speak,
    stop,
  };
}
