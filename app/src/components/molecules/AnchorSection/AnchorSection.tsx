import { Card } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type AnchorSectionProps = {
  id: string;
  children: ReactNode;
  // "inteira": sempre a largura toda. "metade": uma coluna a partir de md. "ultrawide": largura toda até 2xl, uma coluna a partir de 2xl.
  largura?: 'inteira' | 'metade' | 'ultrawide';
};

// Cartão de uma seção da página única, alcançável pelo menu
const AnchorSection = ({ id, children, largura = 'inteira' }: AnchorSectionProps) => (
  <Card.Root
    as="section"
    id={id}
    scrollMarginTop={{ base: "130px", md: "72px" }}
    variant="outline"
    borderTopWidth="3px"
    borderTopColor="pastelGreen.solid"
    minW={0}
    gridColumn={{
      base: '1 / -1',
      md: largura === 'metade' ? 'auto' : '1 / -1',
      '2xl': largura === 'inteira' ? '1 / -1' : 'auto',
    }}
  >
    <Card.Body gap={{ base: 4, md: 5 }} p={{ base: 4, md: 6 }}>
      {children}
    </Card.Body>
  </Card.Root>
);

export { AnchorSection };
export type { AnchorSectionProps };
