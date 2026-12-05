import { AlertCircle, Clock, RotateCcw } from 'lucide-react';

interface FeedbackBannerProps {
  isSlowLoad: boolean;
  error: string | null;
  rateLimitSeconds: number;
  onRetry: () => void;
}

export function FeedbackBanner({
  isSlowLoad,
  error,
  rateLimitSeconds,
  onRetry,
}: FeedbackBannerProps) {
  if (!isSlowLoad && !error) {
    return null;
  }

  return (
    <div aria-live="polite" className="space-y-3">
      {isSlowLoad && !error && (
        <div className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <Clock
            className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              Iniciando servidor da API...
            </p>
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
              A primeira requisição após inatividade pode levar alguns segundos
              enquanto o serviço desperta (cold start).
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-100 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">{error}</p>
              {rateLimitSeconds > 0 && (
                <p className="mt-0.5 text-xs tabular-nums text-amber-800 dark:text-amber-300">
                  Tempo estimado de espera: {rateLimitSeconds}s
                </p>
              )}
            </div>
          </div>

          <button
            id="retry-fetch-btn"
            type="button"
            disabled={rateLimitSeconds > 0}
            onClick={onRetry}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 text-xs font-medium text-amber-950 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-100 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {rateLimitSeconds > 0
                ? `Aguarde ${rateLimitSeconds}s`
                : 'Tentar novamente'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
