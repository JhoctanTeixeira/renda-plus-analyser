import { Button, Flex } from '@chakra-ui/react';
import type { SeletorDeTempoProps } from './types/SeletorDeTempo.types';

const SeletorDeTempo = ({ opcoes, valor, aoEscolher, nomeDoGrupo, distribuirNoCelular = false }: SeletorDeTempoProps) => (
  <Flex
    gap={{ base: 0, md: 1 }}
    wrap={distribuirNoCelular ? { base: 'nowrap', md: 'wrap' } : 'wrap'}
    justify="center"
    flex={{ base: distribuirNoCelular ? '1 1 0' : '1 1 100%', md: 'none' }}
    minW={0}
    w={{ base: distribuirNoCelular ? 'auto' : '100%', md: 'auto' }}
    role="group"
    aria-label={nomeDoGrupo}
  >
    {opcoes.map((opcao) => {
      const ativo = opcao.valor === valor;
      return (
        <Button
          key={opcao.valor}
          size="xs"
          display={opcao.soNoDesktop && !ativo ? { base: 'none', md: 'inline-flex' } : undefined}
          flex={{ base: distribuirNoCelular ? '1' : 'none', md: 'none' }}
          px={{ base: 1, md: undefined }}
          minW={{ base: 0, md: undefined }}
          variant="ghost"
          colorPalette="pastelGreen"
          color={ativo ? 'pastelGreen.fg' : 'fg.muted'}
          fontWeight={ativo ? 'semibold' : 'normal'}
          aria-pressed={ativo}
          onClick={() => aoEscolher(opcao.valor)}
        >
          {opcao.label}
        </Button>
      );
    })}
  </Flex>
);

export { SeletorDeTempo };
