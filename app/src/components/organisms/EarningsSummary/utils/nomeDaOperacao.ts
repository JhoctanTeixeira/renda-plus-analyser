// Nome curto de uma operação para os indicadores: o ativo, ou um traço quando não há operação
export const nomeDaOperacao = (operacao: { ativo: string } | null): string => (operacao?.ativo || '-');
