// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { sistema } from '../../../theme';
import { Explanation } from './Explanation';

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
});
