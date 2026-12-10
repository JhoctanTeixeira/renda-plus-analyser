import { useState } from 'react';
import { Box, Flex, Image, Text } from '@chakra-ui/react';
import type { Cotacao } from '../../../lib/quote';
import { corDoValor, formatBRL, formatNumber, formatPercent } from '../../../lib/numbers';

type QuoteHeaderProps = {
  cotacao: Cotacao;
};

const comSinal = (valor: number, texto: string) => (valor > 0 ? '+' : '') + texto;

// Logo, nome da empresa, preço e variação do dia de um ativo. Sem logo (ou se ela não carregar), mostra o ticker em um quadro
const QuoteHeader = ({ cotacao }: QuoteHeaderProps) => {
  const [logoFalhou, setLogoFalhou] = useState(false);
  const mostrarLogo = cotacao.logo && !logoFalhou;
  return (
    <Flex align="center" gap={3} minW={0}>
      {mostrarLogo ? (
        <Image src={cotacao.logo ?? undefined} alt="" boxSize={8} flexShrink={0} onError={() => setLogoFalhou(true)} />
      ) : (
        <Flex boxSize={8} flexShrink={0} align="center" justify="center" rounded="sm" bg="bg.emphasized" fontSize="xs" fontWeight="bold" aria-hidden>
          {cotacao.ticker.slice(0, 4)}
        </Flex>
      )}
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
};

export { QuoteHeader };
export type { QuoteHeaderProps };
