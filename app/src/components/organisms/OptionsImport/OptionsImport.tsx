import { useState } from 'react';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { FileField, type FileAccept } from '../../atoms/FileField/FileField';
import { importarPlanilha } from '../../../lib/importarPlanilha';
import type { OpcaoImportada } from '../../../lib/planilhaOpcoes';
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
      setStatus(
        opcoes.length + ' opções importadas' +
          (ignoradas > 0 ? `; ${ignoradas} linhas ignoradas (sem série ou strike válido)` : '') + '.',
      );
    } catch (e) {
      setStatus('Erro: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  const remover = () => {
    onImportar([]);
    setStatus('');
  };

  // Depois de recarregar a página, a importação continua salva: a mensagem vem da quantidade guardada
  const mensagem = status || (quantidade > 0 ? `${quantidade} opções importadas.` : '');

  return (
    <>
      <Flex gap={3} wrap="wrap" align="flex-end">
        <Box flex="1" minW="260px">
          <FileField rotulo="Planilha de opções" aceita={PLANILHA_ACEITA} onSelecionar={aoSelecionar} />
        </Box>
        {quantidade > 0 && (
          <Button size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={remover}><LuTrash2 /> Remover importação</Button>
        )}
      </Flex>
      {mensagem && <Text fontSize="sm" color="fg.muted">{mensagem}</Text>}
    </>
  );
};

export { OptionsImport };
