import type { ReactNode } from 'react';
import { Flex, SegmentGroup } from '@chakra-ui/react';

// `icone` é opcional: aparece antes do rótulo
type Opcao<T extends string> = { valor: T; rotulo: string; icone?: ReactNode };

type SegmentedControlProps<T extends string> = {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (valor: T) => void;
  rotulo: string;
};

// Escolha única com o SegmentGroup do Chakra: a opção ativa fica destacada em verde pastel
const SegmentedControl = <T extends string>({ opcoes, valor, onChange, rotulo }: SegmentedControlProps<T>) => (
  <SegmentGroup.Root
    aria-label={rotulo}
    colorPalette="pastelGreen"
    size={{ base: 'xs', md: 'sm' }}
    maxW="100%"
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
      <SegmentGroup.Item key={o.valor} value={o.valor}>
        <SegmentGroup.ItemText>
          <Flex as="span" align="center" justify="center" gap={1.5}>
            {o.icone}
            {o.rotulo}
          </Flex>
        </SegmentGroup.ItemText>
        <SegmentGroup.ItemHiddenInput />
      </SegmentGroup.Item>
    ))}
  </SegmentGroup.Root>
);

export { SegmentedControl };
export type { Opcao };
