import { lerCsv } from './csv';
import { lerOpcoesPlanilha, type ResultadoImportacao } from './planilhaOpcoes';

// Primeira aba do .xlsx. O leitor só é carregado quando o usuário escolhe uma planilha.
const lerLinhasXlsx = async (arquivo: File): Promise<unknown[][]> => {
  const { readSheet } = await import('read-excel-file/browser');
  return readSheet(arquivo);
};

const lerLinhasDoArquivo = async (arquivo: File): Promise<unknown[][]> => {
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith('.xlsx')) return lerLinhasXlsx(arquivo);
  if (nome.endsWith('.csv')) return lerCsv(await arquivo.text());
  throw new Error('Escolha um arquivo .xlsx ou .csv.');
};

// Lê o arquivo escolhido e devolve as opções reconhecidas
const importarPlanilha = async (arquivo: File): Promise<ResultadoImportacao> =>
  lerOpcoesPlanilha(await lerLinhasDoArquivo(arquivo));

export { importarPlanilha };
