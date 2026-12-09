import { SegmentGroup } from '@chakra-ui/react';

type Opcao<T extends string> = { valor: T; rotulo: string };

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
    <SegmentGroup.Items items={opcoes.map((o) => ({ value: o.valor, label: o.rotulo }))} />
  </SegmentGroup.Root>
);

export { SegmentedControl };
export type { Opcao };
