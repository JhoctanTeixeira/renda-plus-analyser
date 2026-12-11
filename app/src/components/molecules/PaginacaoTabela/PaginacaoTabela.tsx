import { Button, Flex, Text } from '@chakra-ui/react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Select } from '../../atoms/Select/Select';
import { TAMANHOS_DE_PAGINA, faixaDaPagina, totalDePaginas } from '../../../lib/tabela/paginacao';
import type { PaginacaoTabelaProps } from './types/PaginacaoTabela.types';

// Controles de página abaixo de uma tabela: faixa mostrada, tamanho da página e navegação entre páginas
const PaginacaoTabela = ({ total, pagina, tamanho, onPagina, onTamanho, item }: PaginacaoTabelaProps) => {
  const paginas = totalDePaginas(total, tamanho);
  const { inicio, fim } = faixaDaPagina(pagina, tamanho, total);
  const ehPrimeira = pagina <= 0;
  const ehUltima = pagina >= paginas - 1;

  return (
    <Flex gap={3} wrap="wrap" align="center" justify="space-between">
      <Text fontSize="sm" color="fg.muted">Mostrando {inicio}–{fim} de {total} {item}</Text>
      <Flex gap={3} wrap="nowrap" align="flex-end">
        <Select
          label="Linhas por página"
          mostrarRotulo
          largura="96px"
          value={String(tamanho)}
          onChange={(v) => onTamanho(Number(v))}
          opcoes={TAMANHOS_DE_PAGINA.map((t) => ({ valor: String(t), label: String(t) }))}
        />
        <Flex gap={2} align="center" wrap="nowrap">
          <Button aria-label="Página anterior" size="sm" variant="outline" colorPalette="pastelGreen" h="8" w="8" minW="8" p={0} disabled={ehPrimeira} onClick={() => onPagina(pagina - 1)}>
            <LuChevronLeft />
          </Button>
          <Text fontSize="sm" minW="32" textAlign="center">Página {pagina + 1} de {paginas}</Text>
          <Button aria-label="Próxima página" size="sm" variant="outline" colorPalette="pastelGreen" h="8" w="8" minW="8" p={0} disabled={ehUltima} onClick={() => onPagina(pagina + 1)}>
            <LuChevronRight />
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
};

export { PaginacaoTabela };

export type { PaginacaoTabelaProps } from './types/PaginacaoTabela.types';
