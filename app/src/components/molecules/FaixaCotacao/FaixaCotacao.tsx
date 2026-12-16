import { useEffect, useState, type ReactNode } from 'react';
import { Box, Flex, Grid, Text } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { corDoValor, formatBRL, formatNumber, formatPercent } from '../../../lib/formatacao/numbers';
import type { Cotacao } from '../../../lib/mercado/quote';
import { useHistoricoDePrecos } from '../../../lib/mercado/hooks/useHistoricoDePrecos';
import { Sparkline } from '../Sparkline/Sparkline';
import { IndicadorPregao } from '../IndicadorPregao/IndicadorPregao';
import {
  INTERVALO_DO_CARROSSEL_MS,
  QUANTIDADE_DE_SLIDES,
  SLIDE_COTACAO,
  SLIDE_DOLAR,
  SLIDE_JUROS,
  type FaixaCotacaoProps,
} from './types/FaixaCotacao.types';

// Celular: preço e variação do dia. Quando o preço muda, a linha pisca na cor da variação;
// a animação é refeita pela chave (preço), e some para quem prefere menos movimento.
const LinhaCotacao = ({ cotacao, historico }: { cotacao: Cotacao; historico: number[] }) => {
  const altaDoDia = (cotacao.variacaoPercentual ?? 0) >= 0;
  return (
    <Flex
      align="center"
      gap={2}
      minW={0}
      px={2}
      py={1}
      rounded="md"
      animation={`${altaDoDia ? 'pulsoAlta' : 'pulsoBaixa'} 0.8s ease-out`}
      _motionReduce={{ animation: 'none' }}
    >
      <IndicadorPregao />
      <Text fontWeight="bold" fontSize="sm" flexShrink={0}>
        {cotacao.ticker}
      </Text>
      <Text fontWeight="semibold" fontSize="sm" flexShrink={0} whiteSpace="nowrap">
        {formatBRL(cotacao.preco)}
      </Text>
      {cotacao.variacaoPercentual !== null && (
        <Text fontSize="sm" color={corDoValor(cotacao.variacaoPercentual)} flexShrink={0} whiteSpace="nowrap">
          {cotacao.variacaoPercentual > 0 ? '+' : ''}
          {formatPercent(cotacao.variacaoPercentual)}
        </Text>
      )}
      <Sparkline valores={historico} />
    </Flex>
  );
};

// Taxa de juros compartilhada pela página, ao lado do ticker (só leitura: é alterada nos campos das seções)
const TaxaDeJuros = ({ tamanho = 'sm' }: { tamanho?: 'xs' | 'sm' }) => {
  const { taxaBase, selic } = useMercado();
  const ajuda = selic
    ? `Selic meta do Banco Central, vigente desde ${selic.desde}. Pode ser alterada nos campos de taxa das seções.`
    : 'Não foi possível consultar a Selic meta do Banco Central. Sem ela, a taxa começa em 13,75. Pode ser alterada nos campos de taxa das seções.';
  return (
    <InfoTooltip texto={ajuda}>
      <Text fontSize={tamanho} flexShrink={0} whiteSpace="nowrap">
        Juros {taxaBase}% a.a.
      </Text>
    </InfoTooltip>
  );
};

// Dólar PTAX de venda do último dia publicado pelo Banco Central (só leitura: não entra em nenhum cálculo)
const CotacaoDolar = ({ tamanho = 'sm' }: { tamanho?: 'xs' | 'sm' }) => {
  const { dolar } = useMercado();
  const ajuda = dolar
    ? `Dólar PTAX de venda do Banco Central, cotação de ${dolar.data}. Só para consulta: não entra nos cálculos.`
    : 'Não foi possível consultar o dólar no Banco Central.';
  return (
    <InfoTooltip texto={ajuda}>
      <Text fontSize={tamanho} flexShrink={0} whiteSpace="nowrap">
        {dolar ? `Dólar R$ ${formatNumber(dolar.cotacao, 2)}` : 'Dólar -'}
      </Text>
    </InfoTooltip>
  );
};

const TickerDaFaixa = ({ ticker }: { ticker: string }) => (
  <Text fontWeight="bold" fontSize="sm" flexShrink={0}>
    {ticker}
  </Text>
);

