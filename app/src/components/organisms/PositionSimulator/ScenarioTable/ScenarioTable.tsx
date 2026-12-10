import { Stack, Table, Text } from '@chakra-ui/react';
import { formatBRL, corDoValor } from '../../../../lib/formatacao/numbers';
import { DataTable } from '../../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../../atoms/InfoTooltip/InfoTooltip';
import { AJUDA_COLUNAS } from './types/ScenarioTable.types';
import type { ScenarioTableProps, } from './types/ScenarioTable.types';

// Textos de ajuda das colunas de cenário

// Tabela de cenários: primeira coluna com o cenário, depois o resultado hoje e no vencimento
const ScenarioTable = ({ titulo, primeiraColuna, linhas }: ScenarioTableProps) => (
  <Stack gap={2}>
    <Text fontWeight="semibold">{titulo}</Text>
    <DataTable>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader><InfoTooltip texto={primeiraColuna.ajuda}>{primeiraColuna.titulo}</InfoTooltip></Table.ColumnHeader>
          <Table.ColumnHeader><InfoTooltip texto={AJUDA_COLUNAS.plHoje}>P&amp;L hoje</InfoTooltip></Table.ColumnHeader>
          <Table.ColumnHeader><InfoTooltip texto={AJUDA_COLUNAS.noVencimento}>No vencimento</InfoTooltip></Table.ColumnHeader>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {linhas.map((linha) => (
          <Table.Row key={linha.chave}>
            <Table.Cell>{linha.texto}</Table.Cell>
            <Table.Cell color={corDoValor(linha.plHoje)}>{formatBRL(linha.plHoje)}</Table.Cell>
            <Table.Cell color={corDoValor(linha.plVencimento)}>{formatBRL(linha.plVencimento)}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </DataTable>
  </Stack>
);

export { ScenarioTable };
