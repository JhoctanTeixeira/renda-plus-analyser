import { useRolagemAoTrocarPagina } from './hooks/useRolagemAoTrocarPagina';
import { Box, Button, Container, Flex, Grid, IconButton, Image, Link, Stack, Text } from '@chakra-ui/react';
import { useLocation } from 'react-router';
import { LuGithub, LuLinkedin, LuMaximize, LuMinimize, LuMoon, LuPanelLeftClose, LuPanelLeftOpen, LuRefreshCw, LuSun } from 'react-icons/lu';
import { useTelaCheiaDaPagina } from './hooks/useTelaCheiaDaPagina';
import { usePersistido } from '../../lib/persistencia/hooks/usePersistido';
import { MenuNavegacao } from '../../components/molecules/MenuNavegacao/MenuNavegacao';
import { FaixaCotacao } from '../../components/molecules/FaixaCotacao/FaixaCotacao';
import { MenuCabecalho } from '../../components/molecules/MenuCabecalho/MenuCabecalho';
import type { MenuCabecalhoAcao } from '../../components/molecules/MenuCabecalho/types/MenuCabecalho.types';
import { useMercado } from '../../lib/mercado/hooks/useMercado';
import { AUTOR, COR_FUNDO } from '../../lib/constants';
import { useColorMode } from '../../lib/tema/hooks/useColorMode';
import type { LayoutProps } from './types/Layout.types';

const ANO_ATUAL = new Date().getFullYear();

// Cabeçalho com o menu, a troca de modo e o rodapé
const Layout = ({ children }: LayoutProps) => {
  const { modo, alternar } = useColorMode();
  const [menuRecolhido, setMenuRecolhido] = usePersistido('renda-plus-menu-recolhido-v1', false);
  const { telaCheia, suportada, alternarTelaCheia } = useTelaCheiaDaPagina();
  const { buscar } = useMercado();
  const { pathname, hash } = useLocation();

  useRolagemAoTrocarPagina(pathname, hash);

  // Ações do cabeçalho: no celular, ficam no menu sanduíche
  const acoesDoCabecalho: MenuCabecalhoAcao[] = [
    { valor: 'recarregar', label: 'Recarregar cotação e gráfico', icone: <LuRefreshCw />, onSelecionar: buscar },
    ...(suportada
      ? [{ valor: 'telaCheia', label: telaCheia ? 'Sair da tela cheia' : 'Tela cheia', icone: telaCheia ? <LuMinimize /> : <LuMaximize />, onSelecionar: alternarTelaCheia }]
      : []),
    { valor: 'modo', label: modo === 'escuro' ? 'Modo claro' : 'Modo escuro', icone: modo === 'escuro' ? <LuSun /> : <LuMoon />, onSelecionar: alternar },
  ];

  return (
    <Flex minH="100vh">
      <Box
        as="aside"
        display={{ base: 'none', md: 'block' }}
        w={menuRecolhido ? '14' : '56'}
        transition="width 0.2s ease"
        flexShrink={0}
        position="sticky"
        top={0}
        h="100vh"
        overflowY="auto"
        borderRightWidth="1px"
        px={3}
        py={5}
        bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}
      >
        <Flex align="center" justify={menuRecolhido ? 'center' : 'space-between'} gap={2} mb={6} px={menuRecolhido ? 0 : 2}>
          {!menuRecolhido && (
            <Flex align="center" gap={2} minW={0}>
              <Image src="/favicon.svg" alt="" boxSize={7} flexShrink={0} />
              <Text fontWeight="bold" truncate>Renda Plus Analyser</Text>
            </Flex>
          )}
          <IconButton
            variant="ghost"
            size="sm"
            flexShrink={0}
            aria-label={menuRecolhido ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!menuRecolhido}
            onClick={() => setMenuRecolhido((recolhido) => !recolhido)}
          >
            {menuRecolhido ? <LuPanelLeftOpen /> : <LuPanelLeftClose />}
          </IconButton>
        </Flex>
        <MenuNavegacao orientacao="lateral" recolhido={menuRecolhido} />
      </Box>

      <Flex direction="column" flex="1" minW={0}>
        <Box as="header" position="sticky" top={0} zIndex={30} borderBottomWidth="1px" py={2} px={4} bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
          {/* Celular: logo, faixa de cotação e modo na mesma linha. Desktop: a faixa fica centralizada entre o título e o modo */}
          <Flex align="center" gap={3} minW={0}>
            <Image src="/favicon.svg" alt="" boxSize={6} flexShrink={0} display={{ base: 'block', md: 'none' }} />
            <Flex flex="1" minW={0} justify="center">
              <FaixaCotacao />
            </Flex>
            <Flex display={{ base: 'none', md: 'flex' }} align="center" gap={3} flexShrink={0}>
              <IconButton
                colorPalette="pastelGreen"
                flexShrink={0}
                size="sm"
                variant="outline"
                aria-label="Recarregar cotação e gráfico"
                title="Recarregar cotação e gráfico"
                onClick={buscar}
              >
                <LuRefreshCw />
              </IconButton>
              {suportada && (
                <IconButton
                  colorPalette="pastelGreen"
                  flexShrink={0}
                  size="sm"
                  variant="outline"
                  aria-label={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
                  title={telaCheia ? 'Sair da tela cheia' : 'Tela cheia'}
                  onClick={alternarTelaCheia}
                >
                  {telaCheia ? <LuMinimize /> : <LuMaximize />}
                </IconButton>
              )}
              <Button
                colorPalette="pastelGreen"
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
            <Box display={{ base: 'block', md: 'none' }} flexShrink={0}>
              <MenuCabecalho acoes={acoesDoCabecalho} />
            </Box>
          </Flex>
        </Box>

        <Container maxW={{ base: '1440px', '2xl': '2240px' }} px={4} py={8} pb={{ base: 24, md: 8 }} flex="1">
          {children}
        </Container>

      <Box as="footer" borderTopWidth="1px" pb={{ base: 24, md: 8 }} pt={8} mt={8}>
        <Container maxW={{ base: '1440px', '2xl': '2240px' }}>
          <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={8}>
            <Stack gap={3}>
              <Flex align="center" gap={2}>
                <Image src="/favicon.svg" alt="" boxSize={6} />
                <Text fontWeight="bold">Renda Plus Analyser</Text>
              </Flex>
              <Text fontSize="sm" color="fg.muted">
                Conteúdo educacional. Não é recomendação de investimento. Dados digitados ficam salvos só neste navegador.
              </Text>
            </Stack>
            <Stack gap={2}>
              <Text fontWeight="semibold" fontSize="sm">Autor</Text>
              <Text fontSize="sm" color="fg.muted">{AUTOR.nome}</Text>
              <Stack gap={1} fontSize="sm">
                {AUTOR.linkedin && (
                  <Link href={AUTOR.linkedin} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2} minH="8">
                    <LuLinkedin /> LinkedIn
                  </Link>
                )}
                <Link href={AUTOR.github} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2} minH="8">
                  <LuGithub /> GitHub
                </Link>
                <Link href={AUTOR.projeto} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2} minH="8">
                  <LuGithub /> Código do projeto
                </Link>
                <Link href={AUTOR.site} target="_blank" rel="noopener noreferrer" display="inline-flex" alignItems="center" gap={2} minH="8">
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

      <Box position="fixed" bottom={0} left={0} right={0} zIndex={20} display={{ base: 'block', md: 'none' }} borderTopWidth="1px" bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}>
        <MenuNavegacao orientacao="inferior" />
      </Box>
    </Flex>
  );
};

export { Layout };

export type { LayoutProps } from './types/Layout.types';
