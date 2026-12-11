import { Text } from '@chakra-ui/react';
import { LuTable } from 'react-icons/lu';
import { mesclarOpcoes } from '../../../lib/planilha/planilhaOpcoes';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { ImportedOptionsTable } from '../ImportedOptionsTable/ImportedOptionsTable';
import { OptionsImport } from '../OptionsImport/OptionsImport';

// Opções importadas, compartilhadas com o Simulador: a planilha pode ser escolhida aqui ou lá
const ImportedOptionsSection = () => {
  const { opcoes, setOpcoes } = useMercado();
  return (
    <>
      <SectionHeader titulo="Opções importadas" icone={<LuTable />} subtitulo="Planilha de opções da B3 importada no Simulador" />
      <OptionsImport quantidade={opcoes.length} onImportar={(novas) => setOpcoes(mesclarOpcoes(opcoes, novas))} onRemover={() => setOpcoes([])} />
      {opcoes.length > 0 ? (
        <ImportedOptionsTable opcoes={opcoes} />
      ) : (
        <Text fontSize="sm" color="fg.muted">Nenhuma planilha importada. Escolha uma planilha acima.</Text>
      )}
    </>
  );
};

export { ImportedOptionsSection };
