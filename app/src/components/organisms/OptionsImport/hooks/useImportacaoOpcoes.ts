import { useState } from 'react';
import { importarPlanilha } from '../../../../lib/planilha/importarPlanilha';
import type { OpcaoImportada } from '../../../../lib/planilha/planilhaOpcoes';
import type { OptionsImportProps } from '../types/OptionsImport.types';

// Importa a planilha escolhida, remove a importação e mostra só erros e avisos
const useImportacaoOpcoes = ({ onImportar, onRemover }: Pick<OptionsImportProps, 'onImportar' | 'onRemover'>) => {
  const [status, setStatus] = useState('');
  const [lendo, setLendo] = useState(false);

  // Lê todas as planilhas escolhidas e manda uma só importação, para a lista não ser sobrescrita arquivo a arquivo
  const aoSelecionar = async (arquivos: File[]) => {
    setLendo(true);
    setStatus('Lendo ' + arquivos.map((arquivo) => arquivo.name).join(', ') + '...');
    const opcoes: OpcaoImportada[] = [];
    let ignoradas = 0;
    const erros: string[] = [];
    for (const arquivo of arquivos) {
      try {
        const resultado = await importarPlanilha(arquivo);
        opcoes.push(...resultado.opcoes);
        ignoradas += resultado.ignoradas;
      } catch (e) {
        erros.push(`${arquivo.name}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    setLendo(false);
    if (opcoes.length > 0) onImportar(opcoes);
    const avisos = [
      ...(erros.length > 0 ? ['Erro: ' + erros.join(' ')] : []),
      ...(ignoradas > 0 ? [`${ignoradas} linhas ignoradas (sem série ou strike válido).`] : []),
    ];
    setStatus(avisos.join(' '));
  };

  const remover = () => {
    onRemover();
    setStatus('');
  };

  // Só erros e avisos aparecem; a quantidade importada já aparece na tabela de opções
  const mensagem = status.startsWith('Erro') || status.includes('ignoradas') ? status : '';

  return { aoSelecionar, remover, mensagem, lendo };
};

export { useImportacaoOpcoes };
