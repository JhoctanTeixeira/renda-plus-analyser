import { Button, Flex, Grid, Input, Stack, Table, Text } from '@chakra-ui/react';
import { brl, numero, sinal } from '../../../lib/numeros';
import { posicao } from '../../../lib/posicao';
import { paramsPosicao, type EstadoSimulador, type ParamsCalc } from '../../../lib/simulador';
import { strikesDoAtivo, strikeEfetivo, VENCIMENTOS } from '../../../lib/simulador';
import { Kpi } from '../../molecules/Kpi/Kpi';
import { Select } from '../../atoms/Select/Select';
import { Tabela } from '../../atoms/Tabela/Tabela';

type Props = {
  estado: EstadoSimulador;
  onChange: (parcial: Partial<EstadoSimulador>) => void;
  p: ParamsCalc | null;
  status: string;
  onBuscar: () => void;
};

const corValor = (v: number) => (v > 0 ? 'green.fg' : v < 0 ? 'red.fg' : undefined);

// Posição (lado, quantidade, strike, vencimento e entrada), gregas e cenários de preço e volatilidade
const SimuladorPosicao = ({ estado, onChange, p, status, onBuscar }: Props) => {
  const S = Number(estado.cotacao) || 40;
  const lista = strikesDoAtivo(estado.ativo, S);
  const vazio = estado.cotacao.trim() === '' || estado.qtd.trim() === '' || estado.entrada.trim() === '';

  return (
    <Stack gap={4}>
      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={3} alignItems="end">
        <Flex gap={2} align="end">
          <label style={{ flex: 1 }}>
            <Text fontSize="xs" color="fg.muted">Ativo</Text>
            <Input size="sm" value={estado.ativo} onChange={(e) => onChange({ ativo: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && onBuscar()} />
          </label>
          <Button size="sm" variant="outline" onClick={onBuscar}>Buscar</Button>
        </Flex>
        <label>
          <Text fontSize="xs" color="fg.muted">Cotação (R$) *</Text>
          <Input size="sm" type="number" step="0.01" value={estado.cotacao} onChange={(e) => onChange({ cotacao: e.target.value })} />
        </label>
        <label>
          <Text fontSize="xs" color="fg.muted">Juros (% a.a.)</Text>
          <Input size="sm" type="number" step="0.1" value={estado.juros} onChange={(e) => onChange({ juros: e.target.value })} />
        </label>
      </Grid>
      <Text fontSize="sm" color="fg.muted">{status || (vazio ? 'Preencha cotação, quantidade e preço de entrada para ver o resultado.' : '')}</Text>

      <Tabela minW="900px">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>C/V</Table.ColumnHeader>
            <Table.ColumnHeader>Qtd *</Table.ColumnHeader>
            <Table.ColumnHeader>Tipo</Table.ColumnHeader>
            <Table.ColumnHeader>Vencimento</Table.ColumnHeader>
            <Table.ColumnHeader>Strike</Table.ColumnHeader>
            <Table.ColumnHeader>Entrada preço *</Table.ColumnHeader>
            <Table.ColumnHeader>Vol. implícita (%)</Table.ColumnHeader>
            <Table.ColumnHeader>Simulado preço</Table.ColumnHeader>
            <Table.ColumnHeader>Simulado total</Table.ColumnHeader>
            <Table.ColumnHeader>Entrada total</Table.ColumnHeader>
            <Table.ColumnHeader>P&amp;L</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <Select value={estado.lado} onChange={(v) => onChange({ lado: v as 'venda' | 'compra' })} rotulo="Lado">
                <option value="venda">V</option>
                <option value="compra">C</option>
              </Select>
            </Table.Cell>
            <Table.Cell><Input size="sm" type="number" step="1" value={estado.qtd} onChange={(e) => onChange({ qtd: e.target.value })} /></Table.Cell>
            <Table.Cell>
              <Select value={estado.tipo} onChange={(v) => onChange({ tipo: v as 'put' | 'call' })} rotulo="Tipo">
                <option value="put">PUT</option>
                <option value="call">CALL</option>
              </Select>
            </Table.Cell>
            <Table.Cell>
              <Select value={estado.venc} onChange={(v) => onChange({ venc: v })} rotulo="Vencimento">
                {VENCIMENTOS.map(([d, du]) => (
                  <option key={d} value={d}>{d} - {du} d.u.</option>
                ))}
              </Select>
            </Table.Cell>
            <Table.Cell>
              <Select value={String(estado.strike)} onChange={(v) => onChange({ strike: Number(v) })} rotulo="Strike">
                {lista.map((k) => (
                  <option key={k} value={String(k)}>{numero(k, 2)}</option>
                ))}
              </Select>
            </Table.Cell>
            <Table.Cell><Input size="sm" type="number" step="0.01" value={estado.entrada} onChange={(e) => onChange({ entrada: e.target.value })} /></Table.Cell>
            <Table.Cell>{p && p.volImp !== null ? numero(p.volImp * 100, 1) : '—'}</Table.Cell>
            <Table.Cell>{p && !vazio ? numero(posicao(paramsPosicao(p), p.S, p.vol, p.diasAte).preco, 2) : '-'}</Table.Cell>
            <Table.Cell>{p && !vazio ? numero(posicao(paramsPosicao(p), p.S, p.vol, p.diasAte).preco * Math.abs(p.qtd), 2) : '-'}</Table.Cell>
            <Table.Cell>{p && !vazio ? numero(p.entrada * Math.abs(p.qtd), 2) : '-'}</Table.Cell>
            <Table.Cell color={p && !vazio ? corValor(posicao(paramsPosicao(p), p.S, p.vol, p.diasAte).pl) : undefined}>
              {p && !vazio ? brl(posicao(paramsPosicao(p), p.S, p.vol, p.diasAte).pl) : '-'}
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Tabela>
      <Text fontSize="xs" color="fg.muted">
        Strike efetivo: {p ? numero(strikeEfetivo(lista, estado.strike, S), 2) : '-'}
      </Text>

      {p && !vazio && (() => {
        const hoje = posicao(paramsPosicao(p), p.S, p.vol, p.diasAte);
        return (
          <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={3}>
            <Kpi rotulo="Delta" valor={numero(hoje.delta, 2)} />
            <Kpi rotulo="Gama" valor={numero(hoje.gama, 4)} />
            <Kpi rotulo="Theta por dia útil" valor={brl(hoje.teta)} />
            <Kpi rotulo="Vega (por 1 p.p.)" valor={brl(hoje.vega)} />
          </Grid>
        );
      })()}

      {p && !vazio && (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
          <Stack gap={2}>
            <Text fontWeight="semibold">Preço do ativo × tempo</Text>
            <Tabela>
              <Table.Header>
                <Table.Row><Table.ColumnHeader>Variação do ativo</Table.ColumnHeader><Table.ColumnHeader>P&amp;L hoje</Table.ColumnHeader><Table.ColumnHeader>No vencimento</Table.ColumnHeader></Table.Row>
              </Table.Header>
              <Table.Body>
                {[-0.1, -0.05, 0.05, 0.1].map((v) => {
                  const S2 = p.S * (1 + v);
                  const a = posicao(paramsPosicao(p), S2, p.vol, p.diasAte);
                  const c = posicao(paramsPosicao(p), S2, p.vol, 0);
                  return (
                    <Table.Row key={v}>
                      <Table.Cell>{sinal(Math.round(v * 100))}% ({brl(S2)})</Table.Cell>
                      <Table.Cell color={corValor(a.pl)}>{brl(a.pl)}</Table.Cell>
                      <Table.Cell color={corValor(c.pl)}>{brl(c.pl)}</Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Tabela>
          </Stack>
          <Stack gap={2}>
            <Text fontWeight="semibold">Variação da volatilidade</Text>
            <Tabela>
              <Table.Header>
                <Table.Row><Table.ColumnHeader>Volatilidade</Table.ColumnHeader><Table.ColumnHeader>P&amp;L hoje</Table.ColumnHeader><Table.ColumnHeader>No vencimento</Table.ColumnHeader></Table.Row>
              </Table.Header>
              <Table.Body>
                {[-5, 5].map((d) => {
                  const vol = Math.max(0.01, p.vol + d / 100);
                  const a = posicao(paramsPosicao(p), p.S, vol, p.diasAte);
                  const c = posicao(paramsPosicao(p), p.S, vol, 0);
                  return (
                    <Table.Row key={d}>
                      <Table.Cell>{sinal(d)} p.p. ({numero(vol * 100, 1)}%)</Table.Cell>
                      <Table.Cell color={corValor(a.pl)}>{brl(a.pl)}</Table.Cell>
                      <Table.Cell color={corValor(c.pl)}>{brl(c.pl)}</Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Tabela>
          </Stack>
        </Grid>
      )}
    </Stack>
  );
};

export { SimuladorPosicao };
