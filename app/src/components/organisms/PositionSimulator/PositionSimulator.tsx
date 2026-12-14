import { Box, Grid, Stack, Text } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Combobox } from '../../atoms/Combobox/Combobox';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { formatBRL, formatNumber, signed, parseBR } from '../../../lib/formatacao/numbers';
import { cenariosDePrecoEVolatilidade, cenariosDoAtivo } from '../../../lib/financas/cenarios';
import { effectiveStrike } from '../../../lib/simulador/strikes';
import { opcoesVencimento } from '../../../lib/simulador/vencimentos';
import { AJUDA_CENARIO } from './types/PositionSimulator.types';
import { ScenarioTable } from './ScenarioTable/ScenarioTable';
import { OptionQuote } from '../OptionQuote/OptionQuote';
import type { PositionSimulatorProps } from './types/PositionSimulator.types';

// Campos do lançamento (C/V, tipo, vencimento e strike), quantidade, preço e volatilidade, cotação da opção e cenários.
// Os juros vêm da taxa de juros da barra de mercado.
const PositionSimulator = ({
  estado,
  onChange,
  p,
  cotacao,
  temEntrada,
  lista,
  strikes,
  opcaoSelecionada,
  status,
  mostrarPrecoEVolatilidade,
}: PositionSimulatorProps) => {
  const S = parseBR(estado.cotacao) || 40;
  const faltaCotacao = estado.cotacao.trim() === '' || estado.qtd.trim() === '';
  const mensagem = status || (faltaCotacao ? 'Informe a quantidade e a cotação do ativo para ver a cotação da opção.' : '');
  // O strike atual entra na lista mesmo fora dos oferecidos, para o campo mostrar o valor
  const opcoesStrike = strikes.includes(estado.strike) ? strikes : [...strikes, estado.strike].sort((a, b) => a - b);
  const strikeEfetivo = effectiveStrike(lista, estado.strike, S);
  const ajudaEntrada =
    opcaoSelecionada?.premio != null
      ? `Vazio = prêmio da planilha, R$ ${formatNumber(opcaoSelecionada.premio, 2)}${opcaoSelecionada.dataUltimoNegocio ? ` (último negócio em ${opcaoSelecionada.dataUltimoNegocio})` : ''}.`
      : 'Sem preço de entrada, o resultado não aparece. Importe a planilha ou digite o valor.';

  return (
    <Stack gap={4}>
      {/* Operação: lado, tipo, vencimento e strike */}
      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }} gap={4}>
        <Stack gap={1}>
          <Text fontSize="sm" fontWeight="semibold">
            C/V *
          </Text>
          <SegmentedControl
            label="C/V"
            valor={estado.lado}
            onChange={(lado) => onChange({ lado })}
            opcoes={[
              { valor: 'venda', label: 'Venda' },
              { valor: 'compra', label: 'Compra' },
            ]}
          />
        </Stack>
        <Stack gap={1}>
          <Text fontSize="sm" fontWeight="semibold">
            Tipo *
          </Text>
          <SegmentedControl
            label="Tipo"
            valor={estado.tipo}
            onChange={(tipo) => onChange({ tipo })}
            opcoes={[
              { valor: 'put', label: 'PUT' },
              { valor: 'call', label: 'CALL' },
            ]}
          />
        </Stack>
        <Box>
          <Combobox
            label="Vencimento"
            mostrarRotulo
            obrigatorio
            largura="100%"
            value={estado.venc}
            onChange={(venc) => onChange({ venc })}
            opcoes={opcoesVencimento()}
            placeholder="Digite a data"
          />
        </Box>
        <Box>
          <Combobox
            label="Strike"
            mostrarRotulo
            obrigatorio
            largura="100%"
            value={String(estado.strike)}
            onChange={(v) => onChange({ strike: Number(v) })}
            opcoes={opcoesStrike.map((k) => ({ valor: String(k), label: formatNumber(k, 2) }))}
            placeholder="Digite o strike"
          />
        </Box>
      </Grid>

      {/* Valores: quantidade, preço de entrada e volatilidade */}
      <Grid templateColumns={{ base: 'repeat(3, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }} gap={4} alignItems="end">
        <NumberField label="Quantidade" casas={0} obrigatorio valor={estado.qtd} onMudar={(qtd) => onChange({ qtd })} placeholder="ex.: 1.000" />
        <NumberField
          label="Preço de entrada"
          casas={2}
          moeda
          valor={estado.entrada}
          onMudar={(entrada) => onChange({ entrada })}
          placeholder="0,00"
          ajuda={ajudaEntrada}
        />
        <Box>
          <NumberField
            label="Volatilidade (%)"
            casas={2}
            valor={estado.vol}
            onMudar={(vol) => onChange({ vol })}
            placeholder="0,00"
            ajuda="Mostra a volatilidade implícita no preço de entrada, que o cálculo usa. Digite outra para substituir. Sem preço de entrada, usa 32%."
          />
        </Box>
      </Grid>
      <Text fontSize="sm" color="fg.muted">
        {mensagem}
      </Text>
      {p && strikeEfetivo !== estado.strike && (
        <Text fontSize="xs" color="fg.muted">
          Strike efetivo: {formatBRL(strikeEfetivo)}. O strike escolhido não existe nesta série; usa o sugerido, mais próximo de R$ 2,00 abaixo da
          cotação.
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
          {mostrarPrecoEVolatilidade && (
            <ScenarioTable
              titulo="Preço × volatilidade"
              primeiraColuna={{ titulo: 'Ativo e volatilidade', ajuda: AJUDA_CENARIO.precoEVolatilidade }}
              linhas={cenariosDePrecoEVolatilidade(p).map((l) => ({
                chave: l.chave,
                texto: `${signed(Math.round(l.variacao * 100))}% (${formatBRL(l.S)}), vol. ${signed(l.pontosDeVolatilidade)} p.p.`,
                plHoje: l.plHoje,
                plVencimento: l.plVencimento,
              }))}
            />
          )}
        </Grid>
      )}
    </Stack>
  );
};

export { PositionSimulator };
