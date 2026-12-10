import { useState } from 'react';
import { LuPercent, LuTrendingUp } from 'react-icons/lu';
import { Grid, Stack, Table, Text } from '@chakra-ui/react';
import { formatBRL, formatInput, formatNumber, parseBR, corDoValor } from '../../../utils/numbers';
import { DEFAULT_PROJECTION, simulate, type Projection } from '../../../lib/financas/projection';
import { usePersistido } from '../../../lib/persistencia/hooks/usePersistido';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { useMercado } from '../../../lib/mercado/hooks/useMercado';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { WealthChart } from '../../molecules/WealthChart/WealthChart';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';

const PROJECTION_STORAGE_KEY = 'projecao-operacao-v1';

const TERMS = [12, 24, 36, 48];

const paraNumero = (texto: string) => parseBR(texto) || 0;

// Evolução do patrimônio: aporte inicial, aporte mensal, operação e SELIC (ao mês)
const WealthProjection = () => {
  const [proj, setProj] = usePersistido<Projection>(PROJECTION_STORAGE_KEY, DEFAULT_PROJECTION);
  const [operacaoTxt, setOperacaoTxt] = useState(proj.operacao ? formatNumber(proj.operacao * 100, 3) : '');
  // SELIC da projeção é a taxa base global, convertida para o mês pelo modelo
  const { taxaBase, setTaxaBase } = useMercado();
  const [aporteIniTxt, setAporteIniTxt] = useState(proj.aporteInicial ? formatInput(String(proj.aporteInicial), 2, true) : '');
  const [aporteMensalTxt, setAporteMensalTxt] = useState(proj.aporteMensal ? formatInput(String(proj.aporteMensal), 2, true) : '');

  const meses = simulate({ ...proj, selic: parseBR(taxaBase) / 100 });

  return (
    <Stack gap={5}>
      <SectionHeader titulo="Projeção" icone={<LuTrendingUp />} subtitulo="Evolução do patrimônio com a Selic anual convertida para o mês"
        explicacao={
            <Explanation titulo="Projeção"
            fontes={[
            { label: 'Banco Central (Selic meta)', url: 'https://dadosabertos.bcb.gov.br/dataset/groups/432-taxa-de-juros---meta-selic-definida-pelo-copom' },
            { label: 'B3 Bora Investir (Selic)', url: 'https://borainvestir.b3.com.br/glossario/taxa-selic/' },
            { label: 'B3 Bora Investir (reuniões do Copom)', url: 'https://borainvestir.b3.com.br/objetivos-financeiros/o-que-e-taxa-selic-entenda-como-ela-afeta-seu-dinheiro' },
            ]}
            >
            <ExplanationItem icone={<LuTrendingUp />}>
              <Text mb={2}>
              A projeção começa com o aporte inicial. A cada mês, o saldo anterior rende a taxa de operação somada à SELIC, e o aporte mensal é
              acrescentado. A conta soma as taxas em vez de compô-las, então é uma aproximação.
              </Text>
            </ExplanationItem>
            <ExplanationItem icone={<LuPercent />}>
              <Text>
              A SELIC é a taxa básica de juros, definida pelo Copom, e é informada ao ano. A projeção a converte em taxa mensal equivalente. Valores passados ou projetados não são garantia de rentabilidade.
              </Text>
            </ExplanationItem>
            </Explanation>
        }
      />

      <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={3}>
        <NumberField
          label="Aporte inicial"
          casas={2}
          moeda
          placeholder="R$ 0,00"
          valor={aporteIniTxt}
          onMudar={(texto) => {
            setAporteIniTxt(texto);
            setProj({ ...proj, aporteInicial: paraNumero(texto) });
          }}
        />
        <NumberField
          label="Aporte mensal"
          casas={2}
          moeda
          placeholder="R$ 0,00"
          valor={aporteMensalTxt}
          onMudar={(texto) => {
            setAporteMensalTxt(texto);
            setProj({ ...proj, aporteMensal: paraNumero(texto) });
          }}
        />
        <NumberField
          label="Operação (% a.m.)"
          casas={3}
          valor={operacaoTxt}
          placeholder="ex.: 1,5"
          onMudar={(texto) => {
            setOperacaoTxt(texto);
            setProj({ ...proj, operacao: paraNumero(texto) / 100 });
          }}
        />
        <NumberField label="Taxa base de juros (% a.a.)" casas={2} valor={taxaBase} placeholder="ex.: 13,75" onMudar={setTaxaBase} />
      </Grid>
      <Text fontSize="sm" color="fg.muted">
        Cada mês soma o aporte mensal ao saldo e rende a operação e a SELIC.
      </Text>

      <Stack gap={2}>
        <Text fontWeight="semibold">Resumo por prazo</Text>
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Prazo</Table.ColumnHeader>
              <Table.ColumnHeader>Sem aporte</Table.ColumnHeader>
              <Table.ColumnHeader>Com aporte</Table.ColumnHeader>
              <Table.ColumnHeader display={{ base: 'none', md: 'table-cell' }}>Reinvestindo</Table.ColumnHeader>
              <Table.ColumnHeader display={{ base: 'none', md: 'table-cell' }}>Lucro RF + OP (mês)</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {TERMS.map((m) => {
              const r = meses[m - 1];
              if (!r) return null;
              return (
                <Table.Row key={m}>
                  <Table.Cell>{m} meses</Table.Cell>
                  <Table.Cell>{formatBRL(r.B - r.extra - proj.aporteMensal * m)}</Table.Cell>
                  <Table.Cell>{formatBRL(r.B - r.extra)}</Table.Cell>
                  <Table.Cell display={{ base: 'none', md: 'table-cell' }}>{formatBRL(r.C)}</Table.Cell>
                  <Table.Cell display={{ base: 'none', md: 'table-cell' }} color={corDoValor(r.F)}>{formatBRL(r.F)}</Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </DataTable>
      </Stack>

      <Stack gap={2}>
        <Text fontWeight="semibold">Evolução do patrimônio</Text>
        <WealthChart meses={meses} />
      </Stack>

      <Collapsible titulo={`Detalhe mês a mês (${proj.meses} meses)`}>
        <DataTable>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Mês</Table.ColumnHeader>
              <Table.ColumnHeader>Valor investido</Table.ColumnHeader>
              <Table.ColumnHeader>Com juros</Table.ColumnHeader>
              <Table.ColumnHeader>Lucro RF</Table.ColumnHeader>
              <Table.ColumnHeader>Lucro OP</Table.ColumnHeader>
              <Table.ColumnHeader>Lucro total</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {meses.map((m) => (
              <Table.Row key={m.n}>
                <Table.Cell>{m.n}</Table.Cell>
                <Table.Cell>{formatBRL(m.B)}</Table.Cell>
                <Table.Cell>{formatBRL(m.C)}</Table.Cell>
                <Table.Cell>{formatBRL(m.D)}</Table.Cell>
                <Table.Cell>{formatBRL(m.E)}</Table.Cell>
                <Table.Cell color={corDoValor(m.F)}>{formatBRL(m.F)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </DataTable>
      </Collapsible>

    </Stack>
  );
};

export { WealthProjection };
