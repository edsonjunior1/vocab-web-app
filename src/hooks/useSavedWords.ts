import { useCallback, useEffect, useState } from 'react';
import {
  SavedWordListSchema,
  type FilterState,
  type SavedWord,
  type WordItem,
} from '../schemas/word.schema';

const SAVED_WORDS_KEY = 'vocab_saved_words_v1';

function readSavedWords(): SavedWord[] {
  try {
    const raw = localStorage.getItem(SAVED_WORDS_KEY);
    if (!raw) return [];
    const parsedJson: unknown = JSON.parse(raw);
    const validated = SavedWordListSchema.safeParse(parsedJson);
    return validated.success ? validated.data : [];
  } catch {
    return [];
  }
}

export function useSavedWords() {
  const [savedWords, setSavedWords] = useState<SavedWord[]>(readSavedWords);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(savedWords));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [savedWords]);

  const isSaved = useCallback(
    (word: string) => {
      const normalized = word.trim().toLowerCase();
      return savedWords.some(
        (item) => item.word.trim().toLowerCase() === normalized,
      );
    },
    [savedWords],
  );

  const toggleSave = useCallback((item: WordItem, filters: FilterState) => {
    const normalized = item.word.trim().toLowerCase();
    setSavedWords((prev) => {
      const exists = prev.some(
        (entry) => entry.word.trim().toLowerCase() === normalized,
      );
      if (exists) {
        return prev.filter(
          (entry) => entry.word.trim().toLowerCase() !== normalized,
        );
      }
      const nextEntry: SavedWord = {
        word: item.word,
        description: item.description,
        useCase: item.useCase,
        level: filters.level,
        topic: filters.topic,
        savedAt: new Date().toISOString(),
      };
      return [nextEntry, ...prev];
    });
  }, []);

  const removeSaved = useCallback((word: string) => {
    const normalized = word.trim().toLowerCase();
    setSavedWords((prev) =>
      prev.filter((entry) => entry.word.trim().toLowerCase() !== normalized),
    );
  }, []);

  const clearAll = useCallback(() => {
    setSavedWords([]);
  }, []);

  return {
    savedWords,
    isSaved,
    toggleSave,
    removeSaved,
    clearAll,
  };
}
