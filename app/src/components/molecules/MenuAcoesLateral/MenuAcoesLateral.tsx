import { Button, Stack } from '@chakra-ui/react';
import type { MenuAcoesLateralProps } from './types/MenuAcoesLateral.types';

// Ações do cabeçalho na coluna lateral do desktop, com o mesmo visual dos links de página
const MenuAcoesLateral = ({ acoes, recolhido = false }: MenuAcoesLateralProps) => (
  <Stack as="nav" aria-label="Ações" gap={1}>
    {acoes.map((acao) => (
      <Button
        key={acao.valor}
        variant="ghost"
        w="full"
        minH="10"
        px={recolhido ? 1 : 3}
        gap={3}
        justifyContent={recolhido ? 'center' : 'flex-start'}
        rounded="md"
        fontSize="sm"
        fontWeight="medium"
        color="fg.muted"
        _hover={{ bg: 'bg.muted', color: 'fg' }}
        aria-label={acao.label}
        title={acao.label}
        onClick={acao.onSelecionar}
      >
        {acao.icone}
        {recolhido ? null : acao.label}
      </Button>
    ))}
  </Stack>
);

export { MenuAcoesLateral };

export type { MenuAcoesLateralProps, AcaoMenuLateral } from './types/MenuAcoesLateral.types';
