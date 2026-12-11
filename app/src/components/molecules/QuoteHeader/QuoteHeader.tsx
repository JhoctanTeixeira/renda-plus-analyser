import { useState } from 'react';
import { Box, Flex, Image, Text } from '@chakra-ui/react';
import { corDoValor, formatBRL, formatCompact, formatNumber, formatPercent } from '../../../lib/formatacao/numbers';
import { horaDeBrasilia } from '../../../lib/mercado/pregao';
import type { QuoteHeaderProps } from './types/QuoteHeader.types';

const comSinal = (valor: number, texto: string) => (valor > 0 ? '+' : '') + texto;

// Logo, nome da empresa e as ações na primeira linha; preço e variação do dia na linha de baixo. Sem logo (ou se ela não carregar), mostra o ticker em um quadro
const QuoteHeader = ({ cotacao, compacto = false, acoes, complemento, ocultarNome = false }: QuoteHeaderProps) => {
  const [logoFalhou, setLogoFalhou] = useState(false);
  const mostrarLogo = cotacao.logo && !logoFalhou;
  const tamanho = compacto ? 4 : 8;
  return (
    <Flex direction="column" minW={0}>
      <Flex align="center" gap={2} minW={0} flexWrap="wrap">
      <Flex className="group" align="center" gap={compacto ? 2 : 3} minW={0} {...(compacto ? { borderWidth: '1px', borderColor: 'transparent', rounded: 'sm', px: 0, py: 0, _hover: { borderColor: 'pastelGreen.500' } } : {})}>
        {mostrarLogo ? (
          <Image src={cotacao.logo ?? undefined} alt="" boxSize={tamanho} flexShrink={0} onError={() => setLogoFalhou(true)} />
        ) : (
          <Flex boxSize={tamanho} flexShrink={0} align="center" justify="center" rounded="sm" bg="bg.emphasized" fontSize="xs" fontWeight="bold" aria-hidden>
            {cotacao.ticker.slice(0, 4)}
          </Flex>
        )}
        <Text fontWeight="semibold" fontSize={compacto ? { base: 'sm', md: 'md' } : undefined} truncate flex="1" minW={0} display={ocultarNome ? 'none' : undefined}>
          {cotacao.nome}
        </Text>
        {cotacao.horarioUltimoNegocio && (
          <Text fontSize="xs" color="fg.muted" flexShrink={0} whiteSpace="nowrap">
            último negócio {horaDeBrasilia(cotacao.horarioUltimoNegocio)}
            {cotacao.volume !== null && ` · volume ${formatCompact(cotacao.volume)}`}
          </Text>
        )}
        {acoes}
      </Flex>
      {complemento}
      </Flex>
      <Box minW={0} display={compacto ? { base: 'block', md: 'none' } : 'block'} {...(compacto ? { borderWidth: '1px', borderColor: 'transparent', px: 0, lineHeight: 'shorter' } : {})}>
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

export type { QuoteHeaderProps } from './types/QuoteHeader.types';
