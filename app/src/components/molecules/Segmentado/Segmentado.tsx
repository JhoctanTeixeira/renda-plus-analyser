import { Button, HStack } from '@chakra-ui/react';

type Opcao<T extends string> = { valor: T; rotulo: string };

type SegmentadoProps<T extends string> = {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (valor: T) => void;
  rotulo: string;
};

// Botões de escolha única: o ativo fica preenchido, os demais em contorno
const Segmentado = <T extends string>({ opcoes, valor, onChange, rotulo }: SegmentadoProps<T>) => (
  <HStack role="group" aria-label={rotulo} gap={2} wrap="wrap">
    {opcoes.map((o) => {
      const ativo = o.valor === valor;
      return (
        <Button
          key={o.valor}
          size="sm"
          variant={ativo ? 'solid' : 'outline'}
          aria-pressed={ativo}
          onClick={() => onChange(o.valor)}
        >
          {o.rotulo}
        </Button>
      );
    })}
  </HStack>
);

export { Segmentado };
export type { Opcao };
