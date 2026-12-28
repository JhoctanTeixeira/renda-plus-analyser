import { Flex } from '@chakra-ui/react';
import { AnchorSection } from '../components/molecules/AnchorSection/AnchorSection';
import { ImportedOptionsSection } from '../components/organisms/ImportedOptionsSection/ImportedOptionsSection';

// Página das opções importadas da planilha da B3, com busca, filtros e ordenação
const OptionsPage = () => (
  <Flex direction="column" gap={{ base: 6, md: 5 }}>
    <AnchorSection id="opcoes" semCartao>
      <ImportedOptionsSection />
    </AnchorSection>
  </Flex>
);

export { OptionsPage };
