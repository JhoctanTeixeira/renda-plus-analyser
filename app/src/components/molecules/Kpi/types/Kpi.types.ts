import type { ReactNode } from 'react';

export type KpiProps = {
  label: string;
  valor: string;
  destaque?: boolean;
  // Cor do valor (ex.: "ganho.fg" ou "perda.fg"); o texto do valor sempre está escrito, a cor é reforço
  cor?: string;
  icone?: ReactNode;
  // Valor numérico: o número anima até o novo valor e é formatado por "formatar" (sem ele, mostra "valor" direto)
  numero?: number | null;
  formatar?: (n: number) => string;
};
