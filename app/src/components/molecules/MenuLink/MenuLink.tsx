import { Link } from '@chakra-ui/react';
import { Link as RouterLink, NavLink } from 'react-router';
import type { MenuLinkProps } from './types/MenuLink.types';

// Link do menu. Âncora (ex.: "/#grafico") leva a uma seção da Home; página (ex.: "/projecao") marca a página atual
const MenuLink = ({ caminho, children, ...propsDoLink }: MenuLinkProps) => {
  const ehAncora = caminho.includes('#');
  return (
    <Link
      asChild
      css={{ '&[aria-current=page]': { color: 'pastelGreen.fg', bg: 'pastelGreen.muted', fontWeight: 'semibold' } }}
      {...propsDoLink}
    >
      {ehAncora ? <RouterLink to={caminho}>{children}</RouterLink> : <NavLink to={caminho}>{children}</NavLink>}
    </Link>
  );
};

export { MenuLink };

export type { MenuLinkProps } from './types/MenuLink.types';
