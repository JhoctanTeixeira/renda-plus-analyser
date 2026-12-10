import type { ReactNode } from 'react';
import { Flex, Stat } from '@chakra-ui/react';

type KpiProps = {
  rotulo: string;
  valor: string;
  destaque?: boolean;
  // Cor do valor (ex.: "ganho.fg" ou "perda.fg"); o texto do valor sempre está escrito, a cor é reforço
  cor?: string;
  icone?: ReactNode;
};

// Resultado em bloco preenchido, feito com o Stat do Chakra. Destaque aumenta o valor e põe uma borda verde, sem barra colorida.
const Kpi = ({ rotulo, valor, destaque = false, cor, icone }: KpiProps) => (
  <Stat.Root
    bg="bg.muted"
    rounded="md"
    px={4}
    py={3}
    borderWidth={destaque ? '1px' : undefined}
    borderColor={destaque ? 'pastelGreen.solid' : undefined}
  >
    <Flex align="center" gap={1.5} color="fg.muted">
      {icone}
      <Stat.Label fontSize="xs" fontWeight="medium" color="fg.muted" textTransform="uppercase" letterSpacing="wide">
        {rotulo}
      </Stat.Label>
    </Flex>
    <Stat.ValueText fontSize={destaque ? { base: 'lg', md: '2xl' } : { base: 'md', md: 'xl' }} fontWeight="bold" color={cor ?? 'fg'}>
      {valor}
    </Stat.ValueText>
  </Stat.Root>
);

export { Kpi };
export type { KpiProps };
