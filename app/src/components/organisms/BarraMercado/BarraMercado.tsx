import { Box, Button, Flex } from '@chakra-ui/react';
import { LuDownload } from 'react-icons/lu';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { TextField } from '../../atoms/TextField/TextField';
import { OptionsImport } from '../OptionsImport/OptionsImport';
import { useMercado } from '../../../lib/useMercado';

// Ticker consultado e taxa base de juros, usados por todas as seções da página
const BarraMercado = () => {
  const { ticker, setTicker, buscar, taxaBase, setTaxaBase, opcoes, setOpcoes } = useMercado();

  return (
    <Flex gap={3} wrap="wrap" align="flex-start" justify="space-between" borderWidth="1px" rounded="md" p={3} bg="bg.subtle">
      <Flex gap={3} align="flex-end" wrap="wrap">
        <Box w={{ base: '100%', sm: '40' }}>
          <TextField rotulo="Ticker" valor={ticker} onChange={setTicker} onEnter={buscar} placeholder="PETR4" modo="text" />
        </Box>
        <Button colorPalette="pastelGreen" size="sm" w={{ base: '100%', sm: 'auto' }} onClick={buscar}>
          <LuDownload /> Carregar
        </Button>
      </Flex>
      <Box w={{ base: '100%', sm: 'xs' }}>
        <NumberField rotulo="Taxa base de juros (% a.a.)" casas={2} valor={taxaBase} onMudar={setTaxaBase} placeholder="ex.: 13,75" />
      </Box>
      <OptionsImport quantidade={opcoes.length} onImportar={setOpcoes} />
    </Flex>
  );
};

export { BarraMercado };
