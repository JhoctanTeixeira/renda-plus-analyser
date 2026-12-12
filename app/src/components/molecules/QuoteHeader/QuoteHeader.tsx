import { useState } from 'react';
import { Flex, Image, Text } from '@chakra-ui/react';
import { formatCompact } from '../../../lib/formatacao/numbers';
import { horaDeBrasilia } from '../../../lib/mercado/pregao';
import type { QuoteHeaderProps } from './types/QuoteHeader.types';

// Logo, nome da empresa, horário do último negócio e as ações. Preço e variação ficam na faixa do topo. Sem logo (ou se ela não carregar), mostra o ticker em um quadro
const QuoteHeader = ({ cotacao, compacto = false, acoes, complemento, ocultarNome = false }: QuoteHeaderProps) => {
  const [logoFalhou, setLogoFalhou] = useState(false);
  const mostrarLogo = cotacao.logo && !logoFalhou;
  const tamanho = compacto ? 4 : 8;
  return (
    <Flex direction="column" minW={0}>
      <Flex align="center" gap={2} minW={0} flexWrap="wrap">
      <Flex className="group" flex={{ base: '1', md: 'none' }} align="center" gap={compacto ? 2 : 3} minW={0} flexWrap={{ base: 'wrap', md: 'nowrap' }} {...(compacto ? { borderWidth: '1px', borderColor: 'transparent', rounded: 'sm', px: 0, py: 0, _hover: { borderColor: 'pastelGreen.500' } } : {})}>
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
