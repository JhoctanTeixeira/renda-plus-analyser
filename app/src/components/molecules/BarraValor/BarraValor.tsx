import { Box, Flex, Text } from '@chakra-ui/react';

type BarraValorProps = {
  rotulo: string;
  valor: number;
  maximo: number;
  textoValor: string;
};

// Barra horizontal de ganho ou perda, proporcional ao maior valor da lista
const BarraValor = ({ rotulo, valor, maximo, textoValor }: BarraValorProps) => {
  const largura = maximo > 0 ? (Math.abs(valor) / maximo) * 100 : 0;
  return (
    <Flex align="center" gap={3} fontSize="sm" mb={2}>
      <Text minW="96px" maxW="120px" truncate>{rotulo}</Text>
      <Box flex="1" bg="bg.muted" rounded="sm" h="12px" overflow="hidden">
        <Box h="100%" w={`${largura.toFixed(1)}%`} bg={valor >= 0 ? 'green.solid' : 'red.solid'} />
      </Box>
      <Text minW="110px" textAlign="right" whiteSpace="nowrap" color={valor >= 0 ? 'green.fg' : 'red.fg'}>
        {textoValor}
      </Text>
    </Flex>
  );
};

export { BarraValor };
