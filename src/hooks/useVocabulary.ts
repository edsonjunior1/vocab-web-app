import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_FILTERS,
  FilterStateSchema,
  WordListSchema,
  type FilterState,
  type UiDataSource,
  type WordItem,
} from '../schemas/word.schema';
import { ApiError, fetchVocabulary, RateLimitError } from '../services/api';

const FILTERS_STORAGE_KEY = 'vocab_filters_v1';
const SESSION_CACHE_PREFIX = 'vocab_session_v1:';
const COOLDOWN_SECONDS = 5;
const SLOW_LOAD_THRESHOLD_MS = 4000;

function getSessionCacheKey(filters: FilterState): string {
  return `${SESSION_CACHE_PREFIX}${filters.topic}:${filters.level}:${filters.count}`;
}

function readInitialFilters(): FilterState {
  try {
    const raw = sessionStorage.getItem(FILTERS_STORAGE_KEY);
    if (!raw) return DEFAULT_FILTERS;
    const parsed = FilterStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_FILTERS;
  } catch {
    return DEFAULT_FILTERS;
  }
}

function readSessionBatch(filters: FilterState): WordItem[] | null {
  try {
    const raw = sessionStorage.getItem(getSessionCacheKey(filters));
    if (!raw) return null;
    const parsed = WordListSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function writeSessionBatch(filters: FilterState, words: WordItem[]): void {
  try {
    sessionStorage.setItem(getSessionCacheKey(filters), JSON.stringify(words));
  } catch {
    // Ignore storage restriction errors
  }
}

function removeSessionBatch(filters: FilterState): void {
  try {
    sessionStorage.removeItem(getSessionCacheKey(filters));
  } catch {
    // Ignore storage restriction errors
  }
}

export function useVocabulary() {
  const [filters, setFiltersState] = useState<FilterState>(readInitialFilters);
  const [words, setWords] = useState<WordItem[]>(() => {
    const cached = readSessionBatch(readInitialFilters());
    return cached ?? [];
  });
  const [source, setSource] = useState<UiDataSource | null>(() => {
    const cached = readSessionBatch(readInitialFilters());
    return cached ? 'session-cache' : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(
    () => readSessionBatch(readInitialFilters()) === null,
  );
  const [isSlowLoad, setIsSlowLoad] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number>(0);

  const abortControllerRef = useRef<AbortController | null>(null);
  const slowTimerRef = useRef<number | null>(null);

  const clearSlowTimer = useCallback(() => {
    if (slowTimerRef.current !== null) {
      window.clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  }, []);

  const executeFetch = useCallback(
    async (targetFilters: FilterState, refresh: boolean) => {
      abortControllerRef.current?.abort();
      clearSlowTimer();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      slowTimerRef.current = window.setTimeout(() => {
        if (!controller.signal.aborted) {
          setIsSlowLoad(true);
        }
      }, SLOW_LOAD_THRESHOLD_MS);

      try {
        const result = await fetchVocabulary(targetFilters, {
          refresh,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setWords(result.words);
        setSource(result.source);
        // Fallback batches are temporary: keeping them would hide the API's recovery
        if (result.source?.startsWith('fallback-')) {
          removeSessionBatch(targetFilters);
        } else {
          writeSessionBatch(targetFilters, result.words);
        }
        setCooldownSeconds(COOLDOWN_SECONDS);
        setRateLimitSeconds(0);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (controller.signal.aborted) return;

        if (err instanceof RateLimitError) {
          setRateLimitSeconds(err.retryAfterSeconds);
          setError(err.message);
          return;
        }

        if (err instanceof ApiError) {
          setError(err.message);
          return;
        }

        setError(
          'Ocorreu um erro inesperado ao carregar o vocabulário. Tente novamente.',
        );
      } finally {
        clearSlowTimer();
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsSlowLoad(false);
        }
      }
    },
    [clearSlowTimer],
  );

  // Sync filters to sessionStorage and fetch on mount/filter change if not in sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
    } catch {
      // Ignore storage restriction
    }

    const cached = readSessionBatch(filters);
    if (cached) {
      return;
    }

    void executeFetch(filters, false);

    return () => {
      abortControllerRef.current?.abort();
      clearSlowTimer();
    };
  }, [filters, executeFetch, clearSlowTimer]);

  // 1-second countdown timer for 5s visual cooldown
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  // 1-second countdown timer for 429 rate-limit backoff
  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setRateLimitSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [rateLimitSeconds]);

  const updateFilters = useCallback(
    (patch: Partial<FilterState>) => {
      if (isLoading || rateLimitSeconds > 0) return;
      const nextFilters: FilterState = {
        ...filters,
        ...patch,
      };
      const cached = readSessionBatch(nextFilters);
      if (cached) {
        abortControllerRef.current?.abort();
        clearSlowTimer();
        setIsLoading(false);
        setIsSlowLoad(false);
        setError(null);
        setWords(cached);
        setSource('session-cache');
      } else {
        setIsLoading(true);
        setIsSlowLoad(false);
        setError(null);
        // Drop the previous batch so a failed fetch never shows it under the new filters
        setWords([]);
        setSource(null);
      }
      setFiltersState(nextFilters);
    },
    [isLoading, rateLimitSeconds, filters, clearSlowTimer],
  );

  const refreshWords = useCallback(() => {
    if (isLoading || cooldownSeconds > 0 || rateLimitSeconds > 0) {
      return;
    }
    setIsLoading(true);
    setIsSlowLoad(false);
    setError(null);
    void executeFetch(filters, true);
  }, [isLoading, cooldownSeconds, rateLimitSeconds, executeFetch, filters]);

  const retry = useCallback(() => {
    if (isLoading || rateLimitSeconds > 0) {
      return;
    }
    setIsLoading(true);
    setIsSlowLoad(false);
    setError(null);
    void executeFetch(filters, false);
  }, [isLoading, rateLimitSeconds, executeFetch, filters]);

  return {
    filters,
    words,
    source,
    isLoading,
    isSlowLoad,
    error,
    cooldownSeconds,
    rateLimitSeconds,
    updateFilters,
    refreshWords,
    retry,
  };
}
