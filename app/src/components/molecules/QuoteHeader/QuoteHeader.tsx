import { useState, type ReactNode } from 'react';
import { Box, Flex, Image, Text } from '@chakra-ui/react';
import type { Cotacao } from '../../../lib/quote';
import { corDoValor, formatBRL, formatNumber, formatPercent } from '../../../lib/numbers';

type QuoteHeaderProps = {
  cotacao: Cotacao;
  // Versão menor, para sobrepor o gráfico
  compacto?: boolean;
  // Elemento na primeira linha, à direita do nome (ex.: menu do gráfico)
  acoes?: ReactNode;
};

const comSinal = (valor: number, texto: string) => (valor > 0 ? '+' : '') + texto;

// Logo, nome da empresa e as ações na primeira linha; preço e variação do dia na linha de baixo. Sem logo (ou se ela não carregar), mostra o ticker em um quadro
const QuoteHeader = ({ cotacao, compacto = false, acoes }: QuoteHeaderProps) => {
  const [logoFalhou, setLogoFalhou] = useState(false);
  const mostrarLogo = cotacao.logo && !logoFalhou;
  const tamanho = compacto ? 4 : 8;
  return (
    <Flex direction="column" minW={0}>
      <Flex align="center" gap={compacto ? 2 : 3} minW={0}>
        {mostrarLogo ? (
          <Image src={cotacao.logo ?? undefined} alt="" boxSize={tamanho} flexShrink={0} onError={() => setLogoFalhou(true)} />
        ) : (
          <Flex boxSize={tamanho} flexShrink={0} align="center" justify="center" rounded="sm" bg="bg.emphasized" fontSize="xs" fontWeight="bold" aria-hidden>
            {cotacao.ticker.slice(0, 4)}
          </Flex>
        )}
        <Text fontWeight="semibold" fontSize={compacto ? 'md' : undefined} truncate flex="1" minW={0}>
          {cotacao.nome}
        </Text>
        {acoes}
      </Flex>
      <Box minW={0} fontSize={compacto ? 'xs' : undefined}>
        <Text fontSize={compacto ? 'xs' : 'sm'} color="fg.muted">
          {cotacao.ticker} · {compacto ? formatNumber(cotacao.preco, 2) : formatBRL(cotacao.preco)}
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
