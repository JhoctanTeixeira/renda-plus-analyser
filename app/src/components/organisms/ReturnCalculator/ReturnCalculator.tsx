import { useContext, useMemo, useState } from 'react';
import { LuPercent, LuLock, LuCoins, LuCalendarClock, LuLandmark, LuTrendingUp } from 'react-icons/lu';
import { Box, Grid, Stack, Table, Text } from '@chakra-ui/react';
import { calculate } from '../../../lib/calculator';
import { formatBRL, parseBR, formatPercent } from '../../../lib/numbers';
import { useMercado } from '../../../lib/useMercado';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { ContextoValoresSimulacao } from '../../../lib/valoresSimulacao';

const ReturnCalculator = () => {
  const [premio, setPremio] = useState('');
  const [qtd, setQtd] = useState('');
  const [strike, setStrike] = useState('');
  const [garantiaManual, setGarantiaManual] = useState('');
  const [preco, setPreco] = useState('');
  const [recompra, setRecompra] = useState('');
  const [dias, setDias] = useState('');
  // Taxa da Renda Plus é a taxa base de juros global (campo no topo da página)
  const { taxaBase, setTaxaBase } = useMercado();

  // Prêmio, quantidade e strike seguem o simulador a cada mudança nele; depois, os campos continuam editáveis
  const { valores } = useContext(ContextoValoresSimulacao);
  const [valoresVistos, setValoresVistos] = useState(valores);
  if (valoresVistos !== valores) {
    setValoresVistos(valores);
    setPremio(valores.premio);
    setQtd(valores.qtd);
    setStrike(valores.strike);
  }

  const { resultado, valido } = useMemo(() => {
    const p = parseBR(premio);
    const q = parseBR(qtd);
    const k = parseBR(strike);
    const g = garantiaManual.trim() === '' ? NaN : parseBR(garantiaManual);
    const rc = parseBR(recompra);
    const d = dias.trim() === '' ? NaN : parseBR(dias);
    const valido =
      Number.isFinite(p) && Number.isInteger(q) && q > 0 && Number.isFinite(k) && k > 0 &&
      (garantiaManual.trim() === '' || (Number.isFinite(g) && g > 0)) &&
      (recompra.trim() === '' || Number.isFinite(rc)) &&
      (dias.trim() === '' || Number.isInteger(d));
    if (!valido) return { resultado: null, valido: false };
    const t = taxaBase.trim() === '' ? NaN : parseBR(taxaBase) / 100;
    return {
      valido: true,
      resultado: calculate({
        premio: p,
        qtd: q,
        strike: k,
        garantia: g,
        preco: parseBR(preco),
        recompra: recompra.trim() === '' ? NaN : rc,
        dias: d,
        taxa: t,
      }),
    };
  }, [premio, qtd, strike, garantiaManual, preco, recompra, dias, taxaBase]);

  const traco = '-';
  const r = resultado;

  return (
    <Stack gap={5}>
      <Box>
        <SectionHeader titulo="Calculadora de Retorno" icone={<LuPercent />} subtitulo="Retorno da PUT vendida com a Renda Plus: prêmio, garantia e juros" />
      </Box>

      <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(2, 1fr)' }} gap={{ base: 3, md: 4 }}>
        <NumberField rotulo="Prêmio por opção" valor={premio} onMudar={setPremio} casas={2} moeda obrigatorio placeholder="R$ 0,00" />
        <NumberField rotulo="Quantidade de opções" valor={qtd} onMudar={setQtd} casas={0} obrigatorio placeholder="ex.: 1.000" />
        <NumberField rotulo="Strike" valor={strike} onMudar={setStrike} casas={2} moeda obrigatorio placeholder="R$ 0,00" />
        <NumberField rotulo="Garantia (opcional)" valor={garantiaManual} onMudar={setGarantiaManual} casas={2} moeda placeholder="strike × qtd" />
        <NumberField rotulo="Preço da ação no vencimento" valor={preco} onMudar={setPreco} casas={2} moeda placeholder="sem exercício" />
        <NumberField rotulo="Recompra por opção (opcional)" valor={recompra} onMudar={setRecompra} casas={2} moeda placeholder="sem recompra" />
        <NumberField rotulo="Dias corridos até o vencimento" valor={dias} onMudar={setDias} casas={0} placeholder="ex.: 60" />
        <NumberField rotulo="Renda Plus (% a.a.)" valor={taxaBase} onMudar={setTaxaBase} casas={2} placeholder="ex.: 14,5" />
      </Grid>

      {!valido && (
        <Text color="fg.error">Preencha prêmio, quantidade e strike com valores válidos. Quantidade e strike devem ser maiores que zero.</Text>
      )}

      <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap={3}>
        <Kpi icone={<LuLock />} rotulo="Garantia usada" valor={r ? formatBRL(r.garantia) : traco} />
        <Kpi icone={<LuCoins />} rotulo="PREMIO" valor={r ? formatBRL(r.resultado) : traco} />
        <Kpi icone={<LuPercent />} rotulo="Retorno da operação" valor={r ? formatPercent(r.retorno) : traco} destaque />
        <Kpi icone={<LuCalendarClock />} rotulo="Anualizado (simples)" valor={r && Number.isFinite(r.anual) ? formatPercent(r.anual) : traco} />
        <Kpi icone={<LuLandmark />} rotulo="RF" valor={r && Number.isFinite(r.juros) && r.juros !== 0 ? formatBRL(r.juros) : traco} />
        <Kpi icone={<LuTrendingUp />} rotulo="Retorno total RF + PREMIO" valor={r && r.juros !== 0 ? formatPercent(r.total) : traco} destaque />
      </Grid>

      <Text fontSize="sm" color="fg.muted">Sem dias, não há anualizado nem juros. As fórmulas aparecem nos exemplos.</Text>
      <Collapsible titulo="Exemplos de cálculo do retorno">
        <Stack gap={3}>
          <Text fontSize="sm" color="fg.muted">
            Premissas: strike de R$ 30,00, prêmio de R$ 1,20, 100 opções, garantia de R$ 3.000,00 e 30 dias corridos até o vencimento. Os exemplos não
            consideram custos nem impostos.
          </Text>
          <DataTable>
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
          </DataTable>
          <Collapsible titulo="Passo a passo do cálculo">
            <Text>
              (1) Sem exercício: resultado = (1,20 − 0,00) × 100 = R$ 120,00; retorno = 120 ÷ 3.000 = 4,00%; anualizado = 4,00% × 365 ÷ 30 = 48,67%.
            </Text>
            <Text>
              (2) Exercido com preço de R$ 28,00: resultado = (1,20 − (30,00 − 28,00)) × 100 = −R$ 80,00; retorno = −2,67%; anualizado = −32,44%.
            </Text>
            <Text>
              (3) Recompra a R$ 0,40 após 10 dias: resultado = (1,20 − 0,40) × 100 = R$ 80,00; retorno = 2,67%; anualizado = 2,67% × 365 ÷ 10 = 97,33%.
            </Text>
          </Collapsible>
          <Text fontSize="xs" color="fg.muted">Fonte: cálculo interno da tabela de operações, sem fonte externa. Quanto menor o prazo, maior o anualizado: use para comparar, não como promessa.</Text>
        </Stack>
      </Collapsible>
    </Stack>
  );
};

export { ReturnCalculator };
