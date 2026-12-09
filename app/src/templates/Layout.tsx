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
      <Box as="nav" position="sticky" top={0} zIndex={10} borderBottomWidth="1px" py={2} bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          {/* Celular: título e modo na primeira linha, menu rolável embaixo. Desktop: tudo numa linha. */}
          <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} gap={{ base: 2, md: 4 }}>
            <Flex display={{ base: 'flex', md: 'contents' }} justify="space-between" align="center" gap={3} minW={0}>
              <Text fontWeight="bold" fontSize={{ base: 'sm', md: 'md' }} truncate order={{ md: 0 }}>
                Renda Plus Analyser
              </Text>
              <Button
                colorPalette="pastelGreen"
                order={{ md: 2 }}
                flexShrink={0}
                size="sm"
                variant="outline"
                aria-label={modo === 'escuro' ? 'Usar modo claro' : 'Usar modo escuro'}
                onClick={alternar}
              >
                {modo === 'escuro' ? <LuSun /> : <LuMoon />}
                <Text as="span" hideBelow="sm" ml={1}>
                  {modo === 'escuro' ? 'Claro' : 'Escuro'}
                </Text>
              </Button>
            </Flex>
            <Flex
              as="ul"
              listStyleType="none"
              flex="1"
              minW={0}
              order={{ md: 1 }}
              justify={{ md: 'center' }}
              gap={{ base: 4, md: 5 }}
              overflowX="auto"
              whiteSpace="nowrap"
              css={{ scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
            >
              {MENU_ITEMS.map((item) => (
                <Box as="li" key={item.ancora} flexShrink={0}>
                  <Link href={`#${item.ancora}`} fontWeight="medium" fontSize="sm" py={1} display="inline-block">
                    {item.rotulo}
                  </Link>
                </Box>
              ))}
            </Flex>
          </Flex>
        </Container>
      </Box>

      <Container maxW={{ base: '1440px', '2xl': '2240px' }} px={4} py={8} flex="1">
        {children}
      </Container>

      <Box as="footer" borderTopWidth="1px" py={4}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          <Text fontSize="sm" color="fg.muted" textAlign={{ base: 'center', md: 'left' }}>
            Conteúdo educacional. Não é recomendação de investimento. Dados digitados ficam salvos só neste navegador.
          </Text>
        </Container>
      </Box>
    </Flex>
  );
};

export { Layout };
