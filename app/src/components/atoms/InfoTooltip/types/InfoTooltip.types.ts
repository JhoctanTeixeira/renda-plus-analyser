import type { ReactNode } from 'react';

export type InfoTooltipProps = {
  texto: string;
  children: ReactNode;
  // Com sublinhado, o rótulo ganha a linha pontilhada de ajuda; sem ele, a dica vai direto no elemento (ex.: um botão de ícone)
  sublinhado?: boolean;
  // Lado em que a dica aparece: acima (padrão) ou à direita (menu lateral recolhido)
  posicao?: 'top' | 'right';
};
