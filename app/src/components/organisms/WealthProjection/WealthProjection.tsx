import { LuPercent, LuTrendingUp } from 'react-icons/lu';
import { Grid, Stack, Table, Text } from '@chakra-ui/react';
import { comSinal, formatBRL, corDoValor } from '../../../lib/formatacao/numbers';
import { extremosDaLista } from '../../../lib/financas/extremos';
import { CelulaPiscante } from '../../atoms/CelulaPiscante/CelulaPiscante';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { Explanation } from '../../molecules/Explanation/Explanation';
import { ExplanationItem } from '../../molecules/ExplanationItem/ExplanationItem';
import { WealthChart } from '../../molecules/WealthChart/WealthChart';
import { SectionHeader } from '../../molecules/SectionHeader/SectionHeader';
import { TERMS } from './types/WealthProjection.types';
import { useProjecaoPatrimonio } from './hooks/useProjecaoPatrimonio';

// Evolução do patrimônio: aporte inicial, aporte mensal, operação e SELIC (ao mês)
const WealthProjection = () => {
  const {
    proj,
    operacaoTxt,
    aporteIniTxt,
    aporteMensalTxt,
    taxaBase,
    setTaxaBase,
    meses,
    mesesSemAportes,
    alterarAporteInicial,
    alterarAporteMensal,
    alterarOperacao,
  } = useProjecaoPatrimonio();
  // Sem aporte, a projeção fica toda zerada: a tela diz o que preencher
  const semValores = !proj.aporteInicial && !proj.aporteMensal;

  return (
    <Stack gap={5}>
      <SectionHeader
        titulo="Projeção"
        icone={<LuTrendingUp />}
        subtitulo="Evolução do patrimônio com a Selic anual convertida para o mês"
        explicacao={
          <Explanation
            titulo="Projeção"
            fontes={[
              {
                label: 'Banco Central (Selic meta)',
                url: 'https://dadosabertos.bcb.gov.br/dataset/groups/432-taxa-de-juros---meta-selic-definida-pelo-copom',
              },
              { label: 'B3 Bora Investir (Selic)', url: 'https://borainvestir.b3.com.br/glossario/taxa-selic/' },
              {
                label: 'B3 Bora Investir (reuniões do Copom)',
                url: 'https://borainvestir.b3.com.br/objetivos-financeiros/o-que-e-taxa-selic-entenda-como-ela-afeta-seu-dinheiro',
              },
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
                A SELIC é a taxa básica de juros, definida pelo Copom, e é informada ao ano. A projeção a converte em taxa mensal equivalente. Valores
                passados ou projetados não são garantia de rentabilidade.
              </Text>
            </ExplanationItem>
          </Explanation>
        }
      />

      <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={3}>
        <NumberField label="Aporte inicial" casas={2} moeda placeholder="R$ 0,00" valor={aporteIniTxt} onMudar={alterarAporteInicial} />
        <NumberField label="Aporte mensal" casas={2} moeda placeholder="R$ 0,00" valor={aporteMensalTxt} onMudar={alterarAporteMensal} />
        <NumberField label="Operação (% a.m.)" casas={3} valor={operacaoTxt} placeholder="ex.: 1,5" onMudar={alterarOperacao} />
        <NumberField
          label="Taxa de juros (% a.a.)"
          casas={2}
          valor={taxaBase}
          placeholder="ex.: 13,75"
          onMudar={setTaxaBase}
          ajuda="Taxa de juros compartilhada: mudar aqui muda também a taxa do topo e das outras seções. Vazio: volta a seguir a Selic meta."
        />
      </Grid>
      <Text fontSize="sm" color="fg.muted">
        Cada mês soma o aporte mensal ao saldo e rende a operação e a SELIC.
      </Text>
      {semValores && (
        <Text fontSize="sm" color="fg.muted">
          Preencha o aporte inicial ou o mensal para ver a evolução do patrimônio.
        </Text>
      )}

      <Stack gap={2}>
        <Text fontWeight="semibold">Evolução do patrimônio</Text>
        <WealthChart meses={meses} />
      </Stack>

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
            {(() => {
              // Máximo e mínimo da coluna "Com aporte", destacados na tabela
              const linhasVisiveis = TERMS.map((m) => meses[m - 1]).filter((r): r is NonNullable<typeof r> => Boolean(r));
              const extremos = extremosDaLista(linhasVisiveis.map((r) => r.B - r.extra));
              return TERMS.map((m) => {
                const r = meses[m - 1];
                const semAporte = mesesSemAportes[m - 1];
                if (!r || !semAporte) return null;
                const indice = linhasVisiveis.indexOf(r);
                return (
                  <Table.Row key={m}>
                    <Table.Cell>{m} meses</Table.Cell>
                    <Table.Cell>
                      <CelulaPiscante valor={formatBRL(semAporte.B)}>{formatBRL(semAporte.B)}</CelulaPiscante>
                    </Table.Cell>
                    <Table.Cell>
                      <CelulaPiscante valor={formatBRL(r.B - r.extra)}>{formatBRL(r.B - r.extra)}</CelulaPiscante>
                      {indice === extremos.maior && (
                        <Text as="span" fontSize="xs" color="fg.muted" ml={1}>
                          máx.
                        </Text>
                      )}
                      {indice === extremos.menor && (
                        <Text as="span" fontSize="xs" color="fg.muted" ml={1}>
                          mín.
                        </Text>
                      )}
                    </Table.Cell>
                    <Table.Cell display={{ base: 'none', md: 'table-cell' }}>{formatBRL(r.C)}</Table.Cell>
                    <Table.Cell display={{ base: 'none', md: 'table-cell' }} color={corDoValor(r.F)} textAlign="end">
                      <CelulaPiscante valor={formatBRL(r.F)}>{comSinal(r.F, formatBRL(r.F))}</CelulaPiscante>
                    </Table.Cell>
                  </Table.Row>
                );
              });
            })()}
          </Table.Body>
        </DataTable>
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
                <Table.Cell>{formatBRL(m.investido)}</Table.Cell>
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
