import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { LuDownload } from 'react-icons/lu';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { TextField } from '../../atoms/TextField/TextField';
import { OptionsImport } from '../OptionsImport/OptionsImport';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';

// Ticker consultado e taxa base de juros, usados por todas as seções da página
const BarraMercado = () => {
  const { ticker, setTicker, buscar, simbolo, historico, taxaBase, setTaxaBase, selic, opcoes, setOpcoes } = useMercado();
  // Só aviso de busca em andamento e de erro: o resumo dos candles não aparece mais
  const aviso = historico.carregando ? `Buscando ${simbolo}...` : historico.erro ? `Não foi possível carregar ${simbolo} (${historico.erro}).` : '';

  return (
    <Flex gap={3} wrap="wrap" align="flex-start" justify="space-between" borderWidth="1px" rounded="md" p={3} bg="bg.subtle">
      <Flex gap={3} align="flex-end" wrap="wrap">
        <Box w={{ base: '100%', sm: '40' }}>
          <TextField label="Ticker" valor={ticker} onChange={setTicker} onEnter={buscar} placeholder="PETR4" modo="text" />
        </Box>
        <Button colorPalette="pastelGreen" size="sm" w={{ base: '100%', sm: 'auto' }} onClick={buscar}>
          <LuDownload /> Carregar
        </Button>
        {aviso && (
          <Text fontSize="sm" color={historico.erro ? 'red.fg' : 'fg.muted'} pb={2}>{aviso}</Text>
        )}
      </Flex>
      <Box w={{ base: '100%', sm: 'xs' }}>
        <NumberField label="Taxa base de juros (% a.a.)" casas={2} valor={taxaBase} onMudar={setTaxaBase} placeholder="ex.: 13,75" />
        {selic && (
          <Text fontSize="xs" color="fg.muted" mt={1}>
            Selic meta (Banco Central, {selic.data}): {String(selic.taxa).replace('.', ',')}% a.a.{' '}
            <Button size="xs" variant="ghost" colorPalette="pastelGreen" onClick={() => setTaxaBase(String(selic.taxa).replace('.', ','))}>Usar</Button>
          </Text>
        )}
      </Box>
      <OptionsImport quantidade={opcoes.length} onImportar={setOpcoes} />
    </Flex>
  );
};

export { BarraMercado };
