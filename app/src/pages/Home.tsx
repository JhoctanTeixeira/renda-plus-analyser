import { useState } from 'react';
import { BarraMercado } from '../components/organisms/BarraMercado/BarraMercado';
import { Flex, Grid } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { BollingerChart } from '../components/organisms/BollingerChart/BollingerChart';
import { Simulator } from '../components/organisms/Simulator/Simulator';
import { ReturnCalculator } from '../components/organisms/ReturnCalculator/ReturnCalculator';
import { ContextoValoresSimulacao, VALORES_VAZIOS, type ValoresSimulacao } from '../lib/valoresSimulacao';

// Página inicial: a barra de mercado, gráfico, simulador e calculadora. O guia, operações, ganhos e projeção têm páginas próprias.
// Os cards ficam em grade ("ultrawide" fica lado a lado a partir de 2xl).
const Home = () => {
  const [valores, setValores] = useState<ValoresSimulacao>(VALORES_VAZIOS);
  return (
    <ContextoValoresSimulacao.Provider value={{ valores, publicar: setValores }}>
      <Flex direction="column" gap={5}>
        <BarraMercado />
        <Grid templateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }} gap={5} alignItems="start">
          <AnchorSection id="grafico" largura="ultrawide"><BollingerChart /></AnchorSection>
          <AnchorSection id="simulador" largura="ultrawide"><Simulator /></AnchorSection>
          <AnchorSection id="calculadora"><ReturnCalculator /></AnchorSection>
        </Grid>
      </Flex>
    </ContextoValoresSimulacao.Provider>
  );
};

export { Home };
