import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { EarningsSummary } from '../components/organisms/EarningsSummary/EarningsSummary';

// Página exclusiva dos ganhos: o resumo de ganhos ocupa a largura toda
const EarningsPage = () => (
  <AnchorSection id="ganhos">
    <EarningsSummary />
  </AnchorSection>
);

export { EarningsPage };
