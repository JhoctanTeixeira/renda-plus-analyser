import { Box, Button, Flex, IconButton, Popover, Portal, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuX } from 'react-icons/lu';
import { TextField } from '../../atoms/TextField/TextField';
import { BotaoBarra } from '../../atoms/BotaoBarra/BotaoBarra';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { LogoDoTicker } from '../../atoms/LogoDoTicker/LogoDoTicker';
import { corDoValor, formatPercent } from '../../../lib/formatacao/numbers';
import { useListaDeTickers } from './hooks/useListaDeTickers';
import type { ListaDeTickersProps } from './types/ListaDeTickers.types';

// Altura comum de todas as abas e dos botões da barra (+, opções e ações do gráfico)
const ALTURA_ABA = '8';

// Barra do gráfico: o ativo aberto em destaque (logo, ticker e variação do dia), os outros em quadros com o código,
// o botão + para adicionar e as ações do gráfico à direita. Clicar num quadro abre aquele ativo
const ListaDeTickers = ({ acoes }: ListaDeTickersProps) => {
  const { lista, ativo, variacaoDoAtivo, escolher, remover, aberto, setAberto, rascunho, digitar, erro, confirmarDigitado } = useListaDeTickers();
  const podeRemover = lista.length > 1 && lista.includes(ativo);

  return (
    <Flex align="center" gap={2} minW={0} px={2} py={1}>
      <Flex flex="1" minW={0} align="center" gap={2} overflowX="auto" css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        {lista.map((ticker) =>
          ticker === ativo ? (
            <Flex
              key={ticker}
              align="center"
              gap={2}
              flexShrink={0}
              borderWidth="1px"
              borderColor="border.emphasized"
              rounded="lg"
              bg="bg.muted"
              h={ALTURA_ABA}
              px={2}
              py={0}
            >
              <LogoDoTicker ticker={ticker} tamanho="sm" />
              <Flex direction="column" lineHeight="1">
                <Text fontWeight="bold" fontSize="xs">
                  {ticker}
                </Text>
                <Flex gap={1} fontSize="xs">
                  <Text color="fg.muted">1D</Text>
                  {variacaoDoAtivo !== null && (
                    <Text color={corDoValor(variacaoDoAtivo)}>
                      {variacaoDoAtivo > 0 ? '+' : ''}
                      {formatPercent(variacaoDoAtivo)}
                    </Text>
                  )}
                </Flex>
              </Flex>
              {podeRemover && (
                <InfoTooltip texto={`Remover ${ticker} da lista`} sublinhado={false}>
                  <IconButton
                    size="2xs"
                    variant="ghost"
                    colorPalette="red"
                    css={{ '& svg': { width: '3', height: '3' } }}
                    aria-label={`Remover ${ticker} da lista`}
                    onClick={() => remover(ticker)}
                  >
                    <LuX />
                  </IconButton>
                </InfoTooltip>
              )}
            </Flex>
          ) : (
            <InfoTooltip key={ticker} texto={`Abrir ${ticker}`} sublinhado={false}>
              <Stack
                as="button"
                h={ALTURA_ABA}
                minW={ALTURA_ABA}
                px={2}
                py={0}
                justify="center"
                gap={0.5}
                align="center"
                flexShrink={0}
                rounded="lg"
                borderWidth="1px"
                borderColor="border"
                onClick={() => escolher(ticker)}
                aria-label={`Abrir ${ticker}`}
              >
                <LogoDoTicker ticker={ticker} tamanho="sm" />
                <Text fontSize="xs" lineHeight="1" color="fg.muted">
                  {ticker}
                </Text>
              </Stack>
            </InfoTooltip>
          ),
        )}
      </Flex>
      <Popover.Root open={aberto} onOpenChange={(detalhes) => setAberto(detalhes.open)} positioning={{ placement: 'bottom-end' }}>
        <Popover.Trigger asChild>
          <Box as="span" display="inline-flex" flexShrink={0}>
            <BotaoBarra ariaLabel="Adicionar ticker" tamanho="barra">
              <LuPlus />
            </BotaoBarra>
          </Box>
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
      {acoes}
    </Flex>
  );
};

export { ListaDeTickers };
