import { Button, Flex, Input, Stack, Text, Table } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { CORES_CURVAS, NOME_TIPO, VENCIMENTOS, type CurvaSalva } from '../../../lib/simulador';
import { definicoesCurvas, pontosCurva, type ModoSimulador, type ParamsCalc } from '../../../lib/simulador';
import { GraficoLinhas } from '../../molecules/GraficoLinhas/GraficoLinhas';
import { Segmentado } from '../../molecules/Segmentado/Segmentado';
import { Select } from '../../atoms/Select/Select';
import { Tabela } from '../../atoms/Tabela/Tabela';

type Props = {
  p: ParamsCalc;
  modo: ModoSimulador;
  onModo: (m: ModoSimulador) => void;
  curvas: CurvaSalva[];
  onCurvas: (c: CurvaSalva[]) => void;
};

// Gráfico de curvas (payoff, delta, theta) com tabela editável das curvas, como no simulador original
const SimuladorCurvas = ({ p, modo, onModo, curvas, onCurvas }: Props) => {
  const defs = definicoesCurvas(modo, p, curvas);
  const grafico = defs.map((d) => ({ cor: d.cor, nome: d.nome, pontos: pontosCurva(p, d) }));

  const alterar = (i: number, parcial: Partial<CurvaSalva>) =>
    onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  return (
    <Stack gap={4}>
      <Segmentado
        rotulo="Modo do gráfico"
        valor={modo}
        onChange={onModo}
        opcoes={[
          { valor: 'datas', rotulo: 'Datas relevantes' },
          { valor: 'tempo', rotulo: 'Passagem do tempo' },
          { valor: 'vol', rotulo: 'Variação da volatilidade' },
        ]}
      />

      {modo === 'datas' && (
        <>
          <Flex gap={2}>
            <Button size="sm" variant="outline" onClick={() => onCurvas([...curvas, { ver: true, cor: CORES_CURVAS[curvas.length % CORES_CURVAS.length], tipo: 'pl', data: 'hoje', vol: '' }])}>
              <LuPlus /> Curva
            </Button>
          </Flex>
          <Tabela>
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader />
                <Table.ColumnHeader>Ver</Table.ColumnHeader>
                <Table.ColumnHeader>Cor</Table.ColumnHeader>
                <Table.ColumnHeader>Tipo</Table.ColumnHeader>
                <Table.ColumnHeader>Data</Table.ColumnHeader>
                <Table.ColumnHeader>Vol. (%)</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {curvas.map((c, i) => (
                <Table.Row key={i}>
                  <Table.Cell>
                    <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover curva ${i + 1}`} onClick={() => onCurvas(curvas.filter((_, idx) => idx !== i))}>
                      <LuTrash2 />
                    </Button>
                  </Table.Cell>
                  <Table.Cell><input type="checkbox" checked={c.ver} onChange={(e) => alterar(i, { ver: e.target.checked })} aria-label={`Ver curva ${i + 1}`} /></Table.Cell>
                  <Table.Cell><input type="color" value={c.cor} onChange={(e) => alterar(i, { cor: e.target.value })} aria-label={`Cor da curva ${i + 1}`} style={{ width: 40, height: 28 }} /></Table.Cell>
                  <Table.Cell>
                    <Select value={c.tipo} onChange={(v) => alterar(i, { tipo: v as CurvaSalva['tipo'] })} rotulo={`Tipo da curva ${i + 1}`}>
                      {Object.entries(NOME_TIPO).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </Select>
                  </Table.Cell>
                  <Table.Cell>
                    <Select value={c.data} onChange={(v) => alterar(i, { data: v })} rotulo={`Data da curva ${i + 1}`}>
                      <option value="hoje">Hoje</option>
                      {VENCIMENTOS.map(([d, du]) => (
                        <option key={d} value={d}>{d} - {du} d.u.</option>
                      ))}
                    </Select>
                  </Table.Cell>
                  <Table.Cell>
                    <Input size="sm" type="number" step="0.5" value={c.vol} placeholder="implícita" onChange={(e) => alterar(i, { vol: e.target.value })} aria-label={`Volatilidade da curva ${i + 1}`} />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Tabela>
        </>
      )}

      <GraficoLinhas curvas={grafico} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
      <Text fontSize="xs" color="fg.muted">Linha vertical: cotação atual.</Text>
    </Stack>
  );
};

export { SimuladorCurvas };
