import { Button, Icon } from '@chakra-ui/react';
import { LuChevronDown } from 'react-icons/lu';
import type { BotaoRecolherLegendaProps } from './types/BotaoRecolherLegenda.types';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

// Botão da legenda do gráfico: recolhe ou expande as linhas e mostra quantas são
const BotaoRecolherLegenda = ({ recolhida, quantidade, onAlternar }: BotaoRecolherLegendaProps) => {
  const rotulo = recolhida ? 'Mostrar legendas' : 'Recolher legendas';
  return (
    <InfoTooltip texto={rotulo} sublinhado={false}>
      <Button
        variant="outline"
        size="xs"
        px={2}
        gap={1}
        fontSize="xs"
        aria-label={`${rotulo} (${quantidade})`}
        aria-expanded={!recolhida}
        onClick={onAlternar}
      >
        <Icon as={LuChevronDown} boxSize={3.5} transform={recolhida ? 'rotate(180deg)' : undefined} transition="transform 0.15s" />
        {recolhida && quantidade}
      </Button>
    </InfoTooltip>
  );
};

export { BotaoRecolherLegenda };

export type { BotaoRecolherLegendaProps } from './types/BotaoRecolherLegenda.types';
