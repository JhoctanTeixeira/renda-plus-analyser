import { lazy, Suspense } from 'react';
import { MarketBar } from '../components/organisms/MarketBar/MarketBar';
import { Flex, Grid } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { ReturnCalculator } from '../components/organisms/ReturnCalculator/ReturnCalculator';
import { SimulatorValuesProvider } from '../providers/SimulatorValuesProvider/SimulatorValuesProvider';
import { CarregandoBloco } from '../components/molecules/CarregandoBloco/CarregandoBloco';
// Gráfico de candles e simulador trazem bibliotecas grandes: carregam logo após a barra de mercado
const BollingerChart = lazy(() => import('../components/organisms/BollingerChart/BollingerChart').then((m) => ({ default: m.BollingerChart })));
const Simulator = lazy(() => import('../components/organisms/Simulator/Simulator').then((m) => ({ default: m.Simulator })));

// Página inicial: a barra de mercado, gráfico, simulador e calculadora. O guia, operações, ganhos e projeção têm páginas próprias.
// Os cards ficam em grade ("ultrawide" fica lado a lado a partir de 2xl).
const Home = () => (
  <SimulatorValuesProvider>
    <Flex direction="column" gap={5}>
      <MarketBar />
      <Grid templateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }} gap={5} alignItems="start">
        <AnchorSection id="grafico" largura="ultrawide" semPadding><Suspense fallback={<CarregandoBloco rotulo="Carregando gráfico" proporcao={{ base: '1/1', md: '5/2' }} />}><BollingerChart /></Suspense></AnchorSection>
        <AnchorSection id="simulador" largura="ultrawide"><Suspense fallback={<CarregandoBloco rotulo="Carregando simulador" altura={{ base: '720px', md: '640px' }} />}><Simulator /></Suspense></AnchorSection>
        <AnchorSection id="calculadora"><ReturnCalculator /></AnchorSection>
      </Grid>
    </Flex>
  </SimulatorValuesProvider>
);

export { Home };
