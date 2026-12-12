import { Flex, Stat } from '@chakra-ui/react';
import { useValorAnimado } from '../../../lib/animacao/hooks/useValorAnimado';
import type { KpiProps } from './types/Kpi.types';

// Resultado em bloco preenchido, feito com o Stat do Chakra. Destaque aumenta o valor e põe uma borda verde, sem barra colorida.
// Com número, o valor faz uma contagem até o novo resultado (respeita "reduzir movimento").
const Kpi = ({ label, valor, destaque = false, cor, icone, numero, formatar }: KpiProps) => {
  const animado = useValorAnimado(numero ?? null);
  const texto = numero !== undefined && animado !== null && Number.isFinite(animado) && formatar ? formatar(animado) : valor;
  return (
    <Stat.Root
      h="full"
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
          {label}
        </Stat.Label>
      </Flex>
      <Stat.ValueText fontSize={destaque ? { base: 'xl', md: '3xl' } : { base: 'md', md: 'xl' }} fontWeight="bold" color={cor ?? 'fg'}>
        {texto}
      </Stat.ValueText>
    </Stat.Root>
  );
};

export { Kpi };

export type { KpiProps } from './types/Kpi.types';
