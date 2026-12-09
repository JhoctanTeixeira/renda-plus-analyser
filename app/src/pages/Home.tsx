import { useState } from 'react';
import { Flex, Grid } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { PutGuide } from '../components/organisms/PutGuide/PutGuide';
import { BollingerChart } from '../components/organisms/BollingerChart/BollingerChart';
import { Simulator } from '../components/organisms/Simulator/Simulator';
import { OperationsTable } from '../components/organisms/OperationsTable/OperationsTable';
import { EarningsSummary } from '../components/organisms/EarningsSummary/EarningsSummary';
import { ReturnCalculator } from '../components/organisms/ReturnCalculator/ReturnCalculator';
import { WealthProjection } from '../components/organisms/WealthProjection/WealthProjection';
import { ContextoValoresSimulacao, VALORES_VAZIOS, type ValoresSimulacao } from '../lib/valoresSimulacao';

// Página única: o guia fica no topo, em largura toda; abaixo, os cards em grade ("ultrawide" fica lado a lado a partir de 2xl).
const Home = () => {
  const [valores, setValores] = useState<ValoresSimulacao>(VALORES_VAZIOS);
  return (
    <ContextoValoresSimulacao.Provider value={{ valores, publicar: setValores }}>
      <Flex direction="column" gap={5}>
        <AnchorSection id="guia"><PutGuide /></AnchorSection>
        <Grid templateColumns={{ base: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }} gap={5}>
          <AnchorSection id="grafico" largura="ultrawide"><BollingerChart /></AnchorSection>
          <AnchorSection id="simulador" largura="ultrawide"><Simulator /></AnchorSection>
          <AnchorSection id="calculadora"><ReturnCalculator /></AnchorSection>
          <AnchorSection id="operacoes"><OperationsTable /></AnchorSection>
          <AnchorSection id="ganhos" largura="ultrawide"><EarningsSummary /></AnchorSection>
          <AnchorSection id="projecao" largura="ultrawide"><WealthProjection /></AnchorSection>
        </Grid>
      </Flex>
    </ContextoValoresSimulacao.Provider>
  );
};

export { Home };
