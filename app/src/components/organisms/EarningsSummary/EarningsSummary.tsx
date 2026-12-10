import { useState } from 'react';
import { Box, Grid, Heading, Stack, Text } from '@chakra-ui/react';
import { LuCalendar, LuCoins, LuList, LuPercent, LuSigma, LuTags, LuTarget, LuTrendingDown, LuTrophy, LuWallet } from 'react-icons/lu';
import { OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS, type Operacao } from '../../../lib/financas/operations';
import { formatBRL, formatPercent } from '../../../utils/numbers';
import { ganhosDasOperacoes, ganhosPorCorte, indicadoresDeGanhos, type Corte } from '../../../lib/financas/ganhos';
import { usePersistido } from '../../../lib/persistencia/hooks/usePersistido';
import { ValueBar } from '../../molecules/ValueBar/ValueBar';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

const nomeDaOperacao = (operacao: { ativo: string } | null): string => (operacao?.ativo || '-');

// Indicadores de ganhos, ganhos por corte (ativo, mês ou tipo) e exemplo do cálculo, sobre as linhas da aba de operações
const EarningsSummary = () => {
  const [linhas] = usePersistido<Operacao[]>(OPERATIONS_STORAGE_KEY, INITIAL_OPERATIONS);
  const [corte, setCorte] = useState<Corte>('ativo');

  const itens = ganhosDasOperacoes(linhas);
  const indicadores = indicadoresDeGanhos(itens);
  const listaDoCorte = ganhosPorCorte(itens, corte);
  const maximo = Math.max(...listaDoCorte.map(([, v]) => Math.abs(v)), 1);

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
        <Kpi icone={<LuCoins />} label="Total de ganhos" valor={formatBRL(indicadores.total)} destaque />
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuList />} label="Operações" valor={String(indicadores.quantidade)} /></Box>
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuSigma />} label="Ganho médio" valor={indicadores.ganhoMedio !== null ? formatBRL(indicadores.ganhoMedio) : '-'} /></Box>
        <Kpi icone={<LuTrophy />} label="Melhor operação" valor={indicadores.melhor ? `${nomeDaOperacao(indicadores.melhor)} (${formatBRL(indicadores.melhor.lote)})` : '-'} />
        <Kpi icone={<LuTrendingDown />} label="Pior operação" valor={indicadores.pior ? `${nomeDaOperacao(indicadores.pior)} (${formatBRL(indicadores.pior.lote)})` : '-'} />
        <Box display={{ base: 'none', md: 'block' }}><Kpi icone={<LuPercent />} label="% final médio c/ opções" valor={indicadores.finMedio !== null ? formatPercent(indicadores.finMedio * 100) : '-'} /></Box>
        <Kpi icone={<LuPercent />} label="% final médio c/ RF" valor={indicadores.finMedioRF !== null ? formatPercent(indicadores.finMedioRF * 100) : '-'} />
      </Grid>

      <Stack gap={3}>
        <Heading size="md" mb={2}>Ganhos por</Heading>
        <SegmentedControl
          label="Ver ganhos por"
          valor={corte}
          onChange={setCorte}
          opcoes={[
            { valor: 'ativo', label: 'Ativo', icone: <LuTarget /> },
            { valor: 'mes', label: 'Mês', icone: <LuCalendar /> },
            { valor: 'tipo', label: 'Tipo', icone: <LuTags /> },
          ]}
        />
        <Box borderWidth="1px" rounded="md" p={4}>
          {listaDoCorte.length === 0 ? (
            <Text fontSize="sm" color="fg.muted">Sem operações com resultado para mostrar.</Text>
          ) : (
            <Stack gap={2}>
              {listaDoCorte.map(([nome, v]) => (
                <ValueBar key={nome} label={nome} valor={v} maximo={maximo} textoValor={formatBRL(v)} />
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Stack>
  );
};

export { EarningsSummary };
