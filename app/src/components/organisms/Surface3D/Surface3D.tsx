import { Box, Stack, Text } from '@chakra-ui/react';
import { SliderField } from '../../atoms/SliderField/SliderField';
import { formatNumber } from '../../../lib/formatacao/numbers';
import type { Surface3DProps } from './types/Surface3D.types';
import { useSuperficie3D } from './hooks/useSuperficie3D';

// Superfície do resultado por preço do ativo e dias úteis até o vencimento (Plotly, carregado sob demanda)
const Surface3D = (props: Surface3DProps) => {
  const { divRef, volAtual, setVolPct } = useSuperficie3D(props);

  return (
    <Stack gap={3}>
      <Text fontSize="sm">
        Volatilidade do gráfico: <b>{formatNumber(volAtual, 1)}%</b>
      </Text>
      <SliderField valor={volAtual} onMudar={setVolPct} min={5} max={80} step={1} label="Volatilidade do gráfico 3D" largura="360px" />
      <Box ref={divRef} h="460px" w="100%" />
    </Stack>
  );
};

export { Surface3D };
