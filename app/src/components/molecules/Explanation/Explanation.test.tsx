// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { sistema } from '../../../theme';
import { Explanation } from './Explanation';

// jsdom não tem as APIs de rolagem e observação que o carrossel do Chakra usa; estas são falsas, só para o teste rodar
class ObservadorFalso {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  window.IntersectionObserver = ObservadorFalso as unknown as typeof IntersectionObserver;
  window.ResizeObserver = ObservadorFalso as unknown as typeof ResizeObserver;
  Element.prototype.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
});

const comChakra = (ui: React.ReactElement) => render(<ChakraProvider value={sistema}>{ui}</ChakraProvider>);

describe('Explanation', () => {
  it('abre o diálogo com o nome do cartão ao clicar no ícone de informação', async () => {
    comChakra(
      <Explanation titulo="Gráfico">
        <p>Texto de ajuda</p>
      </Explanation>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Entenda: Gráfico' }));
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Texto de ajuda')).toBeTruthy();
  });

  it('mostra cada item da explicação como um passo do guia', async () => {
    comChakra(
      <Explanation titulo="Gráfico">
        <p>Primeiro passo</p>
        <p>Segundo passo</p>
      </Explanation>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Entenda: Gráfico' }));
    await screen.findByRole('dialog');
    expect(await screen.findByText('Passo 1 de 2')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Próximo passo' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Passo anterior' })).toBeTruthy();
  });
  it('coloca as fontes como último passo do guia', async () => {
    comChakra(
      <Explanation titulo="Gráfico" fontes={[{ label: 'Fonte X', url: 'https://exemplo.com' }]}>
        <p>Primeiro passo</p>
      </Explanation>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Entenda: Gráfico' }));
    await screen.findByRole('dialog');
    expect(await screen.findByText('Passo 2 de 2')).toBeTruthy();
    expect(screen.getByText('Fonte X').closest('a')?.getAttribute('href')).toBe('https://exemplo.com');
  });
});
