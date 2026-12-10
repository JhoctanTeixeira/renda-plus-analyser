import { useState } from 'react';
import { Box, Flex, IconButton, Text } from '@chakra-ui/react';
import { FileField, type FileAccept } from '../../atoms/FileField/FileField';
import { importarPlanilha } from '../../../lib/planilha/importarPlanilha';
import type { OpcaoImportada } from '../../../lib/planilha/planilhaOpcoes';
import { LuTrash2 } from 'react-icons/lu';

type Props = {
  quantidade: number;
  onImportar: (opcoes: OpcaoImportada[]) => void;
};

// Escolha da planilha de opções da B3 e remoção da importação. A explicação fica no bloco do simulador.
// Planilhas da B3 em CSV ou Excel
const PLANILHA_ACEITA: FileAccept = {
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

const OptionsImport = ({ quantidade, onImportar }: Props) => {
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

  return (
    <Flex gap={3} wrap="nowrap" align="flex-end">
      <Box flexShrink={0}>
        <FileField label="Planilha de opções" aceita={PLANILHA_ACEITA} onSelecionar={aoSelecionar} />
      </Box>
      {quantidade > 0 && (
        <IconButton size="sm" variant="outline" colorPalette="red" aria-label="Remover importação" title="Remover importação" onClick={remover}><LuTrash2 /></IconButton>
      )}
      {mensagem && <Text fontSize="sm" color="fg.muted" pb={2}>{mensagem}</Text>}
    </Flex>
  );
};

export { OptionsImport };
