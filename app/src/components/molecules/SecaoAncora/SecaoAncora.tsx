import { Box } from '@chakra-ui/react';
import type { ReactNode } from 'react';

type SecaoAncoraProps = {
  id: string;
  children: ReactNode;
};

// Bloco de uma seção da página única, alcançável pelo menu
const SecaoAncora = ({ id, children }: SecaoAncoraProps) => (
  <Box as="section" id={id} scrollMarginTop="72px" mb={14} pb={6} borderBottomWidth="1px">
    {children}
  </Box>
);

export { SecaoAncora };
