import { Box, Text } from '@chakra-ui/react';

type KpiProps = {
  rotulo: string;
  valor: string;
  destaque?: boolean;
};

const Kpi = ({ rotulo, valor, destaque = false }: KpiProps) => (
  <Box borderWidth="1px" borderRadius="md" p={3}>
    <Text fontSize="sm" color="fg.muted">{rotulo}</Text>
    <Text fontSize={destaque ? 'xl' : 'lg'} fontWeight="semibold">{valor}</Text>
  </Box>
);

export { Kpi };
export type { KpiProps };
