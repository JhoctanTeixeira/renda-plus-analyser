import { Flex, Text } from '@chakra-ui/react';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { corDoValor, formatBRL, formatPercent } from '../../../lib/formatacao/numbers';
import type { Cotacao } from '../../../lib/mercado/quote';

// Preço e variação do dia, sempre visíveis no topo. Quando o preço muda, a faixa pisca na cor da variação;
// a animação é refeita pela chave (preço), e some para quem prefere menos movimento.
const LinhaCotacao = ({ cotacao }: { cotacao: Cotacao }) => {
  const altaDoDia = (cotacao.variacaoPercentual ?? 0) >= 0;
  return (
    <Flex
      align="center"
      gap={2}
      minW={0}
      px={2}
      py={1}
      rounded="md"
      animation={`${altaDoDia ? 'pulsoAlta' : 'pulsoBaixa'} 0.8s ease-out`}
      _motionReduce={{ animation: 'none' }}
    >
      <Text fontWeight="bold" fontSize="sm" flexShrink={0}>{cotacao.ticker}</Text>
      <Text fontWeight="semibold" fontSize="sm" truncate>{formatBRL(cotacao.preco)}</Text>
      {cotacao.variacaoPercentual !== null && (
        <Text fontSize="sm" color={corDoValor(cotacao.variacaoPercentual)} flexShrink={0} whiteSpace="nowrap">
          {cotacao.variacaoPercentual > 0 ? '+' : ''}
          {formatPercent(cotacao.variacaoPercentual)}
        </Text>
      )}
    </Flex>
  );
};

const FaixaCotacao = () => {
  const { cotacao } = useMercado();
  if (!cotacao) return null;
  return <LinhaCotacao key={cotacao.preco} cotacao={cotacao} />;
};

export { FaixaCotacao };
