import { Fragment } from 'react';
import { Button, Flex, Text } from '@chakra-ui/react';
import type { NavegacaoDoSeletorProps } from './types/NavegacaoDoSeletor.types';

// Barra lateral do seletor: uma coluna no desktop, com os grupos; no celular, uma faixa rolável de botões
const NavegacaoDoSeletor = <T extends string>({ itens, ativa, onMudar }: NavegacaoDoSeletorProps<T>) => (
  <Flex
    as="nav"
    aria-label="Seções de indicadores"
    direction={{ base: 'row', md: 'column' }}
    gap={1}
    w={{ base: 'full', md: '56' }}
    flexShrink={0}
    overflowX="auto"
  >
    {itens.map((item, indice) => {
      const inicioDeGrupo = indice === 0 || itens[indice - 1].grupo !== item.grupo;
      const aberta = ativa === item.valor;
      return (
        <Fragment key={item.valor}>
          {inicioDeGrupo && (
            <Text display={{ base: 'none', md: 'block' }} fontSize="xs" fontWeight="semibold" color="fg.muted" pt={indice === 0 ? 0 : 3} pb={1}>
              {item.grupo}
            </Text>
          )}
          <Button
            size="sm"
            variant={aberta ? 'subtle' : 'ghost'}
            colorPalette="pastelGreen"
            justifyContent="space-between"
            flexShrink={0}
            w={{ base: 'auto', md: 'full' }}
            aria-current={aberta ? 'true' : undefined}
            onClick={() => onMudar(item.valor)}
          >
            {item.rotulo}
            <Text as="span" fontSize="xs" color="fg.muted">
              {item.contagem}
            </Text>
          </Button>
        </Fragment>
      );
    })}
  </Flex>
);

export { NavegacaoDoSeletor };

export type { ItemNavegacao, NavegacaoDoSeletorProps } from './types/NavegacaoDoSeletor.types';
