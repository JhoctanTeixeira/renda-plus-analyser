import { Button, Flex, IconButton, Image, Popover, Portal, Stack, Tabs, Text } from '@chakra-ui/react';
import { LuPlus, LuX } from 'react-icons/lu';
import { TextField } from '../../atoms/TextField/TextField';
import { useListaDeTickers } from './hooks/useListaDeTickers';

// Abas com os tickers escolhidos; o botão + abre um campo para digitar o ticker a adicionar
const ListaDeTickers = () => {
  const { lista, ativo, logoDoAtivo, escolher, remover, aberto, setAberto, rascunho, digitar, erro, confirmarDigitado } = useListaDeTickers();
  const podeRemover = lista.length > 1 && lista.includes(ativo);

  return (
    <Flex align="center" gap={2} minW={0} pr={3}>
      <Tabs.Root value={ativo} onValueChange={(detalhes) => escolher(detalhes.value)} variant="line" size="sm" flex="1" minW={0}>
        <Tabs.List overflowX="auto" gap={2} css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
          {lista.map((ticker) => (
            <Flex key={ticker} align="center" gap={1} flexShrink={0}>
              <Tabs.Trigger value={ticker} fontWeight="semibold" gap={2}>
                {ticker === ativo && logoDoAtivo && <Image src={logoDoAtivo} alt="" boxSize={4} rounded="sm" flexShrink={0} />}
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
      <Popover.Root open={aberto} onOpenChange={(detalhes) => setAberto(detalhes.open)} positioning={{ placement: 'bottom-end' }}>
        <Popover.Trigger asChild>
          <IconButton size="xs" variant="outline" colorPalette="pastelGreen" aria-label="Adicionar ticker" title="Adicionar ticker">
            <LuPlus />
          </IconButton>
        </Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Content w="64" maxW="90vw">
              <Popover.Body>
                <Stack gap={3}>
                  <TextField label="Ticker" valor={rascunho} onChange={digitar} onEnter={confirmarDigitado} placeholder="ex.: VALE3" modo="text" />
                  {erro && (
                    <Text fontSize="sm" color="fg.error">
                      {erro}
                    </Text>
                  )}
                  <Button size="sm" colorPalette="pastelGreen" alignSelf="flex-end" onClick={confirmarDigitado}>
                    Adicionar
                  </Button>
                </Stack>
              </Popover.Body>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </Flex>
  );
};

export { ListaDeTickers };
