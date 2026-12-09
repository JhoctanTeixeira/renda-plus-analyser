import { Stat } from '@chakra-ui/react';

type KpiProps = {
  rotulo: string;
  valor: string;
  destaque?: boolean;
  // Cor do valor (ex.: "ganho.fg" ou "perda.fg"); o texto do valor sempre está escrito, a cor é reforço
  cor?: string;
};

// Resultado em bloco preenchido, feito com o Stat do Chakra. Destaque ganha barra verde à esquerda.
const Kpi = ({ rotulo, valor, destaque = false, cor }: KpiProps) => (
  <Stat.Root
    bg="bg.muted"
    rounded="md"
    px={4}
    py={3}
    borderLeftWidth={destaque ? '4px' : '0'}
    borderLeftColor={destaque ? 'pastelGreen.solid' : undefined}
  >
    <Stat.Label fontSize="xs" fontWeight="medium" color="fg.muted" textTransform="uppercase" letterSpacing="wide">
      {rotulo}
    </Stat.Label>
    <Stat.ValueText fontSize={destaque ? '2xl' : 'xl'} fontWeight="bold" color={cor ?? 'fg'}>
      {valor}
    </Stat.ValueText>
  </Stat.Root>
);

export { Kpi };
export type { KpiProps };
