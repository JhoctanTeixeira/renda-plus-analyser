import { Grid, Stack, Text } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { formatBRL, formatNumber, signed, parseBR } from '../../../lib/numbers';
import { cenariosDeVolatilidade, cenariosDoAtivo } from '../../../lib/cenarios';
import { type SimulatorState, type PricingParams } from '../../../lib/simulator';
import { TAXA_JUROS_REFERENCIA } from '../../../lib/simulator';
import { effectiveStrike } from '../../../lib/strikes';
import { opcoesVencimento } from '../../../lib/vencimentos';
import type { CotacaoOpcao } from '../../../lib/cotacaoOpcao';
import { Select } from '../../atoms/Select/Select';
import { ScenarioTable } from './ScenarioTable';
import { OptionQuote } from '../OptionQuote/OptionQuote';

type Props = {
  estado: SimulatorState;
  onChange: (parcial: Partial<SimulatorState>) => void;
  p: PricingParams | null;
  cotacao: CotacaoOpcao | null;
  temEntrada: boolean;
  lista: number[];
  status: string;
};

// Campos do lançamento (C/V, quantidade, tipo, vencimento e strike), dados do ativo, cotação da opção e cenários
// Textos de ajuda dos cabeçalhos das tabelas de cenário
const AJUDA_CENARIO = {
  variacaoAtivo: 'Variação simulada do preço do ativo em relação à cotação atual. Entre parênteses, o preço do ativo nesse cenário.',
  volatilidade: 'Variação simulada da volatilidade, em pontos percentuais. Entre parênteses, a volatilidade nesse cenário.',
};

const PositionSimulator = ({ estado, onChange, p, cotacao, temEntrada, lista, status }: Props) => {
  const S = parseBR(estado.cotacao) || 40;
  const faltaCotacao = estado.cotacao.trim() === '' || estado.qtd.trim() === '';
  const mensagem =
    status ||
    (faltaCotacao
      ? 'Informe a quantidade e a cotação do ativo para ver a cotação da opção.'
      : temEntrada
        ? ''
        : 'Informe o preço de entrada ou importe a planilha para ver o resultado.');

  return (
    <Stack gap={4}>
      <Text fontSize="sm" color="fg.muted">
        Cotação do ativo: {estado.cotacao ? formatBRL(parseBR(estado.cotacao)) : 'aguardando o gráfico'}
      </Text>
      {/* Operação: lado, tipo, vencimento e strike */}
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={4}>
        <Select label="C/V" mostrarRotulo obrigatorio largura="100%" value={estado.lado} onChange={(v) => onChange({ lado: v as 'venda' | 'compra' })}
          opcoes={[{ valor: 'venda', label: 'Venda' }, { valor: 'compra', label: 'Compra' }]} />
        <Select label="Tipo" mostrarRotulo obrigatorio largura="100%" value={estado.tipo} onChange={(v) => onChange({ tipo: v as 'put' | 'call' })}
          opcoes={[{ valor: 'put', label: 'PUT' }, { valor: 'call', label: 'CALL' }]} />
        <Select label="Vencimento" mostrarRotulo obrigatorio largura="100%" value={estado.venc} onChange={(v) => onChange({ venc: v })}
          opcoes={opcoesVencimento()} />
        <Select label="Strike" mostrarRotulo obrigatorio largura="100%" value={String(estado.strike)} onChange={(v) => onChange({ strike: Number(v) })}
          opcoes={lista.map((k) => ({ valor: String(k), label: formatNumber(k, 2) }))} />
      </Grid>

      {/* Valores: quantidade, preço de entrada, volatilidade e juros */}
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={4}>
        <NumberField label="Quantidade" casas={0} obrigatorio valor={estado.qtd} onMudar={(qtd) => onChange({ qtd })} placeholder="ex.: 1.000" />
        <NumberField label="Preço de entrada" casas={2} moeda valor={estado.entrada} onMudar={(entrada) => onChange({ entrada })} placeholder="da planilha" />
        <NumberField label="Volatilidade (%)" casas={2} valor={estado.vol} onMudar={(vol) => onChange({ vol })} placeholder="implícita" />
        <NumberField label="Juros (% a.a.)" casas={2} valor={estado.juros} onMudar={(juros) => onChange({ juros })} placeholder={`Selic ${formatNumber(TAXA_JUROS_REFERENCIA * 100, 2)}%`} />
      </Grid>
      <Text fontSize="sm" color="fg.muted">{mensagem}</Text>
      {p && effectiveStrike(lista, estado.strike, S) !== estado.strike && (
        <Text fontSize="xs" color="fg.muted">
          Strike efetivo: {formatBRL(effectiveStrike(lista, estado.strike, S))}
        </Text>
      )}

      {cotacao && <OptionQuote cotacao={cotacao} />}

      {p && temEntrada && (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4}>
          <ScenarioTable
            titulo="Preço do ativo × tempo"
            primeiraColuna={{ titulo: 'Variação do ativo', ajuda: AJUDA_CENARIO.variacaoAtivo }}
            linhas={cenariosDoAtivo(p).map((l) => ({
              chave: l.chave,
              texto: `${signed(Math.round(l.chave * 100))}% (${formatBRL(l.S)})`,
              plHoje: l.plHoje,
              plVencimento: l.plVencimento,
            }))}
          />
          <ScenarioTable
            titulo="Variação da volatilidade"
            primeiraColuna={{ titulo: 'Volatilidade', ajuda: AJUDA_CENARIO.volatilidade }}
            linhas={cenariosDeVolatilidade(p).map((l) => ({
              chave: l.chave,
              texto: `${signed(l.chave)} p.p. (${formatNumber(l.vol * 100, 1)}%)`,
              plHoje: l.plHoje,
              plVencimento: l.plVencimento,
            }))}
          />
        </Grid>
      )}
    </Stack>
  );
};

export { PositionSimulator };
