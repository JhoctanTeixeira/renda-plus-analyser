import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { OperationsTable } from '../components/organisms/OperationsTable/OperationsTable';

// Página exclusiva das operações: a tabela de operações ocupa a largura toda
const OperationsPage = () => (
  <AnchorSection id="operacoes">
    <OperationsTable />
  </AnchorSection>
);

export { OperationsPage };
