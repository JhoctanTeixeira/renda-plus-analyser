import { useState } from 'react';
import { Box, Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { LuCalendar, LuCoins, LuList, LuPercent, LuSigma, LuTags, LuTarget, LuTrendingDown, LuTrophy, LuWallet } from 'react-icons/lu';
import { OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS, agrupar, calculateOperation, type Operacao } from '../../../lib/operations';
import { formatBRL, formatPercent } from '../../../lib/numbers';
import { usePersistido } from '../../../lib/usePersistido';
import { ValueBar } from '../../molecules/ValueBar/ValueBar';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

type Corte = 'ativo' | 'mes' | 'tipo';

const media = (arr: number[]) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null);

// Indicadores, ganhos por corte (um de cada vez) e exemplos do cálculo, sobre as linhas da aba de operações
const EarningsSummary = () => {
  const [linhas] = usePersistido<Operacao[]>(OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS);
  const [corte, setCorte] = useState<Corte>('ativo');

  const itens = linhas
    .map((l) => ({ l, c: calculateOperation(l) }))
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

  const listaDoCorte: [string, number][] = corte === 'ativo' ? porAtivo : corte === 'mes' ? entradasMes : porTipo;
  const maximo = maximoAbs(listaDoCorte);

  return (
    <Stack gap={5}>
      <SectionHeader titulo="Ganhos" icone={<LuWallet />} subtitulo="Totais calculados sobre as linhas da tabela de operações"
        explicacao={
            <Explanation titulo="Ganhos">
            <ExplanationItem icone={<LuSigma />}>
              <Text mb={2}>
              Os indicadores desta seção são somas e médias calculadas sobre as linhas da tabela de operações. Não há fonte externa para essas contas:
              elas são a contabilização do prêmio de cada operação.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuWallet />}>
              <Text>
              Ganho total é a soma dos resultados de todas as operações. Ganho médio é esse total dividido pelo número de operações.
              </Text>
            </ExplanationItem>
            </Explanation>
        }
      />

      <Text fontSize="sm" color="fg.muted">
        Ganho = (prêmio − custo de desfazer) × multiplicador × imposto, igual ao total da planilha.
      </Text>

      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
        <Kpi icone={<LuCoins />} rotulo="Total de ganhos" valor={formatBRL(total)} destaque />
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuList />} rotulo="Operações" valor={String(itens.length)} /></Box>
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuSigma />} rotulo="Ganho médio" valor={itens.length ? formatBRL(total / itens.length) : '-'} /></Box>
        <Kpi icone={<LuTrophy />} rotulo="Melhor operação" valor={ordenado[0] ? `${ordenado[0].ativo || '-'} (${formatBRL(ordenado[0].lote)})` : '-'} />
        <Kpi icone={<LuTrendingDown />} rotulo="Pior operação" valor={ordenado.length ? `${ordenado[ordenado.length - 1].ativo || '-'} (${formatBRL(ordenado[ordenado.length - 1].lote)})` : '-'} />
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuPercent />} rotulo="% final médio c/ opções" valor={finMedio !== null ? formatPercent(finMedio * 100) : '-'} /></Box>
        <Kpi icone={<LuPercent />} rotulo="% final médio c/ RF" valor={finMedioRF !== null ? formatPercent(finMedioRF * 100) : '-'} />
      </Grid>

      <Stack gap={3}>
        <Heading size="md" mb={2}>Ganhos por</Heading>
        <SegmentedControl
          rotulo="Ver ganhos por"
          valor={corte}
          onChange={setCorte}
          opcoes={[
            { valor: 'ativo', rotulo: 'Ativo', icone: <LuTarget /> },
            { valor: 'mes', rotulo: 'Mês', icone: <LuCalendar /> },
            { valor: 'tipo', rotulo: 'Tipo', icone: <LuTags /> },
          ]}
        />
        <Box borderWidth="1px" rounded="md" p={4}>
          {listaDoCorte.length === 0 ? (
            <Text fontSize="sm" color="fg.muted">Sem operações com resultado para mostrar.</Text>
          ) : (
            <Stack gap={2}>
              {listaDoCorte.map(([nome, v]) => (
                <ValueBar key={nome} rotulo={nome} valor={v} maximo={maximo} textoValor={formatBRL(v)} />
              ))}
            </Stack>
          )}
        </Box>
      </Stack>

    </Stack>
  );
};

export { EarningsSummary };
