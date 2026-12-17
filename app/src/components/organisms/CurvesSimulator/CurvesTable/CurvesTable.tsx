import { Table, Text } from '@chakra-ui/react';
import { DataTable } from '../../../atoms/DataTable/DataTable';
import { CurveTableRow } from './CurveTableRow/CurveTableRow';
import type { CurvesTableProps } from './types/CurvesTable.types';

// Curvas do gráfico numa tabela editável: uma linha por curva, com a volatilidade de cada opção da cesta
const CurvesTable = ({ curvas, rotulosDasOpcoes, modo, onAlterar, onAlterarVol, onRemover }: CurvesTableProps) => {
  if (curvas.length === 0) {
    return (
      <Text fontSize="sm" color="fg.muted">
        Adicione uma curva para ver o gráfico.
      </Text>
    );
  }

  return (
    <DataTable>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader>Mostrar</Table.ColumnHeader>
          <Table.ColumnHeader>Cor</Table.ColumnHeader>
          <Table.ColumnHeader>Tipo</Table.ColumnHeader>
          <Table.ColumnHeader>Data</Table.ColumnHeader>
          {rotulosDasOpcoes.map((rotulo, k) => (
            <Table.ColumnHeader key={k}>Vol. {rotulo} (%)</Table.ColumnHeader>
          ))}
          <Table.ColumnHeader aria-label="Ações" />
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {curvas.map((c, i) => (
          <CurveTableRow
            key={i}
            numero={i + 1}
            curva={c}
            modo={modo}
            rotulosDasOpcoes={rotulosDasOpcoes}
            onAlterar={(parcial) => onAlterar(i, parcial)}
            onAlterarVol={(opcao, texto) => onAlterarVol(i, opcao, texto)}
            onRemover={() => onRemover(i)}
          />
        ))}
      </Table.Body>
    </DataTable>
  );
};

export { CurvesTable };
