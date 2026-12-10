import { useState } from 'react';
import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import { LuActivity, LuCalendarDays, LuClock, LuPlus } from 'react-icons/lu';
import { CURVE_COLORS, type SavedCurve } from '../../../lib/curvas';
import { type PricingParams } from '../../../lib/simulator';
import { curveDefinitions, curvePoints, type SimulatorMode } from '../../../lib/curvas';
import { diasCorridosEntre, diasUteisEntre, somarDiasCorridos } from '../../../lib/diasUteis';
import { SliderField } from '../../atoms/SliderField/SliderField';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { CurveRow } from './CurveRow';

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
        label="Modo do gráfico"
        valor={modo}
        onChange={onModo}
        somenteIconeNoMobile
        opcoes={[
          { valor: 'datas', label: 'Datas relevantes', icone: <LuCalendarDays /> },
          { valor: 'tempo', label: 'Passagem do tempo', icone: <LuClock /> },
          { valor: 'vol', label: 'Variação da volatilidade', icone: <LuActivity /> },
        ]}
      />

      {modo === 'vol' && (
        <SliderField valor={volPct} onMudar={setVolEscolhidaPct} min={5} max={80} step={1} label={`Volatilidade escolhida: ${volPct}%`} />
      )}
      {modo === 'tempo' && (
        <SliderField valor={Math.min(deslocamento, totalDias)} onMudar={setDeslocamento} min={0} max={totalDias} step={1} label={`Data simulada: ${dataEscolhida}`} />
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
            <CurveRow
              key={i}
              numero={i + 1}
              curva={c}
              modo={modo}
              onAlterar={(parcial) => alterar(i, parcial)}
              onRemover={() => onCurvas(curvas.filter((_, idx) => idx !== i))}
            />
          ))}
        </Stack>
      </Collapsible>

      <LineChart curvas={grafico} minS={p.S * 0.6} maxS={p.S * 1.4} precoAtual={p.S} />
      <Text fontSize="xs" color="fg.muted">Linha vertical: cotação atual.</Text>
    </Stack>
  );
};

export { CurvesSimulator };
