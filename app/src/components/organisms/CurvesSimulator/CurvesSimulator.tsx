import { Box, Button, Flex, Grid, Input, Stack, Text } from '@chakra-ui/react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { CURVE_COLORS, TYPE_NAMES, EXPIRATIONS, diasDoVencimento, type SavedCurve } from '../../../lib/simulator';
import { curveDefinitions, curvePoints, type SimulatorMode, type PricingParams } from '../../../lib/simulator';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { Select } from '../../atoms/Select/Select';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';

type Props = {
  p: PricingParams;
  modo: SimulatorMode;
  onModo: (m: SimulatorMode) => void;
  curvas: SavedCurve[];
  onCurvas: (c: SavedCurve[]) => void;
};

// Gráfico de curvas (payoff, delta, theta), com as curvas editáveis em cartões, como no simulador original
const CurvesSimulator = ({ p, modo, onModo, curvas, onCurvas }: Props) => {
  const defs = curveDefinitions(modo, p, curvas);
  const grafico = defs.map((d) => ({ cor: d.cor, nome: d.nome, pontos: curvePoints(p, d) }));

  const alterar = (i: number, parcial: Partial<SavedCurve>) =>
    onCurvas(curvas.map((c, idx) => (idx === i ? { ...c, ...parcial } : c)));

  const adicionar = () =>
    onCurvas([...curvas, { ver: true, cor: CURVE_COLORS[curvas.length % CURVE_COLORS.length], tipo: 'pl', data: 'hoje', vol: '' }]);

  return (
    <Stack gap={4}>
      <SegmentedControl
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
        <Collapsible titulo="Curvas do gráfico" aberto>
        <Stack gap={3}>
          <Flex gap={3} wrap="wrap" align="center" justify="space-between">
            <Text fontSize="sm" color="fg.muted">Cada curva mostra um tipo de resultado em uma data.</Text>
            <Button colorPalette="pastelGreen" size="sm" variant="outline" onClick={adicionar}>
              <LuPlus /> Adicionar curva
            </Button>
          </Flex>
          {curvas.map((c, i) => (
            <Box key={i} borderWidth="1px" rounded="md" p={3}>
              <Flex justify="space-between" align="center" mb={3} gap={3}>
                <Flex gap={3} align="center">
                  <Text fontWeight="semibold">Curva {i + 1}</Text>
                  <CheckboxField marcado={c.ver} onMudar={(ver) => alterar(i, { ver })} rotulo="Mostrar no gráfico" nomeAcessivel={`Ver curva ${i + 1}`} />
                  <Input type="color" size="sm" w="40px" h="28px" p={0} value={c.cor} onChange={(e) => alterar(i, { cor: e.target.value })} aria-label={`Cor da curva ${i + 1}`} />
                </Flex>
                <Button size="xs" variant="ghost" colorPalette="red" aria-label={`Remover curva ${i + 1}`} onClick={() => onCurvas(curvas.filter((_, idx) => idx !== i))}>
                  <LuTrash2 />
                </Button>
              </Flex>
              <Grid templateColumns={{ base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }} gap={3} alignItems="end">
                <Select rotulo="Tipo" mostrarRotulo largura="100%" value={c.tipo} onChange={(v) => alterar(i, { tipo: v as SavedCurve['tipo'] })}>
                  {Object.entries(TYPE_NAMES).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </Select>
                <Select rotulo="Data" mostrarRotulo largura="100%" value={c.data} onChange={(v) => alterar(i, { data: v })}>
                  <option value="hoje">Hoje</option>
                  {EXPIRATIONS.map((d) => (
                    <option key={d} value={d}>{d} · {diasDoVencimento(d)} d.u.</option>
                  ))}
                </Select>
                <NumberField rotulo="Volatilidade (%)" casas={1} valor={c.vol} onMudar={(vol) => alterar(i, { vol })} placeholder="implícita" />
              </Grid>
            </Box>
          ))}
        </Stack>
        </Collapsible>
      )}

      <LineChart curvas={grafico} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
      <Text fontSize="xs" color="fg.muted">Linha vertical: cotação atual.</Text>
    </Stack>
  );
};

export { CurvesSimulator };
