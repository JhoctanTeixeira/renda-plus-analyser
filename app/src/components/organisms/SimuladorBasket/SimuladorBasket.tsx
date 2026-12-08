import { Button, Input, Stack, Table, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { brl } from '../../../lib/numeros';
import { posicao } from '../../../lib/posicao';
import { VENCIMENTOS, type PernaSalva } from '../../../lib/simulador';
import { paramsPerna, type ParamsCalc, type ParamsPerna } from '../../../lib/simulador';
import { GraficoLinhas } from '../../molecules/GraficoLinhas/GraficoLinhas';
import { Select } from '../../atoms/Select/Select';
import { Tabela } from '../../atoms/Tabela/Tabela';

type Props = {
  p: ParamsCalc;
  pernas: PernaSalva[];
  onPernas: (pernas: PernaSalva[]) => void;
};

const corValor = (v: number) => (v > 0 ? 'green.fg' : v < 0 ? 'red.fg' : undefined);

// Várias pernas somadas num único resultado, com gráfico de hoje e no vencimento de cada perna
const SimuladorBasket = ({ p, pernas, onPernas }: Props) => {
  const params: ParamsPerna[] = pernas.map((g) => paramsPerna(g, p.S, p.r));
  const plHoje = params.map((pp) => posicao({ tipo: pp.tipo, sinal: pp.sinal, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, p.S, pp.vol, pp.du).pl);
  const total = plHoje.reduce((s, v) => s + v, 0);

  const alterar = (i: number, parcial: Partial<PernaSalva>) =>
    onPernas(pernas.map((g, idx) => (idx === i ? { ...g, ...parcial } : g)));

  // Gráfico: soma das pernas hoje e no vencimento de cada uma
  const somaEm = (dias: (pp: ParamsPerna) => number) => (S: number) =>
    params.reduce((s, pp) => s + posicao({ tipo: pp.tipo, sinal: pp.sinal, K: pp.K, qtd: pp.qtd, entrada: pp.entrada, r: pp.r }, S, pp.vol, dias(pp)).pl, 0);
  const curvasHoje = { cor: '#2962ff', nome: 'Hoje', pontos: [] as { S: number; v: number }[] };
  const curvasVenc = { cor: '#089981', nome: 'No vencimento de cada perna', pontos: [] as { S: number; v: number }[] };
  const minS = p.S * 0.6;
  const maxS = p.S * 1.4;
  for (let i = 0; i <= 80; i++) {
    const S = minS + ((maxS - minS) * i) / 80;
    curvasHoje.pontos.push({ S, v: somaEm((pp) => pp.du)(S) });
    curvasVenc.pontos.push({ S, v: somaEm(() => 0)(S) });
  }

  return (
    <Stack gap={4}>
      <Button size="sm" variant="outline" onClick={() => onPernas([...pernas, { cv: 'venda', qtd: 200, tipo: 'put', venc: '19/02/2027', strike: 37.48, entrada: 0.75, vol: '' }])} alignSelf="flex-start">
        <LuPlus /> Perna
      </Button>
      {pernas.length === 0 ? (
        <Text fontSize="sm" color="fg.muted">Adicione ao menos uma perna.</Text>
      ) : (
        <Tabela minW="1000px">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader />
              <Table.ColumnHeader>C/V</Table.ColumnHeader>
              <Table.ColumnHeader>Qtd</Table.ColumnHeader>
              <Table.ColumnHeader>Tipo</Table.ColumnHeader>
              <Table.ColumnHeader>Vencimento</Table.ColumnHeader>
              <Table.ColumnHeader>Strike</Table.ColumnHeader>
              <Table.ColumnHeader>Entrada</Table.ColumnHeader>
              <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
              <Table.ColumnHeader>P&amp;L hoje</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {pernas.map((g, i) => (
              <Table.Row key={i}>
                <Table.Cell>
                  <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover perna ${i + 1}`} onClick={() => onPernas(pernas.filter((_, idx) => idx !== i))}>
                    <LuTrash2 />
                  </Button>
                </Table.Cell>
                <Table.Cell>
                  <Select value={g.cv} onChange={(v) => alterar(i, { cv: v as PernaSalva['cv'] })} rotulo={`C/V perna ${i + 1}`}>
                    <option value="venda">V</option>
                    <option value="compra">C</option>
                  </Select>
                </Table.Cell>
                <Table.Cell><Input size="sm" type="number" step="1" value={String(g.qtd)} onChange={(e) => alterar(i, { qtd: Number(e.target.value) })} aria-label={`Quantidade perna ${i + 1}`} /></Table.Cell>
                <Table.Cell>
                  <Select value={g.tipo} onChange={(v) => alterar(i, { tipo: v as PernaSalva['tipo'] })} rotulo={`Tipo perna ${i + 1}`}>
                    <option value="put">PUT</option>
                    <option value="call">CALL</option>
                  </Select>
                </Table.Cell>
                <Table.Cell>
                  <Select value={g.venc} onChange={(v) => alterar(i, { venc: v })} rotulo={`Vencimento perna ${i + 1}`}>
                    {VENCIMENTOS.map(([d, du]) => (
                      <option key={d} value={d}>{d} - {du} d.u.</option>
                    ))}
                  </Select>
                </Table.Cell>
                <Table.Cell><Input size="sm" type="number" step="0.01" value={String(g.strike)} onChange={(e) => alterar(i, { strike: Number(e.target.value) })} aria-label={`Strike perna ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input size="sm" type="number" step="0.01" value={String(g.entrada)} onChange={(e) => alterar(i, { entrada: Number(e.target.value) })} aria-label={`Entrada perna ${i + 1}`} /></Table.Cell>
                <Table.Cell><Input size="sm" type="number" step="0.5" value={g.vol} placeholder="implícita" onChange={(e) => alterar(i, { vol: e.target.value })} aria-label={`Volatilidade perna ${i + 1}`} /></Table.Cell>
                <Table.Cell color={corValor(plHoje[i])}>{brl(plHoje[i])}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={8}>Total hoje</Table.Cell>
              <Table.Cell color={corValor(total)}>{brl(total)}</Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Tabela>
      )}
      {pernas.length > 0 && <GraficoLinhas curvas={[curvasHoje, curvasVenc]} minS={minS} maxS={maxS} precoAtual={p.S} />}
    </Stack>
  );
};

export { SimuladorBasket };
