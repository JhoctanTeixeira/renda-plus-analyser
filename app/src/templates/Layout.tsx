import { useEffect, type ReactNode } from 'react';
import { Box, Button, Container, Flex, Grid, Image, Link, Stack, Text } from '@chakra-ui/react';
import { useLocation } from 'react-router';
import { LuGithub, LuLinkedin, LuMoon, LuSun } from 'react-icons/lu';
import { MenuLink } from '../components/molecules/MenuLink/MenuLink';
import { AUTOR, COR_FUNDO } from '../lib/constants';
import { MENU_ITEMS } from '../lib/navigation';
import { useColorMode } from '../lib/useColorMode';

type LayoutProps = { children: ReactNode };

const ANO_ATUAL = new Date().getFullYear();

// Cabeçalho com o menu, a troca de modo e o rodapé
const Layout = ({ children }: LayoutProps) => {
  const { modo, alternar } = useColorMode();
  const { pathname, hash } = useLocation();

  // Ao trocar de página, volta ao topo; ao ir para uma âncora da Home, rola até a seção
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView();
        return;
      }
      window.scrollTo({ top: 0 });
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname, hash]);
  return (
    <Flex direction="column" minH="100vh">
      <Box as="nav" position="sticky" top={0} zIndex={10} borderBottomWidth="1px" py={2} bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          {/* Celular: título e modo na primeira linha, menu rolável embaixo. Desktop: tudo numa linha. */}
          <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'stretch', md: 'center' }} gap={{ base: 2, md: 4 }}>
            <Flex display={{ base: 'flex', md: 'contents' }} justify="space-between" align="center" gap={3} minW={0}>
              <Flex align="center" gap={2} minW={0} order={{ md: 0 }}>
                <Image src="/favicon.svg" alt="" boxSize={{ base: 6, md: 7 }} flexShrink={0} />
                <Text fontWeight="bold" fontSize={{ base: 'sm', md: 'md' }} truncate>
                  Renda Plus Analyser
                </Text>
              </Flex>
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
                <Box as="li" key={item.caminho} flexShrink={0}>
                  <MenuLink caminho={item.caminho} fontWeight="medium" fontSize="sm" py={1} display="inline-block">
                    {item.label}
                  </MenuLink>
                </Box>
              ))}
            </Flex>
          </Flex>
        </Container>
      </Box>

      <Container maxW={{ base: '1440px', '2xl': '2240px' }} px={4} py={8} flex="1">
        {children}
      </Container>

      <Box as="footer" borderTopWidth="1px" py={8} mt={8}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={8}>
            <Stack gap={3}>
              <Flex align="center" gap={2}>
                <Image src="/favicon.svg" alt="" boxSize={6} />
                <Text fontWeight="bold">Renda Plus Analyser</Text>
              </Flex>
              <Text fontSize="sm" color="fg.muted">
                Conteúdo educacional. Não é recomendação de investimento. Dados digitados ficam salvos só neste navegador.
              </Text>
            </Stack>
            <Stack gap={2} display={{ base: 'none', md: 'flex' }}>
              <Text fontWeight="semibold" fontSize="sm">Seções</Text>
              <Stack as="ul" gap={1} listStyleType="none" fontSize="sm">
                {MENU_ITEMS.map((item) => (
                  <Box as="li" key={item.caminho}>
                    <MenuLink caminho={item.caminho} color="fg.muted" _hover={{ color: 'fg' }}>{item.label}</MenuLink>
                  </Box>
                ))}
              </Stack>
            </Stack>
            <Stack gap={2}>
              <Text fontWeight="semibold" fontSize="sm">Autor</Text>
              <Text fontSize="sm" color="fg.muted">{AUTOR.nome}</Text>
              <Stack gap={1} fontSize="sm">
                {AUTOR.linkedin && (
                  <Link href={AUTOR.linkedin} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2}>
                    <LuLinkedin /> LinkedIn
                  </Link>
                )}
                <Link href={AUTOR.github} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2}>
                  <LuGithub /> GitHub
                </Link>
                <Link href={AUTOR.projeto} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2}>
                  <LuGithub /> Código do projeto
                </Link>
                <Link href={AUTOR.site} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2}>
                  Site publicado
                </Link>
              </Stack>
            </Stack>
          </Grid>
          <Text mt={8} fontSize="xs" color="fg.muted" textAlign="center">
            © {ANO_ATUAL} {AUTOR.nome}
          </Text>
        </Container>
      </Box>
    </Flex>
  );
};

export { Layout };
