import { useRolagemAoTrocarPagina } from './hooks/useRolagemAoTrocarPagina';
import { Box, Container, Flex, Grid, IconButton, Image, Link, Stack, Text } from '@chakra-ui/react';
import { useLocation } from 'react-router';
import { LuGithub, LuLinkedin, LuMaximize, LuMinimize, LuMoon, LuPanelLeftClose, LuPanelLeftOpen, LuRefreshCw, LuSun } from 'react-icons/lu';
import { useTelaCheiaDaPagina } from './hooks/useTelaCheiaDaPagina';
import { usePersistido } from '../../lib/persistencia/hooks/usePersistido';
import { MenuNavegacao } from '../../components/molecules/MenuNavegacao/MenuNavegacao';
import { FaixaCotacao } from '../../components/molecules/FaixaCotacao/FaixaCotacao';
import { InfoTooltip } from '../../components/atoms/InfoTooltip/InfoTooltip';
import { LogoDoTicker } from '../../components/atoms/LogoDoTicker/LogoDoTicker';
import { MenuCabecalho } from '../../components/molecules/MenuCabecalho/MenuCabecalho';
import { MenuAcoesLateral, type AcaoMenuLateral } from '../../components/molecules/MenuAcoesLateral/MenuAcoesLateral';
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
  const { buscar, ticker } = useMercado();
  const { pathname, hash } = useLocation();

  useRolagemAoTrocarPagina(pathname, hash);

  const acaoTelaCheia: AcaoMenuLateral = {
    valor: 'telaCheia',
    label: telaCheia ? 'Sair da tela cheia' : 'Tela cheia',
    icone: telaCheia ? <LuMinimize /> : <LuMaximize />,
    onSelecionar: alternarTelaCheia,
  };
  const acaoModo: AcaoMenuLateral = {
    valor: 'modo',
    label: modo === 'escuro' ? 'Modo claro' : 'Modo escuro',
    icone: modo === 'escuro' ? <LuSun /> : <LuMoon />,
    onSelecionar: alternar,
  };
  // Coluna lateral do desktop: tela cheia e modo. No celular, também ficam no menu sanduíche
  const acoesLaterais: AcaoMenuLateral[] = suportada ? [acaoTelaCheia, acaoModo] : [acaoModo];
  const acoesDoCabecalho: MenuCabecalhoAcao[] = acoesLaterais;
  // Botão de recarregar e logo do ticker: no celular ficam à esquerda da cotação; no desktop, na faixa de cotação
  const botaoRecarregar = (
    <InfoTooltip texto="Recarregar cotação e gráfico" sublinhado={false}>
      <IconButton color="fg.muted" flexShrink={0} size="sm" variant="ghost" aria-label="Recarregar cotação e gráfico" onClick={buscar}>
        <LuRefreshCw />
      </IconButton>
    </InfoTooltip>
  );
  const logoDoTicker = <LogoDoTicker ticker={ticker} />;

  return (
    <Flex minH="100vh">
      <Box
        as="aside"
        display={{ base: 'none', md: 'flex' }}
        flexDirection="column"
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
              <Text fontWeight="bold" truncate>
                Renda Plus Analyser
              </Text>
            </Flex>
          )}
          <IconButton
            variant="ghost"
            size="sm"
            flexShrink={0}
            css={{ '& svg': { width: '5', height: '5', flexShrink: '0' } }}
            aria-label={menuRecolhido ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!menuRecolhido}
            onClick={() => setMenuRecolhido((recolhido) => !recolhido)}
          >
            {menuRecolhido ? <LuPanelLeftOpen /> : <LuPanelLeftClose />}
          </IconButton>
        </Flex>
        <MenuNavegacao orientacao="lateral" recolhido={menuRecolhido} />
        <Box mt="auto" pt={4} borderTopWidth="1px">
          <MenuAcoesLateral acoes={acoesLaterais} recolhido={menuRecolhido} />
        </Box>
      </Box>

      <Flex direction="column" flex="1" minW={0}>
        <Box
          as="header"
          position="sticky"
          top={0}
          zIndex={30}
          borderBottomWidth="1px"
          py={2}
          px={4}
          bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}
        >
          {/* Celular: botão de recarregar e logo à esquerda da cotação. Desktop: essas peças ficam dentro da faixa de cotação. O menu fica à direita */}
          <Flex align="center" gap={3} minW={0}>
            <Flex flex="1" minW={0} align="center" justify="center" gap={3}>
              <Flex display={{ base: 'flex', md: 'none' }} align="center" gap={3} flexShrink={0}>
                {botaoRecarregar}
                {logoDoTicker}
              </Flex>
              <Flex minW={0}>
                <FaixaCotacao logo={<LogoDoTicker ticker={ticker} tamanho="sm" />} acoes={botaoRecarregar} />
              </Flex>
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
                <Text fontWeight="semibold" fontSize="sm">
                  Autor
                </Text>
                <Text fontSize="sm" color="fg.muted">
                  {AUTOR.nome}
                </Text>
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

      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={20}
        display={{ base: 'block', md: 'none' }}
        borderTopWidth="1px"
        bg={{ base: COR_FUNDO.claro, _dark: COR_FUNDO.escuro }}
      >
        <MenuNavegacao orientacao="inferior" />
      </Box>
    </Flex>
  );
};

export { Layout };

export type { LayoutProps } from './types/Layout.types';
