import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { WealthProjection } from '../components/organisms/WealthProjection/WealthProjection';

// Página exclusiva da projeção: a projeção de patrimônio ocupa a largura toda
const ProjectionPage = () => (
  <AnchorSection id="projecao" semCartao>
    <WealthProjection />
  </AnchorSection>
);

export { ProjectionPage };
