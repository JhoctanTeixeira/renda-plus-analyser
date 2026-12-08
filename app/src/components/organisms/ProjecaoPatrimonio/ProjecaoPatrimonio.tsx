import { useState } from 'react';
import { Grid, Heading, Input, Stack, Table, Text } from '@chakra-ui/react';
import { brl } from '../../../lib/numeros';
import { PROJECAO_PADRAO, simular, type Projecao } from '../../../lib/projecao';
import { usePersistido } from '../../../lib/usePersistido';
import { Explica } from '../../molecules/Explica/Explica';
import { Tabela } from '../../atoms/Tabela/Tabela';

const CHAVE_PROJECAO = 'projecao-operacao-v1';

const PRAZOS = [12, 24, 36, 48];

const corValor = (v: number) => (v > 0 ? 'green.fg' : v < 0 ? 'red.fg' : undefined);

// Evolução do patrimônio: aporte inicial, aporte mensal, operação e SELIC (ao mês), com aportes extras por mês
const ProjecaoPatrimonio = () => {
  const [proj, setProj] = usePersistido<Projecao>(CHAVE_PROJECAO, PROJECAO_PADRAO);
  const [operacaoTxt, setOperacaoTxt] = useState(proj.operacao ? (proj.operacao * 100).toFixed(3) : '');
  const [selicTxt, setSelicTxt] = useState(proj.selic ? (proj.selic * 100).toFixed(3) : '');
  const [aporteIniTxt, setAporteIniTxt] = useState(proj.aporteInicial ? String(proj.aporteInicial) : '');
  const [aporteMensalTxt, setAporteMensalTxt] = useState(proj.aporteMensal ? String(proj.aporteMensal) : '');

  const meses = simular(proj);
  const maximo = Math.max(...meses.map((m) => m.C), 1);
  const W = 800;
  const H = 240;
  const pad = 36;
  const x = (n: number) => pad + ((n - 1) / (meses.length - 1 || 1)) * (W - pad * 2);
  const y = (v: number) => H - pad - (v / maximo) * (H - pad * 2);
  const pontos = meses.map((m) => `${x(m.n).toFixed(1)},${y(m.C).toFixed(1)}`).join(' ');

  return (
    <Stack gap={5}>
      <Heading size="lg">Projeção de patrimônio</Heading>

      <Explica
        fontes={[
          { rotulo: 'Banco Central (Selic meta)', url: 'https://dadosabertos.bcb.gov.br/dataset/groups/432-taxa-de-juros---meta-selic-definida-pelo-copom' },
          { rotulo: 'B3 Bora Investir (Selic)', url: 'https://borainvestir.b3.com.br/glossario/taxa-selic/' },
          { rotulo: 'B3 Bora Investir (reuniões do Copom)', url: 'https://borainvestir.b3.com.br/objetivos-financeiros/o-que-e-taxa-selic-entenda-como-ela-afeta-seu-dinheiro' },
        ]}
      >
        <Text mb={2}>
          A projeção começa com o aporte inicial. A cada mês, o saldo anterior rende a taxa de operação somada à SELIC, e o aporte mensal é
          acrescentado. A conta soma as taxas em vez de compô-las, então é uma aproximação.
        </Text>
        <Text>
          A SELIC é a taxa básica de juros, definida pelo Copom. Valores passados ou projetados não são garantia de rentabilidade.
        </Text>
      </Explica>

      <Grid templateColumns={{ base: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={3}>
        <label>
          <Text fontSize="xs" color="fg.muted">Aporte inicial (R$)</Text>
          <Input size="sm" type="number" step="100" placeholder="0" value={aporteIniTxt} onChange={(e) => { setAporteIniTxt(e.target.value); setProj({ ...proj, aporteInicial: Number(e.target.value) || 0 }); }} />
        </label>
        <label>
          <Text fontSize="xs" color="fg.muted">Aporte mensal (R$)</Text>
          <Input size="sm" type="number" step="50" placeholder="0" value={aporteMensalTxt} onChange={(e) => { setAporteMensalTxt(e.target.value); setProj({ ...proj, aporteMensal: Number(e.target.value) || 0 }); }} />
        </label>
        <label>
          <Text fontSize="xs" color="fg.muted">Operação (% a.m.)</Text>
          <Input size="sm" type="number" step="0.001" value={operacaoTxt} onChange={(e) => { setOperacaoTxt(e.target.value); setProj({ ...proj, operacao: (Number(e.target.value) || 0) / 100 }); }} />
        </label>
        <label>
          <Text fontSize="xs" color="fg.muted">SELIC (% a.m.)</Text>
          <Input size="sm" type="number" step="0.001" value={selicTxt} onChange={(e) => { setSelicTxt(e.target.value); setProj({ ...proj, selic: (Number(e.target.value) || 0) / 100 }); }} />
        </label>
      </Grid>
      <Text fontSize="sm" color="fg.muted">
        Cada mês soma o aporte mensal ao saldo e rende a operação e a SELIC. Aportes extras (PLR/13º) entram no mês digitado no detalhe abaixo.
      </Text>

      <Stack gap={2}>
        <Text fontWeight="semibold">Resumo por prazo</Text>
        <Tabela>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Prazo</Table.ColumnHeader>
              <Table.ColumnHeader>Sem aporte</Table.ColumnHeader>
              <Table.ColumnHeader>Com aporte</Table.ColumnHeader>
              <Table.ColumnHeader>Reinvestindo</Table.ColumnHeader>
              <Table.ColumnHeader>Lucro RF + OP (mês)</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {PRAZOS.map((m) => {
              const r = meses[m - 1];
              if (!r) return null;
              return (
                <Table.Row key={m}>
                  <Table.Cell>{m} meses</Table.Cell>
                  <Table.Cell>{brl(r.B - r.extra - proj.aporteMensal * m)}</Table.Cell>
                  <Table.Cell>{brl(r.B - r.extra)}</Table.Cell>
                  <Table.Cell>{brl(r.C)}</Table.Cell>
                  <Table.Cell color={corValor(r.F)}>{brl(r.F)}</Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Tabela>
      </Stack>

      <Stack gap={2}>
        <Text fontWeight="semibold">Evolução do patrimônio</Text>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Patrimônio ao longo dos meses">
          <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#8884" />
          <polyline points={pontos} fill="none" stroke="#089981" strokeWidth={2} />
          <text x={pad} y={16} fontSize="12" fill="currentColor">Máximo: {brl(maximo)}</text>
          <text x={pad} y={H - 10} fontSize="12" fill="currentColor">Mês 1</text>
          <text x={W - pad} y={H - 10} fontSize="12" textAnchor="end" fill="currentColor">Mês {meses.length}</text>
        </svg>
      </Stack>

      <details>
        <summary>Detalhe mês a mês ({proj.meses} meses)</summary>
        <Tabela>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Mês</Table.ColumnHeader>
              <Table.ColumnHeader>Valor investido</Table.ColumnHeader>
              <Table.ColumnHeader>Aporte extra</Table.ColumnHeader>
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
                <Table.Cell>{brl(m.B)}</Table.Cell>
                <Table.Cell>
                  <Input
                    type="number"
                    step="50"
                    size="sm"
                    defaultValue={proj.extras[m.n] ? String(proj.extras[m.n]) : ''}
                    aria-label={`Aporte extra do mês ${m.n}`}
                    onChange={(e) => setProj({ ...proj, extras: { ...proj.extras, [m.n]: Number(e.target.value) || 0 } })}
                  />
                </Table.Cell>
                <Table.Cell>{brl(m.C)}</Table.Cell>
                <Table.Cell>{brl(m.D)}</Table.Cell>
                <Table.Cell>{brl(m.E)}</Table.Cell>
                <Table.Cell color={corValor(m.F)}>{brl(m.F)}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Tabela>
      </details>
    </Stack>
  );
};

export { ProjecaoPatrimonio };
