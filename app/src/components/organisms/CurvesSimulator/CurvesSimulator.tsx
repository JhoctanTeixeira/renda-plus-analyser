import { Button, Flex, Stack, Text } from '@chakra-ui/react';
import { LuActivity, LuCalendarDays, LuClock, LuPlus } from 'react-icons/lu';
import { DataSimuladaSlider } from './DataSimuladaSlider/DataSimuladaSlider';
import { VolatilidadeSlider } from './VolatilidadeSlider/VolatilidadeSlider';
import { CurvesTable } from './CurvesTable/CurvesTable';
import { LineChart } from '../../molecules/LineChart/LineChart';
import { SegmentedControl } from '../../molecules/SegmentedControl/SegmentedControl';
import { DESCRICAO_DA_TABELA, type CurvesSimulatorProps } from './types/CurvesSimulator.types';
import { useCurvesSimulator } from './hooks/useCurvesSimulator';

// Gráfico de curvas (payoff, delta, theta). As curvas são editadas numa tabela, com a volatilidade de cada opção
const CurvesSimulator = (props: CurvesSimulatorProps) => {
  const { mercado, modo, onModo, curvas } = props;
  const {
    deslocamento,
    setDeslocamento,
    totalDias,
    volMedia,
    volPct,
    setVolEscolhidaPct,
    grafico,
    rotulosDasOpcoes,
    alterar,
    alterarVolDaCurva,
    adicionar,
    remover,
  } = useCurvesSimulator(props);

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

      {modo === 'vol' && <VolatilidadeSlider key={volMedia} valor={volPct} onSoltar={setVolEscolhidaPct} />}
      {modo === 'tempo' && (
        <DataSimuladaSlider
          key={`${props.dataInicial}-${totalDias}`}
          dataInicial={props.dataInicial}
          totalDias={totalDias}
          valor={Math.min(deslocamento, totalDias)}
          onSoltar={setDeslocamento}
        />
      )}

      <LineChart curvas={grafico} minS={mercado.S * 0.6} maxS={mercado.S * 1.4} precoAtual={mercado.S} />

      <Stack gap={3}>
        <Flex gap={3} wrap="wrap" align="center" justify="space-between">
          <Text fontSize="sm" color="fg.muted">
            {DESCRICAO_DA_TABELA[modo]}
          </Text>
          <Button colorPalette="pastelGreen" size="sm" variant="outline" w={{ base: '100%', sm: 'auto' }} onClick={adicionar}>
            <LuPlus /> Adicionar curva
          </Button>
        </Flex>
        <CurvesTable
          curvas={curvas}
          rotulosDasOpcoes={rotulosDasOpcoes}
          modo={modo}
          onAlterar={alterar}
          onAlterarVol={alterarVolDaCurva}
          onRemover={remover}
        />
      </Stack>
    </Stack>
  );
};

export { CurvesSimulator };
