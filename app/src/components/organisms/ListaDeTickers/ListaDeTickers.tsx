import { Flex, IconButton, Menu, Portal, Tabs } from '@chakra-ui/react';
import { LuPlus, LuX } from 'react-icons/lu';
import { useListaDeTickers } from './hooks/useListaDeTickers';

// Abas com os tickers escolhidos; o botão + oferece só os gratuitos que ainda não estão na lista
const ListaDeTickers = () => {
  const { lista, ativo, escolher, adicionar, remover, disponiveis } = useListaDeTickers();
  const podeAdicionar = disponiveis.length > 0;
  const podeRemover = lista.length > 1 && lista.includes(ativo);

  return (
    <Flex align="center" gap={2} minW={0} pr={3}>
      <Tabs.Root value={ativo} onValueChange={(detalhes) => escolher(detalhes.value)} variant="line" size="sm" flex="1" minW={0}>
        <Tabs.List overflowX="auto" gap={2} css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
          {lista.map((ticker) => (
            <Flex key={ticker} align="center" gap={1} flexShrink={0}>
              <Tabs.Trigger value={ticker} fontWeight="semibold">
                {ticker}
              </Tabs.Trigger>
              {ticker === ativo && podeRemover && (
                <IconButton
                  size="xs"
                  variant="ghost"
                  colorPalette="red"
                  aria-label={`Remover ${ticker} da lista`}
                  title={`Remover ${ticker} da lista`}
                  onClick={() => remover(ticker)}
                >
                  <LuX />
                </IconButton>
              )}
            </Flex>
          ))}
          <Tabs.Indicator />
        </Tabs.List>
      </Tabs.Root>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton
            size="xs"
            variant="outline"
            colorPalette="pastelGreen"
            disabled={!podeAdicionar}
            aria-label={podeAdicionar ? 'Adicionar ticker' : 'Todos os tickers gratuitos já estão na lista'}
            title={podeAdicionar ? 'Adicionar ticker' : 'Todos os tickers gratuitos já estão na lista'}
          >
            <LuPlus />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="32">
              {disponiveis.map((ticker) => (
                <Menu.Item key={ticker} value={ticker} onClick={() => adicionar(ticker)}>
                  {ticker}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Flex>
  );
};

export { ListaDeTickers };
