import { Card } from '@chakra-ui/react';
import type { AnchorSectionProps } from './types/AnchorSection.types';

// Cartão de uma seção da página única, alcançável pelo menu
const AnchorSection = ({ id, children, largura = 'inteira', semPadding = false }: AnchorSectionProps) => (
  <Card.Root
    as="section"
    id={id}
    scrollMarginTop={{ base: "130px", md: "72px" }}
    variant="outline"
    rounded="xl"
    shadow="brilhoVerde"
    borderTopWidth="2px"
    borderTopColor="pastelGreen.solid"
    minW={0}
    gridColumn={{
      base: '1 / -1',
      md: largura === 'metade' ? 'auto' : '1 / -1',
      '2xl': largura === 'inteira' ? '1 / -1' : 'auto',
    }}
  >
    <Card.Body gap={{ base: 2, md: 2 }} p={semPadding ? 0 : { base: 3, md: 2 }}>
      {children}
    </Card.Body>
  </Card.Root>
);

export { AnchorSection };

export type { AnchorSectionProps } from './types/AnchorSection.types';
