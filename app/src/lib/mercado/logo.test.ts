import { describe, expect, it } from 'vitest';
import { urlLogoDoTicker } from './logo';

describe('urlLogoDoTicker', () => {
  it('monta o endereço do ícone trocando só o código do ticker', () => {
    expect(urlLogoDoTicker('PETR4')).toBe('https://icons.brapi.dev/icons/PETR4.svg');
    expect(urlLogoDoTicker('VALE3')).toBe('https://icons.brapi.dev/icons/VALE3.svg');
  });

  it('usa o código em maiúsculas e sem espaços', () => {
    expect(urlLogoDoTicker(' petr4 ')).toBe('https://icons.brapi.dev/icons/PETR4.svg');
  });
});
