import { Link as RouterLink, Outlet } from 'react-router';
import { Box, Container, Flex, Link, Text } from '@chakra-ui/react';
import { ITENS_MENU } from '../lib/navegacao';

const Layout = () => (
  <Flex direction="column" minH="100vh">
    <Box as="nav" borderBottomWidth="1px" py={3}>
      <Container maxW="1040px">
        <Flex gap={5} align="center" wrap="wrap">
          <Text fontWeight="bold">Renda Plus Analyser</Text>
          {ITENS_MENU.map((item) => (
            <Link key={item.caminho} asChild fontWeight="medium">
              <RouterLink to={item.caminho}>{item.rotulo}</RouterLink>
            </Link>
          ))}
        </Flex>
      </Container>
    </Box>

    <Container maxW="1040px" py={8} flex="1">
      <Outlet />
    </Container>

    <Box as="footer" borderTopWidth="1px" py={4}>
      <Container maxW="1040px">
        <Text fontSize="sm" color="fg.muted">
          Conteúdo educacional. Não é recomendação de investimento. Dados digitados ficam salvos só neste navegador.
        </Text>
      </Container>
    </Box>
  </Flex>
);

export { Layout };
