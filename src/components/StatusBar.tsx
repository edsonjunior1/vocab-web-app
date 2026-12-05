import type { UiDataSource } from '../schemas/word.schema';

export type ActiveTab = 'all' | 'saved';

interface StatusBarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  totalCurrent: number;
  savedCurrentCount: number;
  totalSavedCount: number;
  source: UiDataSource | null;
  isLoading: boolean;
  expectedCount: number;
}

const SOURCE_BADGE_MAP: Record<
  UiDataSource,
  { label: string; dotClass: string }
> = {
  llm: {
    label: 'Gerado por IA',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  cache: {
    label: 'Cache da API',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
  },
  'session-cache': {
    label: 'Cache da sessão',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
  },
  'fallback-budget': {
    label: 'Fallback (Orçamento)',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
  },
  'fallback-error': {
    label: 'Fallback (Curado)',
    dotClass: 'bg-zinc-500 dark:bg-zinc-400',
  },
  'fallback-rate-limit': {
    label: 'Fallback (Limite)',
    dotClass: 'bg-amber-600 dark:bg-amber-400',
  },
};

export function StatusBar({
  activeTab,
  onChangeTab,
  totalCurrent,
  savedCurrentCount,
  totalSavedCount,
  source,
  isLoading,
  expectedCount,
}: StatusBarProps) {
  const progressPercent =
    totalCurrent > 0 ? Math.round((savedCurrentCount / totalCurrent) * 100) : 0;

  // While loading, progress and badge stay invisible but keep their space (no layout shift)
  const progressTotal = isLoading ? expectedCount : totalCurrent;
  const placeholderClass = isLoading ? 'invisible' : '';
  const badge = isLoading
    ? SOURCE_BADGE_MAP['session-cache']
    : source
      ? SOURCE_BADGE_MAP[source]
      : null;

  return (
    <div className="flex min-h-[48px] flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Visualização das palavras"
        className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <button
          id="tab-all-words"
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          onClick={() => onChangeTab('all')}
          className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium tabular-nums transition-colors sm:text-sm ${
            activeTab === 'all'
              ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'
          }`}
        >
          <span>Lote atual</span>
          <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            {totalCurrent}
          </span>
        </button>

        <button
          id="tab-saved-words"
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          onClick={() => onChangeTab('saved')}
          className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium tabular-nums transition-colors sm:text-sm ${
            activeTab === 'saved'
              ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'
          }`}
        >
          <span>Salvas</span>
          <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            {totalSavedCount}
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        {progressTotal > 0 && (
          <div className={`flex items-center gap-2.5 ${placeholderClass}`}>
            <span className="text-xs font-medium text-zinc-600 tabular-nums dark:text-zinc-400">
              Progresso: {savedCurrentCount}/{progressTotal} salvas
            </span>
            <div
              role="progressbar"
              aria-label="Progresso de palavras salvas no lote atual"
              aria-valuemin={0}
              aria-valuemax={progressTotal}
              aria-valuenow={savedCurrentCount}
              className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
            >
              <div
                className="h-full rounded-full bg-zinc-900 transition-[width] duration-300 dark:bg-zinc-100"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {badge && (
          <div
            data-testid="data-source-badge"
            className={`inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 ${placeholderClass}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${badge.dotClass}`}
              aria-hidden="true"
            />
            <span>{badge.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
