import { Box, Button, Flex, Grid, Stack, Table, Text } from '@chakra-ui/react';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { TextField } from '../../atoms/TextField/TextField';
import { formatBRL, formatNumber, signed, parseBR, corDoValor } from '../../../lib/numbers';
import { position } from '../../../lib/position';
import { positionParams, type SimulatorState, type PricingParams } from '../../../lib/simulator';
import { effectiveStrike, EXPIRATIONS } from '../../../lib/simulator';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { Select } from '../../atoms/Select/Select';
import { DataTable } from '../../atoms/DataTable/DataTable';

type Props = {
  estado: SimulatorState;
  onChange: (parcial: Partial<SimulatorState>) => void;
  p: PricingParams | null;
  lista: number[];
  status: string;
  onBuscar: () => void;
};

// Posição (lado, quantidade, strike, vencimento, entrada e volatilidade), gregas e cenários de preço e volatilidade
const PositionSimulator = ({ estado, onChange, p, lista, status, onBuscar }: Props) => {
  const S = parseBR(estado.cotacao) || 40;
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '' || estado.entrada.trim() === '';

  return (
    <Stack gap={4}>
      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={3} alignItems="end">
        <Flex gap={2} align="end">
          <Box flex="1">
            <TextField
              rotulo="Ativo"
              valor={estado.ativo}
              onChange={(ativo) => onChange({ ativo })}
              onEnter={onBuscar}
              modo="text"
            />
          </Box>
          <Button colorPalette="pastelGreen" size="sm" variant="outline" onClick={onBuscar}>Buscar</Button>
        </Flex>
        <NumberField
          rotulo="Cotação"
          casas={2}
          moeda
          valor={estado.cotacao}
          onMudar={(cotacao) => onChange({ cotacao })}
          obrigatorio
        />
        <NumberField
          rotulo="Juros (% a.a.)"
          casas={2}
          valor={estado.juros}
          onMudar={(juros) => onChange({ juros })}
        />
      </Grid>
      <Text fontSize="sm" color="fg.muted">{status || (vazio ? 'Preencha cotação, quantidade e preço de entrada para ver o resultado.' : '')}</Text>

      <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={3} alignItems="end">
        <Select rotulo="Lado" mostrarRotulo largura="100%" value={estado.lado} onChange={(v) => onChange({ lado: v as 'venda' | 'compra' })}>
          <option value="venda">Venda</option>
          <option value="compra">Compra</option>
        </Select>
        <NumberField rotulo="Quantidade de opções" casas={0} obrigatorio valor={estado.qtd} onMudar={(qtd) => onChange({ qtd })} placeholder="ex.: 1.000" />
        <Select rotulo="Tipo" mostrarRotulo largura="100%" value={estado.tipo} onChange={(v) => onChange({ tipo: v as 'put' | 'call' })}>
          <option value="put">PUT</option>
          <option value="call">CALL</option>
        </Select>
        <Select rotulo="Vencimento" mostrarRotulo largura="100%" value={estado.venc} onChange={(v) => onChange({ venc: v })}>
          {EXPIRATIONS.map(([d, du]) => (
            <option key={d} value={d}>{d} · {du} d.u.</option>
          ))}
        </Select>
        <Select rotulo="Strike" mostrarRotulo largura="100%" value={String(estado.strike)} onChange={(v) => onChange({ strike: Number(v) })}>
          {lista.map((k) => (
            <option key={k} value={String(k)}>{formatNumber(k, 2)}</option>
          ))}
        </Select>
        <NumberField rotulo="Preço de entrada" casas={2} moeda obrigatorio valor={estado.entrada} onMudar={(entrada) => onChange({ entrada })} placeholder="R$ 0,00" />
        <NumberField rotulo="Volatilidade (%)" casas={2} valor={estado.vol} onMudar={(vol) => onChange({ vol })} placeholder="vazio = implícita do prêmio" />
      </Grid>
      {p && effectiveStrike(lista, estado.strike, S) !== estado.strike && (
        <Text fontSize="xs" color="fg.muted">
          Strike efetivo: {formatBRL(effectiveStrike(lista, estado.strike, S))}
        </Text>
      )}

      {p && !vazio && (() => {
        const hoje = position(positionParams(p), p.S, p.vol, p.diasAte);
        return (
          <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }} gap={3}>
            <Kpi rotulo="Volatilidade usada" valor={formatNumber(p.vol * 100, 1) + '%'} />
            <Kpi rotulo="Volatilidade implícita do prêmio" valor={p.volImp !== null ? formatNumber(p.volImp * 100, 1) + '%' : '—'} />
            <Kpi rotulo="Preço simulado (por opção)" valor={formatBRL(hoje.preco)} />
            <Kpi rotulo="Entrada total" valor={formatBRL(p.entrada * Math.abs(p.qtd))} />
            <Kpi rotulo="Valor simulado total" valor={formatBRL(hoje.preco * Math.abs(p.qtd))} />
            <Kpi rotulo="Resultado (P&L) hoje" valor={formatBRL(hoje.pl)} destaque cor={corDoValor(hoje.pl)} />
          </Grid>
        );
      })()}
      {p && !vazio && (() => {
        const hoje = position(positionParams(p), p.S, p.vol, p.diasAte);
        return (
          <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
            <Kpi rotulo="Delta" valor={formatNumber(hoje.delta, 2)} />
            <Kpi rotulo="Gama" valor={formatNumber(hoje.gama, 4)} />
            <Kpi rotulo="Theta por dia útil" valor={formatBRL(hoje.teta)} />
            <Kpi rotulo="Vega (por 1 p.p.)" valor={formatBRL(hoje.vega)} />
          </Grid>
        );
      })()}

      {p && !vazio && (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
          <Stack gap={2}>
            <Text fontWeight="semibold">Preço do ativo × tempo</Text>
            <DataTable>
              <Table.Header>
                <Table.Row><Table.ColumnHeader>Variação do ativo</Table.ColumnHeader><Table.ColumnHeader>P&amp;L hoje</Table.ColumnHeader><Table.ColumnHeader>No vencimento</Table.ColumnHeader></Table.Row>
              </Table.Header>
              <Table.Body>
                {[-0.1, -0.05, 0.05, 0.1].map((v) => {
                  const S2 = p.S * (1 + v);
                  const a = position(positionParams(p), S2, p.vol, p.diasAte);
                  const c = position(positionParams(p), S2, p.vol, 0);
                  return (
                    <Table.Row key={v}>
                      <Table.Cell>{signed(Math.round(v * 100))}% ({formatBRL(S2)})</Table.Cell>
                      <Table.Cell color={corDoValor(a.pl)}>{formatBRL(a.pl)}</Table.Cell>
                      <Table.Cell color={corDoValor(c.pl)}>{formatBRL(c.pl)}</Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </DataTable>
          </Stack>
          <Stack gap={2}>
            <Text fontWeight="semibold">Variação da volatilidade</Text>
            <DataTable>
              <Table.Header>
                <Table.Row><Table.ColumnHeader>Volatilidade</Table.ColumnHeader><Table.ColumnHeader>P&amp;L hoje</Table.ColumnHeader><Table.ColumnHeader>No vencimento</Table.ColumnHeader></Table.Row>
              </Table.Header>
              <Table.Body>
                {[-5, 5].map((d) => {
                  const vol = Math.max(0.01, p.vol + d / 100);
                  const a = position(positionParams(p), p.S, vol, p.diasAte);
                  const c = position(positionParams(p), p.S, vol, 0);
                  return (
                    <Table.Row key={d}>
                      <Table.Cell>{signed(d)} p.p. ({formatNumber(vol * 100, 1)}%)</Table.Cell>
                      <Table.Cell color={corDoValor(a.pl)}>{formatBRL(a.pl)}</Table.Cell>
                      <Table.Cell color={corDoValor(c.pl)}>{formatBRL(c.pl)}</Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </DataTable>
          </Stack>
        </Grid>
      )}
    </Stack>
  );
};

export { PositionSimulator };
