import { Flex } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { PutGuide } from '../components/organisms/PutGuide/PutGuide';

// Página do guia: o passo a passo da PUT coberta, em uma aba própria
const GuidePage = () => (
  <Flex direction="column" gap={{ base: 6, md: 5 }}>
    <AnchorSection id="guia" semCartao>
      <PutGuide />
    </AnchorSection>
  </Flex>
);

export { GuidePage };
