import { useEffect, useState } from 'react';
import { Flex, Grid, Text } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { corDoValor, formatBRL, formatPercent } from '../../../lib/formatacao/numbers';
import type { Cotacao } from '../../../lib/mercado/quote';
import { useHistoricoDePrecos } from '../../../lib/mercado/hooks/useHistoricoDePrecos';
import { Sparkline } from '../Sparkline/Sparkline';
import { IndicadorPregao } from '../IndicadorPregao/IndicadorPregao';
import { INTERVALO_DO_CARROSSEL_MS, SLIDE_COTACAO, SLIDE_JUROS, type FaixaCotacaoProps } from './types/FaixaCotacao.types';
import type { ReactNode } from 'react';

// Preço e variação do dia. Quando o preço muda, a linha pisca na cor da variação;
// a animação é refeita pela chave (preço), e some para quem prefere menos movimento.
const LinhaCotacao = ({ cotacao, historico, acoesAoLado }: { cotacao: Cotacao; historico: number[]; acoesAoLado?: ReactNode }) => {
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
      {acoesAoLado}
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
const TaxaDeJuros = () => {
  const { taxaBase, selic } = useMercado();
  const ajuda = selic
    ? `Selic meta do Banco Central, vigente desde ${selic.desde}. Pode ser alterada nos campos de taxa das seções.`
    : 'Não foi possível consultar a Selic meta do Banco Central. Sem ela, a taxa começa em 13,75. Pode ser alterada nos campos de taxa das seções.';
  return (
    <InfoTooltip texto={ajuda}>
      <Text fontSize="sm" color="fg.muted" flexShrink={0} whiteSpace="nowrap">
        Juros {taxaBase}% a.a.
      </Text>
    </InfoTooltip>
  );
};

// Celular: um slide por vez (cotação, depois taxa), no mesmo lugar, sem quebra de linha
const CarrosselDaFaixa = ({ slide, historico }: { slide: number; historico: number[] }) => {
  const { cotacao } = useMercado();
  const mostrandoCotacao = slide === SLIDE_COTACAO;
  const transicao = { transition: 'opacity 0.4s ease, visibility 0.4s', _motionReduce: { transition: 'none' } };
  return (
    <Grid display={{ base: 'grid', md: 'none' }} gridTemplateAreas="'faixa'" minW={0}>
      <Flex
        gridArea="faixa"
        justify="center"
        minW={0}
        opacity={mostrandoCotacao ? 1 : 0}
        visibility={mostrandoCotacao ? 'visible' : 'hidden'}
        {...transicao}
      >
        {cotacao && <LinhaCotacao key={cotacao.preco} cotacao={cotacao} historico={historico} />}
      </Flex>
      <Flex
        gridArea="faixa"
        align="center"
        justify="center"
        gap={2}
        minW={0}
        opacity={mostrandoCotacao ? 0 : 1}
        visibility={mostrandoCotacao ? 'hidden' : 'visible'}
        {...transicao}
      >
        {cotacao && (
          <Text fontWeight="bold" fontSize="sm" flexShrink={0}>
            {cotacao.ticker}
          </Text>
        )}
        <TaxaDeJuros />
      </Flex>
    </Grid>
  );
};

const FaixaCotacao = ({ acoesAoLado }: FaixaCotacaoProps) => {
  const { cotacao } = useMercado();
  const [slide, setSlide] = useState(SLIDE_COTACAO);
  const historico = useHistoricoDePrecos(cotacao?.ticker ?? '', cotacao?.preco ?? null);

  useEffect(() => {
    const id = setInterval(() => setSlide((atual) => (atual === SLIDE_COTACAO ? SLIDE_JUROS : SLIDE_COTACAO)), INTERVALO_DO_CARROSSEL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <Flex display={{ base: 'none', md: 'flex' }} align="center" justify="center" columnGap={3} minW={0}>
        {cotacao && <LinhaCotacao key={cotacao.preco} cotacao={cotacao} historico={historico} acoesAoLado={acoesAoLado} />}
        <TaxaDeJuros />
      </Flex>
      <CarrosselDaFaixa slide={slide} historico={historico} />
    </>
  );
};

export { FaixaCotacao };
