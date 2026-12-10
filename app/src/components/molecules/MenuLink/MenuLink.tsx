import type { ReactNode } from 'react';
import { Link, type LinkProps } from '@chakra-ui/react';
import { Link as RouterLink, NavLink } from 'react-router';

type MenuLinkProps = LinkProps & {
  caminho: string;
  children: ReactNode;
};

// Link do menu. Âncora (ex.: "/#grafico") leva a uma seção da Home; página (ex.: "/projecao") marca a página atual
const MenuLink = ({ caminho, children, ...propsDoLink }: MenuLinkProps) => {
  const ehAncora = caminho.includes('#');
  return (
    <Link
      asChild
      css={{ '&[aria-current=page]': { color: 'pastelGreen.fg', textDecoration: 'underline' } }}
      {...propsDoLink}
    >
      {ehAncora ? <RouterLink to={caminho}>{children}</RouterLink> : <NavLink to={caminho}>{children}</NavLink>}
    </Link>
  );
};

export { MenuLink };
export type { MenuLinkProps };