// Área de um slide do celular: todos ficam na mesma célula da grade, e só o ativo aparece
const SlideDaFaixa = ({ ativo, children }: { ativo: boolean; children: ReactNode }) => (
  <Flex
    gridArea="faixa"
    align="center"
    justify="center"
    gap={2}
    minW={0}
    opacity={ativo ? 1 : 0}
    visibility={ativo ? 'visible' : 'hidden'}
    transition="opacity 0.4s ease, visibility 0.4s"
    _motionReduce={{ transition: 'none' }}
  >
    {children}
  </Flex>
);

// Celular: um slide por vez (cotação, juros e dólar), no mesmo lugar, sem quebra de linha
const CarrosselDaFaixa = ({ slide, historico }: { slide: number; historico: number[] }) => {
  const { cotacao } = useMercado();
  return (
    <Grid display={{ base: 'grid', md: 'none' }} gridTemplateAreas="'faixa'" minW={0}>
      <SlideDaFaixa ativo={slide === SLIDE_COTACAO}>
        {cotacao && <LinhaCotacao key={cotacao.preco} cotacao={cotacao} historico={historico} />}
      </SlideDaFaixa>
      <SlideDaFaixa ativo={slide === SLIDE_JUROS}>
        {cotacao && <TickerDaFaixa ticker={cotacao.ticker} />}
        <TaxaDeJuros />
      </SlideDaFaixa>
      <SlideDaFaixa ativo={slide === SLIDE_DOLAR}>
        {cotacao && <TickerDaFaixa ticker={cotacao.ticker} />}
        <CotacaoDolar />
      </SlideDaFaixa>
    </Grid>
  );
};

// Fundo sutil da variação: azul com alta, vermelho com baixa, cinza sem variação
const fundoDaVariacao = (valor: number | null): string =>
  valor === null || valor === 0 ? 'bg.muted' : valor > 0 ? 'ganho.solid/15' : 'perda.solid/15';

// Divisória vertical entre os blocos do desktop, em cor de texto secundário para ficar visível
const Separador = () => <Box alignSelf="stretch" borderLeftWidth="1px" borderColor="fg.muted" aria-hidden />;

const FaixaCotacao = ({ logo, acoes }: FaixaCotacaoProps) => {
  const { cotacao } = useMercado();
  const [slide, setSlide] = useState(SLIDE_COTACAO);
  const historico = useHistoricoDePrecos(cotacao?.ticker ?? '', cotacao?.preco ?? null);

  useEffect(() => {
    const id = setInterval(() => setSlide((atual) => (atual + 1) % QUANTIDADE_DE_SLIDES), INTERVALO_DO_CARROSSEL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <Flex display={{ base: 'none', md: 'flex' }} align="center" justify="center" gap={4} minW={0}>
        <Flex align="center" gap={2} flexShrink={0}>
          {acoes}
          {logo}
          {cotacao && (
            <Text fontWeight="bold" fontSize="xs" whiteSpace="nowrap">
              {cotacao.ticker}
            </Text>
          )}
        </Flex>
        {cotacao && (
          <>
            <Separador />
            <Flex
              key={cotacao.preco}
              align="center"
              gap={3}
              minW={0}
              px={2}
              py={1}
              rounded="md"
              animation={`${(cotacao.variacaoPercentual ?? 0) >= 0 ? 'pulsoAlta' : 'pulsoBaixa'} 0.8s ease-out`}
              _motionReduce={{ animation: 'none' }}
            >
              <Text fontWeight="bold" fontSize="xs" whiteSpace="nowrap">
                {formatBRL(cotacao.preco)}
              </Text>
              {cotacao.variacaoPercentual !== null && (
                <Text
                  fontSize="xs"
                  fontWeight="semibold"
                  color={corDoValor(cotacao.variacaoPercentual)}
                  bg={fundoDaVariacao(cotacao.variacaoPercentual)}
                  px={2}
                  py={0.5}
                  rounded="full"
                  whiteSpace="nowrap"
                  flexShrink={0}
                >
                  {cotacao.variacaoPercentual > 0 ? '+' : ''}
                  {formatPercent(cotacao.variacaoPercentual)}
                </Text>
              )}
              <Sparkline valores={historico} />
            </Flex>
          </>
        )}
        <Separador />
        <Flex align="center" gap={3} flexShrink={0}>
          <IndicadorPregao />
          <Separador />
          <TaxaDeJuros tamanho="xs" />
          <Separador />
          <CotacaoDolar tamanho="xs" />
        </Flex>
      </Flex>
      <CarrosselDaFaixa slide={slide} historico={historico} />
    </>
  );
};

export { FaixaCotacao };
