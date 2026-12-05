import { BookOpen, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  studyMode: boolean;
  onToggleStudyMode: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  studyMode,
  onToggleStudyMode,
  theme,
  onToggleTheme,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-zinc-50/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
            aria-hidden="true"
          >
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-base">
              VocabStudio
            </span>
            <span className="hidden text-xs text-zinc-600 dark:text-zinc-400 sm:block">
              Prática contextual em inglês
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="study-mode-toggle"
            type="button"
            onClick={onToggleStudyMode}
            aria-pressed={studyMode}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
              studyMode
                ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
            }`}
          >
            {studyMode ? (
              <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>Modo Estudo</span>
          </button>

          <button
            id="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Alternar para tema claro'
                : 'Alternar para tema escuro'
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
