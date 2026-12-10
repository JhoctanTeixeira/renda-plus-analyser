import { HttpError } from './httpError';

// Política de nova tentativa para o TanStack Query: uma repetição para erros de rede e 5xx e 429,
// duas para os demais erros transitórios; erros do cliente não são repetidos.
const MAX_RETRIES = 2;

const shouldRetry = (failureCount: number, error: Error): boolean => {
  if (error instanceof HttpError) return error.retryable && failureCount < MAX_RETRIES;
  return failureCount < 1;
};

// Espera antes de repetir: a informada pelo servidor (Retry-After) ou crescente (1 s, 2 s, ...)
const retryDelay = (failureCount: number, error: Error): number => {
  if (error instanceof HttpError && error.retryAfterMs) return error.retryAfterMs;
  return Math.min(1000 * 2 ** failureCount, 10_000);
};

export { shouldRetry, retryDelay };
