import { Bookmark, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { FeedbackBanner } from './components/FeedbackBanner';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { StatusBar, type ActiveTab } from './components/StatusBar';
import { WordCard } from './components/WordCard';
import { WordSkeleton } from './components/WordSkeleton';
import { useSavedWords } from './hooks/useSavedWords';
import { useSpeech } from './hooks/useSpeech';
import { useTheme } from './hooks/useTheme';
import { useVocabulary } from './hooks/useVocabulary';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const speech = useSpeech();
  const { savedWords, isSaved, toggleSave, clearAll } = useSavedWords();
  const {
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
  } = useVocabulary();

  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [studyMode, setStudyMode] = useState<boolean>(false);
  const [revealState, setRevealState] = useState<{
    batch: typeof words;
    keys: Set<string>;
  }>(() => ({
    batch: words,
    keys: new Set(),
  }));

  const revealedWords =
    revealState.batch === words ? revealState.keys : new Set<string>();

  const handleToggleStudyMode = () => {
    setStudyMode((prev) => !prev);
    setRevealState({ batch: words, keys: new Set() });
  };

  const handleToggleReveal = (word: string) => {
    const key = word.trim().toLowerCase();
    setRevealState((prev) => {
      const base = prev.batch === words ? prev.keys : new Set<string>();
      const next = new Set(base);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return { batch: words, keys: next };
    });
  };

  const handleRefresh = () => {
    if (activeTab === 'saved') {
      setActiveTab('all');
    }
    refreshWords();
  };

  const savedCurrentCount = words.filter((item) => isSaved(item.word)).length;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        studyMode={studyMode}
        onToggleStudyMode={handleToggleStudyMode}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <section className="mb-6 space-y-2">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-zinc-950 dark:text-zinc-50 sm:text-3xl">
            Vocabulário em Inglês sob medida
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
            Selecione o nível CEFR e o tema para praticar palavras essenciais com
            definição clara em português, frases reais e modo flashcard.
          </p>
        </section>

        <div className="space-y-5">
          <FilterBar
            filters={filters}
            isLoading={isLoading}
            cooldownSeconds={cooldownSeconds}
            rateLimitSeconds={rateLimitSeconds}
            onChangeFilters={(patch) => {
              if (activeTab === 'saved') {
                setActiveTab('all');
              }
              updateFilters(patch);
            }}
            onRefresh={handleRefresh}
          />

          <StatusBar
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            totalCurrent={words.length}
            savedCurrentCount={savedCurrentCount}
            totalSavedCount={savedWords.length}
            source={source}
            isLoading={isLoading}
            expectedCount={filters.count}
          />

          <FeedbackBanner
            isSlowLoad={isSlowLoad}
            error={error}
            rateLimitSeconds={rateLimitSeconds}
            onRetry={retry}
          />

          {activeTab === 'all' ? (
            <section
              aria-label="Lista de palavras do lote atual"
              aria-live="polite"
            >
              {isLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
                  {Array.from({ length: filters.count }, (_, idx) => (
                    <WordSkeleton key={`skeleton-${idx}`} />
                  ))}
                </div>
              ) : words.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
                  {words.map((item) => {
                    const revealKey = item.word.trim().toLowerCase();
                    return (
                      <WordCard
                        key={`${filters.topic}-${filters.level}-${item.word}`}
                        item={item}
                        level={filters.level}
                        topic={filters.topic}
                        isSaved={isSaved(item.word)}
                        studyMode={studyMode}
                        isRevealed={revealedWords.has(revealKey)}
                        speechSupported={speech.isSupported}
                        speakingId={speech.speakingId}
                        onToggleReveal={() => handleToggleReveal(item.word)}
                        onToggleSave={() => toggleSave(item, filters)}
                        onSpeak={speech.speak}
                      />
                    );
                  })}
                </div>
              ) : (
                !error && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    Nenhuma palavra carregada no momento. Clique em
                    &ldquo;Gerar novas palavras&rdquo; para iniciar.
                  </div>
                )
              )}
            </section>
          ) : (
            <section aria-label="Palavras salvas">
              {savedWords.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Suas palavras ficam salvas localmente neste navegador.
                    </p>
                    <button
                      id="clear-saved-btn"
                      type="button"
                      onClick={clearAll}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Limpar salvas</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
                    {savedWords.map((item) => {
                      const revealKey = item.word.trim().toLowerCase();
                      return (
                        <WordCard
                          key={`saved-${item.word}`}
                          item={item}
                          level={item.level}
                          topic={item.topic}
                          isSaved={true}
                          studyMode={studyMode}
                          isRevealed={revealedWords.has(revealKey)}
                          speechSupported={speech.isSupported}
                          speakingId={speech.speakingId}
                          onToggleReveal={() => handleToggleReveal(item.word)}
                          onToggleSave={() =>
                            toggleSave(item, {
                              level: item.level,
                              topic: item.topic,
                              count: filters.count,
                            })
                          }
                          onSpeak={speech.speak}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[252px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    <Bookmark className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    Nenhuma palavra salva ainda
                  </h2>
                  <p className="mt-1 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
                    Clique no ícone de marcador em qualquer card do lote atual
                    para montar seu caderno de revisão.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="mt-4 inline-flex h-9 items-center rounded-lg bg-zinc-900 px-4 text-xs font-medium text-zinc-50 transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Explorar lote atual
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <footer className="border-t border-zinc-200/80 py-6 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-4 text-xs text-zinc-600 dark:text-zinc-400 sm:flex-row sm:items-center sm:px-6">
          <span>VocabStudio · Plataforma de Vocabulário em Inglês (FIAP 11AOJR)</span>
          <span>Arquitetura BFF com cache, rate limit e fallback curado</span>
        </div>
      </footer>
    </div>
  );
}
