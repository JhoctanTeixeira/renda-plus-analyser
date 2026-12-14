import { IconButton } from '@chakra-ui/react';
import { InfoTooltip } from '../InfoTooltip/InfoTooltip';
import type { BotaoBarraProps } from './types/BotaoBarra.types';

// Botão de ícone da barra do gráfico. Estilo único: fundo verde translúcido e contorno que acende no hover e no foco.
// Quem precisa de outro fundo (ex.: sem fundo) passa a prop por cima.
// A dica ao passar o mouse é o próprio nome do botão, no tooltip do Chakra
const BotaoBarra = ({ ariaLabel, children, tamanho = 'compacto', ...demais }: BotaoBarraProps) => (
  <InfoTooltip texto={ariaLabel} sublinhado={false}>
    <IconButton
      size="xs"
      variant="ghost"
      bg="pastelGreen.solid/10"
      color="pastelGreen.fg"
      css={{ '& svg': { width: '4.5', height: '4.5' } }}
      borderWidth="1px"
      borderColor="transparent"
      _hover={{ borderColor: 'pastelGreen.500' }}
      _focusVisible={{ opacity: 1, borderColor: 'pastelGreen.500' }}
      aria-label={ariaLabel}
      {...(tamanho === 'barra' ? { boxSize: '8', rounded: 'lg' } : {})}
      {...demais}
    >
      {children}
    </IconButton>
  </InfoTooltip>
);

export { BotaoBarra };

export type { BotaoBarraProps } from './types/BotaoBarra.types';
