import axios from 'axios';
import { HttpError } from './httpError';

type HttpClientOptions = {
  baseURL: string;
  timeoutMs?: number;
};

type RequestOptions = {
  params?: Record<string, string | number>;
  // Token de autorização: vai no header "Authorization", nunca na URL
  token?: string;
  // Sinal de cancelamento (o TanStack Query envia um quando a consulta é descartada)
  signal?: AbortSignal;
};

// Converte qualquer falha do axios em HttpError, com o tempo de espera do Retry-After quando houver
const toHttpError = (error: unknown): HttpError => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const retryAfter = Number(error.response?.headers?.['retry-after']);
    const retryAfterMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : undefined;
    const message = status ? `HTTP ${status}` : error.message || 'Falha de rede';
    return new HttpError(message, status, retryAfterMs);
  }
  return error instanceof HttpError ? error : new HttpError(error instanceof Error ? error.message : 'Erro desconhecido');
};

// Cliente HTTP genérico: uma instância por API, com a mesma forma de chamada e o mesmo tratamento de erro
const createHttpClient = ({ baseURL, timeoutMs = 15_000 }: HttpClientOptions) => {
  const instance = axios.create({ baseURL, timeout: timeoutMs });
  instance.interceptors.response.use((response) => response, (error: unknown) => Promise.reject(toHttpError(error)));

  return {
    async get<T>(url: string, options: RequestOptions = {}): Promise<T> {
      const { data } = await instance.get<T>(url, {
        params: options.params,
        signal: options.signal,
        headers: options.token ? { Authorization: `Bearer ${options.token}` } : undefined,
      });
      return data;
    },
  };
};

export { createHttpClient };
export type { RequestOptions };
