import type { ReactNode } from 'react';
import { Box, Button, Container, Flex, Link, Text } from '@chakra-ui/react';
import { LuMoon, LuSun } from 'react-icons/lu';
import { COR_FUNDO } from '../lib/constants';
import { MENU_ITEMS } from '../lib/navigation';
import { useModo } from '../lib/useModo';

type LayoutProps = { children: ReactNode };

// Cabeçalho com o menu de âncoras, a troca de modo e o rodapé
const Layout = ({ children }: LayoutProps) => {
  const { modo, alternar } = useModo();
  return (
    <Flex direction="column" minH="100vh">
      <Box as="nav" position="sticky" top={0} zIndex={10} borderBottomWidth="1px" py={3} bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          <Flex gap={{ base: 3, md: 5 }} align="center" wrap="wrap">
            <Text fontWeight="bold" mr={2}>Renda Plus Analyser</Text>
            {MENU_ITEMS.map((item) => (
              <Link key={item.ancora} href={`#${item.ancora}`} fontWeight="medium" fontSize="sm">
                {item.rotulo}
              </Link>
            ))}
            <Button colorPalette="pastelGreen"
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

      <Container maxW={{ base: '1440px', '2xl': '2240px' }} px={4} py={8} flex="1">
        {children}
      </Container>

      <Box as="footer" borderTopWidth="1px" py={4}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          <Text fontSize="sm" color="fg.muted">
            Conteúdo educacional. Não é recomendação de investimento. Dados digitados ficam salvos só neste navegador.
          </Text>
        </Container>
      </Box>
    </Flex>
  );
};

export { Layout };
