import { Grid, Heading, Stack, Table, Text } from '@chakra-ui/react';
import { CHAVE_OPERACOES, INICIAIS, agrupar, calcularOperacao, type Operacao } from '../../../lib/operacoes';
import { brl, pct } from '../../../lib/numeros';
import { usePersistido } from '../../../lib/usePersistido';
import { BarraValor } from '../../molecules/BarraValor/BarraValor';
import { Explica } from '../../molecules/Explica/Explica';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { Tabela } from '../../atoms/Tabela/Tabela';

const media = (arr: number[]) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null);

// Indicadores e barras calculados sobre as linhas da aba de operações
const ResumoGanhos = () => {
  const [linhas] = usePersistido<Operacao[]>(CHAVE_OPERACOES, INICIAIS);

  const itens = linhas
    .map((l) => ({ l, c: calcularOperacao(l) }))
    .filter((x) => x.c.lote !== null)
    .map((x) => ({ ativo: x.l.ativo, data: x.l.data, tipo: x.l.tipo, lote: x.c.lote as number, c: x.c }));
  const total = itens.reduce((s, x) => s + x.lote, 0);
  const ordenado = [...itens].sort((a, b) => b.lote - a.lote);
  const maximoAbs = (entradas: [string, number][]) => Math.max(...entradas.map(([, v]) => Math.abs(v)), 1);

  const porAtivo = Object.entries(agrupar(itens, (x) => x.ativo)).sort((a, b) => b[1] - a[1]);
  const porMes = agrupar(itens, (x) => (x.data ? x.data.slice(0, 7) : ''));
  const entradasMes = Object.keys(porMes)
    .sort()
    .map((k) => [k === '' ? 'Sem informação' : `${k.slice(5, 7)}/${k.slice(0, 4)}`, porMes[k]] as [string, number]);
  const porTipo = Object.entries(agrupar(itens, (x) => x.tipo));

  const fins = itens.map((x) => x.c.fin).filter((v): v is number => v !== null);
  const finsRF = itens.map((x) => x.c.finRF).filter((v): v is number => v !== null);
  const finMedio = media(fins);
  const finMedioRF = media(finsRF);

  const barras = (entradas: [string, number][]) =>
    entradas.map(([nome, v]) => (
      <BarraValor key={nome} rotulo={nome} valor={v} maximo={maximoAbs(entradas)} textoValor={brl(v)} />
    ));

  return (
    <Stack gap={5}>
      <Heading size="lg">Resumo dos ganhos</Heading>

      <Explica>
        <Text mb={2}>
          Os indicadores desta seção são somas e médias calculadas sobre as linhas da tabela de operações. Não há fonte externa para essas contas:
          elas são a contabilização do prêmio de cada operação.
        </Text>
        <Text>
          Ganho total é a soma dos resultados de todas as operações. Ganho médio é esse total dividido pelo número de operações.
        </Text>
      </Explica>

      <Text fontSize="sm" color="fg.muted">
        Ganho = (prêmio − custo de desfazer) × multiplicador × imposto, igual ao total da planilha.
      </Text>

      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
        <Kpi rotulo="Total de ganhos" valor={brl(total)} destaque />
        <Kpi rotulo="Operações" valor={String(itens.length)} />
        <Kpi rotulo="Ganho médio" valor={itens.length ? brl(total / itens.length) : '-'} />
        <Kpi rotulo="Melhor operação" valor={ordenado[0] ? `${ordenado[0].ativo || '-'} (${brl(ordenado[0].lote)})` : '-'} />
        <Kpi rotulo="Pior operação" valor={ordenado.length ? `${ordenado[ordenado.length - 1].ativo || '-'} (${brl(ordenado[ordenado.length - 1].lote)})` : '-'} />
        <Kpi rotulo="% final médio c/ opções" valor={finMedio !== null ? pct(finMedio * 100) : '-'} />
        <Kpi rotulo="% final médio c/ RF" valor={finMedioRF !== null ? pct(finMedioRF * 100) : '-'} />
      </Grid>

      <Grid templateColumns={{ base: '1fr', lg: 'repeat(3, 1fr)' }} gap={6}>
        <Stack gap={1}>
          <Text fontWeight="semibold">Ganho por ativo</Text>
          {barras(porAtivo)}
        </Stack>
        <Stack gap={1}>
          <Text fontWeight="semibold">Ganho por mês</Text>
          {barras(entradasMes)}
        </Stack>
        <Stack gap={1}>
          <Text fontWeight="semibold">Ganho por tipo</Text>
          {barras(porTipo)}
        </Stack>
      </Grid>

      <Stack gap={3}>
        <Heading size="md">Exemplos de cálculo do retorno</Heading>
        <Text fontSize="sm">
          Premissas: strike de R$ 30,00, prêmio de R$ 1,20, 100 opções, garantia de R$ 3.000,00 e 30 dias corridos até o vencimento. Os exemplos não
          consideram custos nem impostos.
        </Text>
        <Tabela>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Cenário</Table.ColumnHeader>
              <Table.ColumnHeader>Resultado</Table.ColumnHeader>
              <Table.ColumnHeader>Retorno da operação</Table.ColumnHeader>
              <Table.ColumnHeader>Anualizado (simples)</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row><Table.Cell>Ação em R$ 32,00 no vencimento (sem exercício)</Table.Cell><Table.Cell>R$ 120,00</Table.Cell><Table.Cell>4,00%</Table.Cell><Table.Cell>48,67%</Table.Cell></Table.Row>
            <Table.Row><Table.Cell>Ação em R$ 28,00 no vencimento (exercido)</Table.Cell><Table.Cell>−R$ 80,00</Table.Cell><Table.Cell>−2,67%</Table.Cell><Table.Cell>−32,44%</Table.Cell></Table.Row>
            <Table.Row><Table.Cell>Recompra a R$ 0,40 após 10 dias</Table.Cell><Table.Cell>R$ 80,00</Table.Cell><Table.Cell>2,67%</Table.Cell><Table.Cell>97,33%</Table.Cell></Table.Row>
          </Table.Body>
        </Tabela>
        <Text fontSize="sm">
          Passo a passo: (1) sem exercício, resultado = (1,20 − 0,00) × 100 = R$ 120,00; retorno = 120 ÷ 3.000 = 4,00%; anualizado = 4,00% × 365 ÷ 30 =
          48,67%. (2) Exercido com preço de R$ 28,00, resultado = (1,20 − (30,00 − 28,00)) × 100 = −R$ 80,00; retorno = −2,67%; anualizado = −32,44%.
          (3) Recompra a R$ 0,40 após 10 dias, resultado = (1,20 − 0,40) × 100 = R$ 80,00; retorno = 2,67%; anualizado = 2,67% × 365 ÷ 10 = 97,33%.
        </Text>
        <Text fontSize="xs" color="fg.muted">Fonte: cálculo interno da tabela de operações, sem fonte externa. Quanto menor o prazo, maior o anualizado: use para comparar, não como promessa.</Text>
      </Stack>
    </Stack>
  );
};

export { ResumoGanhos };
