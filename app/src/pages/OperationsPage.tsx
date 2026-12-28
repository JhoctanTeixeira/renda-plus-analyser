import { Flex } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { EarningsSummary } from '../components/organisms/EarningsSummary/EarningsSummary';
import { OperationsTable } from '../components/organisms/OperationsTable/OperationsTable';

// Página das operações: a tabela de operações e, logo abaixo, o resumo dos ganhos (âncora #ganhos)
const OperationsPage = () => (
  <Flex direction="column" gap={{ base: 6, md: 5 }}>
    <AnchorSection id="operacoes" semCartao>
      <OperationsTable />
    </AnchorSection>
    <AnchorSection id="ganhos" semCartao>
      <EarningsSummary />
    </AnchorSection>
  </Flex>
);

export { OperationsPage };
