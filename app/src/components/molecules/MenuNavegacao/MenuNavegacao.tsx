import { Fragment } from 'react';
import { Flex, Stack } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import { MenuLink } from '../MenuLink/MenuLink';
import { MENU_ITEMS } from '../../../lib/navegacao/navigation';
import { ICONE_PADRAO, ICONES_DO_MENU } from './utils/iconesDoMenu';
import type { MenuNavegacaoProps } from './types/MenuNavegacao.types';

// Páginas do site com ícone: coluna lateral no desktop e barra inferior no celular
const MenuNavegacao = ({ orientacao, recolhido = false }: MenuNavegacaoProps) => {
  const itens = MENU_ITEMS.map((item) => {
    const Icone = ICONES_DO_MENU[item.caminho] ?? ICONE_PADRAO;
    const link = (
      <MenuLink
        caminho={item.caminho}
        display="flex"
        alignItems="center"
        justifyContent={orientacao === 'lateral' && !recolhido ? 'flex-start' : 'center'}
        flexDirection={orientacao === 'lateral' ? 'row' : 'column'}
        gap={orientacao === 'lateral' ? 3 : 1}
        minH="10"
        px={orientacao === 'lateral' && !recolhido ? 3 : 1}
        aria-label={recolhido ? item.label : undefined}
        rounded="md"
        flex={orientacao === 'inferior' ? '1' : undefined}
        fontSize={orientacao === 'lateral' ? 'sm' : 'xs'}
        fontWeight="medium"
        color="fg.muted"
        _hover={{ bg: 'bg.muted', color: 'fg' }}
      >
        <Icone aria-hidden />
        {recolhido ? null : item.label}
      </MenuLink>
    );
    // Recolhido, o nome da página aparece no tooltip do Chakra
    return (
      <Fragment key={item.caminho}>
        {recolhido ? (
          <InfoTooltip texto={item.label} sublinhado={false} posicao="right">
            {link}
          </InfoTooltip>
        ) : (
          link
        )}
      </Fragment>
    );
  });

  if (orientacao === 'inferior')
    return (
      <Flex as="nav" aria-label="Páginas" align="stretch" px={1} py={1} borderTopWidth="2px" borderTopColor="pastelGreen.solid" shadow="brilhoVerde">
        {itens}
      </Flex>
    );
  return (
    <Stack as="nav" aria-label="Páginas" gap={1} css={{ '& svg': { width: '5', height: '5', flexShrink: '0' } }}>
      {itens}
    </Stack>
  );
};

export { MenuNavegacao };
