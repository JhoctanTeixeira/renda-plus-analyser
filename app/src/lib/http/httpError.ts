// Erro padronizado de qualquer requisição HTTP do projeto. Sem status, é falha de rede ou tempo esgotado.
class HttpError extends Error {
  readonly status: number | undefined;
  readonly retryAfterMs: number | undefined;

  constructor(message: string, status?: number, retryAfterMs?: number) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }

  // Só falhas transitórias valem nova tentativa; erros do cliente (ex.: 404) não mudam ao repetir
  get retryable(): boolean {
    return isRetryableStatus(this.status);
  }
}

const isRetryableStatus = (status: number | undefined): boolean =>
  status === undefined || status === 408 || status === 425 || status === 429 || status >= 500;

export { HttpError, isRetryableStatus };
