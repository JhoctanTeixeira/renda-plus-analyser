import { useState } from 'react';
import { importarPlanilha } from '../../../../lib/planilha/importarPlanilha';
import type { OptionsImportProps } from '../types/OptionsImport.types';

// Importa a planilha escolhida, remove a importação e mostra só erros e avisos
const useImportacaoOpcoes = ({ onImportar }: Pick<OptionsImportProps, 'onImportar'>) => {
  const [status, setStatus] = useState('');

  const aoSelecionar = async (arquivo: File) => {
    setStatus('Lendo ' + arquivo.name + '...');
    try {
      const { opcoes, ignoradas } = await importarPlanilha(arquivo);
      onImportar(opcoes);
      setStatus(ignoradas > 0 ? `${ignoradas} linhas ignoradas (sem série ou strike válido).` : '');
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  const remover = () => {
    onImportar([]);
    setStatus('');
  };

  // Só erros e avisos aparecem; a quantidade importada já aparece na tabela de opções
  const mensagem = status.startsWith('Erro') || status.includes('ignoradas') ? status : '';

  return { aoSelecionar, remover, mensagem };
};

export { useImportacaoOpcoes };
