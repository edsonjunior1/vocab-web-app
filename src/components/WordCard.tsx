import {
  Bookmark,
  BookmarkCheck,
  Eye,
  EyeOff,
  Volume2,
} from 'lucide-react';
import {
  TOPIC_LABELS,
  type Level,
  type Topic,
  type WordItem,
} from '../schemas/word.schema';

interface WordCardProps {
  item: WordItem;
  level?: Level;
  topic?: Topic;
  isSaved: boolean;
  studyMode: boolean;
  isRevealed: boolean;
  speechSupported: boolean;
  speakingId: string | null;
  onToggleReveal: () => void;
  onToggleSave: () => void;
  onSpeak: (text: string, id: string) => void;
}

export function WordCard({
  item,
  level,
  topic,
  isSaved,
  studyMode,
  isRevealed,
  speechSupported,
  speakingId,
  onToggleReveal,
  onToggleSave,
  onSpeak,
}: WordCardProps) {
  const showContent = !studyMode || isRevealed;
  const wordAudioId = `word-${item.word}`;
  const sentenceAudioId = `sentence-${item.word}`;
  const isSpeakingWord = speakingId === wordAudioId;
  const isSpeakingSentence = speakingId === sentenceAudioId;

  return (
    <article className="flex min-h-[252px] flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {item.word}
            </h2>
            {level && (
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {level}
              </span>
            )}
            {topic && (
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {TOPIC_LABELS[topic]}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {speechSupported && (
            <button
              type="button"
              onClick={() => onSpeak(item.word, wordAudioId)}
              aria-label={`Ouvir pronúncia de ${item.word}`}
              aria-pressed={isSpeakingWord}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                isSpeakingWord
                  ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
              }`}
            >
              <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remover ${item.word} das palavras salvas`
                : `Salvar palavra ${item.word}`
            }
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              isSaved
                ? 'border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-4 flex min-h-[144px] flex-col justify-between">
        {showContent ? (
          <>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {item.description}
            </p>

            <div className="mt-4 rounded-lg border border-zinc-200/80 bg-zinc-50/90 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
              <p className="text-xs font-medium tracking-wide text-zinc-600 uppercase dark:text-zinc-400">
                Exemplo de uso
              </p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-900 dark:text-zinc-100">
                &ldquo;{item.useCase}&rdquo;
              </p>

              {(speechSupported || studyMode) && (
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  {speechSupported ? (
                    <button
                      type="button"
                      onClick={() => onSpeak(item.useCase, sentenceAudioId)}
                      aria-label={`Ouvir exemplo de uso da palavra ${item.word}`}
                      aria-pressed={isSpeakingSentence}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        isSpeakingSentence
                          ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isSpeakingSentence ? 'Reproduzindo...' : 'Ouvir frase'}
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {studyMode && (
                    <button
                      type="button"
                      onClick={onToggleReveal}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                    >
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ocultar</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex min-h-[144px] flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 p-4 text-center dark:border-zinc-700 dark:bg-zinc-950/60">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Tente lembrar o significado e um exemplo antes de revelar.
            </p>
            <button
              type="button"
              onClick={onToggleReveal}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Revelar significado e exemplo</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
