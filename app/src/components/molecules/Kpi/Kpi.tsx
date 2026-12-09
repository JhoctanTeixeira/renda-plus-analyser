import { Stat } from '@chakra-ui/react';

type KpiProps = {
  rotulo: string;
  valor: string;
  destaque?: boolean;
  // Cor do valor (ex.: "ganho.fg" ou "perda.fg"); o texto do valor sempre está escrito, a cor é reforço
  cor?: string;
};

// Resultado em bloco preenchido, feito com o Stat do Chakra. Destaque aumenta o valor, sem barra colorida.
const Kpi = ({ rotulo, valor, destaque = false, cor }: KpiProps) => (
  <Stat.Root
    bg="bg.muted"
    rounded="md"
    px={4}
    py={3}
  >
    <Stat.Label fontSize="xs" fontWeight="medium" color="fg.muted" textTransform="uppercase" letterSpacing="wide">
      {rotulo}
    </Stat.Label>
    <Stat.ValueText fontSize={destaque ? { base: 'lg', md: '2xl' } : { base: 'md', md: 'xl' }} fontWeight="bold" color={cor ?? 'fg'}>
      {valor}
    </Stat.ValueText>
  </Stat.Root>
);

export { Kpi };
export type { KpiProps };
