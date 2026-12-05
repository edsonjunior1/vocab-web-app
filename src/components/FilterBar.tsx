import { Loader2, RefreshCw } from 'lucide-react';
import {
  COUNTS,
  LEVEL_LABELS,
  LEVELS,
  TOPIC_LABELS,
  TOPICS,
  type FilterState,
  type Level,
  type Topic,
  type WordCount,
} from '../schemas/word.schema';

interface FilterBarProps {
  filters: FilterState;
  isLoading: boolean;
  cooldownSeconds: number;
  rateLimitSeconds: number;
  onChangeFilters: (patch: Partial<FilterState>) => void;
  onRefresh: () => void;
}

export function FilterBar({
  filters,
  isLoading,
  cooldownSeconds,
  rateLimitSeconds,
  onChangeFilters,
  onRefresh,
}: FilterBarProps) {
  const areFiltersDisabled = isLoading || rateLimitSeconds > 0;
  const isButtonDisabled = areFiltersDisabled || cooldownSeconds > 0;

  let buttonLabel = 'Gerar novas palavras';
  if (isLoading) {
    buttonLabel = 'Buscando...';
  } else if (rateLimitSeconds > 0) {
    buttonLabel = `Limite (${rateLimitSeconds}s)`;
  } else if (cooldownSeconds > 0) {
    buttonLabel = `Aguarde ${cooldownSeconds}s...`;
  }

  return (
    <section
      aria-label="Filtros de vocabulário"
      className="rounded-xl border border-zinc-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col gap-1.5 lg:col-span-3">
          <label
            htmlFor="level-select"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Nível CEFR
          </label>
          <select
            id="level-select"
            value={filters.level}
            disabled={areFiltersDisabled}
            onChange={(e) =>
              onChangeFilters({ level: e.target.value as Level })
            }
            className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600"
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {LEVEL_LABELS[level]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-4">
          <label
            htmlFor="topic-select"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Tema
          </label>
          <select
            id="topic-select"
            value={filters.topic}
            disabled={areFiltersDisabled}
            onChange={(e) =>
              onChangeFilters({ topic: e.target.value as Topic })
            }
            className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600"
          >
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {TOPIC_LABELS[topic]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label
            htmlFor="count-select"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Quantidade
          </label>
          <select
            id="count-select"
            value={filters.count}
            disabled={areFiltersDisabled}
            onChange={(e) =>
              onChangeFilters({ count: Number(e.target.value) as WordCount })
            }
            className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600"
          >
            {COUNTS.map((count) => (
              <option key={count} value={count}>
                {count} palavras
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <button
            id="generate-words-btn"
            type="button"
            disabled={isButtonDisabled}
            onClick={onRefresh}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-zinc-50 tabular-nums transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
