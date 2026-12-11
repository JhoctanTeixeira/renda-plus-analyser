import { Box, Flex, IconButton, Text } from '@chakra-ui/react';
import { FileField } from '../../atoms/FileField/FileField';
import { LuTrash2 } from 'react-icons/lu';
import { PLANILHA_ACEITA, type OptionsImportProps } from './types/OptionsImport.types';
import { useImportacaoOpcoes } from './hooks/useImportacaoOpcoes';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

// Escolha da planilha de opções da B3 e remoção da importação. A explicação fica no bloco do simulador.
const OptionsImport = (props: OptionsImportProps) => {
  const { quantidade } = props;
  const { aoSelecionar, remover, mensagem, lendo } = useImportacaoOpcoes(props);

  return (
    <Flex gap={3} wrap="nowrap" align="flex-end">
      <Box flex={{ base: '1', md: 'none' }}>
        <FileField label="Planilha de opções" aceita={PLANILHA_ACEITA} carregando={lendo} onSelecionar={aoSelecionar} />
      </Box>
      {quantidade > 0 && (
        <InfoTooltip texto="Remover importação" sublinhado={false}><IconButton size="sm" variant="outline" colorPalette="red" aria-label="Remover importação" onClick={remover}><LuTrash2 /></IconButton></InfoTooltip>
      )}
      {mensagem && <Text fontSize="sm" color="fg.muted" pb={2}>{mensagem}</Text>}
    </Flex>
  );
};

export { OptionsImport };
