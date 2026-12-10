import { Stack, Table, Text } from '@chakra-ui/react';
import { formatBRL, corDoValor } from '../../../lib/numbers';
import { DataTable } from '../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../atoms/InfoTooltip/InfoTooltip';

// Textos de ajuda das colunas de cenário
const AJUDA_COLUNAS = {
  plHoje: 'Resultado da posição hoje, com o prazo que ainda falta até o vencimento.',
  noVencimento: 'Resultado da posição no vencimento, sem tempo restante.',
};

type LinhaDaTabela = { chave: number; texto: string; plHoje: number; plVencimento: number };

type Props = {
  titulo: string;
  primeiraColuna: { titulo: string; ajuda: string };
  linhas: LinhaDaTabela[];
};

// Tabela de cenários: primeira coluna com o cenário, depois o resultado hoje e no vencimento
const ScenarioTable = ({ titulo, primeiraColuna, linhas }: Props) => (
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
