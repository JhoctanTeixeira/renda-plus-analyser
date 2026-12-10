import { Text } from '@chakra-ui/react';
import { LuTable } from 'react-icons/lu';
import { CHAVE_OPCOES_IMPORTADAS, type OpcaoImportada } from '../../../lib/planilha/planilhaOpcoes';
import { usePersistido } from '../../../lib/persistencia/hooks/usePersistido';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { ImportedOptionsTable } from '../ImportedOptionsTable/ImportedOptionsTable';

// Opções da planilha importada no Simulador, lidas da sessão do navegador
const ImportedOptionsSection = () => {
  const [opcoes] = usePersistido<OpcaoImportada[]>(CHAVE_OPCOES_IMPORTADAS, [], sessionStorage);
  return (
    <>
      <SectionHeader titulo="Opções importadas" icone={<LuTable />} subtitulo="Planilha de opções da B3 importada no Simulador" />
      {opcoes.length > 0 ? (
        <ImportedOptionsTable opcoes={opcoes} />
      ) : (
        <Text fontSize="sm" color="fg.muted">Nenhuma planilha importada. Importe no Simulador de Opções.</Text>
      )}
    </>
  );
};

export { ImportedOptionsSection };
