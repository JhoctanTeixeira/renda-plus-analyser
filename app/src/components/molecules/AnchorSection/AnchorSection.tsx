import { Box, Card } from '@chakra-ui/react';
import type { AnchorSectionProps } from './types/AnchorSection.types';

// Seção alcançável pelo menu: cartão por padrão, ou direto na página quando semCartao
const AnchorSection = ({ id, children, largura = 'inteira', semPadding = false, semCartao = false }: AnchorSectionProps) => {
  if (semCartao) {
    return (
      <Box as="section" id={id} scrollMarginTop={{ base: '130px', md: '72px' }} minW={0}>
        {children}
      </Box>
    );
  }

  return (
    <Card.Root
      as="section"
      id={id}
      scrollMarginTop={{ base: '130px', md: '72px' }}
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
};

export { AnchorSection };

export type { AnchorSectionProps } from './types/AnchorSection.types';
