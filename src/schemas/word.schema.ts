import { z } from 'zod';

export const LEVELS = ['A2', 'B1', 'B2', 'C1'] as const;
export const TOPICS = [
  'general',
  'technology',
  'business',
  'travel',
  'daily',
] as const;
export const COUNTS = [3, 4, 5, 6] as const;

export const API_DATA_SOURCES = [
  'llm',
  'cache',
  'fallback-error',
  'fallback-budget',
  'fallback-rate-limit',
] as const;

export const UI_DATA_SOURCES = [...API_DATA_SOURCES, 'session-cache'] as const;

export type Level = (typeof LEVELS)[number];
export type Topic = (typeof TOPICS)[number];
export type WordCount = (typeof COUNTS)[number];
export type ApiDataSource = (typeof API_DATA_SOURCES)[number];
export type UiDataSource = (typeof UI_DATA_SOURCES)[number];

export const LEVEL_LABELS: Record<Level, string> = {
  A2: 'A2 — Básico',
  B1: 'B1 — Intermediário',
  B2: 'B2 — Interm. Superior',
  C1: 'C1 — Avançado',
};

export const TOPIC_LABELS: Record<Topic, string> = {
  general: 'Geral',
  technology: 'Tecnologia',
  business: 'Negócios',
  travel: 'Viagens',
  daily: 'Cotidiano',
};

export const WordItemSchema = z.object({
  word: z.string().trim().min(1),
  description: z.string().trim().min(1),
  useCase: z.string().trim().min(1),
});

export const WordListSchema = z.array(WordItemSchema).min(1);

export type WordItem = z.infer<typeof WordItemSchema>;

export const SavedWordSchema = WordItemSchema.extend({
  level: z.enum(LEVELS),
  topic: z.enum(TOPICS),
  savedAt: z.string(),
});

export const SavedWordListSchema = z.array(SavedWordSchema);

export type SavedWord = z.infer<typeof SavedWordSchema>;

export const FilterStateSchema = z.object({
  level: z.enum(LEVELS).default('B2'),
  topic: z.enum(TOPICS).default('general'),
  count: z
    .number()
    .int()
    .min(3)
    .max(6)
    .default(5),
});

export type FilterState = z.infer<typeof FilterStateSchema>;

export const DEFAULT_FILTERS: FilterState = {
  level: 'B2',
  topic: 'general',
  count: 5,
};
