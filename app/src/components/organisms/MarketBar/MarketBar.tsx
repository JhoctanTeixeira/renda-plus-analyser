import { Box, Flex, Text } from '@chakra-ui/react';
import { OptionsImport } from '../OptionsImport/OptionsImport';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { mesclarOpcoes } from '../../../lib/planilha/planilhaOpcoes';

// Barra com a planilha de opções, usada por todas as seções da página. Ticker e taxa de juros ficam no topo; o ticker das abas fica no gráfico
const MarketBar = () => {
  const { simbolo, historico, opcoes, setOpcoes } = useMercado();
  // Só aviso de busca em andamento e de erro: o resumo dos candles não aparece mais
  const aviso = historico.carregando ? `Buscando ${simbolo}...` : historico.erro ? `Não foi possível carregar ${simbolo} (${historico.erro}).` : '';

  return (
    <Flex gap={3} wrap="wrap" align="center" justify="space-between" borderWidth="1px" rounded="md" p={3} bg="bg.subtle">
      {aviso && (
        <Text fontSize="sm" color={historico.erro ? 'fg.error' : 'fg.muted'}>
          {aviso}
        </Text>
      )}
      <Box w={{ base: '100%', md: 'auto' }} ml="auto">
        <OptionsImport quantidade={opcoes.length} onImportar={(novas) => setOpcoes(mesclarOpcoes(opcoes, novas))} onRemover={() => setOpcoes([])} />
      </Box>
    </Flex>
  );
};

export { MarketBar };
