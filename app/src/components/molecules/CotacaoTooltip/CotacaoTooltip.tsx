import { Box, Text } from '@chakra-ui/react';
import { corDoValor, formatBRL, formatPercent } from '../../../lib/numbers';

type PontoDaDica = { dataKey?: string | number; value?: number | string };

type CotacaoTooltipProps = {
  active?: boolean;
  payload?: PontoDaDica[];
  label?: number | string;
  precoAtual: number;
  nomesDasCurvas: string[];
  // Data de hoje, dd/MM
  data: string;
};

// Dica do gráfico: data de hoje, cotação de referência, cotação sob o cursor e resultado de cada curva nesse preço
const CotacaoTooltip = ({ active, payload, label, precoAtual, nomesDasCurvas, data }: CotacaoTooltipProps) => {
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

export { CotacaoTooltip };
export type { CotacaoTooltipProps };
