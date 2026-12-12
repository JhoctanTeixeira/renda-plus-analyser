import { Flex, Text } from '@chakra-ui/react';
import { formatCompact } from '../../../lib/formatacao/numbers';
import { horaDeBrasilia } from '../../../lib/mercado/pregao';
import type { QuoteHeaderProps } from './types/QuoteHeader.types';

// Nome da empresa, horário do último negócio e as ações. A logo fica na aba do ativo, e preço e variação na faixa do topo
const QuoteHeader = ({ cotacao, compacto = false, acoes, complemento, ocultarNome = false }: QuoteHeaderProps) => {
  return (
    <Flex direction="column" minW={0}>
      <Flex align="center" gap={2} minW={0} flexWrap="wrap">
      <Flex className="group" flex={{ base: '1', md: 'none' }} align="center" gap={compacto ? 2 : 3} minW={0} flexWrap={{ base: 'wrap', md: 'nowrap' }} {...(compacto ? { borderWidth: '1px', borderColor: 'transparent', rounded: 'sm', px: 0, py: 0, _hover: { borderColor: 'pastelGreen.500' } } : {})}>
        <Text fontWeight="semibold" fontSize={compacto ? { base: 'sm', md: 'md' } : undefined} truncate flex="1" minW={0} display={ocultarNome ? 'none' : undefined}>
          {cotacao.nome}
        </Text>
        {cotacao.horarioUltimoNegocio && (
          <Text fontSize="xs" color="fg.muted" flexShrink={0} order={{ base: 1, md: 0 }} flexBasis={{ base: '100%', md: 'auto' }} whiteSpace="nowrap">
            último negócio {horaDeBrasilia(cotacao.horarioUltimoNegocio)}
            {cotacao.volume !== null && ` · volume ${formatCompact(cotacao.volume)}`}
          </Text>
        )}
        {acoes}
      </Flex>
      {complemento}
      </Flex>
    </Flex>
  );
};

export { QuoteHeader };

export type { QuoteHeaderProps } from './types/QuoteHeader.types';
