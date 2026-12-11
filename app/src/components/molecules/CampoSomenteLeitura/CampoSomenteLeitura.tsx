import { Stack, Text } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import type { CampoSomenteLeituraProps } from './types/CampoSomenteLeitura.types';

// Valor que vem de outro campo do site: aparece com o mesmo rótulo dos campos, mas não pode ser editado aqui
const CampoSomenteLeitura = ({ label, valor, ajuda }: CampoSomenteLeituraProps) => {
  const rotulo = <Text fontSize="sm" fontWeight="semibold">{label}</Text>;
  return (
    <Stack gap={1}>
      {ajuda ? <InfoTooltip texto={ajuda}>{rotulo}</InfoTooltip> : rotulo}
      <Text px={3} py={2} borderWidth="1px" borderColor="border" rounded="md" bg="bg.muted" color="fg.muted">{valor}</Text>
    </Stack>
  );
};

export { CampoSomenteLeitura };

export type { CampoSomenteLeituraProps } from './types/CampoSomenteLeitura.types';
