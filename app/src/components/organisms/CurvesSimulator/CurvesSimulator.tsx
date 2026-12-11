import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import { LuActivity, LuCalendarDays, LuClock, LuPlus } from 'react-icons/lu';
import { DataSimuladaSlider } from './DataSimuladaSlider/DataSimuladaSlider';
import { VolatilidadeSlider } from './VolatilidadeSlider/VolatilidadeSlider';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { Collapsible } from '../../molecules/Collapsible/Collapsible';
import { CurveRow } from './CurveRow/CurveRow';
import { DESCRICAO_DA_TABELA, type CurvesSimulatorProps } from './types/CurvesSimulator.types';
import { useCurvesSimulator } from './hooks/useCurvesSimulator';


// Gráfico de curvas (payoff, delta, theta), com as curvas editáveis em cartões, como no simulador original
const CurvesSimulator = (props: CurvesSimulatorProps) => {
  const { p, modo, onModo, curvas } = props;
  const { deslocamento, setDeslocamento, totalDias, volPct, setVolEscolhidaPct, grafico, alterar, adicionar, remover } = useCurvesSimulator(props);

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
        <VolatilidadeSlider key={p.vol} valor={volPct} onSoltar={setVolEscolhidaPct} />
      )}
      {modo === 'tempo' && (
        <DataSimuladaSlider
          key={`${props.dataInicial}-${totalDias}`}
          dataInicial={props.dataInicial}
          totalDias={totalDias}
          valor={Math.min(deslocamento, totalDias)}
          onSoltar={setDeslocamento}
        />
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
              onRemover={() => remover(i)}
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
