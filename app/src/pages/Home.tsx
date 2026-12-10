import { lazy, Suspense } from 'react';
import { BarraMercado } from '../components/organisms/BarraMercado/BarraMercado';
import { Flex, Grid } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { ReturnCalculator } from '../components/organisms/ReturnCalculator/ReturnCalculator';
import { ValoresSimulacaoProvider } from '../providers/ValoresSimulacaoProvider/ValoresSimulacaoProvider';
// Gráfico de candles e simulador trazem bibliotecas grandes: carregam logo após a barra de mercado
const BollingerChart = lazy(() => import('../components/organisms/BollingerChart/BollingerChart').then((m) => ({ default: m.BollingerChart })));
const Simulator = lazy(() => import('../components/organisms/Simulator/Simulator').then((m) => ({ default: m.Simulator })));

// Página inicial: a barra de mercado, gráfico, simulador e calculadora. O guia, operações, ganhos e projeção têm páginas próprias.
// Os cards ficam em grade ("ultrawide" fica lado a lado a partir de 2xl).
const Home = () => (
  <ValoresSimulacaoProvider>
    <Flex direction="column" gap={5}>
      <BarraMercado />
      <Grid templateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }} gap={5} alignItems="start">
        <AnchorSection id="grafico" largura="ultrawide"><Suspense fallback={null}><BollingerChart /></Suspense></AnchorSection>
        <AnchorSection id="simulador" largura="ultrawide"><Suspense fallback={null}><Simulator /></Suspense></AnchorSection>
        <AnchorSection id="calculadora"><ReturnCalculator /></AnchorSection>
      </Grid>
    </Flex>
  </ValoresSimulacaoProvider>
);

export { Home };
