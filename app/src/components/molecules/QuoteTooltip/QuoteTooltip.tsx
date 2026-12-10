import { Box, Text } from '@chakra-ui/react';
import { corDoValor, formatBRL, formatPercent } from '../../../lib/formatacao/numbers';
import type { QuoteTooltipProps } from './types/QuoteTooltip.types';

// Dica do gráfico: data de hoje, cotação de referência, cotação sob o cursor e resultado de cada curva nesse preço
const QuoteTooltip = ({ active, payload, label, precoAtual, nomesDasCurvas, data }: QuoteTooltipProps) => {
  if (!active || !payload?.length) return null;
  const cotacao = Number(label);
  const variacao = precoAtual === 0 ? 0 : (cotacao - precoAtual) / precoAtual;
  return (
    <Box bg="bg.subtle" borderWidth="1px" borderColor="border.emphasized" rounded="md" p={3} fontSize="sm">
      <Text fontWeight="semibold">{data}</Text>
      <Text>Cotação referência: {formatBRL(precoAtual)}</Text>
      <Text color={corDoValor(cotacao - precoAtual)}>
        Cotação: {formatBRL(cotacao)} ({formatPercent(variacao * 100)})
      </Text>
      {payload.map((ponto) => {
        const indice = Number(String(ponto.dataKey).replace('curva', ''));
        const resultado = Number(ponto.value);
        return (
          <Text key={String(ponto.dataKey)} color={corDoValor(resultado)}>
            {nomesDasCurvas[indice] ?? 'Resultado'}: {formatBRL(resultado)}
          </Text>
        );
      })}
    </Box>
  );
};

export { QuoteTooltip };

export type { PontoDaDica, QuoteTooltipProps } from './types/QuoteTooltip.types';
