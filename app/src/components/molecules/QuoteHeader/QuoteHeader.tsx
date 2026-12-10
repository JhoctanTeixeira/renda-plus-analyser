import { Box, Flex, Image, Text } from '@chakra-ui/react';
import type { Cotacao } from '../../../lib/quote';
import { corDoValor, formatBRL, formatNumber, formatPercent } from '../../../lib/numbers';

type QuoteHeaderProps = {
  cotacao: Cotacao;
};

const comSinal = (valor: number, texto: string) => (valor > 0 ? '+' : '') + texto;

// Logo, nome da empresa, preço e variação do dia de um ativo
const QuoteHeader = ({ cotacao }: QuoteHeaderProps) => (
  <Flex align="center" gap={3} minW={0}>
    {cotacao.logo && <Image src={cotacao.logo} alt="" boxSize={8} flexShrink={0} />}
    <Box minW={0}>
      <Text fontWeight="semibold" truncate>
        {cotacao.nome}
      </Text>
      <Text fontSize="sm" color="fg.muted">
        {cotacao.ticker} · {formatBRL(cotacao.preco)}
        {cotacao.variacao !== null && cotacao.variacaoPercentual !== null && (
          <Text as="span" ml={2} color={corDoValor(cotacao.variacao)}>
            {comSinal(cotacao.variacao, formatNumber(cotacao.variacao, 2))} (
            {comSinal(cotacao.variacaoPercentual, formatPercent(cotacao.variacaoPercentual))})
          </Text>
        )}
      </Text>
    </Box>
  </Flex>
);

export { QuoteHeader };
export type { QuoteHeaderProps };
