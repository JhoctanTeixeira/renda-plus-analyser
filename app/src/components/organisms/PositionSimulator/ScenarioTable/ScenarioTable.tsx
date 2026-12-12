import { Stack, Table, Text } from '@chakra-ui/react';
import { formatBRL, corDoValor, comSinal } from '../../../../lib/formatacao/numbers';
import { extremosDaLista } from '../../../../lib/financas/extremos';
import { CelulaPiscante } from '../../../atoms/CelulaPiscante/CelulaPiscante';
import { DataTable } from '../../../atoms/DataTable/DataTable';
import { InfoTooltip } from '../../../atoms/InfoTooltip/InfoTooltip';
import { AJUDA_COLUNAS } from './types/ScenarioTable.types';
import type { ScenarioTableProps } from './types/ScenarioTable.types';

// Textos de ajuda das colunas de cenário

// Tabela de cenários: primeira coluna com o cenário, depois o resultado hoje e no vencimento
const ScenarioTable = ({ titulo, primeiraColuna, linhas }: ScenarioTableProps) => {
  const extremos = extremosDaLista(linhas.map((linha) => linha.plVencimento));
  return (
    <Stack gap={2}>
      <Text fontWeight="semibold">{titulo}</Text>
      <DataTable>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>
              <InfoTooltip texto={primeiraColuna.ajuda}>{primeiraColuna.titulo}</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA_COLUNAS.plHoje}>P&amp;L hoje</InfoTooltip>
            </Table.ColumnHeader>
            <Table.ColumnHeader>
              <InfoTooltip texto={AJUDA_COLUNAS.noVencimento}>No vencimento</InfoTooltip>
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {linhas.map((linha, indice) => (
            <Table.Row key={linha.chave}>
              <Table.Cell>{linha.texto}</Table.Cell>
              <Table.Cell color={corDoValor(linha.plHoje)} textAlign="end">
                <CelulaPiscante valor={formatBRL(linha.plHoje)}>{comSinal(linha.plHoje, formatBRL(linha.plHoje))}</CelulaPiscante>
              </Table.Cell>
              <Table.Cell color={corDoValor(linha.plVencimento)} textAlign="end">
                <CelulaPiscante valor={formatBRL(linha.plVencimento)}>
                  {comSinal(linha.plVencimento, formatBRL(linha.plVencimento))}
                  {indice === extremos.maior && (
                    <Text as="span" fontSize="xs" color="fg.muted" ml={1}>
                      máx.
                    </Text>
                  )}
                  {indice === extremos.menor && (
                    <Text as="span" fontSize="xs" color="fg.muted" ml={1}>
                      mín.
                    </Text>
                  )}
                </CelulaPiscante>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </DataTable>
    </Stack>
  );
};

export { ScenarioTable };
