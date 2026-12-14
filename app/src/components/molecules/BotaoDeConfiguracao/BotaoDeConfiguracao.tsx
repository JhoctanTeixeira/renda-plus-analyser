import { IconButton } from '@chakra-ui/react';
import { LuSettings } from 'react-icons/lu';
import type { BotaoDeConfiguracaoProps } from './types/BotaoDeConfiguracao.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

// Engrenagem de uma linha da legenda: abre o editor daquela linha
const BotaoDeConfiguracao = ({ dica, rotulo, onClick }: BotaoDeConfiguracaoProps) => (
  <InfoTooltip texto={dica} sublinhado={false}>
    <IconButton variant="ghost" size="xs" aria-label={rotulo} onClick={onClick}>
      <LuSettings />
    </IconButton>
  </InfoTooltip>
);

export { BotaoDeConfiguracao };

export type { BotaoDeConfiguracaoProps } from './types/BotaoDeConfiguracao.types';
