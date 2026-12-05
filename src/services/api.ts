import {
  API_DATA_SOURCES,
  WordListSchema,
  type ApiDataSource,
  type FilterState,
  type WordItem,
} from '../schemas/word.schema';

const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';
const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export class RateLimitError extends Error {
  readonly retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds: number) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface FetchVocabularyResult {
  words: WordItem[];
  /** null when the API did not report a recognized origin */
  source: ApiDataSource | null;
}

function parseDataSourceHeader(headerValue: string | null): ApiDataSource | null {
  if (
    headerValue &&
    (API_DATA_SOURCES as readonly string[]).includes(headerValue)
  ) {
    return headerValue as ApiDataSource;
  }
  return null;
}

export async function fetchVocabulary(
  filters: FilterState,
  options: { refresh?: boolean; signal?: AbortSignal } = {},
): Promise<FetchVocabularyResult> {
  const params = new URLSearchParams({
    topic: filters.topic,
    level: filters.level,
    count: String(filters.count),
    refresh: options.refresh ? 'true' : 'false',
  });

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/ask?${params.toString()}`, {
      method: 'GET',
      signal: options.signal,
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      'Não foi possível conectar à API de vocabulário. Verifique se o servidor está ativo.',
      0,
    );
  }

  if (response.status === 429) {
    let retryAfterSeconds = Number(response.headers.get('Retry-After')) || 60;
    let message =
      'Limite temporário de requisições atingido. Aguarde antes de tentar novamente.';

    try {
      const payload = (await response.json()) as {
        error?: unknown;
        retryAfterSeconds?: unknown;
      };
      if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
        message = payload.error;
      }
      if (
        typeof payload.retryAfterSeconds === 'number' &&
        Number.isFinite(payload.retryAfterSeconds) &&
        payload.retryAfterSeconds > 0
      ) {
        retryAfterSeconds = Math.ceil(payload.retryAfterSeconds);
      }
    } catch {
      // Keep default fallback values if body is not JSON
    }

    throw new RateLimitError(message, retryAfterSeconds);
  }

  if (!response.ok) {
    let message = `Erro ao buscar palavras (HTTP ${response.status}).`;
    try {
      const payload = (await response.json()) as { error?: unknown };
      if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
        message = payload.error;
      }
    } catch {
      // Ignore parse failures on non-JSON error responses
    }
    throw new ApiError(message, response.status);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new ApiError('A API retornou uma resposta inválida.', response.status);
  }

  const parsed = WordListSchema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      'O formato dos dados recebidos da API é inválido.',
      response.status,
    );
  }

  return {
    words: parsed.data,
    source: parseDataSourceHeader(response.headers.get('X-Data-Source')),
  };
}
