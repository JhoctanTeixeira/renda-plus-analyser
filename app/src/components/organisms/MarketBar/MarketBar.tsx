import { Box, Flex, IconButton, Text } from '@chakra-ui/react';
import { LuSearch } from 'react-icons/lu';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { TextField } from '../../atoms/TextField/TextField';
import { OptionsImport } from '../OptionsImport/OptionsImport';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { mesclarOpcoes } from '../../../lib/planilha/planilhaOpcoes';

// Ticker consultado e taxa base de juros, usados por todas as seções da página
const MarketBar = () => {
  const { ticker, setTicker, buscar, simbolo, historico, taxaBase, setTaxaBase, selic, opcoes, setOpcoes } = useMercado();
  // Só aviso de busca em andamento e de erro: o resumo dos candles não aparece mais
  const aviso = historico.carregando ? `Buscando ${simbolo}...` : historico.erro ? `Não foi possível carregar ${simbolo} (${historico.erro}).` : '';

  return (
    <Flex gap={3} wrap={{ base: 'wrap', md: 'nowrap' }} align="flex-end" justify="space-between" borderWidth="1px" rounded="md" p={3} bg="bg.subtle">
      <Flex gap={3} align="flex-end" wrap="wrap" flex={{ base: '1 1 0', md: 'none' }} minW={{ base: '10rem', md: 0 }}>
        <Box w={{ base: 'auto', sm: '24' }} flex={{ base: '1 1 0', sm: 'none' }} minW={0}>
          <TextField label="Ticker" valor={ticker} onChange={setTicker} onEnter={buscar} placeholder="PETR4" modo="text" />
        </Box>
        <IconButton colorPalette="pastelGreen" size="sm" aria-label="Buscar ticker" title="Buscar ticker" onClick={buscar}>
          <LuSearch />
        </IconButton>
        {aviso && (
          <Text fontSize="sm" color={historico.erro ? 'fg.error' : 'fg.muted'} pb={2}>{aviso}</Text>
        )}
      </Flex>
      <Box w={{ base: 'auto', sm: 'xs' }} flex={{ base: '1 1 0', sm: 'none' }} minW={{ base: '10rem', md: '40' }}>
        <NumberField
          label="Taxa de juros"
          casas={2}
          valor={taxaBase}
          onMudar={setTaxaBase}
          placeholder="ex.: 13,75"
          ajuda={
            selic
              ? `Selic meta do Banco Central, vigente desde ${selic.desde}. O campo segue a Selic; digite outra taxa para usar a sua.`
              : 'Não foi possível consultar a Selic meta do Banco Central. Sem ela, o campo começa em 13,75.'
          }
        />
      </Box>
      <Box w={{ base: '100%', md: 'auto' }}>
        <OptionsImport quantidade={opcoes.length} onImportar={(novas) => setOpcoes(mesclarOpcoes(opcoes, novas))} onRemover={() => setOpcoes([])} />
      </Box>
    </Flex>
  );
};

export { MarketBar };
