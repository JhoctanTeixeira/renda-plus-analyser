import { Box, Text } from '@chakra-ui/react';
import type { LinhaDaLegendaDeBandasProps } from './types/LinhaDaLegendaDeBandas.types';

// Uma linha da legenda de bandas do Bollinger: "BB 20 SMA close n" seguido dos três valores
const LinhaDaLegendaDeBandas = ({ periodo, desvios, valores, children }: LinhaDaLegendaDeBandasProps) => (
  <Box>
    <Text as="b">
      BB {periodo}
      <Box as="span" display={{ base: 'none', md: 'inline' }}>
        {' '}
        SMA close {desvios}
      </Box>
    </Text>{' '}
    {valores.map((valor, indice) => (
      <Text key={indice} as="span" fontWeight="semibold" color={valor.cor}>
        {valor.texto}
        {indice < valores.length - 1 ? ' ' : ''}
      </Text>
    ))}
    {children}
  </Box>
);

export { LinhaDaLegendaDeBandas };

export type { LinhaDaLegendaDeBandasProps } from './types/LinhaDaLegendaDeBandas.types';
