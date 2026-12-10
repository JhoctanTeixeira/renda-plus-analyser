import type { ReactNode } from 'react';
import { Box, Flex, SegmentGroup } from '@chakra-ui/react';

// `icone` é opcional: aparece antes do rótulo
type Opcao<T extends string> = { valor: T; rotulo: string; icone?: ReactNode };

type SegmentedControlProps<T extends string> = {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (valor: T) => void;
  rotulo: string;
  // Em telas pequenas mostra só o ícone; o rótulo continua acessível e aparece como dica
  somenteIconeNoMobile?: boolean;
};

// Escolha única com o SegmentGroup do Chakra: a opção ativa fica destacada em verde pastel
const SegmentedControl = <T extends string>({ opcoes, valor, onChange, rotulo, somenteIconeNoMobile = false }: SegmentedControlProps<T>) => (
  <SegmentGroup.Root
    aria-label={rotulo}
    colorPalette="pastelGreen"
    size={{ base: 'xs', md: 'sm' }}
    maxW="100%"
    minW="0"
    width={{ base: '100%', md: 'auto' }}
    overflowX="auto"
    css={{ '& [data-part=item]': { flex: '1 1 0', justifyContent: 'center' } }}
    value={valor}
    onValueChange={(d) => {
      if (d.value !== null) onChange(d.value as T);
    }}
  >
    <SegmentGroup.Indicator bg="pastelGreen.solid" />
    {opcoes.map((o) => (
      <SegmentGroup.Item
        key={o.valor}
        value={o.valor}
        aria-label={somenteIconeNoMobile ? o.rotulo : undefined}
        title={somenteIconeNoMobile ? o.rotulo : undefined}
      >
        <SegmentGroup.ItemText>
          <Flex as="span" align="center" justify="center" gap={1.5} whiteSpace="nowrap">
            {o.icone}
            {somenteIconeNoMobile ? (
              <Box as="span" display={{ base: 'none', md: 'inline' }}>{o.rotulo}</Box>
            ) : (
              o.rotulo
            )}
          </Flex>
        </SegmentGroup.ItemText>
        <SegmentGroup.ItemHiddenInput />
      </SegmentGroup.Item>
    ))}
  </SegmentGroup.Root>
);

export { SegmentedControl };
export type { Opcao };
