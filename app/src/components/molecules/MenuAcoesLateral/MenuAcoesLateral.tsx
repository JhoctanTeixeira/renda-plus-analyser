import { Fragment } from 'react';
import { Button, Stack } from '@chakra-ui/react';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';
import type { MenuAcoesLateralProps } from './types/MenuAcoesLateral.types';

// Ações do cabeçalho na coluna lateral do desktop, com o mesmo visual dos links de página
const MenuAcoesLateral = ({ acoes, recolhido = false }: MenuAcoesLateralProps) => (
  <Stack as="nav" aria-label="Ações" gap={1} css={{ '& svg': { width: '5', height: '5', flexShrink: '0' } }}>
    {acoes.map((acao) => {
      const botao = (
        <Button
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
          onClick={acao.onSelecionar}
        >
          {acao.icone}
          {recolhido ? null : acao.label}
        </Button>
      );
      // Recolhido, o nome da ação aparece no tooltip do Chakra
      return (
        <Fragment key={acao.valor}>
          {recolhido ? (
            <InfoTooltip texto={acao.label} sublinhado={false} posicao="right">
              {botao}
            </InfoTooltip>
          ) : (
            botao
          )}
        </Fragment>
      );
    })}
  </Stack>
);

export { MenuAcoesLateral };

export type { MenuAcoesLateralProps, AcaoMenuLateral } from './types/MenuAcoesLateral.types';
