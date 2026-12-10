import { useState } from 'react';
import { Box, Button, Flex, Grid, Input, Stack, Text } from '@chakra-ui/react';
import { LuActivity, LuCalendarDays, LuClock, LuPlus, LuTrash2 } from 'react-icons/lu';
import { CURVE_COLORS, TYPE_NAMES, opcoesVencimento, type SavedCurve } from '../../../lib/simulator';
import { DATA_DO_CONTROLE, curveDefinitions, curvePoints, type SimulatorMode, type PricingParams } from '../../../lib/simulator';
import { diasCorridosEntre, diasUteisEntre, somarDiasCorridos } from '../../../lib/diasUteis';
import { SliderField } from '../../atoms/SliderField/SliderField';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { NumberField } from '../../atoms/NumberField/NumberField';
import { CheckboxField } from '../../atoms/CheckboxField/CheckboxField';
import { Select } from '../../atoms/Select/Select';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';

// Texto da tabela de curvas, conforme o modo, para explicar o que cada linha faz
const DESCRICAO_DA_TABELA: Record<SimulatorMode, string> = {
  datas: 'Cada curva mostra um tipo de resultado em uma data da tabela.',
  tempo: 'Linhas com "Data do controle" seguem o controle deslizante acima. As outras ficam na data escolhida na linha.',
  vol: 'Linhas com volatilidade em branco seguem o controle deslizante acima. Com volatilidade digitada, ficam fixas nela.',
};

type Props = {
  p: PricingParams;
  modo: SimulatorMode;
  onModo: (m: SimulatorMode) => void;
  curvas: SavedCurve[];
  onCurvas: (c: SavedCurve[]) => void;
  // Data de início do controle de tempo (último negócio da opção ou hoje) e vencimento, dd/mm/aaaa
  dataInicial: string;
  venc: string;
};

// Gráfico de curvas (payoff, delta, theta), com as curvas editáveis em cartões, como no simulador original
const CurvesSimulator = ({ p, modo, onModo, curvas, onCurvas, dataInicial, venc }: Props) => {
  // Dias corridos depois da data inicial, escolhidos no controle de tempo
  const [deslocamento, setDeslocamento] = useState(0);
  const totalDias = diasCorridosEntre(dataInicial, venc);
  const dataEscolhida = somarDiasCorridos(dataInicial, Math.min(deslocamento, totalDias));
  const restanteEscolhido = diasUteisEntre(dataEscolhida, venc);
  // Volatilidade escolhida no controle de volatilidade, começando na volatilidade atual da posição
  const [volEscolhidaPct, setVolEscolhidaPct] = useState<number | null>(null);
  const volPct = volEscolhidaPct ?? Math.round(p.vol * 100);
  const defs = curveDefinitions(modo, p, curvas, restanteEscolhido, volPct / 100);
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
        somenteIconeNoMobile
        opcoes={[
          { valor: 'datas', rotulo: 'Datas relevantes', icone: <LuCalendarDays /> },
          { valor: 'tempo', rotulo: 'Passagem do tempo', icone: <LuClock /> },
          { valor: 'vol', rotulo: 'Variação da volatilidade', icone: <LuActivity /> },
        ]}
      />

      {modo === 'vol' && (
        <SliderField valor={volPct} onMudar={setVolEscolhidaPct} min={5} max={80} step={1} rotulo={`Volatilidade escolhida: ${volPct}%`} />
      )}
      {modo === 'tempo' && (
        <SliderField valor={Math.min(deslocamento, totalDias)} onMudar={setDeslocamento} min={0} max={totalDias} step={1} rotulo={`Data simulada: ${dataEscolhida}`} />
      )}

      <Collapsible titulo="Curvas do gráfico" destaque>
        <Stack gap={3}>
          <Flex gap={3} wrap="wrap" align="center" justify="space-between">
            <Text fontSize="sm" color="fg.muted">{DESCRICAO_DA_TABELA[modo]}</Text>
            <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={adicionar}>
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
                <Select rotulo="Tipo" mostrarRotulo largura="100%" value={c.tipo} onChange={(v) => alterar(i, { tipo: v as SavedCurve['tipo'] })}
                  opcoes={Object.entries(TYPE_NAMES).map(([valor, rotulo]) => ({ valor, rotulo }))} />
                <Select rotulo="Data" mostrarRotulo largura="100%" value={c.data} onChange={(v) => alterar(i, { data: v })}
                  opcoes={[{ valor: 'hoje', rotulo: 'Hoje' }, { valor: DATA_DO_CONTROLE, rotulo: 'Data do controle (passagem do tempo)' }, ...opcoesVencimento()]} />
                <NumberField rotulo="Volatilidade (%)" casas={1} valor={c.vol} onMudar={(vol) => alterar(i, { vol })} placeholder={modo === 'vol' ? 'do controle' : 'implícita'} />
              </Grid>
            </Box>
          ))}
        </Stack>
      </Collapsible>

      <LineChart curvas={grafico} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
      <Text fontSize="xs" color="fg.muted">Linha vertical: cotação atual.</Text>
    </Stack>
  );
};

export { CurvesSimulator };
