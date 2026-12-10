import { Flex, Progress, Text } from '@chakra-ui/react';
import type { ValueBarProps } from './types/ValueBar.types';

// Barra de ganho ou perda, com o Progress do Chakra. Azul para ganho, vermelhão para perda; o valor sempre aparece escrito.
const ValueBar = ({ label, valor, maximo, textoValor }: ValueBarProps) => {
  const percentual = maximo > 0 ? (Math.abs(valor) / maximo) * 100 : 0;
  return (
    <Flex align="center" gap={3} fontSize="sm" mb={2}>
      <Text minW="96px" maxW="120px" truncate>{label}</Text>
      <Progress.Root value={percentual} max={100} size="md" flex="1">
        <Progress.Track>
          <Progress.Range bg={valor >= 0 ? 'ganho.solid' : 'perda.solid'} />
        </Progress.Track>
      </Progress.Root>
      <Text minW="110px" textAlign="right" whiteSpace="nowrap" color={valor >= 0 ? 'ganho.fg' : 'perda.fg'}>
        {textoValor}
      </Text>
    </Flex>
  );
};

export { ValueBar };

export type { ValueBarProps } from './types/ValueBar.types';
