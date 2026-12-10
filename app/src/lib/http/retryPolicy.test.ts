import { describe, expect, it } from 'vitest';
import { HttpError, isRetryableStatus } from './httpError';
import { retryDelay, shouldRetry } from './retryPolicy';

describe('isRetryableStatus', () => {
  it('repete erros transitórios e de rede, mas não erros do cliente', () => {
    expect(isRetryableStatus(undefined)).toBe(true);
    expect(isRetryableStatus(429)).toBe(true);
    expect(isRetryableStatus(503)).toBe(true);
    expect(isRetryableStatus(404)).toBe(false);
    expect(isRetryableStatus(401)).toBe(false);
  });
});

describe('shouldRetry', () => {
  it('não repete erro do cliente', () => {
    expect(shouldRetry(0, new HttpError('HTTP 404', 404))).toBe(false);
  });
  it('repete 429 até duas vezes', () => {
    const erro = new HttpError('HTTP 429', 429);
    expect(shouldRetry(0, erro)).toBe(true);
    expect(shouldRetry(1, erro)).toBe(true);
    expect(shouldRetry(2, erro)).toBe(false);
  });
});

describe('retryDelay', () => {
  it('usa o Retry-After do servidor quando ele existe', () => {
    expect(retryDelay(0, new HttpError('HTTP 429', 429, 5000))).toBe(5000);
  });
  it('sem Retry-After, espera cresce a cada tentativa', () => {
    expect(retryDelay(0, new HttpError('HTTP 500', 500))).toBe(1000);
    expect(retryDelay(1, new HttpError('HTTP 500', 500))).toBe(2000);
  });
});
