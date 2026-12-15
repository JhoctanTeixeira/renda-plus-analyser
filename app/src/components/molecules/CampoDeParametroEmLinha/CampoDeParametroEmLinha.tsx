import { Flex, IconButton, Text } from '@chakra-ui/react';
import { LuInfo } from 'react-icons/lu';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { NumericInput } from '../../atoms/NumericInput/NumericInput';
import type { CampoDeParametroEmLinhaProps } from './types/CampoDeParametroEmLinha.types';

// Parâmetro de indicador: o nome à esquerda, o valor à direita e a ajuda ao lado, numa linha só
const CampoDeParametroEmLinha = ({ rotulo, valor, onMudar, casas, placeholder, ajuda }: CampoDeParametroEmLinhaProps) => (
  <Flex align="center" justify="space-between" gap={3}>
    <Text>{rotulo}</Text>
    <Flex align="center" gap={1}>
      <NumericInput valor={valor} onMudar={onMudar} casas={casas} placeholder={placeholder} nomeAcessivel={rotulo} largura="24" />
      {ajuda && (
        <InfoTooltip texto={ajuda} sublinhado={false}>
          <IconButton size="xs" variant="ghost" h="8" w="8" minW="8" aria-label={`Sobre ${rotulo}`}>
            <LuInfo />
          </IconButton>
        </InfoTooltip>
      )}
    </Flex>
  </Flex>
);

export { CampoDeParametroEmLinha };

export type { CampoDeParametroEmLinhaProps } from './types/CampoDeParametroEmLinha.types';
