import type { ReactNode } from 'react';
import { Box, Button, Container, Flex, Link, Text } from '@chakra-ui/react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { ITENS_MENU } from '../lib/navegacao';
import { useModo } from '../lib/useModo';

type LayoutProps = { children: ReactNode };

// Cabeçalho com o menu de âncoras, a troca de modo e o rodapé
const Layout = ({ children }: LayoutProps) => {
  const { modo, alternar } = useModo();
  return (
    <Flex direction="column" minH="100vh">
      <Box as="nav" position="sticky" top={0} zIndex={10} borderBottomWidth="1px" py={3} backdropFilter="blur(6px)">
        <Container maxW="1040px">
          <Flex gap={5} align="center" wrap="wrap">
            <Text fontWeight="bold" mr={2}>Renda Plus Analyser</Text>
            {ITENS_MENU.map((item) => (
              <Link key={item.ancora} href={`#${item.ancora}`} fontWeight="medium" fontSize="sm">
                {item.rotulo}
              </Link>
            ))}
            <Button
              ml="auto"
              size="sm"
              variant="outline"
              aria-label={modo === 'escuro' ? 'Usar modo claro' : 'Usar modo escuro'}
              onClick={alternar}
            >
              {modo === 'escuro' ? <LuSun /> : <LuMoon />}
              {modo === 'escuro' ? 'Claro' : 'Escuro'}
            </Button>
          </Flex>
        </Container>
      </Box>

      <Container maxW="1040px" py={8} flex="1">
        {children}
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
};

export { Layout };
