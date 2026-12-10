import { Box, Button, Flex, Input, Text } from '@chakra-ui/react';
import { LuDownload } from 'react-icons/lu';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { useMercado } from '../../../lib/useMercado';

// Ticker consultado e taxa base de juros, usados por todas as seções da página
const BarraMercado = () => {
  const { ticker, setTicker, buscar, simbolo, historico, taxaBase, setTaxaBase } = useMercado();
  const status = historico.carregando
    ? 'Buscando ' + simbolo + '...'
    : historico.erro
      ? 'Erro: ' + historico.erro
      : historico.dados
        ? simbolo + ': ' + historico.dados.length + ' candles diários'
        : '';

  return (
    <Flex gap={3} wrap="wrap" align="flex-end" borderWidth="1px" rounded="md" p={3} bg="bg.subtle">
      <Box>
        <Text fontSize="xs" color="fg.muted" mb={1}>Ticker</Text>
        <Input
          bg="pastelGreen.subtle"
          borderColor="pastelGreen.solid"
          aria-label="Ticker"
          size="sm"
          width={{ base: '100%', sm: '140px' }}
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && buscar()}
          placeholder="PETR4"
        />
      </Box>
      <Button colorPalette="pastelGreen" size="sm" w={{ base: '100%', sm: 'auto' }} onClick={buscar}>
        <LuDownload /> Carregar
      </Button>
      <Text fontSize="sm" color="fg.muted" flex="1">{status}</Text>
      <Box w={{ base: '100%', sm: '200px' }}>
        <NumberField rotulo="Taxa base de juros (% a.a.)" casas={2} valor={taxaBase} onMudar={setTaxaBase} placeholder="ex.: 13,75" />
      </Box>
    </Flex>
  );
};

export { BarraMercado };
